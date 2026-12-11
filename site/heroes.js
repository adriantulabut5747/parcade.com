// Drawing the heroes, their guns and the power-up icons. All original, all made of plain shapes.
import { BRUTE_K, ANGLER, ARC, AQUILLES, CASSIO, DEXTAR, DUSK, FAN_GUARD, FLAME, HANDLER, ILLUSIONIST, ITEMS, KEN_BOY, EMMAN_BOY, LASER, LOOKOUT, MAFIA, MASKED, MINIGUN, BOURBON, NINJA, PISTOL, POACHER, RIFLE, MAE, RIME, ROCKET, SANTA, SEEDEA, SHADE, SHIFTER, SHOTGUN, SHURIKEN, SNIPER, SNIPER_GUN, SNUFF, SPRINTER, TETHER, TRAPPER, VI } from './sim.js';
import { bossStandBody, mafiaBody, stampBoss, stampBrute, stampMafia } from './boss.js';
import { stampSoldier } from './soldier.js';
import { heldRifle, setOutfit, sniperBody, sniperReach as newSniperReach, stampSniper } from './sniper.js';
import { kenBody, stampKen } from './ken.js';
import { folkBody } from './folk.js';
import { CAST, TOWN_ITEMS, townItem } from './townfolk.js';
import { emmanBody, stampEmman } from './emman.js';
import { mossBody, stampMoss } from './moss.js';
import { rodsBody, stampRods } from './rods.js';
import { shadeBody, stampShade } from './shade.js';
import { duskBody, stampDusk } from './dusk.js';
import { euanBody, stampEuan } from './euan.js';
import { guardBody, maeBody, stampGuard, stampMae } from './mae.js';
import { williamBody, stampWilliam } from './william.js';
import { BUFF as KALPE_BUFF, kalpeBody, stampKalpe } from './kalpe.js';

export const INK = '#060708';
export const GOLD = '#ffd35c';
export const CREAM = '#fff1b8';
// The Boss's men all wear one colour: the band on their boss's own hat (Area 18).
export const MAFIA_RED = '#c8423a';
// Kalpe in the Campaign (Adrian, Nov 13: red, not blue). PvP keeps team colours.
export const KALPE_RED = '#ff5a4d';
// Speakers on the other side (Adrian, Nov 18): their name on a bubble or subtitle is red, everyone else's gold.
const FOES = new Set(['the boss', 'boss', 'big juno', 'vic', 'mafia man', 'glen', 'dale', 'sam', 'lou', 'ron', 'illusionist', 'the illusionist', 'euan',
  'soldier', 'ken', 'ken’s boy', 'trapper', 'emman', 'bourbon', 'little one', 'rods', 'guard', 'shade', 'william', 'mech william', 'watchman', 'greg',
  'mae', 'kalpe', 'masked man', 'dusk', 'calli', 'otto', 'aquilles', 'vi']);
// Harrow's name in blue (Adrian, Nov 20).
const BLUES = new Set(['harrow', 'general harrow']);
export const nameInk = (who) => {
  const k = String(who).toLowerCase().replace(/ · radio$/, '');
  return FOES.has(k) ? KALPE_RED : BLUES.has(k) ? '#7fa8dc' : GOLD;
};
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function outlined(g, fill, path, width = 2.5) {
  g.beginPath();
  path();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.stroke();
}

export function star(g, x, y, r, color) {
  g.fillStyle = color;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const d = i % 2 ? r * 0.3 : r;
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  g.closePath();
  g.fill();
}

// The one eye every hero shares: an upright black oval with a small shine. A light one, for faces in the dark, has no shine.
function oneEye(g, x, y, size = 1, color = INK) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, 2 * size, 3.3 * size, 0, 0, Math.PI * 2);
  g.fill();
  if (color !== INK) return;
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(x + 0.6 * size, y - 1.3 * size, 0.85 * size, 0, Math.PI * 2);
  g.fill();
}

// Everyone's eyes. y is the top of the eye, x the middle of the first one.
function eyes(g, y, x = 3, size = 1, color = INK) {
  oneEye(g, x, y + 2, size, color);
  oneEye(g, x + 5.2, y + 2, size, color);
}

// ---------- Guns ----------

// Where each gun's muzzle sits, for flashes and for the sniper's laser.
export const MUZZLE = { [PISTOL]: 27, [SNIPER_GUN]: 48, [RIFLE]: 40, [SHOTGUN]: 36, [ROCKET]: 38, [MINIGUN]: 40, [FLAME]: 36, [LASER]: 40, [ARC]: 34, [SHURIKEN]: 24, [SNUFF]: 27 };

const part = (g, fill, x, y, w, h, r = 2) => {
  outlined(g, fill, () => g.roundRect(x, y, w, h, r), 2);
  g.fillStyle = 'rgba(255,255,255,.34)';
  g.fillRect(x + 1, y + 0.8, w - 2, Math.max(0.8, h * 0.22));
  g.fillStyle = 'rgba(0,0,0,.24)';
  g.fillRect(x + 1, y + h * 0.66, w - 2, h * 0.24);
};

// The pistol, redrawn Nov 22 (Adrian: the old one didn't belong; same colours and shape). The heroes' ink: a thin dark edge, a flat fill
// with one shade band below and one light line on top, real parts (slide grooves, ejection port, checkered grip, a brass screw). No gradients.
const gunShaded = (g, path, base, dark, light, top, bottom, left, right, w = 1.6) => {
  path();
  g.fillStyle = base;
  g.fill();
  g.save();
  path();
  g.clip();
  if (dark) {
    g.fillStyle = dark;
    g.fillRect(left - 2, top + (bottom - top) * 0.62, right - left + 4, bottom - top);
  }
  if (light) {
    g.fillStyle = light;
    g.fillRect(left + 1, top + 0.7, right - left - 2, 0.8);
  }
  g.restore();
  path();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
};
const gunSlab = (g, x, y, w, h, r, base, dark, light, lw) =>
  gunShaded(g, () => (g.beginPath(), g.roundRect(x, y, w, h, r)), base, dark, light, y, y + h, x, x + w, lw);
function pistolArt(g, y) {
  const grip = [[5.8, y + 1.6], [13, y + 1.6], [12.2, y + 10.2], [6.2, y + 10.2]];
  const gripPath = (pts) => () => {
    g.beginPath();
    pts.forEach(([x, py], i) => (i ? g.lineTo(x, py) : g.moveTo(x, py)));
    g.closePath();
  };
  gunShaded(g, gripPath(grip), '#8f5d31', '#603c1d', '#b98250', y + 1.6, y + 10.2, 5.8, 13);
  // Checkering, clipped inside the grip panel.
  g.save();
  gripPath([[6.6, y + 3], [12.2, y + 3], [11.6, y + 9.2], [7, y + 9.2]])();
  g.clip();
  g.strokeStyle = 'rgba(40,22,8,.55)';
  g.lineWidth = 0.45;
  g.beginPath();
  for (let i = -1; i < 5; i++) {
    g.moveTo(6.4 + i * 1.6, y + 3);
    g.lineTo(6.4 + i * 1.6 + 2.2, y + 9.2);
    g.moveTo(12.4 - i * 1.6, y + 3);
    g.lineTo(12.4 - i * 1.6 - 2.2, y + 9.2);
  }
  g.stroke();
  g.restore();
  spot(g, '#c9a14a', 9.4, y + 4, 0.7);
  gunSlab(g, 5.4, y + 0.6, 16, 2.6, 0.8, '#454b56', '#2e333b', null, 1.1);
  // The trigger guard: a ring with a real hole, and the trigger in it.
  g.beginPath();
  g.roundRect(12.4, y + 2.2, 7, 4.4, 2.2);
  g.roundRect(13.8, y + 3.2, 4.2, 2, 1);
  g.fillStyle = '#3a3f4a';
  g.fill('evenodd');
  g.strokeStyle = INK;
  g.lineWidth = 1.1;
  g.stroke();
  line(g, INK, 1, 15.6, y + 2.8, 16.2, y + 5.2);
  gunSlab(g, 4.8, y - 3.6, 20.4, 5.2, 1.3, '#b7bfca', '#7f8793', '#eef1f5');
  g.strokeStyle = 'rgba(20,24,32,.6)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let x = 6.4; x < 10.8; x += 1.1) {
    g.moveTo(x, y - 2.7);
    g.lineTo(x, y + 0.4);
  }
  g.stroke();
  g.fillStyle = '#2a2e36';
  g.fillRect(14.6, y - 2.6, 3.8, 1.5);
  g.fillStyle = '#3a3f48';
  g.fillRect(24.1, y - 2.6, 0.9, 3.2);
  gunSlab(g, 6, y - 4.9, 1.8, 1.4, 0.3, '#2e333b', null, null, 0.7);
  gunSlab(g, 22.4, y - 5, 1.9, 1.5, 0.3, GOLD, null, null, 0.8);
  gunSlab(g, 3.4, y - 4.6, 2.2, 2.4, 0.8, '#2e333b', null, null, 0.8);
}

export function drawGun(g, gun, y, t) {
  if (gun === SNIPER_GUN) {
    heldRifle(g, y);
  } else if (gun === RIFLE) {
    part(g, '#3f4b34', -4, y - 3, 26, 7);
    part(g, '#7c8a6a', 20, y - 1.5, 16, 3, 1);
    part(g, '#2b3324', 8, y + 3, 6, 8);
    part(g, '#2b3324', 1, y - 7, 10, 3, 1);
  } else if (gun === SHOTGUN) {
    part(g, '#6d4524', -5, y - 2, 14, 7);
    part(g, '#5b636e', 7, y - 3.5, 26, 3.5, 1);
    part(g, '#5b636e', 7, y, 26, 3.5, 1);
    part(g, '#2d2f35', 15, y + 3, 11, 4, 1);
  } else if (gun === ROCKET) {
    part(g, '#475a44', -12, y - 6, 46, 11, 3);
    part(g, '#2d2f35', 28, y - 7, 7, 13, 2);
    part(g, '#ffb321', 34, y - 4, 6, 7, 3);
    part(g, '#2b3324', 4, y + 4, 6, 7);
  } else if (gun === MINIGUN) {
    part(g, '#494d57', -6, y - 5, 20, 12, 3);
    for (const dy of [-4, -1, 2]) part(g, '#878d98', 13, y + dy, 24, 2.5, 1);
    part(g, '#ffb321', 13, y - 5, 4, 11, 1);
  } else if (gun === FLAME) {
    part(g, '#b3361c', -9, y - 6, 12, 15, 5);
    part(g, '#5b636e', 2, y - 2, 28, 5, 1);
    part(g, '#2d2f35', 28, y - 4, 6, 9, 2);
    star(g, 36, y, 3 + Math.abs(Math.sin(t * 0.03)) * 2, '#ff9a2e');
  } else if (gun === LASER) {
    part(g, '#e9edf3', -3, y - 4, 22, 9, 4);
    part(g, '#58e1ff', 16, y - 2, 20, 5, 2);
    part(g, '#3147b8', 4, y + 4, 6, 6);
    star(g, 37, y, 2 + Math.abs(Math.sin(t * 0.01)) * 2, '#c9f6ff');
  } else if (gun === ARC) {
    part(g, '#2d3a8c', -3, y - 4, 18, 8, 3);
    part(g, GOLD, 13, y - 2.5, 16, 5, 2);
    part(g, '#1b2358', 3, y + 3, 5, 7);
    star(g, 31, y, 2.5 + Math.abs(Math.sin(t * 0.012)) * 2, CREAM);
  } else if (gun === SHURIKEN) {
    star(g, 14, y, 13, INK);
    star(g, 14, y, 10, '#c9d0da');
    outlined(g, '#3b4058', () => g.arc(14, y, 2.5, 0, Math.PI * 2), 1.5);
  } else {
    pistolArt(g, y);
  }
}

// Legs and boots with a toe pointing forward, the way the newest heroes stand.
// lift: while drawHero walks someone (o.lift), how high each foot is off the ground: the one swinging forward.
let lift = null;
function feet(g, pants, shoe, swing, air, w = 5.4, gap = 4.4, hip = -13, sole = null) {
  const up = air ? 3 : 0;
  for (const [x, step, raise] of [[-gap, swing * 0.75, lift ? lift[0] : up], [gap, -swing * 0.75, lift ? lift[1] : 0]]) {
    limb(g, pants, w, x, hip, x + step, -3.6 - raise);
    outlined(g, shoe, () => {
      g.moveTo(x + step - 3.8, -5.6 - raise);
      g.lineTo(x + step + 1.8, -5.6 - raise);
      g.quadraticCurveTo(x + step + 6.8, -4.6 - raise, x + step + 6.8, -0.4 - raise);
      g.lineTo(x + step - 3.8, -0.4 - raise);
      g.closePath();
    }, 1.6);
    if (sole) {
      g.fillStyle = sole;
      g.fillRect(x + step - 3.2, -1.9 - raise, 9.4, 1.3);
    }
  }
}

// The head every human hero shares, centred on the same spot as the newest ones.
const headShape = (g, light, dark) =>
  outlined(g, fade(g, -8, -50, 10, -30, light, dark), () => {
    g.moveTo(-9.2, -41);
    g.quadraticCurveTo(-9.2, -50.4, 1.5, -50.4);
    g.quadraticCurveTo(12, -50.4, 12, -41);
    g.quadraticCurveTo(11.8, -34.4, 5.2, -31.2);
    g.quadraticCurveTo(1.8, -30.2, -1.6, -31.6);
    g.quadraticCurveTo(-9, -35, -9.2, -41);
    g.closePath();
  });

const blots = (g, color, list) => {
  g.fillStyle = color;
  for (const [x, y, rx, ry, a = 0] of list) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
    g.fill();
  }
};

// A plain sleeve and hand at each side, the far one hanging and the near one reaching for the gun.
// While drawHero draws a climber (o.reach, Ken's entrance), each hand goes to its own point instead, the elbow bowed out.
let reach = null;
function reachArm(g, sleeve, hand, w, sx, [hx, hy]) {
  limb(g, sleeve, w, sx, -29, (sx + hx) / 2 + Math.sign(sx) * 4, (hy - 29) / 2, hx, hy);
  outlined(g, hand, () => g.arc(hx, hy, 2.5, 0, Math.PI * 2), 1.3);
}
function farArm(g, sleeve, hand, w = 4.4) {
  if (reach) return reachArm(g, sleeve, hand, w, -8, reach[0]);
  limb(g, sleeve, w, -8, -29, -12, -21, -10, -15);
  outlined(g, hand, () => g.arc(-10, -13.6, 2.3, 0, Math.PI * 2), 1.3);
}
function nearArm(g, sleeve, hand, w = 4.4) {
  if (reach) return reachArm(g, sleeve, hand, w, 8, reach[1]);
  limb(g, sleeve, w, 8, -29, 11, -22, 8, -17.6);
  outlined(g, hand, () => g.arc(7.4, -16.6, 2.5, 0, Math.PI * 2), 1.3);
}

// ---------- Heroes ----------

// ---------- The Sniper's clothes (Adrian, Nov 8; approved sheet https://claude.ai/artifact/EJ9T5TS2QZeTfAhjk6DP1e) ----------
// Four slots, swapped in the campaign bag. Item 0 in each slot is his own look. Shoes come with the bottom. The scarf stays his team colour.
const torso = (g) => {
  g.moveTo(-10.6, -32);
  g.quadraticCurveTo(0, -35, 10.6, -32);
  g.quadraticCurveTo(12, -20, 10.8, -9);
  g.lineTo(-10.8, -9);
  g.quadraticCurveTo(-12, -20, -10.6, -32);
  g.closePath();
};
const belt = (g, strap) => {
  outlined(g, strap, () => g.roundRect(-11, -12.6, 22, 3.8, 1.2), 1.6);
  outlined(g, GOLD, () => g.roundRect(-1.8, -13.2, 4.2, 5, 1), 1.1);
};
// A belt of long gold rounds, slung across the chest.
const rounds = (g) => {
  line(g, '#5c3d1c', 2.4, -8, -30, 7.6, -22);
  for (let i = 0; i < 5; i++) {
    g.save();
    g.translate(-6 + i * 3, -28.6 + i * 1.5);
    g.rotate(-1.1);
    outlined(g, GOLD, () => g.roundRect(-0.8, -2.8, 1.6, 4.6, 0.6), 0.7);
    g.restore();
  }
};
// A strap round his head holds the scope over one eye.
const scope = (g, rim, lens) => {
  line(g, '#2c2214', 1.6, -9, -45, 3, -44);
  outlined(g, fade(g, 2, -46, 12, -36, ...rim), () => g.arc(7.4, -41, 5.6, 0, Math.PI * 2), 1.8);
  outlined(g, fade(g, 4, -44, 10, -38, ...lens), () => g.arc(7.4, -41, 3.5, 0, Math.PI * 2), 1.1);
  spot(g, '#fff', 6, -42.6, 1.1);
};

export const CLOTHES = {
  cap: [
    {
      name: 'Field Beret',
      line: 'Pulled to one side. Leaves tucked in.',
      draw(g) {
        outlined(g, fade(g, -10, -56, 10, -46, '#54693a', '#2c3a1d'), () => {
          g.moveTo(-12, -44.6);
          g.bezierCurveTo(-18, -55, -6, -60, 4, -57);
          g.quadraticCurveTo(13, -54, 12.4, -46.4);
          g.quadraticCurveTo(0, -48.6, -12, -44.6);
          g.closePath();
        });
        line(g, '#1f2a14', 2, -11.6, -44.8, 12, -46.2);
        outlined(g, fade(g, 0, -55, 0, -49, '#fff1b8', '#c98a1e'), () => g.arc(-4.4, -51.6, 2.6, 0, Math.PI * 2), 1.1);
        for (const [x, y, a] of [[-12, -51, -0.8], [-15, -48, -1.2], [-8, -56, -0.3]]) {
          g.save();
          g.translate(x, y);
          g.rotate(a);
          outlined(g, '#7f9f45', () => g.ellipse(0, -3, 1.5, 3.4, 0, 0, Math.PI * 2), 0.9);
          g.restore();
        }
      },
    },
    {
      name: 'Range Cap',
      line: 'Short peak, gold stitch. Keeps sun off the glass.',
      draw(g) {
        outlined(g, fade(g, 0, -58, 0, -44, '#454b5a', '#1f232c'), () => {
          g.moveTo(-10.4, -44);
          g.bezierCurveTo(-11.4, -55, -2, -58.4, 3, -58);
          g.quadraticCurveTo(12.8, -57, 12.4, -45.6);
          g.quadraticCurveTo(1, -47.6, -10.4, -44);
          g.closePath();
        });
        outlined(g, fade(g, 8, -48, 20, -43, '#2c313c', '#15181e'), () => {
          g.moveTo(8.4, -46.8);
          g.quadraticCurveTo(17.4, -48, 21, -44.4);
          g.quadraticCurveTo(15, -42.8, 8.2, -44.2);
          g.closePath();
        }, 1.6);
        line(g, GOLD, 0.9, -9.4, -46.4, 1, -48.2, 11.6, -47.4);
        line(g, 'rgba(0,0,0,.35)', 1, 2, -57.4, 2.6, -48);
        outlined(g, GOLD, () => g.arc(2.6, -58, 1.6, 0, Math.PI * 2), 1);
      },
    },
    {
      name: 'Watch Cap',
      line: 'Wool, cuffed. For the long nights on a ridge.',
      draw(g) {
        outlined(g, fade(g, 0, -60, 0, -46, '#55504a', '#2b2824'), () => {
          g.moveTo(-10.6, -46);
          g.bezierCurveTo(-12, -61, 13.6, -62, 12.6, -46.6);
          g.closePath();
        });
        g.strokeStyle = 'rgba(0,0,0,.25)';
        g.lineWidth = 0.8;
        for (const x of [-6, -1.5, 3, 7.5]) {
          g.beginPath();
          g.moveTo(x, -49);
          g.quadraticCurveTo(x * 0.7, -55, x * 0.4, -58);
          g.stroke();
        }
        outlined(g, fade(g, 0, -50, 0, -43, '#6a645b', '#3a362f'), () => g.roundRect(-11.6, -49.4, 25, 5.6, 2.4), 1.8);
        g.strokeStyle = 'rgba(0,0,0,.35)';
        g.lineWidth = 0.8;
        for (let x = -9.4; x < 12; x += 2.4) {
          g.beginPath();
          g.moveTo(x, -48.4);
          g.lineTo(x, -44.8);
          g.stroke();
        }
        outlined(g, GOLD, () => g.roundRect(5.6, -48.4, 3.4, 3.4, 0.8), 0.9);
      },
    },
    {
      // Area 9's secret chest (Adrian, Nov 9): a ghost mask, Shade's kind of thing. Name, line and look mine.
      name: 'Ghost Mask',
      line: 'Bone white, hollow eyed. You were never here.',
      // Drawn under the eyes slot, so the scope or patch sits on the mask.
      under: true,
      draw(g) {
        // A dark cowl over the head, torn into points at the back.
        outlined(g, fade(g, -12, -56, 12, -34, '#3a3e46', '#16181c'), () => {
          g.moveTo(12.6, -44);
          g.bezierCurveTo(13, -56, -2, -58, -8, -54);
          g.bezierCurveTo(-13, -50, -13.4, -42, -12.6, -34);
          g.lineTo(-15.6, -29);
          g.lineTo(-10.4, -31.6);
          g.lineTo(-11.6, -26.4);
          g.lineTo(-6.6, -31);
          g.quadraticCurveTo(-7, -40, -4, -45.6);
          g.quadraticCurveTo(5, -48.6, 12.6, -44);
          g.closePath();
        }, 1.8);
        // Smoke coming off the torn points.
        g.globalAlpha = 0.35;
        line(g, '#a8aeb8', 1.4, -15.6, -29, -18.6, -31.4, -18, -35);
        line(g, '#a8aeb8', 1.2, -11.6, -26.4, -14.6, -23.6, -17.6, -24.4);
        g.globalAlpha = 1;
        // The mask: bone white, a long chin like a wisp, a hole for the eye.
        g.beginPath();
        g.moveTo(-6, -44);
        g.quadraticCurveTo(-3.4, -49.6, 4, -49.2);
        g.quadraticCurveTo(12.6, -48.4, 13, -40);
        g.quadraticCurveTo(12.8, -33, 8, -30);
        g.quadraticCurveTo(4.4, -27.4, 2.6, -24.6);
        g.quadraticCurveTo(1, -28.6, -2, -30.6);
        g.quadraticCurveTo(-6.6, -34, -6, -44);
        g.closePath();
        g.moveTo(1.9, -40);
        g.ellipse(-1, -40, 2.9, 4.2, 0, 0, Math.PI * 2);
        g.fillStyle = fade(g, 0, -49, 4, -26, '#f2eee4', '#a8a294');
        g.fill('evenodd');
        g.strokeStyle = INK;
        g.lineWidth = 1.6;
        g.stroke();
        // A dark tear under the eye, and a hairline crack on the brow.
        line(g, 'rgba(22,24,28,.55)', 1.1, -1.4, -35.6, -1.9, -33.4, -1.3, -31.4);
        line(g, '#8d877a', 0.7, 5, -48.6, 6.4, -46, 5.4, -44.2);
      },
    },
    {
      // Area 5's hideout, the trappers' trunk (Adrian, Nov 15: a trapper's hat, the first gear you find). On the new body it's sniper.js
      // `trapperHat`; this is only for the old body's bag tiles. Name, line and look mine.
      name: 'Trapper’s Hat',
      line: 'Fox fur and old leather. Flaps tied up till the snow comes.',
      draw(g) {
        outlined(g, fade(g, 0, -60, 0, -46, '#8a5a32', '#4a2c14'), () => {
          g.moveTo(-10.6, -46);
          g.bezierCurveTo(-11.6, -60, 12.6, -61, 12.4, -46.4);
          g.closePath();
        });
        outlined(g, fade(g, 0, -50, 0, -43, '#e0a868', '#9a5a26'), () => g.roundRect(-12.4, -50, 26.4, 6.4, 3), 1.8);
        outlined(g, fade(g, -14, -48, -10, -36, '#e0a868', '#9a5a26'), () => g.ellipse(-12, -43, 3.2, 6, 0.2, 0, Math.PI * 2), 1.4);
      },
    },
    {
      // Area 2's counting house, the coat check (Adrian, Nov 17: the optional find). On the new body it's sniper.js `fedoraHat`; this is
      // only for the old body's bag tiles. Name, line and look mine.
      name: 'Black Fedora',
      line: 'Left at the coat check. Nobody came back for it.',
      draw(g) {
        outlined(g, fade(g, 0, -60, 0, -46, '#2a2b32', '#121318'), () => {
          g.moveTo(-9, -46);
          g.lineTo(-8.6, -56);
          g.quadraticCurveTo(-4, -61, 0, -57.6);
          g.quadraticCurveTo(4, -61, 9.6, -56);
          g.lineTo(10, -46);
          g.closePath();
        });
        g.fillStyle = '#7a1420';
        g.fillRect(-9, -49.6, 19, 2.6);
        outlined(g, '#16171c', () => g.ellipse(0.6, -46, 15, 2.6, 0, 0, Math.PI * 2), 1.4);
      },
    },
  ],
  // Always filled: it covers his second eye.
  eyes: [
    { name: 'Field Scope', line: 'Blue glass, brass ring. Parker’s pattern.', draw: (g) => scope(g, ['#fff0a0', '#b67c1e'], ['#6ec8ff', '#0e2e4e']) },
    { name: 'Ember Scope', line: 'Amber glass for low sun and dust.', draw: (g) => scope(g, ['#e8c27a', '#6e4512'], ['#ffc46a', '#5a2106']) },
    {
      name: 'Eyepatch',
      line: 'Leather. Shuts one eye so the other works.',
      draw(g) {
        line(g, '#2c2214', 1.6, -9.2, -46, 4, -44.2);
        line(g, '#2c2214', 1.6, 10.8, -38, 12, -37.4);
        outlined(g, fade(g, 3, -45, 12, -36, '#4a3824', '#1e160c'), () => {
          g.moveTo(3, -43.6);
          g.quadraticCurveTo(7.6, -46.4, 11.8, -43.6);
          g.quadraticCurveTo(12.6, -37.6, 7.4, -36.4);
          g.quadraticCurveTo(2.6, -37.6, 3, -43.6);
          g.closePath();
        }, 1.6);
        line(g, 'rgba(255,211,92,.55)', 0.7, 4.6, -42.6, 7.4, -44.2, 10.4, -42.6);
      },
    },
  ],
  // far / near: the sleeves, light to dark. hand: the gloves.
  top: [
    {
      name: 'Camo Smock',
      line: 'Chest rig and a belt of long rounds.',
      far: ['#7f9550', '#566a32'],
      near: ['#8ba258', '#5f7437'],
      hand: '#3a2a18',
      draw(g) {
        outlined(g, fade(g, 0, -33, 0, -8, '#83994f', '#5a6e33'), () => torso(g));
        blots(g, '#46582a', [[-6.4, -26, 3, 2, 0.4], [6, -14, 3.4, 2.2, -0.3], [-5, -13, 2.4, 1.6]]);
        blots(g, '#a4b56a', [[6, -28, 2.2, 1.4, 0.3], [-1, -17, 2, 1.2, -0.4]]);
        // Chest rig: a dark plate with two pouches.
        outlined(g, fade(g, 0, -30, 0, -14, '#3b4526', '#232b16'), () => g.roundRect(-7.4, -28.6, 14.8, 15, 3), 1.7);
        for (const x of [-5.8, 0.6]) {
          outlined(g, '#56663a', () => g.roundRect(x, -21, 5.2, 6.2, 1.2), 1.1);
          line(g, '#232b16', 0.9, x + 0.8, -19.2, x + 4.4, -19.2);
        }
        rounds(g);
        belt(g, '#2c2214');
      },
    },
    {
      name: 'Flight Jacket',
      line: 'Worn leather, fleece collar, open over a dark shirt.',
      far: ['#8a5a34', '#55341c'],
      near: ['#9a6a40', '#5e3a1e'],
      hand: '#2a1d10',
      draw(g) {
        outlined(g, fade(g, 0, -33, 0, -8, '#9a6a40', '#57361d'), () => torso(g));
        outlined(g, '#262220', () => {
          g.moveTo(-3, -31.4);
          g.lineTo(4.4, -31.4);
          g.lineTo(3, -12);
          g.lineTo(-1.8, -12);
          g.closePath();
        }, 1.2);
        outlined(g, '#efe2c4', () => {
          g.moveTo(-8, -31);
          g.lineTo(-2.8, -31.4);
          g.lineTo(-2, -22.6);
          g.closePath();
        }, 1.2);
        outlined(g, '#efe2c4', () => {
          g.moveTo(9.2, -31);
          g.lineTo(4, -31.4);
          g.lineTo(3.4, -22.6);
          g.closePath();
        }, 1.2);
        for (const x of [-9, 5]) outlined(g, '#6e4426', () => g.roundRect(x, -21, 4.6, 2.8, 1), 1);
        line(g, 'rgba(0,0,0,.28)', 1, -9.6, -16, -3.4, -16);
        line(g, 'rgba(0,0,0,.28)', 1, 4.4, -16, 10, -16);
        line(g, 'rgba(255,230,190,.25)', 1, -9.4, -30, -9.8, -18);
        belt(g, '#1c1510');
      },
    },
    {
      name: 'Dune Shirt',
      line: 'Sand cotton, flap pockets, the bandolier over it.',
      far: ['#cfb47e', '#9a7e48'],
      near: ['#dcc48e', '#a6894f'],
      hand: '#3a2a18',
      draw(g) {
        outlined(g, fade(g, 0, -33, 0, -8, '#dfc790', '#a88b52'), () => torso(g));
        line(g, '#8e7444', 1.4, 0.8, -31, 0.6, -12);
        for (const y of [-27, -22, -17]) spot(g, '#5c4826', 0.8, y, 0.9);
        for (const x of [-8, 3]) {
          outlined(g, '#c8ad74', () => g.roundRect(x, -27, 5, 5.6, 1), 1.1);
          outlined(g, '#b4985e', () => g.roundRect(x - 0.3, -27.6, 5.6, 2.2, 0.8), 1);
        }
        rounds(g);
        belt(g, '#4a3620');
      },
    },
    {
      // Area 16's secret chest (Adrian, Nov 15): the plate of Kalpe's look A, "Iron Shadow", from his sheet. Name and line mine.
      name: 'Iron Shadow Plate',
      line: 'Black lacquer, gold studs, laced in red.',
      far: ['#34313a', '#0c0b0e'],
      near: ['#34313a', '#0c0b0e'],
      hand: '#16141a',
      draw(g) {
        sode(g, true);
        bracer(g, true);
        // Hip plates, laced in dark red.
        for (const [x0, x1] of [[-9.8, -3.4], [-3.2, 3.2], [3.4, 9.8]]) {
          outlined(g, NIGHT(g, -15, -6), () => {
            g.moveTo(x0 + 0.6, -15);
            g.lineTo(x1 - 0.6, -15);
            g.lineTo(x1 + 0.6, -6.6);
            g.lineTo(x0 - 0.6, -6.6);
            g.closePath();
          }, 1.4);
          line(g, '#7a1420', 0.8, x0 + 0.2, -10.4, x1, -10.4);
        }
        // The breastplate, three plates down, studs across the top one.
        outlined(g, fade(g, -10, -34, 8, -10, '#4a4650', '#1a181e', '#0a090c'), () => {
          g.moveTo(-11, -32);
          g.quadraticCurveTo(0, -35.4, 11, -32);
          g.quadraticCurveTo(11.8, -22, 9.4, -13.4);
          g.lineTo(-9.4, -13.4);
          g.quadraticCurveTo(-11.8, -22, -11, -32);
          g.closePath();
        }, 2.2);
        g.strokeStyle = INK;
        g.lineWidth = 1;
        for (const y of [-24, -19.6]) {
          g.beginPath();
          g.moveTo(-10.6, y);
          g.quadraticCurveTo(0, y + 1.8, 10.6, y);
          g.stroke();
        }
        line(g, 'rgba(255,255,255,.16)', 2, -7.8, -30.6, -8.4, -25.6);
        for (const x of [-5.6, 0, 5.6]) spot(g, GOLD, x, -26.2, 0.75);
        outlined(g, '#141216', () => g.roundRect(-9.8, -15.6, 19.6, 3.2, 1), 1.4);
        outlined(g, GOLD, () => g.roundRect(-1.4, -15.8, 2.8, 3.6, 0.6), 0.8);
      },
      // Over the near arm.
      over(g) {
        bracer(g, false);
        sode(g, false);
      },
    },
    {
      // Area 3's vault (Adrian, Nov 22): a black leather jacket, the Boss's men's kind. Drawn on the reworked body in sniper.js (`hideTorso`);
      // these fields only serve the old body's locked tiles. Name his pick of mine; the line mine.
      name: 'Crown Leather',
      line: 'Black hide, collar up. Cut for the Boss’s men.',
      far: ['#2a2930', '#141318'],
      near: ['#34333a', '#1d1c22'],
      hand: '#16141a',
      draw(g) {
        outlined(g, fade(g, 0, -33, 0, -8, '#2e2d34', '#141318'), () => torso(g));
        line(g, 'rgba(190,206,232,.25)', 1, -8.6, -30, -9, -18);
        belt(g, '#141210');
      },
    },
    {
      // Area 7's woodcutter's cabin (Adrian, Nov 30: a brown leather coat, cowboy cut; his name). Drawn on the reworked body in sniper.js
      // (the brown hide, lapels, horn buttons, the long tails); these fields only serve the old body's tiles. The line mine.
      name: 'Leather Duster',
      line: 'Brown hide to the knee. Weathered, warm, quiet.',
      far: ['#4a2e1a', '#2c1a0e'],
      near: ['#6b4428', '#3e2614'],
      hand: '#2c1a0e',
      draw(g) {
        outlined(g, fade(g, 0, -33, 0, -8, '#6b4428', '#3e2614'), () => torso(g));
        line(g, 'rgba(255,214,170,.25)', 1, -8.6, -30, -9, -18);
        belt(g, '#2c1a0e');
      },
    },
  ],
  // The trousers and the boots that go with them.
  bot: [
    {
      name: 'Camo Trousers',
      line: 'Knee pads and field boots.',
      draw(g, swing, air) {
        feet(g, fade(g, 0, -14, 0, 0, '#65783f', '#384722'), '#2a1f12', swing, air, 6, 4.6, -12, '#120c06');
        for (const [x, s] of [[-4.6, swing * 0.4], [4.6, -swing * 0.4]]) outlined(g, '#a39468', () => g.roundRect(x + s - 3, -8.4, 6, 3.4, 1.2), 1.1);
      },
    },
    {
      name: 'Sand Cargos',
      line: 'Thigh pockets, suede desert boots.',
      draw(g, swing, air) {
        feet(g, fade(g, 0, -14, 0, 0, '#c9ad74', '#8a7042'), '#b08a56', swing, air, 6, 4.6, -12, '#4a3418');
        for (const [x, s] of [[-4.6, swing * 0.38], [4.6, -swing * 0.38]]) outlined(g, '#a88c58', () => g.roundRect(x + s - 2.4, -10.6, 4.8, 3.6, 1), 1);
      },
    },
    {
      name: 'Night Fatigues',
      line: 'Charcoal, tall black boots, brass buckles.',
      draw(g, swing, air) {
        feet(g, fade(g, 0, -14, 0, 0, '#454b58', '#1f232c'), '#141518', swing, air, 6, 4.6, -12, '#000');
        const up = air ? 3 : 0;
        for (const [x, step, raise] of [[-4.6, swing * 0.75, up], [4.6, -swing * 0.75, 0]]) {
          outlined(g, '#141518', () => g.roundRect(x + step * 0.85 - 3.4, -8.4 - raise, 6.8, 4, 1.2), 1.2);
          g.fillStyle = GOLD;
          g.fillRect(x + step * 0.85 + 0.6, -7.4 - raise, 1.8, 1.6);
        }
      },
    },
    {
      // With the plate, from the same chest.
      name: 'Iron Shadow Greaves',
      line: 'Black wraps, iron shin guards, soft boots.',
      draw(g, swing, air) {
        feet(g, NIGHT(g, -14, 0), '#0e0d10', swing, air, 5.8, 4.4, -12, '#3a343e');
        shinGuards(g, swing, air);
      },
    },
  ],
  // Capes (Adrian, Nov 8): the scarf he's always had, and two more, all red. back hangs behind him, legs too; front sits at his neck.
  // s: how hard it streams behind at a run, w: its flutter.
  cape: [
    {
      name: 'Red Scarf',
      line: 'Tied tight. Whips behind him at a run.',
      back(g, c, s, w) {
        outlined(g, c, () => {
          g.moveTo(-6, -32);
          g.quadraticCurveTo(-15 - s * 0.5, -31 + w, -23 - s, -25 - w);
          g.lineTo(-20 - s, -20 - w);
          g.quadraticCurveTo(-13 - s * 0.4, -26 + w, -5, -27);
          g.closePath();
        }, 1.8);
      },
      front(g, c) {
        outlined(g, c, () => g.roundRect(-7.4, -34.6, 16, 5.8, 2.4), 1.8);
        line(g, 'rgba(0,0,0,.25)', 1, -5.4, -32, 6.4, -31);
      },
    },
    {
      name: 'Short Cape',
      line: 'Shoulder length, gold clasp. Clear of the rifle.',
      back(g, c, s, w) {
        hang(g, c, () => {
          g.moveTo(7, -34);
          g.quadraticCurveTo(-2, -36.5, -9.6, -33);
          g.quadraticCurveTo(-14 - s * 0.6, -26 + w * 0.6, -19 - s * 1.2, -15 - w);
          g.quadraticCurveTo(-12 - s * 0.7, -13 - w * 0.4, -5 - s * 0.2, -14);
          g.lineTo(-2, -28);
          g.closePath();
        });
        line(g, 'rgba(0,0,0,.28)', 1, -8, -30, -13 - s * 0.8, -16 - w * 0.7);
      },
      front(g, c) {
        outlined(g, c, () => g.roundRect(-7.4, -34.6, 16, 4.4, 2), 1.8);
        outlined(g, fade(g, 4, -35, 8, -30, CREAM, '#c98a1e'), () => g.arc(6, -32.4, 2, 0, Math.PI * 2), 1.1);
      },
    },
    {
      name: 'Ragged Cloak',
      line: 'Long, torn at the hem. Hood down.',
      back(g, c, s, w) {
        hang(g, c, () => {
          g.moveTo(6, -34);
          g.quadraticCurveTo(-3, -36.5, -9.6, -33);
          g.quadraticCurveTo(-16 - s * 0.6, -18 + w * 0.5, -21 - s * 1.5, -1 - w * 0.6);
          g.lineTo(-17 - s * 1.3, -4 - w * 0.5);
          g.lineTo(-14 - s * 1.1, 0 - w * 0.4);
          g.lineTo(-10 - s * 0.8, -4 - w * 0.3);
          g.lineTo(-7 - s * 0.5, -1);
          g.lineTo(-4 - s * 0.3, -6);
          g.quadraticCurveTo(-4, -20, -1, -30);
          g.closePath();
        });
        line(g, 'rgba(0,0,0,.28)', 1, -7, -30, -12 - s, -6 - w * 0.4);
        line(g, 'rgba(0,0,0,.22)', 1, -3, -28, -6 - s * 0.5, -9);
        // The hood, down on his back.
        hang(g, c, () => g.ellipse(-7.6, -36.4, 6, 4.2, -0.4, 0, Math.PI * 2));
      },
      front(g, c) {
        outlined(g, c, () => g.roundRect(-7.4, -34.6, 16, 4.2, 2), 1.8);
        line(g, GOLD, 0.9, -3.6, -32.4, 5.4, -32.4);
        for (const x of [-3.6, 5.4]) outlined(g, GOLD, () => g.arc(x, -32.4, 1.3, 0, Math.PI * 2), 0.9);
      },
    },
  ],
  // The pack on his back (Adrian, Nov 22: always on, every area, film and fight; its own slot so it can take a skin). Drawn in sniper.js
  // (`backpack`, `leatherPack`) from `setOutfit`. The satchel is in Area 3's vault. Names Adrian's pick of mine; lines mine.
  back: [
    { name: 'Field Pack', line: 'Olive canvas, a bedroll on top. Never off his back.' },
    { name: 'Bagman’s Satchel', line: 'Black hide, a brass buckle. Made for carrying money.' },
  ],
};
// The Iron Shadow's pieces (Kalpe's sheet, look A): iron shin guards over the boots, iron bracers, three-plate shoulder guards.
const shins = (swing, air) => [[-4.4, swing * 0.75, lift ? lift[0] : air ? 3 : 0], [4.4, -swing * 0.75, lift ? lift[1] : 0]];
function shinGuards(g, swing, air) {
  for (const [x, step, up] of shins(swing, air)) {
    const at = (t) => [x + step * t, -12 + (8.4 - up) * t];
    outlined(g, IRON(g, x - 3, -9, x + 3, -4), () => {
      const [ax, ay] = at(0.45);
      const [bx, by] = at(0.88);
      g.moveTo(ax - 3, ay);
      g.lineTo(ax + 3.2, ay - 0.4);
      g.lineTo(bx + 2.8, by);
      g.lineTo(bx - 2.8, by);
      g.closePath();
    }, 1.2);
    const [cx, cy] = at(0.66);
    line(g, '#1a1418', 0.9, cx - 2.6, cy, cx + 2.8, cy);
  }
}
function bracer(g, far) {
  const [ex, ey, hx, hy] = far ? [-12, -21, -10, -15] : [11, -22, 8, -17.6];
  limb(g, IRON(g, ex - 3, ey, hx + 3, hy), 4.6, ex + (hx - ex) * 0.1, ey + (hy - ey) * 0.1, hx + (ex - hx) * 0.3, hy + (ey - hy) * 0.3);
  spot(g, GOLD, hx + (ex - hx) * 0.36, hy + (ey - hy) * 0.36, 0.8);
}
function sode(g, far) {
  g.save();
  g.translate(far ? -10 : 9.6, -33.6);
  g.rotate(far ? 0.18 : -0.22);
  for (let i = 0; i < 3; i++) {
    const d = far ? -i * 0.4 : i * 0.4;
    outlined(g, fade(g, 0, i * 3.6, 0, i * 3.6 + 4.6, '#4a4650', '#141218'), () => g.roundRect(-5.8 + d, i * 3.6, 11.6, 4.6, 1.4), 1.3);
    line(g, '#7a1420', 0.8, -4 + d, i * 3.6 + 2.4, 4 + d, i * 3.6 + 2.4);
  }
  spot(g, GOLD, far ? -3.6 : 3.6, 1.6, 0.8);
  g.restore();
}

// Cloth that hangs: outlined, then darker towards the bottom.
function hang(g, c, path) {
  outlined(g, c, path, 1.8);
  g.fillStyle = fade(g, 0, -34, 0, 0, 'rgba(0,0,0,0)', 'rgba(0,0,0,.32)');
  g.beginPath();
  path();
  g.fill();
}
export const WEAR0 = { cap: 0, eyes: 0, top: 0, bot: 0, cape: 0, back: 0 };
// What the Sniper wears everywhere he's drawn. Only the campaign page sets it, so Practice and PvP keep his own look.
let wear = WEAR0;
// In the campaign his cape is always red (Adrian, Nov 8), portraits included. Elsewhere the scarf is his team colour.
const CAPE_RED = '#ff5a4d';
let red = false;
const wearKey = (w) => `${w.cap}${w.eyes}${w.top}${w.bot}${w.cape}${w.back}`;
// The pieces the reworked body draws itself (sniper.js): the pack (always on, Nov 22) and the Crown Leather jacket.
export const LEATHER = CLOTHES.top.findIndex((c) => c.name === 'Crown Leather');
export const DUSTER = CLOTHES.top.findIndex((c) => c.name === 'Leather Duster');
const outfitOf = (w) => ({ bag: w.back ?? 0, leather: w.top === LEATHER ? 1 : w.top === DUSTER ? 2 : 0 });
export const setWear = (w) => {
  wear = w;
  red = true;
  packOff = false;
  setOutfit(outfitOf(w));
};
// Area 13 (Adrian, Nov 29): he runs from the cage without his bag; the chest gives it back.
let packOff = false;
export const hidePack = (off) => {
  if (off === packOff || !red) return;
  packOff = off;
  setOutfit(off ? { ...outfitOf(wear), bag: -1 } : outfitOf(wear));
};

// The reworked Sniper (sniper.js, Nov 15). Of the wardrobe only the capes are drawn for his new body so far (Adrian, Nov 15): the other
// slots stay locked in the bag until they're redrawn. CLOTH_READY says which.
export const CLOTH_READY = { cape: true, back: true };
// Single pieces already drawn for the new body, in a slot that isn't ready yet: his own beret, the trapper's hat (Nov 15) and the fedora (Nov 17).
export const TRAPPER_HAT = CLOTHES.cap.findIndex((c) => c.name === 'Trapper’s Hat');
export const FEDORA = CLOTHES.cap.findIndex((c) => c.name === 'Black Fedora');
const READY_ONE = { cap: [0, TRAPPER_HAT, FEDORA], top: [LEATHER, DUSTER] };
export const clothReady = (slot, i) => !!CLOTH_READY[slot] || !!READY_ONE[slot]?.includes(i);
const CAPES = ['scarf', 'short', 'cloak'];
// The cape and hat he has on: films (climb.js hero, drop.js) spread it over their own look so they show what he wears in the game.
export const wornLook = () => ({ cape: CAPES[wear.cape] ?? 'scarf', cap: wear.cap === TRAPPER_HAT ? 'trapper' : wear.cap === FEDORA ? 'fedora' : 'beret' });
const sniperLook = (o) => ({ color: red ? CAPE_RED : o.color, ...wornLook(), warm: !!o.warm });
// The same look for a film drawing him on the vector body (brutefilm.js "The Rocket", Dec 6), so he matches the stamped one.
export const sniperLookOf = (o) => sniperLook(o);
function sniper(g, o, bob, swing, air) {
  sniperBody(g, o, bob, swing, air, sniperLook(o), reach, o.sniperGun, drawGun);
}

// The old Sniper, kept only for the bag's locked clothes tiles until those pieces are redrawn.
function oldSniper(g, o, bob, swing, air) {
  const stream = clamp(Math.abs(o.vx) * 0.9, 0, 10);
  const wave = Math.sin(o.t * 0.011) * 1.6;
  const top = CLOTHES.top[wear.top];
  const cape = CLOTHES.cape[wear.cape];
  const c = red ? CAPE_RED : o.color;
  g.save();
  g.translate(0, bob);
  cape.back(g, c, stream, wave);
  g.restore();
  CLOTHES.bot[wear.bot].draw(g, swing, air);
  g.save();
  g.translate(0, bob);
  farArm(g, fade(g, 0, -30, 0, -14, ...top.far), top.hand);
  top.draw(g);
  // armOut: the opening scene draws this arm itself, reaching out to hold The Boss.
  if (!o.armOut) {
    nearArm(g, fade(g, 0, -30, 0, -14, ...top.near), top.hand);
    top.over?.(g);
  }
  cape.front(g, c);
  headShape(g, '#f6cfa8', '#dca97e');
  oneEye(g, -1, -40);
  const cap = CLOTHES.cap[wear.cap];
  if (cap.under) cap.draw(g);
  CLOTHES.eyes[wear.eyes].draw(g);
  if (!cap.under) cap.draw(g);
  g.restore();
}

// The Sniper's near arm reaching to a point, drawn again over what he holds (Area 17's reload, rescue.js). Facing right, feet at 0.
export function sniperReach(g, at) {
  newSniperReach(g, at);
}

// A bag tile: the Sniper as he stands now with only this piece changed, cropped to its slot.
const CLOTH_BOX = { cap: [-24, -64, 48, 32], eyes: [-14, -52, 30, 20], top: [-28, -38, 56, 37], bot: [-18, -16, 36, 24], cape: [-30, -44, 44, 46], back: [-24, -40, 34, 38] };
export function clothesIcon(c, slot, i) {
  const g = c.getContext('2d');
  const [x, y, w, h] = CLOTH_BOX[slot];
  const s = Math.min(c.width / w, c.height / h);
  g.setTransform(s, 0, 0, s, c.width / 2 - (x + w / 2) * s, c.height / 2 - (y + h / 2) * s);
  const was = wear;
  wear = { ...wear, [slot]: i };
  // The tile shows the pack and jacket of the piece it stands for, then puts back what's worn (outside the campaign: nothing).
  setOutfit(red || slot === 'back' || i === LEATHER || i === DUSTER ? outfitOf(wear) : {});
  (clothReady(slot, i) ? sniper : oldSniper)(g, { color: '#ffc94d', t: 0, vx: 0 }, 0, 0, false);
  wear = was;
  setOutfit(red ? outfitOf(wear) : {});
}

// A buckskin jacket with a fringe along the hem, open over a dark shirt. Ken's, and his boys copy it.
// Ken, reworked on the Sniper's body (ken.js, look A, Nov 15). Portraits and films; fights stamp him in stampHero.
const kenLook = (o) => ({ color: o.color, warm: !!o.warm });
function trapper(g, o, bob, swing, air) {
  kenBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}
// Emman, reworked the same way (emman.js, look A, Nov 15). His men (EMMAN_BOY) wear it without the pelt and axe.
function emman(g, o, bob, swing, air) {
  emmanBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// ---------- Kalpe, The Wanderer (Adrian picked B, Nov 15; sheet https://claude.ai/artifact/59Qo43qgZTwFyD5zdYWtRQ) ----------
const NIGHT = (g, y0, y1) => fade(g, 0, y0, 0, y1, '#34313a', '#0c0b0e');
const IRON = (g, x0, y0, x1, y1) => fade(g, x0, y0, x1, y1, '#cfd5de', '#6a7180', '#2a2e36');

// Kalpe, reworked on the Sniper's body (kalpe.js, his own look kept, Nov 15). Portraits and films; fights stamp him in stampHero.
function ninja(g, o, bob, swing, air) {
  kalpeBody(g, o, bob, swing, air, kenLook(o), reach && reach.map(([x, y]) => [x / KALPE_BUFF, y / KALPE_BUFF]), o.sniperGun, drawGun);
}

function sprinter(g, o, bob, swing, air) {
  // Racing tights and red shoes with white soles, running twice as wide as anyone else's.
  feet(g, fade(g, 0, -14, 0, 0, '#3f51bb', '#222d78'), fade(g, 0, -6, 0, 0, '#ff5a44', '#c21f12'), swing * 1.4, air, 5.2, 4.2, -12, '#ffffff');
  // White stripes down the legs.
  for (const [x, s, up] of [[-4.2, swing * 0.5, air ? 1.5 : 0], [4.2, -swing * 0.5, 0]]) line(g, '#ffe14a', 1, x + s + 1.2, -11, x + s + 1.8, -5 - up);
  g.save();
  g.translate(0, bob);
  // A short flying cape of pure speed, in his team's colour.
  const stream = clamp(Math.abs(o.vx) * 0.9, 0, 11);
  outlined(g, o.color, () => {
    g.moveTo(-7, -31);
    g.quadraticCurveTo(-16 - stream, -27, -21 - stream, -16);
    g.lineTo(-13 - stream * 0.6, -19);
    g.quadraticCurveTo(-11, -14, -9, -12);
    g.quadraticCurveTo(-7, -22, -5, -28);
    g.closePath();
  }, 1.7);
  farArm(g, fade(g, 0, -30, 0, -14, '#ffd63a', '#e09a12'), '#ffffff');
  // A bright racing top, with blue sides and a bolt across the chest.
  outlined(g, fade(g, 0, -33, 0, -9, '#ffe24a', '#f2ac1a'), () => {
    g.moveTo(-9.6, -32);
    g.quadraticCurveTo(0, -35, 9.6, -32);
    g.quadraticCurveTo(10.4, -21, 8.4, -9);
    g.lineTo(-8.4, -9);
    g.quadraticCurveTo(-10.4, -21, -9.6, -32);
    g.closePath();
  });
  g.fillStyle = '#2d3a9c';
  g.beginPath();
  g.moveTo(-9.6, -29);
  g.lineTo(-6.6, -29);
  g.lineTo(-5.6, -9.6);
  g.lineTo(-8.2, -9.6);
  g.closePath();
  g.moveTo(9.6, -29);
  g.lineTo(6.6, -29);
  g.lineTo(5.6, -9.6);
  g.lineTo(8.2, -9.6);
  g.closePath();
  g.fill();
  outlined(g, fade(g, 0, -30, 0, -13, '#ff5a44', '#c21f12'), () => {
    g.moveTo(3, -30);
    g.lineTo(-4.4, -20);
    g.lineTo(0, -20);
    g.lineTo(-2.4, -12);
    g.lineTo(5, -23);
    g.lineTo(1, -23);
    g.closePath();
  }, 1.2);
  outlined(g, o.color, () => g.roundRect(-9, -13, 18, 3.6, 1.4), 1.6);
  nearArm(g, fade(g, 0, -30, 0, -14, '#ffe24a', '#f0a816'), '#ffffff');
  outlined(g, o.color, () => g.roundRect(8.2, -21.4, 5.2, 3, 1), 1.1);
  outlined(g, '#eab484', () => g.roundRect(-2.4, -34.4, 7, 4.6, 2), 1.3);
  headShape(g, '#ffdcb2', '#f0b888');
  // Spiky hair swept back hard. Under the boost it burns yellow.
  const hair = o.skin ? fade(g, -18, -60, 10, -44, '#fffbb0', '#ffe04a', '#ffae1a') : fade(g, -18, -60, 10, -44, '#ffb25a', '#ff7a1a', '#d4470a');
  outlined(g, hair, () => {
    g.moveTo(-9.6, -36);
    g.lineTo(-22, -40);
    g.lineTo(-13, -44);
    g.lineTo(-26, -51);
    g.lineTo(-13, -51);
    g.lineTo(-21, -61);
    g.lineTo(-7, -55);
    g.lineTo(-8, -65);
    g.lineTo(1, -56);
    g.lineTo(6, -62);
    g.lineTo(8, -54);
    g.quadraticCurveTo(13, -52, 13.4, -44);
    g.lineTo(0, -46);
    g.quadraticCurveTo(-6, -44, -6, -36);
    g.closePath();
  });
  line(g, 'rgba(255,255,255,.7)', 1.1, -12, -50, -2, -49);
  line(g, 'rgba(255,255,255,.55)', 1, -8, -56, -2, -51);
  // Racing goggles, with his eyes behind the glass and a strap in his team's colour.
  line(g, o.color, 2.6, -9, -42, 0, -41.4);
  outlined(g, fade(g, 0, -46, 0, -37, '#9df0ff', '#2fb4dc'), () => g.roundRect(-0.6, -45.6, 13.6, 8.4, 3.4), 1.7);
  eyes(g, -43.4, 3.6, 0.8);
  line(g, 'rgba(255,255,255,.8)', 1, 0.6, -39, 3, -44.4);
  // Sparks jump off him while the boost is on.
  if (o.skin) {
    for (const [x, y, s] of [[-20, -32, 4], [19, -46, 3.4], [-14, -6, 3], [20, -28, 2.6]]) star(g, x, y, s, '#fff28a');
  }
  g.restore();
}

function shifter(g, o, bob) {
  // A living blob of jelly with one big eye. It wobbles because it's never quite one shape.
  const wob = Math.sin(o.t * 0.008) * 1.5;
  const rip = Math.sin(o.t * 0.013);
  const body = o.skin ? fade(g, -10, -48, 8, 0, '#d8fff4', '#8df0d8', '#3fd4b6') : fade(g, -10, -48, 8, 0, '#8ff5dc', '#2ec4a6', '#0f7f78');
  g.save();
  // A paler ghost of its shape behind, so it looks like there's depth to the jelly.
  outlined(g, o.skin ? '#7ae0c8' : '#117a72', () => {
    g.moveTo(-18 - wob, -2);
    g.quadraticCurveTo(-20 - wob, -30 + bob, -7, -45 + bob);
    g.quadraticCurveTo(1, -52 + bob + wob, 10, -45 + bob);
    g.quadraticCurveTo(20 + wob, -28 + bob, 18 + wob, -2);
    g.closePath();
  }, 1.6);
  // A dripping hem and the main body.
  outlined(g, body, () => {
    g.moveTo(-15 - wob, -3);
    g.quadraticCurveTo(-17 - wob, -28 + bob, -6, -42 + bob);
    g.quadraticCurveTo(1, -50 + bob + wob, 9, -42 + bob);
    g.quadraticCurveTo(18 + wob, -26 + bob, 15 + wob, -3);
    g.quadraticCurveTo(13 + wob, 1 + rip, 10, -2);
    g.quadraticCurveTo(7, 2 - rip, 3, -1.6);
    g.quadraticCurveTo(0, 1 + rip, -3, -1.6);
    g.quadraticCurveTo(-7, 2 - rip, -10, -2);
    g.quadraticCurveTo(-13 - wob, 1 + rip, -15 - wob, -3);
    g.closePath();
  });
  // Light on its skin, and bubbles rising inside.
  g.fillStyle = 'rgba(255,255,255,.42)';
  g.beginPath();
  g.ellipse(-6, -31 + bob, 3, 9, 0.32, 0, Math.PI * 2);
  g.fill();
  spot(g, 'rgba(255,255,255,.7)', -3, -39 + bob, 1.6);
  for (const [x, y, r] of [[-8, -17, 2.4], [-3, -9, 1.5], [8, -12, 2], [11, -20, 1.2], [-11, -9, 1.2]]) {
    g.strokeStyle = 'rgba(235,255,250,.75)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(x, y + bob - (o.t * 0.002 % 1) * 2, r, 0, Math.PI * 2);
    g.stroke();
    spot(g, 'rgba(255,255,255,.8)', x - r * 0.3, y + bob - r * 0.4, r * 0.25);
  }
  // A swirl deep in the jelly.
  g.strokeStyle = 'rgba(8,80,76,.5)';
  g.lineWidth = 1.4;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(0, -7 + bob, 4.6, 0.3 + wob * 0.2, 4.4 + wob * 0.2);
  g.stroke();
  g.lineCap = 'butt';
  // A belt in its team's colour, sunk in the jelly, with a gold buckle.
  outlined(g, o.color, () => g.roundRect(-15.4, -14 + bob, 30.8, 4.4, 1.6), 1.7);
  outlined(g, fade(g, 0, -15, 0, -9, '#fff1b8', '#b67c1e'), () => g.roundRect(-2.6, -14.8 + bob, 5.6, 6, 1.2), 1.1);
  // A stubby arm of jelly reaches out to hold the gun.
  outlined(g, body, () => {
    g.moveTo(11, -24 + bob);
    g.quadraticCurveTo(18, -23 + bob, 13, -15 + bob);
    g.quadraticCurveTo(10, -16 + bob, 9, -18 + bob);
    g.closePath();
  }, 1.6);
  // The one big eye, with a heavy lid of jelly over it.
  outlined(g, fade(g, 0, -40, 0, -21, '#ffffff', '#d8efe9'), () => g.ellipse(4, -30 + bob, 9.2, 10, 0, 0, Math.PI * 2), 2);
  g.fillStyle = '#0e7a6e';
  g.beginPath();
  g.ellipse(6, -30 + bob, 5.2, 7, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(6, -30 + bob, 3.4, 5.4, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(7.2, -32.6 + bob, 1.5, 0, Math.PI * 2);
  g.fill();
  spot(g, 'rgba(255,255,255,.65)', 4.4, -27.4 + bob, 0.7);
  g.restore();
}

function santa(g, o, bob, swing, air) {
  feet(g, fade(g, 0, -14, 0, 0, '#c8301f', '#8a160e'), fade(g, 0, -6, 0, 0, '#34363c', '#111216'), swing, air, 7, 5.4, -12, '#050506');
  // White fur at the top of each boot.
  for (const [x, s, up] of [[-5.4, swing * 0.75, air ? 3 : 0], [5.4, -swing * 0.75, 0]]) outlined(g, '#fff6e6', () => g.roundRect(x + s - 4.6, -8.8 - up, 9.2, 3.4, 1.6), 1.2);
  g.save();
  g.translate(0, bob);
  // A sack of gifts over his shoulder, with a gold ribbon. It's empty during the throw, so it's gone.
  if (!o.skin) {
    outlined(g, fade(g, -28, -36, -8, -10, '#b28048', '#6c441f'), () => {
      g.moveTo(-14, -35);
      g.bezierCurveTo(-30, -33, -33, -14, -22, -9);
      g.quadraticCurveTo(-12, -6, -8, -14);
      g.closePath();
    }, 2);
    line(g, 'rgba(50,28,8,.55)', 1, -22, -30, -26, -14);
    line(g, 'rgba(255,230,180,.4)', 1.2, -25, -29, -28, -19);
    outlined(g, GOLD, () => g.roundRect(-17, -36.4, 7, 4, 1.4), 1.1);
  }
  limb(g, fade(g, 0, -30, 0, -14, '#e2382a', '#a81d12'), 6, -11, -28, -15, -20, -12, -14);
  outlined(g, '#fff6e6', () => g.roundRect(-16, -15.4, 7.6, 3, 1.4), 1.1);
  outlined(g, '#fff6e6', () => g.arc(-12, -11.8, 2.8, 0, Math.PI * 2), 1.3);
  // A round red coat with a white trim down the front and along the hem.
  outlined(g, fade(g, -14, -32, 14, -8, '#ee4432', '#a81d12'), () => {
    g.moveTo(-12, -30);
    g.quadraticCurveTo(0, -34, 12, -30);
    g.quadraticCurveTo(18, -18, 15, -7);
    g.lineTo(-15, -7);
    g.quadraticCurveTo(-18, -18, -12, -30);
    g.closePath();
  });
  outlined(g, '#fff6e6', () => g.roundRect(-16, -9.6, 32, 4.8, 2.2), 1.6);
  outlined(g, '#fff6e6', () => g.roundRect(-2, -30, 5.6, 21, 1.6), 1.2);
  for (const y of [-27, -22.4]) outlined(g, GOLD, () => g.arc(0.8, y, 1.2, 0, Math.PI * 2), 0.8);
  // Holly on his chest.
  blots(g, '#2e9c44', [[-7, -26, 2.8, 1.5, 0.5], [-3.4, -26, 2.8, 1.5, -0.5]]);
  spot(g, '#d8261c', -5.2, -25, 1.2);
  // A wide belt in his team's colour with a big gold buckle.
  outlined(g, o.color, () => g.roundRect(-16.4, -17.4, 32.8, 5.4, 1.8), 1.8);
  outlined(g, fade(g, 0, -19, 0, -11, '#fff1b8', '#b67c1e'), () => g.roundRect(-3.8, -18.6, 8.6, 7.8, 1.6), 1.3);
  outlined(g, o.color, () => g.roundRect(-1.6, -16.4, 4.2, 3.4, 0.6), 0.8);
  // A striped candy cane stuck in the belt.
  limb(g, '#fff6e6', 1.8, 10, -11, 11, -21);
  g.strokeStyle = '#fff6e6';
  g.lineWidth = 1.8;
  g.beginPath();
  g.arc(13, -21, 2, Math.PI, 0);
  g.stroke();
  limb(g, fade(g, 0, -30, 0, -14, '#ee4432', '#b4200f'), 6, 12, -28, 15, -21, 8, -17);
  outlined(g, '#fff6e6', () => g.roundRect(9.4, -20.8, 6.6, 3, 1.4), 1.1);
  outlined(g, '#fff6e6', () => g.arc(7.2, -16.4, 2.8, 0, Math.PI * 2), 1.3);
  headShape(g, '#ffe0c4', '#f2bc9a');
  eyes(g, -42.4, 3.4);
  // A huge curly white beard: his only face.
  outlined(g, fade(g, 0, -40, 0, -18, '#ffffff', '#e0d8c8'), () => {
    g.moveTo(-10, -37.4);
    g.quadraticCurveTo(-13, -30, -9, -24);
    g.quadraticCurveTo(-7, -18, -2, -20);
    g.quadraticCurveTo(1, -16, 4.6, -19.4);
    g.quadraticCurveTo(10, -18, 11.4, -24.4);
    g.quadraticCurveTo(15, -30, 13, -37);
    g.quadraticCurveTo(10, -33, 2, -33.6);
    g.quadraticCurveTo(-6, -33, -10, -37.4);
    g.closePath();
  }, 2);
  g.strokeStyle = 'rgba(170,150,120,.42)';
  g.lineWidth = 1;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-6, -31);
  g.quadraticCurveTo(-8, -26, -5, -22.6);
  g.moveTo(1, -31);
  g.quadraticCurveTo(-1, -26, 1, -20.6);
  g.moveTo(8, -31);
  g.quadraticCurveTo(10, -26, 7, -22);
  g.stroke();
  g.lineCap = 'butt';
  // Under the hat, or just white hair when it comes off for the throw.
  if (o.skin) {
    outlined(g, fade(g, 0, -56, 0, -44, '#ffffff', '#e0d8c8'), () => {
      g.moveTo(-11, -40);
      g.bezierCurveTo(-14, -52, -6, -56, 2, -55);
      g.bezierCurveTo(11, -55, 16, -50, 13, -41);
      g.quadraticCurveTo(10, -47, 4, -47);
      g.quadraticCurveTo(-5, -47.6, -7, -40);
      g.closePath();
    }, 2);
    g.restore();
    return;
  }
  outlined(g, fade(g, 0, -62, 0, -46, '#ee4432', '#a81d12'), () => {
    g.moveTo(-12, -47);
    g.bezierCurveTo(-8, -62, -4, -67, -14, -66);
    g.quadraticCurveTo(-23, -64, -26, -57);
    g.quadraticCurveTo(-16, -61, -14, -56);
    g.quadraticCurveTo(-13, -52, -13.6, -47);
    g.closePath();
  }, 2);
  outlined(g, fade(g, 0, -62, 0, -46, '#ee4432', '#a81d12'), () => {
    g.moveTo(-12, -47);
    g.bezierCurveTo(-8, -61, 8, -63, 14, -47);
    g.closePath();
  }, 2);
  line(g, 'rgba(255,255,255,.3)', 1.4, -6, -56, 1, -59);
  outlined(g, '#fff6e6', () => g.arc(-26, -55, 4.6, 0, Math.PI * 2), 1.8);
  outlined(g, fade(g, 0, -50, 0, -44, '#ffffff', '#e0d8c8'), () => g.roundRect(-15, -51, 31, 7, 3.4), 1.9);
  g.restore();
}

// Dusk, reworked on the Sniper's body (dusk.js, Nov 15). Portraits and films; fights stamp her in stampHero.
function dusk(g, o, bob, swing, air) {
  duskBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// An arm or a leg: a thick line with a dark edge, rounded at both ends. Takes x, y, x, y...
function limb(g, color, width, ...pts) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.strokeStyle = INK;
  g.lineWidth = width + 2.6;
  g.stroke();
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
}

const fade = (g, x0, y0, x1, y1, ...colors) => {
  const paint = g.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((c, i) => paint.addColorStop(i / (colors.length - 1), c));
  return paint;
};

const spot = (g, color, x, y, r) => {
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
};

const line = (g, color, width, ...pts) => {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
  g.lineCap = 'butt';
};

// One thick, flowing lock of hair, from its root to a rounded tip.
function lock(g, fill, x0, y0, cx, cy, x1, y1, w) {
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.strokeStyle = INK;
  g.lineWidth = w * 1.3 + 2.6;
  g.stroke();
  g.strokeStyle = fill;
  g.lineWidth = w * 1.3;
  g.stroke();
  g.lineCap = 'butt';
}

// ---------- Aquilles: a Greek hero, bare-chested, with long golden hair ----------

function bronzeShield(g, x, y, r) {
  outlined(g, fade(g, x - r, y - r, x + r, y + r, '#ffe08a', '#c98a2a', '#7a4a14'), () => g.arc(x, y, r, 0, Math.PI * 2), 2.5);
  outlined(g, fade(g, x + r, y - r, x - r, y + r, '#e8b04a', '#8a5518'), () => g.arc(x, y, r * 0.78, 0, Math.PI * 2), 1.6);
  // A band of beads, then a sun at the middle.
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    spot(g, CREAM, x + Math.cos(a) * r * 0.89, y + Math.sin(a) * r * 0.89, r * 0.045);
  }
  outlined(g, '#7a1626', () => g.arc(x, y, r * 0.5, 0, Math.PI * 2), 1.4);
  g.fillStyle = GOLD;
  g.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const d = r * (i % 2 ? 0.2 : 0.44);
    g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  g.closePath();
  g.fill();
  spot(g, '#fff1b8', x, y, r * 0.13);
  // Light across the top, the way polished bronze catches it.
  g.strokeStyle = 'rgba(255,255,255,.5)';
  g.lineWidth = r * 0.07;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x, y, r * 0.66, Math.PI * 1.15, Math.PI * 1.6);
  g.stroke();
  g.lineCap = 'butt';
}

function leafTip(g, x, y, angle, size) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  outlined(g, fade(g, 0, -size * 0.3, 0, size * 0.3, '#fff6d8', '#c8a04a'), () => {
    g.moveTo(-size * 0.2, 0);
    g.quadraticCurveTo(size * 0.2, -size * 0.34, size, 0);
    g.quadraticCurveTo(size * 0.2, size * 0.34, -size * 0.2, 0);
    g.closePath();
  }, 1.8);
  line(g, 'rgba(90,54,10,.6)', 1, 0, 0, size * 0.75, 0);
  g.restore();
}

const SPEAR_MUZZLE = 82;

// The spear as a gun: leather grip and breech at the hand, a bronze barrel banded along the shaft, the leaf blade at the muzzle.
function spearGun(g) {
  limb(g, '#6d3f1a', 3.4, -10, 1, 58, -2);
  outlined(g, fade(g, 0, -7, 0, 7, '#f0c668', '#7a4a14'), () => g.roundRect(-2, -6, 26, 11, 3), 2);
  outlined(g, '#3a2212', () => g.roundRect(5, 3, 7, 10, 2), 1.8);
  outlined(g, '#2d2f35', () => g.roundRect(20, -5.5, 36, 7, 2), 1.8);
  for (const x of [26, 36, 46]) {
    g.fillStyle = GOLD;
    g.fillRect(x, -5.5, 3, 7);
  }
  star(g, 10, -7, 4, CREAM);
  leafTip(g, 58, -2, -0.04, 26);
}

function aquilles(g, o, bob, swing, air) {
  const raised = o.skin;
  const stream = clamp(Math.abs(o.vx) * 0.9, 0, 12);
  const wave = Math.sin(o.t * 0.012) * 2;
  const skinTone = fade(g, -14, -34, 14, -6, '#f6c897', '#d9925c');

  // Spear and shield slung across his back. Both leave it when the guard goes up.
  if (!raised) {
    limb(g, '#6d3f1a', 2.6, -38, 4, 18, -66);
    leafTip(g, 18, -66, -0.9, 13);
    bronzeShield(g, -14, -26 + bob, 18);
  }

  // Long golden hair falling behind him, streaming out as he runs.
  g.save();
  g.translate(0, bob);
  outlined(g, fade(g, 0, -52, -10, -12, '#fff0a0', '#f2bf3e', '#b9771a'), () => {
    g.moveTo(9, -50);
    g.bezierCurveTo(-4, -56, -17, -52, -18 - stream * 0.4, -40);
    g.bezierCurveTo(-20 - stream * 0.7, -30 + wave, -22 - stream, -22, -21 - stream, -12 + wave);
    g.lineTo(-16 - stream * 0.7, -17);
    g.lineTo(-14 - stream * 0.6, -10 + wave);
    g.lineTo(-10 - stream * 0.3, -19);
    g.lineTo(-7, -13);
    g.quadraticCurveTo(-5, -26, -6, -34);
    g.closePath();
  }, 2);
  line(g, 'rgba(140,84,14,.55)', 1, -12, -44, -15 - stream * 0.5, -26);
  line(g, 'rgba(255,250,210,.7)', 1.1, -6, -48, -11, -34);
  g.restore();

  // Bare legs, with bronze greaves and sandal straps.
  const lift = air ? 3 : 0;
  for (const [x, step, up] of [[-5, swing * 0.7, lift], [5, -swing * 0.7, 0]]) {
    limb(g, skinTone, 6.4, x, -12, x + step, -3 - up);
    outlined(g, fade(g, x + step - 4, 0, x + step + 4, 0, '#ffe08a', '#a86c1c'), () => g.roundRect(x + step - 3.6, -8 - up, 7.2, 6, 2), 1.5);
    outlined(g, '#5c3417', () => g.roundRect(x + step - 4, -2.6 - up, 9.4, 2.8, 1.2), 1.4);
  }

  g.save();
  g.translate(0, bob);
  // The far arm, with a gold band.
  limb(g, skinTone, 5.4, -11, -28, -14, -18, -11, -12);
  outlined(g, GOLD, () => g.roundRect(-16.4, -23, 5.6, 3.2, 1), 1.2);

  // A broad bare chest narrowing to the waist.
  outlined(g, skinTone, () => {
    g.moveTo(-13, -31);
    g.quadraticCurveTo(0, -35, 13, -31);
    g.quadraticCurveTo(13, -21, 8.5, -13);
    g.lineTo(-8.5, -13);
    g.quadraticCurveTo(-13, -21, -13, -31);
    g.closePath();
  });
  // Chest and stomach muscles, drawn with a few soft lines.
  const crease = 'rgba(122,62,22,.62)';
  g.strokeStyle = crease;
  g.lineWidth = 1.2;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-9, -24.5);
  g.quadraticCurveTo(-3.6, -21.5, 0.2, -25);
  g.quadraticCurveTo(4, -21.5, 9, -24.5);
  g.moveTo(0.2, -30);
  g.lineTo(0.2, -14.5);
  for (const y of [-20.6, -17.6]) {
    g.moveTo(-4.8, y);
    g.lineTo(5.2, y);
  }
  g.stroke();
  g.lineCap = 'butt';
  g.fillStyle = 'rgba(255,240,210,.34)';
  g.beginPath();
  g.ellipse(-5, -27.6, 3.4, 2, -0.2, 0, Math.PI * 2);
  g.ellipse(5.4, -27.6, 3.2, 1.9, 0.2, 0, Math.PI * 2);
  g.fill();

  // Fighting shorts of red leather, gold-edged, on a belt in his team's colour.
  outlined(g, fade(g, 0, -15, 0, -5, '#a32a2a', '#5e1418'), () => {
    g.moveTo(-9.5, -14);
    g.lineTo(9.5, -14);
    g.lineTo(11, -6);
    g.lineTo(1.6, -6);
    g.lineTo(0, -9);
    g.lineTo(-1.6, -6);
    g.lineTo(-11, -6);
    g.closePath();
  }, 2);
  line(g, GOLD, 1.1, -10, -6.9, -2, -6.9);
  line(g, GOLD, 1.1, 2, -6.9, 10, -6.9);
  outlined(g, o.color, () => g.roundRect(-10.5, -16, 21, 4, 1.6), 1.8);
  outlined(g, GOLD, () => g.arc(0.2, -14, 2.8, 0, Math.PI * 2), 1.2);

  // The arm that holds the weapon.
  limb(g, skinTone, 5.4, 11, -28, 13, -20, 7, -17);
  outlined(g, GOLD, () => g.roundRect(9.4, -24.6, 5.6, 3.2, 1), 1.2);

  // Neck and head, with a strong jaw.
  outlined(g, '#e4a772', () => g.roundRect(-3, -33, 8, 6, 2), 1.6);
  outlined(g, fade(g, -8, -50, 10, -28, '#fbd5a6', '#e8ab78'), () => {
    g.moveTo(-9.6, -42);
    g.quadraticCurveTo(-9, -51, 1.5, -51);
    g.quadraticCurveTo(12.6, -51, 12.6, -41);
    g.quadraticCurveTo(12.8, -33, 6, -29.4);
    g.quadraticCurveTo(1.5, -28.4, -2.6, -30.4);
    g.quadraticCurveTo(-9.4, -34, -9.6, -42);
    g.closePath();
  });
  eyes(g, -42);

  // Golden hair over the top, a loose lock at the temple, and a thin gold band.
  outlined(g, fade(g, -8, -56, 8, -42, '#fff5b4', '#f5c544', '#c98a1e'), () => {
    g.moveTo(-11, -38);
    g.bezierCurveTo(-14, -50, -6, -56, 3, -55.5);
    g.bezierCurveTo(11, -55, 15, -50, 13.4, -44);
    g.quadraticCurveTo(8, -48.4, 2.4, -47.4);
    g.quadraticCurveTo(-2, -46.6, -4, -44);
    g.quadraticCurveTo(-5.6, -41, -5.6, -35);
    g.quadraticCurveTo(-9, -33, -11, -38);
    g.closePath();
  }, 2);
  line(g, 'rgba(160,100,16,.6)', 1, -3, -53, 7, -50);
  line(g, 'rgba(160,100,16,.6)', 1, -8, -46, -3, -50.6);
  line(g, 'rgba(255,255,230,.85)', 1.2, 0, -54, 6, -53);
  outlined(g, fade(g, 0, -31, -3, -18, '#fff0a0', '#d99a24'), () => {
    g.moveTo(-7, -36);
    g.quadraticCurveTo(-9.4, -28, -6.4, -20);
    g.quadraticCurveTo(-3.4, -24, -3.4, -33);
    g.closePath();
  }, 1.5);
  g.fillStyle = GOLD;
  g.fillRect(-9, -47.4, 2.4, 2);
  line(g, GOLD, 1.5, -8.6, -46.8, 2.4, -48.8, 12.6, -45.8);
  g.restore();
}

// ---------- Seedea: a water spirit, her hair and gown made of the sea ----------

function seedea(g, o, bob, swing, air) {
  const flow = Math.sin(o.t * 0.006);
  const up = o.skin;
  const skinTone = fade(g, -8, -50, 10, -26, '#eafcfb', '#bfe9ee');
  g.save();
  g.translate(0, bob);

  // Hair of running water, falling behind her. While her fall stands, it lifts like a wave breaking upward.
  const hairTone = fade(g, 8, -60, -14, up ? -74 : -6, '#c8faff', '#46cfe9', '#1578bd');
  outlined(g, hairTone, () => {
    g.moveTo(10, -47);
    if (up) {
      g.bezierCurveTo(3, -60, -12, -60, -15, -47);
      g.quadraticCurveTo(-14, -38, -7, -32);
    } else {
      g.bezierCurveTo(3, -60, -14, -60, -17, -46);
      g.bezierCurveTo(-18 + flow, -36, -24 + flow, -30, -23 + flow * 2, -18);
      g.quadraticCurveTo(-24 + flow * 2, -11, -29 + flow * 2, -8);
      g.quadraticCurveTo(-21, -7, -16 + flow, -13);
      g.quadraticCurveTo(-16 + flow, -9, -11, -6);
      g.quadraticCurveTo(-10, -13, -7, -22);
    }
    g.lineTo(-6, -36);
    g.closePath();
  });
  if (up) {
    lock(g, hairTone, -8, -50, -12, -66, -8 + flow, -77, 4.4);
    lock(g, hairTone, -11, -46, -24, -58, -33, -73 + flow, 4.6);
    lock(g, hairTone, -11, -40, -28, -44, -42, -57 + flow, 4.4);
    lock(g, hairTone, -8, -35, -26, -30, -38, -38 + flow, 3.8);
  } else {
    g.strokeStyle = 'rgba(235,255,255,.8)';
    g.lineWidth = 1.3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-10, -50);
    g.quadraticCurveTo(-15, -40, -17 + flow, -24);
    g.moveTo(-8, -40);
    g.quadraticCurveTo(-11, -30, -13 + flow, -18);
    g.stroke();
    g.lineCap = 'butt';
  }
  // Bubbles caught in it.
  for (const [x, y, r] of up ? [[-14, -68, 2], [-22, -58, 1.5], [-26, -46, 1.6], [-34, -66, 1.3], [-2, -70, 1.6]] : [[-19 + flow, -32, 1.8], [-14, -22, 1.4], [-21 + flow, -18, 1.2]]) {
    g.strokeStyle = 'rgba(255,255,255,.95)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.stroke();
    spot(g, '#fff', x - r * 0.3, y - r * 0.35, r * 0.28);
  }

  // Bare feet under the gown.
  const lift = air ? 2.5 : 0;
  for (const [x, step] of [[-4, swing * 0.8], [5, -swing * 0.8]]) {
    outlined(g, '#cdeff1', () => g.ellipse(x + step + 1, -2 - bob - lift, 4, 2.2, 0, 0, Math.PI * 2), 1.4);
  }

  // The far arm.
  limb(g, '#cdeff1', 3.2, -7, -29, -11, -21, -9, -15);

  // A gown of water: a slim bodice, then a skirt that breaks into waves at the hem.
  const sway = swing * 0.5 + flow * 0.8;
  outlined(g, fade(g, 0, -32, 0, 0, '#a9f0f7', '#39b9de', '#1c7fc4', '#0f4f97'), () => {
    g.moveTo(-6.6, -31);
    g.quadraticCurveTo(0, -33.5, 6.6, -31);
    g.quadraticCurveTo(5.4, -26, 4.6, -23);
    g.quadraticCurveTo(10, -14, 15 + sway, -5);
    g.quadraticCurveTo(13 + sway, -1.5, 9 + sway, -4);
    g.quadraticCurveTo(6 + sway, -1, 2.4 + sway, -3.4);
    g.quadraticCurveTo(-1 + sway, -1, -4.4 + sway, -3.4);
    g.quadraticCurveTo(-8 + sway, -1, -10.6 + sway, -4);
    g.quadraticCurveTo(-14 + sway, -1.5, -15 + sway, -5);
    g.quadraticCurveTo(-10, -14, -4.6, -23);
    g.quadraticCurveTo(-5.4, -26, -6.6, -31);
    g.closePath();
  });
  // Light running down the folds of the skirt, and foam along the hem.
  g.strokeStyle = 'rgba(225,252,255,.7)';
  g.lineWidth = 1.1;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-2, -21);
  g.quadraticCurveTo(-5, -13, -8 + sway, -6);
  g.moveTo(2.4, -20);
  g.quadraticCurveTo(3, -12, 4 + sway, -6);
  g.moveTo(5, -18);
  g.quadraticCurveTo(8, -12, 11 + sway, -7);
  g.stroke();
  g.lineCap = 'butt';
  for (const [x, r] of [[-12, 1.3], [-7, 1], [-1, 1.4], [5, 1], [11, 1.2]]) spot(g, 'rgba(255,255,255,.85)', x + sway, -5.2, r);

  // Sash in her team's colour, with a shell clasp.
  outlined(g, o.color, () => g.roundRect(-6, -25.4, 12, 3.2, 1.4), 1.6);
  outlined(g, '#fff0e0', () => g.arc(0, -23.8, 2.3, 0, Math.PI * 2), 1.1);

  // The arm that holds the gun.
  limb(g, '#d6f4f4', 3.2, 7, -29, 10, -22, 7, -17);
  outlined(g, '#7fe6f2', () => g.roundRect(7.8, -25.6, 4.2, 2.4, 1), 1);

  // Neck, then a pearl necklace, then her face.
  outlined(g, '#cdeff1', () => g.roundRect(-2, -34, 6, 5, 2), 1.4);
  for (const x of [-3.6, -1.2, 1.2, 3.6, 5.8]) spot(g, '#fffdf2', x, -30.4 + Math.abs(x - 1) * -0.12, 0.95);
  outlined(g, skinTone, () => {
    g.moveTo(-9, -41);
    g.quadraticCurveTo(-9, -50, 1.5, -50);
    g.quadraticCurveTo(11.6, -50, 11.6, -41);
    g.quadraticCurveTo(11.4, -34.6, 5.2, -31.4);
    g.quadraticCurveTo(2, -30.4, -1.2, -31.8);
    g.quadraticCurveTo(-8.8, -35, -9, -41);
    g.closePath();
  });
  eyes(g, -41.5);

  // Her fringe, sweeping down one side like a wave.
  outlined(g, fade(g, -8, -56, 10, -38, '#d8fcff', '#57d5ee', '#1f8ccb'), () => {
    g.moveTo(-10.6, -37);
    g.bezierCurveTo(-14, -48, -6, -55, 3, -54.4);
    g.bezierCurveTo(11, -54, 14, -48, 12.6, -42);
    g.quadraticCurveTo(10, -47, 5.6, -47.6);
    g.quadraticCurveTo(3, -43.6, -2, -43.4);
    g.quadraticCurveTo(-5.4, -42.4, -5.4, -33);
    g.quadraticCurveTo(-9, -33, -10.6, -37);
    g.closePath();
  }, 2);
  line(g, 'rgba(240,255,255,.9)', 1.2, -6, -49.4, 2.6, -52);
  line(g, 'rgba(10,90,150,.45)', 1, -7, -44, -2, -49);
  // A shell at the temple and a teardrop jewel on her brow.
  outlined(g, '#ffd9c8', () => {
    g.moveTo(-9.6, -44);
    g.quadraticCurveTo(-14, -48, -11, -52);
    g.quadraticCurveTo(-6, -52, -5.6, -47);
    g.closePath();
  }, 1.3);
  line(g, '#d98a7a', 0.7, -9.6, -44.6, -11, -50);
  line(g, '#d98a7a', 0.7, -9, -44.6, -8, -50.6);
  outlined(g, '#eaffff', () => {
    g.moveTo(4, -52.4);
    g.quadraticCurveTo(7, -48.4, 4, -46.6);
    g.quadraticCurveTo(1, -48.4, 4, -52.4);
    g.closePath();
  }, 1.1);
  g.restore();
}

// ---------- Cassio: a huge biker in leather, and the chopper he summons ----------

export function drawBike(g, t, thrown = false) {
  const wheel = (x, y) => {
    outlined(g, '#16171b', () => g.arc(x, y, 10.5, 0, Math.PI * 2), 2);
    outlined(g, '#2d2f36', () => g.arc(x, y, 7.2, 0, Math.PI * 2), 1);
    g.strokeStyle = '#c6ccd6';
    g.lineWidth = 0.9;
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = t * 0.02 + (i * Math.PI) / 3;
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * 6.8, y + Math.sin(a) * 6.8);
    }
    g.stroke();
    outlined(g, '#e8ecf2', () => g.arc(x, y, 2.2, 0, Math.PI * 2), 1);
  };
  const chrome = fade(g, 0, -34, 0, 0, '#ffffff', '#aab2bd', '#5e6470');
  // Long raked forks up to tall handlebars.
  limb(g, chrome, 2.4, 33, -10, 21, -33);
  limb(g, chrome, 2, 21, -33, 17, -43, 10, -44);
  outlined(g, '#16171b', () => g.roundRect(6, -46, 7, 3.6, 1.6), 1.2);
  // Rear fender, frame and exhaust.
  outlined(g, '#a32418', () => {
    g.moveTo(-42, -10);
    g.quadraticCurveTo(-40, -24, -24, -22);
    g.lineTo(-20, -18);
    g.quadraticCurveTo(-34, -18, -36, -9);
    g.closePath();
  }, 1.8);
  wheel(-30, -10.5);
  wheel(33, -10.5);
  limb(g, '#26282e', 3, -30, -10.5, -8, -7, 14, -20, 21, -30);
  limb(g, '#26282e', 2.6, -30, -10.5, -12, -21, 10, -24);
  limb(g, chrome, 2.8, 4, -5, -18, -3, -40, -7);
  outlined(g, '#c6ccd6', () => g.roundRect(-43, -9.6, 11, 4.6, 2), 1.3);
  // The engine, with its cooling fins.
  outlined(g, fade(g, 0, -20, 0, -2, '#8d939e', '#33363e'), () => g.roundRect(-8, -18, 19, 15, 3), 1.8);
  g.fillStyle = 'rgba(8,9,12,.7)';
  for (let y = -16; y < -5; y += 3) g.fillRect(-6, y, 15, 1.2);
  outlined(g, '#d8dde5', () => g.arc(1, -7, 3, 0, Math.PI * 2), 1.1);
  // The teardrop tank, with flames licking back along it.
  outlined(g, fade(g, 0, -34, 0, -18, '#ff5a3c', '#b3200e'), () => {
    g.moveTo(-4, -22);
    g.quadraticCurveTo(-3, -32, 8, -33);
    g.quadraticCurveTo(21, -33, 22, -27);
    g.quadraticCurveTo(15, -21, -4, -22);
    g.closePath();
  }, 2);
  g.fillStyle = GOLD;
  g.beginPath();
  g.moveTo(20, -27);
  g.lineTo(8, -29);
  g.lineTo(11, -27);
  g.lineTo(2, -27.6);
  g.lineTo(9, -25);
  g.lineTo(4, -24);
  g.lineTo(14, -24);
  g.closePath();
  g.fill();
  line(g, 'rgba(255,255,255,.65)', 1.1, 4, -30.4, 14, -31);
  // A low seat, and the headlight.
  outlined(g, '#1e1612', () => {
    g.moveTo(-22, -22);
    g.quadraticCurveTo(-14, -28, -4, -24);
    g.lineTo(-3, -20.6);
    g.lineTo(-20, -19);
    g.closePath();
  }, 1.8);
  outlined(g, chrome, () => g.arc(26, -30, 5.4, 0, Math.PI * 2), 1.6);
  outlined(g, thrown ? '#fff1b8' : GOLD, () => g.arc(27.6, -30, 3.4, 0, Math.PI * 2), 1);
}

function cassio(g, o, bob, swing, air) {
  const riding = o.skin;
  if (riding) drawBike(g, o.t);
  const raise = riding ? -13 : 0;
  // He sits back on the seat, so the tank, the bars and the headlight all show in front of him.
  const back = riding ? -11 : 0;
  const skinTone = fade(g, -18, -32, 18, -8, '#e0a070', '#a86c42');
  const denim = fade(g, 0, -14, 0, 0, '#3f5a86', '#243752');

  // Big legs and boots. On the bike they bend to the pegs.
  if (riding) {
    limb(g, denim, 7.6, -14, -19, -1, -14, -6, -6);
    outlined(g, '#1e1612', () => g.roundRect(-9, -8, 12, 6, 2.4), 1.8);
  } else {
    const lift = air ? 3 : 0;
    for (const [x, step, up] of [[-7, swing * 0.7, lift], [7, -swing * 0.7, 0]]) {
      limb(g, denim, 8.6, x, -10, x + step, -4 - up);
      outlined(g, '#1e1612', () => g.roundRect(x + step - 6, -6.4 - up, 13, 6.4, 2.4), 1.8);
      g.fillStyle = '#8d939e';
      g.fillRect(x + step - 5, -5.6 - up, 3, 1.2);
    }
  }

  g.save();
  g.translate(back, bob + raise);
  // The far arm is as thick as a leg, with a tattoo band.
  limb(g, skinTone, 8.4, -17, -29, -21, -19, -18, -11);
  line(g, 'rgba(25,30,60,.8)', 1.6, -24, -22, -18.4, -20.6);
  line(g, 'rgba(25,30,60,.8)', 1, -24, -19.6, -18.2, -18.2);
  outlined(g, '#1e1612', () => g.roundRect(-22, -12.4, 8, 5.6, 2), 1.6);

  // A barrel of a body: grey shirt, then an open leather vest with studs.
  outlined(g, fade(g, -18, 0, 18, 0, '#6e7380', '#a9afba', '#5c616d'), () => {
    g.moveTo(-17, -31);
    g.quadraticCurveTo(0, -38, 17, -31);
    g.quadraticCurveTo(21, -20, 17, -8);
    g.lineTo(-17, -8);
    g.quadraticCurveTo(-21, -20, -17, -31);
    g.closePath();
  });
  const vest = fade(g, 0, -36, 0, -8, '#3a3331', '#17120f');
  outlined(g, vest, () => {
    g.moveTo(-17, -31);
    g.quadraticCurveTo(-9, -35, -5.4, -34);
    g.lineTo(-2.4, -8);
    g.lineTo(-17, -8);
    g.quadraticCurveTo(-21, -20, -17, -31);
    g.closePath();
  }, 2);
  outlined(g, vest, () => {
    g.moveTo(17, -31);
    g.quadraticCurveTo(10, -35, 7.4, -34);
    g.lineTo(6, -8);
    g.lineTo(17, -8);
    g.quadraticCurveTo(21, -20, 17, -31);
    g.closePath();
  }, 2);
  for (const [x, y] of [[-12, -29], [-8, -29.6], [-14, -24], [12, -29], [10, -24], [14, -24]]) spot(g, '#d8dde5', x, y, 0.85);
  line(g, 'rgba(255,255,255,.28)', 1.3, -14, -26, -15, -13);
  // A chain looping from belt to pocket.
  g.strokeStyle = '#d8dde5';
  g.lineWidth = 1.1;
  g.setLineDash([1.6, 1.2]);
  g.beginPath();
  g.moveTo(-13, -11);
  g.quadraticCurveTo(-8, -3, -3, -10.6);
  g.stroke();
  g.setLineDash([]);
  // Belt in his team's colour, with a big square buckle.
  outlined(g, o.color, () => g.roundRect(-18, -13, 36, 5.4, 2), 2);
  outlined(g, fade(g, 0, -15, 0, -7, '#fff1b8', '#b9771a'), () => g.roundRect(-3.6, -14.4, 9.2, 8, 1.8), 1.5);

  // The arm that holds the gun, in a leather glove.
  limb(g, skinTone, 8.4, 17, -29, 19, -20, 9, -17);
  line(g, 'rgba(25,30,60,.8)', 1.5, 15, -25, 21, -24);
  outlined(g, '#1e1612', () => g.roundRect(6, -20.6, 7.6, 7, 2), 1.6);

  // A thick neck and a square head.
  outlined(g, fade(g, -9, -56, 12, -32, '#ecb284', '#c98a5c'), () => g.roundRect(-9, -53, 22, 23, 8));
  eyes(g, -44, 4);
  // A red bandana with its knot and tails behind.
  outlined(g, fade(g, 0, -60, 0, -46, '#e0402a', '#9c1f12'), () => {
    g.moveTo(-10, -47);
    g.quadraticCurveTo(-11, -59, 3, -59);
    g.quadraticCurveTo(15, -59, 14.4, -47);
    g.quadraticCurveTo(2, -51, -10, -47);
    g.closePath();
  });
  for (const [x, y] of [[-3, -54.6], [2.6, -56], [8, -54.6], [3, -52.4]]) spot(g, '#fff1e0', x, y, 0.75);
  const flap = Math.sin(o.t * 0.014) * 2 + clamp(Math.abs(o.vx) * 0.5, 0, 7);
  outlined(g, '#b92a18', () => {
    g.moveTo(-10, -50);
    g.lineTo(-20 - flap, -54 - flap * 0.3);
    g.lineTo(-18 - flap, -48);
    g.lineTo(-23 - flap, -44 + flap * 0.2);
    g.lineTo(-10, -46);
    g.closePath();
  }, 1.6);
  outlined(g, '#c98a5c', () => g.arc(-8.6, -42, 2.4, 0, Math.PI * 2), 1.2);
  spot(g, GOLD, -9.4, -39.8, 0.9);
  g.restore();
}

// ---------- Dextar: a blade magician in a long coat, with knives across his chest ----------

export function drawKnife(g, size = 1, bright = false) {
  g.save();
  g.scale(size, size);
  // Blade, double-edged with a dark fuller.
  outlined(g, fade(g, 0, -5, 0, 5, '#ffffff', bright ? '#ffd9d9' : '#c9d0da', '#7d8794'), () => {
    g.moveTo(-3, -4.2);
    g.quadraticCurveTo(14, -6.4, 30, 0);
    g.quadraticCurveTo(14, 6.4, -3, 4.2);
    g.closePath();
  }, 1.8);
  line(g, 'rgba(30,34,44,.75)', 1, 0, 0, 20, 0);
  // Crossguard, grip and a ruby in the pommel.
  outlined(g, fade(g, 0, -8, 0, 8, '#fff1b8', '#b9771a'), () => g.roundRect(-6.4, -8, 4, 16, 1.6), 1.5);
  outlined(g, '#5a1020', () => g.roundRect(-16, -2.6, 10, 5.2, 1.6), 1.4);
  outlined(g, '#ff4a5e', () => g.arc(-18, 0, 3, 0, Math.PI * 2), 1.3);
  g.restore();
}

function dextar(g, o, bob, swing, air) {
  const marked = o.skin;
  const stream = clamp(Math.abs(o.vx) * 0.9, 0, 11);
  const wave = Math.sin(o.t * 0.01) * 1.6;
  g.save();
  g.translate(0, bob);

  // The tails of his coat fly out behind, showing a crimson lining.
  outlined(g, fade(g, -4, -24, -20, 0, '#c81e36', '#5a0f1e'), () => {
    g.moveTo(-7, -26);
    g.quadraticCurveTo(-14 - stream * 0.5, -14, -19 - stream, -3 + wave);
    g.lineTo(-12 - stream * 0.5, -6);
    g.lineTo(-8 - stream * 0.3, -1 + wave);
    g.quadraticCurveTo(-5, -9, -3, -20);
    g.closePath();
  }, 2);
  // A big dagger on his hip.
  g.save();
  g.translate(-9, -21);
  g.rotate(1.75);
  drawKnife(g, 0.56);
  g.restore();

  // Slim dark trousers and pointed boots.
  const lift = air ? 3 : 0;
  for (const [x, step, up] of [[-3.6, swing * 0.8, lift], [4, -swing * 0.8, 0]]) {
    limb(g, fade(g, 0, -16, 0, 0, '#4e5166', '#2a2c38'), 4.6, x, -13, x + step, -3 - up);
    outlined(g, '#121318', () => {
      g.moveTo(x + step - 3.4, -5 - up);
      g.lineTo(x + step + 2, -5 - up);
      g.lineTo(x + step + 7.4, -1 - up);
      g.lineTo(x + step + 5, -0.2 - up);
      g.lineTo(x + step - 3.4, -0.2 - up);
      g.closePath();
    }, 1.4);
  }

  // The far sleeve.
  limb(g, '#3a3c4e', 4.4, -7, -29, -11, -21, -9, -15);
  outlined(g, '#f5f1e8', () => g.arc(-9, -14, 2, 0, Math.PI * 2), 1.2);

  // Silver waistcoat under an open black coat, narrow at the waist.
  outlined(g, fade(g, 0, -34, 0, -10, '#d8dce4', '#8a90a0'), () => {
    g.moveTo(-7, -32);
    g.lineTo(7, -32);
    g.lineTo(6, -11);
    g.lineTo(-6, -11);
    g.closePath();
  }, 2);
  for (const y of [-24, -20, -16]) spot(g, '#3a3d4c', 0.6, y, 0.8);
  outlined(g, fade(g, 0, -34, 0, -6, '#50536a', '#23242f'), () => {
    g.moveTo(-8, -32.6);
    g.lineTo(-2.6, -32.6);
    g.lineTo(-2, -22);
    g.lineTo(-3, -6);
    g.lineTo(-9.6, -9);
    g.closePath();
  }, 2);
  outlined(g, fade(g, 0, -34, 0, -6, '#50536a', '#23242f'), () => {
    g.moveTo(8, -32.6);
    g.lineTo(3.6, -32.6);
    g.lineTo(3.6, -22);
    g.lineTo(4.6, -7);
    g.lineTo(9.6, -9);
    g.closePath();
  }, 2);
  // Crimson lapels, and an ace in the pocket.
  line(g, '#c81e36', 1.3, -3, -32, -2.4, -22);
  line(g, '#c81e36', 1.3, 3.8, -32, 3.8, -22);
  g.save();
  g.translate(6.8, -18);
  g.rotate(0.12);
  outlined(g, '#fffdf4', () => g.roundRect(-1.8, -6.4, 4, 5.6, 0.8), 0.9);
  spot(g, '#c81e36', 0.2, -3.8, 0.9);
  g.restore();
  // A bandolier of knives across his chest.
  line(g, '#5c3417', 2.2, -7, -30, 7, -13);
  for (const [x, y] of [[-3.6, -26], [0.6, -21], [4.4, -16.4]]) {
    g.save();
    g.translate(x, y);
    g.rotate(-1.2);
    outlined(g, '#e4e9f0', () => {
      g.moveTo(-1, -1.4);
      g.lineTo(5.4, 0);
      g.lineTo(-1, 1.4);
      g.closePath();
    }, 0.8);
    g.restore();
  }
  outlined(g, o.color, () => g.roundRect(-8, -13.6, 16, 3.6, 1.4), 1.7);
  outlined(g, GOLD, () => g.roundRect(-1.8, -14.2, 4.2, 4.8, 1), 1.1);

  // The arm that holds the gun, with a white cuff.
  limb(g, '#50536a', 4.4, 7, -29, 11, -22, 7, -17);
  outlined(g, '#f5f1e8', () => g.roundRect(7, -20.4, 5.2, 3.6, 1), 1.2);

  // A crimson cravat and a long pale face with a pointed chin.
  outlined(g, '#a81a30', () => {
    g.moveTo(-3.6, -32);
    g.lineTo(4.4, -32);
    g.lineTo(2.2, -27);
    g.lineTo(0.4, -24.6);
    g.lineTo(-1.6, -27);
    g.closePath();
  }, 1.4);
  outlined(g, '#e6cbb6', () => g.roundRect(-2.4, -35, 6.4, 4, 2), 1.3);
  outlined(g, fade(g, -8, -50, 10, -30, '#fbe7d8', '#e0bda3'), () => {
    g.moveTo(-9, -42);
    g.quadraticCurveTo(-9, -50, 1.5, -50.4);
    g.quadraticCurveTo(11.6, -50.4, 11.6, -41);
    g.quadraticCurveTo(11.4, -35, 7.6, -31.4);
    g.quadraticCurveTo(4.6, -28.4, 3, -28.4);
    g.quadraticCurveTo(0.6, -29, -2.6, -32);
    g.quadraticCurveTo(-8.6, -36, -9, -42);
    g.closePath();
  });
  eyes(g, -42);

  // Black hair swept back into points, with one white streak.
  outlined(g, fade(g, 0, -60, 0, -40, '#2c2f3e', '#0c0d13'), () => {
    g.moveTo(-10, -37);
    g.quadraticCurveTo(-14, -42, -18, -41);
    g.quadraticCurveTo(-14, -46, -18, -50);
    g.quadraticCurveTo(-13, -50, -12.6, -55);
    g.quadraticCurveTo(-7, -53, -4, -59);
    g.quadraticCurveTo(0, -55, 6, -58);
    g.quadraticCurveTo(13, -55, 13.4, -45);
    g.quadraticCurveTo(10, -48.6, 5.6, -48);
    g.lineTo(2.4, -44.6);
    g.lineTo(1, -47.6);
    g.quadraticCurveTo(-5, -46, -5, -36);
    g.quadraticCurveTo(-8, -35, -10, -37);
    g.closePath();
  }, 2);
  line(g, '#f5f1e8', 1.8, 3, -49.8, -3, -52, -10, -49);
  line(g, 'rgba(140,150,190,.5)', 0.9, -2, -47.6, -10, -44.6);

  // With a mark on someone, his knives lift off and hang in the air behind him.
  if (marked) {
    for (const [x, y, a] of [[-27, -44, -0.4], [-30, -28, 0.1], [-26, -13, 0.5]]) {
      g.save();
      g.translate(x, y + wave);
      g.rotate(a);
      drawKnife(g, 0.46, true);
      g.restore();
    }
  }
  g.restore();
}

// ---------- VI: tall, slim and white-haired, and everything near her floats ----------

function vi(g, o, bob, swing, air) {
  const power = o.skin;
  const flow = Math.sin(o.t * 0.005);
  const lift = power ? 1 : 0;
  g.save();
  g.translate(0, bob);

  // Long white hair falling to her waist. When she reaches out with her mind it rises and spreads.
  outlined(g, fade(g, 6, -60, -14, power ? -72 : -12, '#ffffff', '#e7e4f7', '#b6a8e2'), () => {
    g.moveTo(9, -52);
    if (power) {
      g.bezierCurveTo(2, -63, -13, -62, -14, -50);
      g.quadraticCurveTo(-13, -42, -7, -38);
    } else {
      g.bezierCurveTo(2, -63, -13, -62, -15, -48);
      g.bezierCurveTo(-16, -38, -16 + flow, -28, -19 + flow * 2, -15);
      g.quadraticCurveTo(-15 + flow, -15, -13 + flow, -19);
      g.quadraticCurveTo(-12 + flow, -14, -8, -12);
      g.quadraticCurveTo(-7, -20, -6, -28);
    }
    g.lineTo(-5, -40);
    g.closePath();
  }, 2);
  if (power) {
    const white = fade(g, 0, -40, -30, -76, '#c4b8e8', '#ffffff');
    lock(g, white, -6, -56, -8, -68, -3 + flow, -77, 3.8);
    lock(g, white, -9, -53, -20, -63, -24, -76 + flow, 4);
    lock(g, white, -11, -47, -26, -54, -38, -69 + flow, 4.2);
    lock(g, white, -9, -42, -28, -42, -44, -53 + flow, 3.8);
  } else {
    g.strokeStyle = 'rgba(126,104,196,.55)';
    g.lineWidth = 1;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-10, -50);
    g.quadraticCurveTo(-13, -38, -15 + flow, -21);
    g.moveTo(-7, -46);
    g.quadraticCurveTo(-10, -34, -10 + flow, -17);
    g.stroke();
    g.lineCap = 'butt';
  }

  // Long, slim legs in thigh-high boots, with a bright line up the side.
  const up = air ? 3.4 : 0;
  const bootTone = fade(g, 0, -20, 0, 0, '#6a3cb4', '#2c1456');
  for (const [x, step, raise] of [[-3.2, swing * 0.85, up], [3.4, -swing * 0.85, 0]]) {
    limb(g, bootTone, 4.4, x, -19 - bob, x + step * 0.55, -10, x + step, -3 - raise);
    line(g, '#e6d0ff', 0.9, x + 1, -17 - bob, x + step * 0.55 + 1, -10, x + step + 1, -4 - raise);
    outlined(g, '#2c1456', () => {
      g.moveTo(x + step - 2.6, -4.6 - raise);
      g.lineTo(x + step + 1.6, -4.6 - raise);
      g.lineTo(x + step + 6, -0.6 - raise);
      g.lineTo(x + step + 1.2, -0.4 - raise);
      g.lineTo(x + step - 1.8, -0.4 - raise);
      g.closePath();
    }, 1.2);
  }

  // The far arm, slim, held out from her side.
  limb(g, '#f8e6da', 3, -5, -35, -9, -28, -13 - lift * 5, -22 - lift * 8);
  outlined(g, '#2a1248', () => g.roundRect(-11.2 - lift * 2, -28.4 - lift * 3, 4, 3, 1), 0.9);

  // A fitted violet bodysuit: narrow waist, soft curve at the hip.
  outlined(g, fade(g, 0, -38, 0, -14, '#8a4fe0', '#4a2296'), () => {
    g.moveTo(-5.6, -37.4);
    g.quadraticCurveTo(0, -39, 5.6, -37.4);
    g.bezierCurveTo(6.8, -32.6, 5, -29.6, 3.8, -27);
    g.bezierCurveTo(3.8, -24, 7, -21.6, 6.8, -17.6);
    g.quadraticCurveTo(0, -14.6, -6.8, -17.6);
    g.bezierCurveTo(-7, -21.6, -3.8, -24, -3.8, -27);
    g.bezierCurveTo(-5, -29.6, -6.8, -32.6, -5.6, -37.4);
    g.closePath();
  }, 2);
  // Bright seams that follow the shape of the suit.
  g.strokeStyle = '#d6b3ff';
  g.lineWidth = 0.9;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-3.4, -36.6);
  g.bezierCurveTo(-3.6, -31, -2.2, -28, -2.2, -26.6);
  g.moveTo(3.4, -36.6);
  g.bezierCurveTo(3.6, -31, 2.2, -28, 2.2, -26.6);
  g.stroke();
  g.lineCap = 'butt';
  // A pale cropped jacket over the shoulders, with a high collar.
  outlined(g, fade(g, 0, -40, 0, -30, '#ffffff', '#d4cdee'), () => {
    g.moveTo(-6.8, -38.4);
    g.quadraticCurveTo(-8.8, -35, -7.2, -30.6);
    g.lineTo(-3.8, -30);
    g.lineTo(-2.4, -36.6);
    g.lineTo(-6.8, -38.4);
    g.closePath();
  }, 1.6);
  outlined(g, fade(g, 0, -40, 0, -30, '#ffffff', '#d4cdee'), () => {
    g.moveTo(6.8, -38.4);
    g.quadraticCurveTo(8.8, -35, 7.2, -30.6);
    g.lineTo(3.8, -30);
    g.lineTo(2.4, -36.6);
    g.lineTo(6.8, -38.4);
    g.closePath();
  }, 1.6);
  // A thin belt in her team's colour at the hip, and an amethyst on the buckle.
  outlined(g, o.color, () => g.roundRect(-6.6, -22, 13.2, 2.6, 1), 1.4);
  outlined(g, '#c79cff', () => {
    g.moveTo(0, -23.4);
    g.lineTo(2, -20.7);
    g.lineTo(0, -18);
    g.lineTo(-2, -20.7);
    g.closePath();
  }, 1);

  // The arm that holds the gun, or reaches out when her power is on.
  limb(g, '#fff0e6', 3, 5.4, -35, 9, -27, 7 + lift * 3, -18 - lift * 3);
  outlined(g, '#2a1248', () => g.roundRect(6.8, -30.4, 4, 3, 1), 0.9);

  // A slim neck and a small, fine-boned face.
  outlined(g, '#f3dfd2', () => g.roundRect(-1.2, -41, 4.4, 4.6, 1.6), 1.2);
  outlined(g, fade(g, -7, -56, 9, -38, '#fff2e9', '#f2d6c6'), () => {
    g.moveTo(-7.6, -48);
    g.quadraticCurveTo(-7.6, -55.4, 1, -55.6);
    g.quadraticCurveTo(10, -55.4, 10, -47.4);
    g.quadraticCurveTo(9.8, -42.6, 5.2, -39.4);
    g.quadraticCurveTo(2.8, -37.8, 1, -38);
    g.quadraticCurveTo(-1.4, -38.4, -3, -40.4);
    g.quadraticCurveTo(-7.4, -43.6, -7.6, -48);
    g.closePath();
  }, 2);
  eyes(g, -48, 2);

  // White hair over the crown, parted to one side, with one long lock down the front.
  outlined(g, fade(g, -6, -60, 8, -44, '#ffffff', '#eeeaf9', '#c4b8e8'), () => {
    g.moveTo(-9.4, -42);
    g.bezierCurveTo(-13, -54, -5, -61, 2, -60.4);
    g.bezierCurveTo(10, -60, 13, -54, 11, -47);
    g.quadraticCurveTo(9.6, -52, 5.6, -53.6);
    g.quadraticCurveTo(1.6, -49.6, -3, -49.6);
    g.quadraticCurveTo(-5, -47, -5, -38);
    g.quadraticCurveTo(-8, -38, -9.4, -42);
    g.closePath();
  }, 2);
  line(g, 'rgba(126,104,196,.6)', 0.9, -5, -56, -2, -51.4);
  line(g, 'rgba(126,104,196,.6)', 0.9, 1, -58, 4.4, -54);
  outlined(g, fade(g, 0, -40, 0, -24, '#ffffff', '#c4b8e8'), () => {
    g.moveTo(-5.6, -44);
    g.quadraticCurveTo(-8.4, -35, -6, -26);
    g.quadraticCurveTo(-3.4, -32, -3.4, -41);
    g.closePath();
  }, 1.3);
  // A gold circlet with an amethyst.
  line(g, GOLD, 1.3, -8.4, -51, 1.6, -54.6, 10.6, -51.6);
  outlined(g, '#a860ff', () => {
    g.moveTo(1.6, -57.6);
    g.lineTo(3.8, -54.6);
    g.lineTo(1.6, -51.6);
    g.lineTo(-0.6, -54.6);
    g.closePath();
  }, 1);

  // Her power: light gathered in both hands, and small stones lifted around her.
  if (power) {
    for (const [x, y] of [[-18, -30], [10, -21]]) {
      spot(g, 'rgba(190,120,255,.35)', x, y, 8);
      outlined(g, '#e6c9ff', () => g.arc(x, y, 3.6, 0, Math.PI * 2), 1.2);
      spot(g, '#fff', x - 0.8, y - 0.8, 1.2);
    }
    for (const [x, y, r] of [[-30, -18, 3], [18, -46, 2.6], [24, -28, 2.2], [-22, -6, 2.4]]) {
      outlined(g, '#6a4fa0', () => {
        g.moveTo(x - r, y);
        g.lineTo(x - r * 0.3, y - r);
        g.lineTo(x + r, y - r * 0.3);
        g.lineTo(x + r * 0.5, y + r);
        g.closePath();
      }, 1);
    }
  }
  g.restore();
}

// ---------- Mae the Canopy: a kunoichi (Adrian, Nov 15: look D from https://claude.ai/artifact/S545vSP1oT3nFEjcPqCG56, red bow, option 1) ----------
// Red hair in a high plait tied with a red bow, a black wrap crop top, bare waist, a red obi, shorts, a kunai on the thigh, arm guards,
// shin wraps, a scarf in her team's colour. The shared pistol in her hand; her wagasa slung on her back like a sword.

const BAMBOO = '#c9a46a';

// A grip bound like a sword hilt: black cord crossing over pale ray skin, a gold cap and a gold collar. From y0 down to y1 (y1 > y0).
function hilt(g, y0, y1) {
  outlined(g, '#efe6d2', () => g.roundRect(-2.4, y0, 4.8, y1 - y0, 1.2), 1.3);
  g.fillStyle = '#16121a';
  for (let y = y0 + 0.6; y < y1 - 1.4; y += 2.8) {
    g.beginPath();
    g.moveTo(-2.4, y);
    g.lineTo(0, y + 1.4);
    g.lineTo(2.4, y);
    g.lineTo(2.4, y + 1.4);
    g.lineTo(0, y + 2.8);
    g.lineTo(-2.4, y + 1.4);
    g.closePath();
    g.fill();
  }
  outlined(g, fade(g, -3, 0, 3, 0, '#ffe9a0', '#b8862a'), () => g.roundRect(-2.8, y1 - 0.6, 5.6, 2.4, 1), 1);
  outlined(g, fade(g, -4, 0, 4, 0, '#ffe9a0', '#b8862a'), () => g.roundRect(-3.8, y0 - 1.8, 7.6, 2, 0.8), 1);
}

// The wagasa folded: origin at the grip's gold cap, the tip up (-y). The paper closes into a long pleated bundle, black with the red
// ring showing across the pleats, a lacquer cap and a red hanging cord at the top.
function wagasaShut(g) {
  hilt(g, -12, 0);
  limb(g, BAMBOO, 1.8, 0, -13.8, 0, -16);
  const bundle = () => {
    g.moveTo(-2.4, -15.4);
    g.bezierCurveTo(-4.4, -26, -4.6, -40, -2.6, -48.6);
    g.lineTo(2.6, -48.6);
    g.bezierCurveTo(4.6, -40, 4.4, -26, 2.4, -15.4);
    g.closePath();
  };
  outlined(g, fade(g, -5, 0, 5, 0, '#4a4248', '#1c181c', '#0a080a'), bundle, 1.6);
  g.save();
  g.beginPath();
  bundle();
  g.clip();
  g.fillStyle = '#c22e36';
  g.fillRect(-6, -40, 12, 4.2);
  g.fillStyle = '#efe4d2';
  g.fillRect(-6, -35.8, 12, 0.9);
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,.6)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (const k of [-1.6, 0, 1.6]) {
    g.moveTo(k * 0.7, -16);
    g.bezierCurveTo(k * 1.6, -26, k * 1.7, -40, k * 0.9, -48);
  }
  g.stroke();
  line(g, 'rgba(255,255,255,.18)', 0.9, -2.2, -20, -3, -42);
  outlined(g, '#16121a', () => {
    g.moveTo(-2.8, -48.4);
    g.lineTo(2.8, -48.4);
    g.lineTo(1.4, -53);
    g.lineTo(-1.4, -53);
    g.closePath();
  }, 1.1);
  line(g, GOLD, 0.8, -2.4, -49.6, 2.4, -49.6);
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.beginPath();
  g.ellipse(0, -55.4, 1.8, 2.6, 0, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#c22e36';
  g.lineWidth = 1;
  g.stroke();
}

// The wagasa open, stood in the floor (origin at the foot): a shallow cone of black oiled paper on sixteen bamboo ribs, a wide red ring,
// seen a little from below so the ribs and the bound threads at the runner show. The grip is in the floor up to its collar.
const WAGASA = { R: 40, rim: -50, apex: -76, N: 16 };
function wagasaOpen(g) {
  const { R, rim, apex, N } = WAGASA;
  const rx = (i) => -R + (2 * R * i) / N;
  const ry = (x) => rim + ((x * x) / (R * R)) * 1.6;
  limb(g, fade(g, -2, 0, 2, 0, '#e2c08a', '#9a7444'), 2.4, 0, -12, 0, -60);
  for (const y of [-22, -36]) line(g, 'rgba(90,60,30,.8)', 1, -1.6, y, 1.6, y);
  hilt(g, -12, 0);
  // The underside: dark paper, every rib running in to the runner, the runner bound in red and gold thread.
  const scallops = () => {
    for (let i = 1; i <= N; i++) g.quadraticCurveTo((rx(i - 1) + rx(i)) / 2, ry((rx(i - 1) + rx(i)) / 2) - 1.4, rx(i), ry(rx(i)));
  };
  outlined(g, fade(g, 0, rim - 2, 0, rim + 8, '#3a1a1c', '#120808'), () => {
    g.moveTo(rx(0), ry(rx(0)));
    scallops();
    g.quadraticCurveTo(0, rim + 9, rx(0), ry(rx(0)));
    g.closePath();
  }, 1.6);
  g.strokeStyle = BAMBOO;
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    g.moveTo(rx(i), ry(rx(i)));
    g.lineTo(0, rim + 6);
  }
  g.stroke();
  outlined(g, '#c22e36', () => g.roundRect(-2.4, rim + 4, 4.8, 4, 1), 0.8);
  line(g, GOLD, 0.8, -2.2, rim + 5.4, 2.2, rim + 5.4);
  line(g, '#1a8a7a', 0.8, -2.2, rim + 6.8, 2.2, rim + 6.8);
  // The paper cone, scalloped between the ribs.
  const cone = () => {
    g.moveTo(rx(N), ry(rx(N)));
    g.quadraticCurveTo(R * 0.55, apex + 8, 0, apex);
    g.quadraticCurveTo(-R * 0.55, apex + 8, rx(0), ry(rx(0)));
    scallops();
    g.closePath();
  };
  outlined(g, fade(g, -R, apex, R, rim, '#4a4248', '#1c181c', '#0a080a'), cone, 2.2);
  g.save();
  g.beginPath();
  cone();
  g.clip();
  g.fillStyle = 'rgba(255,255,255,.05)';
  for (let i = 0; i < N; i += 2) {
    g.beginPath();
    g.moveTo(0, apex);
    g.lineTo(rx(i), ry(rx(i)));
    g.lineTo(rx(i + 1), ry(rx(i + 1)));
    g.closePath();
    g.fill();
  }
  g.strokeStyle = fade(g, -R, 0, R, 0, '#e0444a', '#c22e36', '#7e1420');
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(-R, -56);
  g.quadraticCurveTo(0, -66.4, R, -56);
  g.stroke();
  g.strokeStyle = '#efe4d2';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(-R, -52.2);
  g.quadraticCurveTo(0, -62.6, R, -52.2);
  g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.45)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = 1; i < N; i++) {
    g.moveTo(rx(i) * 0.12, apex + 2);
    g.lineTo(rx(i), ry(rx(i)));
  }
  g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.22)';
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-6, apex + 4);
  g.quadraticCurveTo(-18, apex + 9, -28, apex + 18);
  g.stroke();
  g.lineCap = 'butt';
  g.restore();
  for (let i = 0; i <= N; i++) spot(g, BAMBOO, rx(i), ry(rx(i)) + 0.4, 0.9);
  outlined(g, '#16121a', () => {
    g.moveTo(-5.4, apex + 3);
    g.lineTo(5.4, apex + 3);
    g.lineTo(2.2, apex - 3);
    g.lineTo(-2.2, apex - 3);
    g.closePath();
  }, 1.2);
  line(g, GOLD, 1, -4.4, apex + 1.4, 4.4, apex + 1.4);
}

// Her umbrella, open and stood in the ground (origin at its foot), or folded (origin at the grip, tip up) for the throw and the films.
// No team colour on it (the old tassel read as a blue stick end).
export function drawBrolly(g, color, open) {
  if (open) wagasaOpen(g);
  else wagasaShut(g);
}

// Mae, reworked on the Sniper's body (mae.js, her own look kept, Nov 15). Portraits and films; fights stamp her in stampHero.
function mae(g, o, bob, swing, air) {
  maeBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// The Illusionist (Euan), reworked on the Sniper's body (euan.js, Nov 15). Portraits and films; fights stamp him in stampHero.
function illusionist(g, o, bob, swing, air) {
  euanBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// Rods, reworked on the Sniper's body (rods.js, his own look kept, Nov 15). Portraits and films; fights stamp him in stampHero.
function angler(g, o, bob, swing, air) {
  rodsBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// William, reworked on the Sniper's body (william.js, his own look kept, Nov 15). Portraits and films; fights stamp him in stampHero.
function handler(g, o, bob, swing, air) {
  williamBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// Bourbon, reworked on the Sniper's body (moss.js, his own look kept, Nov 15). Portraits and films; fights stamp him in stampHero.
function bourbon(g, o, bob, swing, air) {
  mossBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

function rime(g, o, bob, swing, air) {
  const flow = Math.sin(o.t * 0.006);
  feet(g, fade(g, 0, -14, 0, 0, '#3a6480', '#1f3e54'), fade(g, 0, -6, 0, 0, '#ffffff', '#c8d8e4'), swing, air, 6.2, 4.6, -11, '#7a95a8');
  // Fur at the top of the boots.
  for (const [x, s, up] of [[-4.6, swing * 0.75, air ? 3 : 0], [4.6, -swing * 0.75, 0]]) outlined(g, '#f2f7fb', () => g.roundRect(x + s - 4.6, -8.4 - up, 9.2, 3.2, 1.6), 1.1);
  g.save();
  g.translate(0, bob);
  // A long dark braid over the shoulder, tied with ice beads.
  limb(g, fade(g, -10, -36, -18, -12, '#27505c', '#112e38'), 4, -8, -36, -15 + flow, -28, -17 + flow, -14);
  g.strokeStyle = 'rgba(160,220,235,.5)';
  g.lineWidth = 0.8;
  g.beginPath();
  for (const y of [-32, -27, -22, -18]) {
    g.moveTo(-18 + flow, y);
    g.lineTo(-13 + flow, y + 2);
  }
  g.stroke();
  outlined(g, '#9fe4f2', () => g.arc(-17 + flow, -11.6, 2.6, 0, Math.PI * 2), 1.2);
  limb(g, fade(g, 0, -30, 0, -14, '#56c0dc', '#2a8aa8'), 6, -10, -28, -14, -20, -12, -14);
  outlined(g, '#f2f7fb', () => g.arc(-12, -12.4, 3.2, 0, Math.PI * 2), 1.3);
  // A long frost-blue parka, or white while her storm rolls, with fur at the hem and down the front.
  outlined(g, o.skin ? fade(g, 0, -32, 0, -6, '#ffffff', '#c4e8f2') : fade(g, 0, -32, 0, -6, '#5ec8e4', '#2288a8'), () => {
    g.moveTo(-10, -32);
    g.quadraticCurveTo(0, -35, 10, -32);
    g.lineTo(15, -7);
    g.lineTo(-15, -7);
    g.closePath();
  });
  outlined(g, fade(g, 0, -12, 0, -4, '#ffffff', '#c8d8e4'), () => g.roundRect(-16.4, -11, 32.8, 6.4, 3), 1.7);
  outlined(g, '#f2f7fb', () => g.roundRect(-2, -32, 5, 22, 1.4), 1.1);
  g.strokeStyle = 'rgba(120,170,190,.7)';
  g.lineWidth = 0.7;
  g.beginPath();
  for (const y of [-29, -25, -21, -17, -13]) {
    g.moveTo(-1, y);
    g.lineTo(2, y);
  }
  g.stroke();
  // A snowflake stitched on the chest, and a compass on a cord.
  g.strokeStyle = '#ffffff';
  g.lineWidth = 1;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    g.moveTo(-6.6 + Math.cos(a) * 3.2, -24 + Math.sin(a) * 3.2);
    g.lineTo(-6.6 - Math.cos(a) * 3.2, -24 - Math.sin(a) * 3.2);
  }
  g.stroke();
  g.lineCap = 'butt';
  outlined(g, fade(g, 0, -28, 0, -20, '#fff1b8', '#b67c1e'), () => g.arc(7.4, -23.4, 2.8, 0, Math.PI * 2), 1.1);
  line(g, '#d8261c', 0.9, 7.4, -25.6, 7.4, -21.6);
  outlined(g, o.color, () => g.roundRect(-11.4, -19, 22.8, 3.8, 1.4), 1.6);
  limb(g, fade(g, 0, -30, 0, -14, '#6ad0ea', '#2a8aa8'), 6, 10, -28, 13, -21, 8, -17);
  outlined(g, '#f2f7fb', () => g.arc(7.2, -16.4, 3, 0, Math.PI * 2), 1.3);
  // A thick ring of fur around the face, shaggy at the edge.
  outlined(g, fade(g, 0, -55, 0, -24, '#ffffff', '#d4e0ea'), () => {
    for (let i = 0; i < 18; i++) {
      const a = (i * Math.PI) / 9;
      const r = i % 2 ? 16.4 : 14.6;
      g.lineTo(1.4 + Math.cos(a) * r, -39 + Math.sin(a) * r);
    }
    g.closePath();
  }, 2);
  outlined(g, fade(g, -8, -48, 8, -30, '#ffe6d0', '#f0c8a8'), () => g.arc(2, -39, 10.2, 0, Math.PI * 2), 1.8);
  // Her fringe, and snow goggles pushed up on the hood.
  outlined(g, fade(g, 0, -50, 0, -42, '#27505c', '#112e38'), () => {
    g.moveTo(-8.2, -40);
    g.quadraticCurveTo(-7, -50, 2, -49.6);
    g.quadraticCurveTo(11, -50, 12, -41);
    g.quadraticCurveTo(7, -46, 3, -45);
    g.quadraticCurveTo(-3, -44.6, -8.2, -40);
    g.closePath();
  }, 1.4);
  eyes(g, -41, 3.4);
  outlined(g, fade(g, 0, -56, 0, -50, '#9df0ff', '#2fb4dc'), () => g.roundRect(-5, -55, 14, 5, 2.2), 1.5);
  line(g, 'rgba(255,255,255,.8)', 0.9, -3, -51.4, -1, -54);
  // A crystal on the hood. It goes when the storm starts.
  if (!o.skin) {
    outlined(g, fade(g, -3, -64, 5, -54, '#e6fbff', '#6fcce4'), () => {
      g.moveTo(2, -69);
      g.lineTo(7, -60);
      g.lineTo(2, -55);
      g.lineTo(-3, -60);
      g.closePath();
    }, 1.6);
    line(g, 'rgba(255,255,255,.9)', 0.9, 1, -65, -1, -60.4);
  } else {
    for (const [x, y, r] of [[-22, -50, 3], [22, -44, 2.4], [-26, -30, 2.2], [24, -20, 2.6]]) star(g, x, y, r, '#e6fbff');
  }
  g.restore();
}

function tether(g, o, bob, swing, air) {
  // A spider-themed climber of our own: blue hood and plated mask with eight small eyes, red legs and harness.
  // Spider legs unfold from the back while the skill is showing.
  g.save();
  g.translate(0, bob);
  if (o.skin) {
    for (const dir of [-1, 1]) {
      for (const [kx, ky, fx, fy] of [[-24, -46, -33, -30], [-29, -33, -38, -14], [-22, -18, -30, -2], [-17, -50, -30, -58]]) {
        limb(g, fade(g, 0, -60, 0, 0, '#ff4a3a', '#8a1812'), 2, -8, -24, kx, ky, fx, fy);
        outlined(g, '#16296b', () => g.arc(kx, ky, 1.8, 0, Math.PI * 2), 1);
      }
      if (dir < 0) break;
    }
  }
  // A pack on his back holding spools of web.
  outlined(g, fade(g, -18, -30, -8, -12, '#2a4aaa', '#142260'), () => g.roundRect(-18, -30, 10, 18, 3), 1.7);
  outlined(g, '#f6f3ea', () => g.arc(-13, -25, 3, 0, Math.PI * 2), 1.1);
  outlined(g, '#f6f3ea', () => g.arc(-13, -17.4, 3, 0, Math.PI * 2), 1.1);
  spot(g, '#b3261e', -13, -25, 1);
  spot(g, '#b3261e', -13, -17.4, 1);
  g.restore();
  // Red legs with blue armour at the shin.
  feet(g, fade(g, 0, -14, 0, 0, '#e03a2e', '#a01c14'), fade(g, 0, -6, 0, 0, '#2546a8', '#101a3d'), swing, air, 5.6, 4.4, -12, '#0a0f26');
  for (const [x, s, up] of [[-4.4, swing * 0.55, air ? 2 : 0], [4.4, -swing * 0.55, 0]]) outlined(g, '#1d3a8f', () => g.roundRect(x + s - 2.8, -9.8 - up, 5.6, 4, 1), 1);
  g.save();
  g.translate(0, bob);
  limb(g, fade(g, 0, -30, 0, -14, '#2a4aaa', '#16296b'), 4.4, -8, -29, -12, -21, -10, -15);
  outlined(g, '#b3261e', () => g.arc(-10, -13.6, 2.3, 0, Math.PI * 2), 1.2);
  // A blue plated suit, with red harness straps crossing the chest and a gold spider clasp.
  outlined(g, fade(g, -10, -33, 10, -9, '#3158c8', '#14236a'), () => {
    g.moveTo(-10, -32);
    g.quadraticCurveTo(0, -35, 10, -32);
    g.quadraticCurveTo(11, -20, 8.6, -9);
    g.lineTo(-8.6, -9);
    g.quadraticCurveTo(-11, -20, -10, -32);
    g.closePath();
  });
  for (const [x, y, w] of [[-7, -19, 6], [1.4, -19, 6]]) outlined(g, '#2546a8', () => g.roundRect(x, y, w, 5, 1), 0.9);
  outlined(g, '#2546a8', () => g.roundRect(-3, -13.6, 6.6, 3.4, 0.8), 0.8);
  limb(g, fade(g, 0, -32, 0, -14, '#ff4a3a', '#a01c14'), 2.2, -8, -31, 7, -15);
  limb(g, fade(g, 0, -32, 0, -14, '#ff4a3a', '#a01c14'), 2.2, 8, -31, -7, -15);
  outlined(g, fade(g, 0, -26, 0, -18, '#fff1b8', '#b67c1e'), () => g.arc(0.2, -23, 3, 0, Math.PI * 2), 1.2);
  spot(g, INK, 0.2, -23, 1.2);
  outlined(g, o.color, () => g.roundRect(-9, -13, 18, 3.4, 1.2), 1.5);
  // The near arm, with a spinner on the wrist.
  limb(g, fade(g, 0, -30, 0, -14, '#3158c8', '#16296b'), 4.4, 8, -29, 11, -22, 8, -17.6);
  outlined(g, fade(g, 0, -23, 0, -18, '#ff4a3a', '#a01c14'), () => g.roundRect(8, -22.6, 6, 4.4, 1.2), 1.1);
  outlined(g, '#b3261e', () => g.arc(7.4, -16.6, 2.5, 0, Math.PI * 2), 1.2);
  // Blue hood, a red seam round the face, and a plated mask with eight eyes.
  outlined(g, fade(g, -11, -54, 12, -28, '#2546a8', '#101d55'), () => g.arc(1.4, -39, 13.8, 0, Math.PI * 2));
  g.strokeStyle = fade(g, 0, -52, 0, -30, '#ff4a3a', '#a01c14');
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(1.4, -39, 10.8, Math.PI * 0.85, Math.PI * 1.65);
  g.stroke();
  line(g, 'rgba(180,200,255,.5)', 1.1, -6, -48, -2, -50.6);
  outlined(g, fade(g, 0, -46, 0, -31, '#1b2452', '#050818'), () => g.roundRect(-2.8, -46.4, 17, 15, 6), 1.7);
  line(g, 'rgba(120,150,230,.7)', 1, 5.6, -46, 5.6, -43);
  line(g, 'rgba(120,150,230,.45)', 0.9, -1, -37, 2, -33);
  line(g, 'rgba(120,150,230,.45)', 0.9, 12.4, -37, 9.4, -33);
  g.fillStyle = '#ffc93f';
  // Eight eyes, laid out the way a jumping spider's are: two big ones in the middle.
  for (const [x, y, r] of [[3.4, -40.4, 2.7], [9, -40.4, 2.7], [0.1, -42.4, 1.1], [12.3, -42.4, 1.1], [-0.1, -38.1, 1], [12.5, -38.1, 1], [4.7, -35.9, 0.9], [7.7, -35.9, 0.9]]) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  spot(g, '#fff', 2.6, -41.4, 0.7);
  spot(g, '#fff', 8.2, -41.4, 0.7);
  g.restore();
}

// Shade, reworked on the Sniper's body (shade.js, her own look kept, Nov 15). Portraits and films; fights stamp her in stampHero.
function shade(g, o, bob, swing, air) {
  shadeBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// A road's guard, not a hero you can pick: a plain villager in a wool cap and patched coat, keeping watch.
function lookout(g, o, bob, swing, air) {
  feet(g, fade(g, 0, -14, 0, 0, '#4d4638', '#2b261c'), '#1f1a12', swing, air, 5.4, 4.4, -12, '#0e0b07');
  g.save();
  g.translate(0, bob);
  farArm(g, fade(g, 0, -30, 0, -14, '#6d6450', '#494232'), '#d9ad85');
  outlined(g, fade(g, 0, -33, 0, -8, '#7a7059', '#4b4433'), () => {
    g.moveTo(-10.2, -32);
    g.quadraticCurveTo(0, -35, 10.2, -32);
    g.quadraticCurveTo(11.4, -20, 10.6, -8);
    g.lineTo(-10.6, -8);
    g.quadraticCurveTo(-11.4, -20, -10.2, -32);
    g.closePath();
  });
  // A patch on the coat, and a sash in their team's colour.
  outlined(g, '#a39468', () => g.roundRect(-8, -20, 5.4, 5.4, 0.8), 1);
  line(g, '#3a3426', 0.8, -8, -17.6, -2.6, -17.6);
  line(g, o.color, 3, -9, -30, 8, -13);
  outlined(g, '#2c2214', () => g.roundRect(-10.8, -12, 21.6, 3.4, 1.2), 1.4);
  nearArm(g, fade(g, 0, -30, 0, -14, '#7a7059', '#544c3a'), '#d9ad85');
  headShape(g, '#f0c8a0', '#d3a077');
  eyes(g, -42);
  // A wool cap with a turned-up edge.
  outlined(g, fade(g, -10, -58, 10, -46, '#8a4a2c', '#552a16'), () => {
    g.moveTo(-10.4, -45.6);
    g.quadraticCurveTo(-11, -59, 1.5, -59);
    g.quadraticCurveTo(13, -59, 13, -45.6);
    g.closePath();
  });
  outlined(g, '#a8643e', () => g.roundRect(-11, -48.4, 24.6, 4.6, 1.8), 1.3);
  g.restore();
}

// Kalpe's masked men, on the Sniper's body (kalpe.js, Nov 15).
function masked(g, o, bob, swing, air) {
  kalpeBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun, true);
}

// ---------- Mae's fan guards (Area 17; Adrian, Nov 8: girl soldiers with war fans, still a pistol) ----------
// Mine, unconfirmed: the whole look. Her red under black lacquer armour, her cream collar, a hair bun with a gold pin, a headband with a gold
// plate, the sash in team colour. The open war fan rests on the far shoulder; `skin` raises it overhead (the formation in her entrance).

// An open war fan: black leaf with gold ribs and rim, a red disc, its pivot at (x, y), opening toward angle a. A smaller `spread` is a fan half shut.
export function warFan(g, x, y, a, r, spread = 1.05) {
  outlined(g, fade(g, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, '#3a322c', '#0c0a09'), () => {
    g.moveTo(x, y);
    g.arc(x, y, r, a - spread, a + spread);
    g.closePath();
  }, 1.5);
  g.fillStyle = '#b02c36';
  g.beginPath();
  g.arc(x + Math.cos(a) * r * 0.64, y + Math.sin(a) * r * 0.64, r * 0.2, 0, Math.PI * 2);
  g.fill();
  for (let k = -3; k <= 3; k++) {
    const b = a + (k * spread) / 3.4;
    line(g, 'rgba(255,211,92,.55)', 0.7, x + Math.cos(b) * 2, y + Math.sin(b) * 2, x + Math.cos(b) * (r - 1.5), y + Math.sin(b) * (r - 1.5));
  }
  g.strokeStyle = GOLD;
  g.lineWidth = 1.1;
  g.beginPath();
  g.arc(x, y, r - 1.3, a - spread + 0.04, a + spread - 0.04);
  g.stroke();
  outlined(g, GOLD, () => g.arc(x, y, 1.5, 0, Math.PI * 2), 0.8);
}

// On the Sniper's body like Mae (mae.js, Nov 15).
function fanGuard(g, o, bob, swing, air) {
  guardBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// ---------- Area 15's townsfolk: they don't trade, they just keep the town lit ----------

// robe: the shaded fill. hair: what's on the head. A kid is smaller. Mine, all of it.
const FOLK = {
  noodle: { robe: ['#e6dfcc', '#a69c84'], sash: '#3c3a36', hair: 'band', apron: '#2e3440' },
  fish: { robe: ['#4b5d6e', '#2a3542'], sash: '#c9a25e', hair: 'cloth', apron: '#6b5a3e' },
  lantern: { robe: ['#6e5a3e', '#3e3122'], sash: '#d8c08a', hair: 'bun' },
  tea: { robe: ['#5c3a32', '#331d18'], sash: '#d8b860', hair: 'pin', long: true },
  dye: { robe: ['#33928a', '#14484a'], sash: '#e6dfcc', hair: 'cloth' },
  sweets: { robe: ['#d8687e', '#7a2c3c'], sash: '#f2e6c6', hair: 'band' },
  pottery: { robe: ['#7a6656', '#45382c'], sash: '#a8643e', hair: 'bald' },
  blade: { robe: ['#34312e', '#161513'], sash: '#c9a25e', hair: 'knot' },
  bath: { robe: ['#c8c0ac', '#8c836e'], sash: '#4b5d6e', hair: 'cloth' },
  kid: { robe: ['#e27c36', '#8a4216'], sash: '#e6dfcc', hair: 'kid', small: true },
  // Area 15's crowd (Nov 8, mine): stall keepers, passers-by, kids. They don't talk.
  griller: { robe: ['#5a4a3a', '#2e241a'], sash: '#c9a25e', hair: 'band', apron: '#2a2a2e' },
  fruit: { robe: ['#6a7a56', '#3a4630'], sash: '#e6dfcc', hair: 'cloth' },
  toyman: { robe: ['#e0aa38', '#8e6414'], sash: '#3a62aa', hair: 'knot' },
  scoop: { robe: ['#5a9ad0', '#2a5a86'], sash: '#e6dfcc', hair: 'band' },
  masker: { robe: ['#34312e', '#161513'], sash: '#a8643e', hair: 'bald' },
  fortune: { robe: ['#c45a72', '#6e2a3a'], sash: '#d8b860', hair: 'bun', long: true },
  porter: { robe: ['#3a5c9c', '#1a2c58'], sash: '#f2e6c6', hair: 'cloth' },
  elder: { robe: ['#5e584b', '#2e2a24'], sash: '#c9a25e', hair: 'bald', long: true },
  monk: { robe: ['#2a2826', '#0e0d0c'], sash: '#c9a25e', hair: 'shaved', long: true },
  musician: { robe: ['#2f4766', '#18263a'], sash: '#d8c08a', hair: 'knot', long: true },
  fisher: { robe: ['#4b5d6e', '#2a3542'], sash: '#6b5a3e', hair: 'straw' },
  lady: { robe: ['#bc4430', '#6a1e14'], sash: '#ebb53c', hair: 'pin', long: true },
  kid2: { robe: ['#3a74c4', '#1a3a6a'], sash: '#ebb53c', hair: 'kid', small: true },
  kid3: { robe: ['#ebb53c', '#8e6414'], sash: '#c4442e', hair: 'bun', small: true },
  drunk: { robe: ['#c87034', '#6e3412'], sash: '#2e2a26', hair: 'band' },
  guest: { robe: ['#d8d0bc', '#9c947e'], sash: '#2f4766', hair: 'knot', long: true },
  mother: { robe: ['#2e8a82', '#14484a'], sash: '#f2c4cc', hair: 'bun', long: true },
  sweeper: { robe: ['#6e6658', '#3a352c'], sash: '#2e2a26', hair: 'bald' },
};

// What each one has in the near hand, in one of two frames. The hand sits about (8, -17).
function folkItem(g, k, fr) {
  const up = fr ? -3 : 0;
  if (k === 'noodle') {
    // A ladle, dipping and lifting.
    line(g, INK, 2.6, 8, -17 + up, 20, -26 + up * 2);
    line(g, '#b08a5a', 1.4, 8, -17 + up, 20, -26 + up * 2);
    outlined(g, '#9aa0a6', () => g.ellipse(21.4, -24.6 + up * 2, 3.6, 2.2, 0.4, 0, Math.PI * 2), 1.1);
  } else if (k === 'fish') {
    // A fish held up by the tail.
    g.save();
    g.translate(9, -18 + up);
    g.rotate(fr ? -0.25 : 0.1);
    outlined(g, fade(g, 0, 0, 0, 16, '#e0e6ea', '#7d8a96'), () => g.ellipse(1, 9, 3.4, 8, 0, 0, Math.PI * 2), 1.2);
    outlined(g, '#7d8a96', () => {
      g.moveTo(-2, 0);
      g.lineTo(4, 0);
      g.lineTo(1, 3);
      g.closePath();
    }, 1);
    g.fillStyle = INK;
    g.fillRect(1.4, 14.4, 1.4, 1.4);
    g.restore();
  } else if (k === 'lantern') {
    // A paper lantern in the far hand, a brush in the near one, painting it.
    outlined(g, fade(g, -16, 0, -4, 0, '#fff3cf', '#e2b45a'), () => g.ellipse(-11, -14, 6, 7.6, 0, 0, Math.PI * 2), 1.2);
    line(g, 'rgba(60,40,10,.6)', 0.8, -16, -16, -6, -16, -16, -12, -6, -12);
    outlined(g, '#2a2420', () => g.roundRect(-14, -22.6, 6, 1.8, 0.6), 0.8);
    line(g, INK, 2, 8, -17, 2 + up, -15 - up);
    line(g, '#c9a25e', 1, 8, -17, 2 + up, -15 - up);
  } else if (k === 'tea') {
    // A kettle, tipped to pour on the second frame.
    g.save();
    g.translate(11, -17);
    g.rotate(fr ? 0.6 : 0);
    outlined(g, fade(g, -5, -5, 5, 5, '#5a5248', '#24201c'), () => g.ellipse(0, 0, 5.6, 4.6, 0, 0, Math.PI * 2), 1.2);
    line(g, INK, 2.2, 4.6, -1, 9, -4);
    line(g, '#3a342e', 1.2, 4.6, -1, 9, -4);
    g.strokeStyle = INK;
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, -4.4, 3.4, Math.PI, 0);
    g.stroke();
    g.restore();
    if (fr) line(g, 'rgba(210,190,140,.75)', 1, 19.6, -18, 20.4, -8);
  } else if (k === 'dye') {
    // A length of fresh dark-blue cloth over the arm, swinging.
    outlined(g, fade(g, 0, -20, 0, 0, '#3d5d86', '#1a2c46'), () => {
      g.moveTo(5, -20);
      g.lineTo(12, -20);
      g.lineTo(13 + up, -1);
      g.lineTo(8 + up, 0);
      g.closePath();
    }, 1.2);
    line(g, 'rgba(230,224,204,.5)', 0.8, 7, -12, 12, -12);
  } else if (k === 'sweets' || k === 'griller') {
    // A round fan over the grill.
    g.save();
    g.translate(8, -17);
    g.rotate(fr ? -0.5 : 0.2);
    line(g, INK, 2, 0, 0, 0, -6);
    outlined(g, fade(g, -6, -14, 6, -4, '#f0e2bc', '#c9b07a'), () => g.ellipse(0, -11, 6.4, 6, 0, 0, Math.PI * 2), 1.2);
    line(g, 'rgba(120,80,30,.5)', 0.7, 0, -6, 0, -16, -4, -8, 4, -14);
    g.restore();
  } else if (k === 'pottery') {
    // A bowl held up in both hands, turned to the light.
    outlined(g, fade(g, 0, -26, 0, -18, '#c8a27a', '#7a5a3a'), () => {
      g.moveTo(-1, -25 + up);
      g.lineTo(13, -25 + up);
      g.quadraticCurveTo(12, -18 + up, 6, -18 + up);
      g.quadraticCurveTo(0, -18 + up, -1, -25 + up);
      g.closePath();
    }, 1.2);
    line(g, 'rgba(240,220,180,.6)', 0.8, 0, -24 + up, 12, -24 + up);
  } else if (k === 'blade') {
    // A bare blade across the hands and a cloth on it, polishing.
    line(g, INK, 3, -6, -16, 22, -20);
    line(g, fade(g, -6, 0, 22, 0, '#f4f6f8', '#9aa4b4'), 1.6, -6, -16, 22, -20);
    outlined(g, GOLD, () => g.roundRect(-8.6, -17.6, 3, 4, 0.8), 0.8);
    outlined(g, '#e6dfcc', () => g.roundRect(6 + up * 2, -21.4, 6, 5, 1.4), 1);
  } else if (k === 'bath' || k === 'sweeper') {
    // A broom, sweeping.
    line(g, INK, 2.6, 10, -26, 4 + up * 2, 0);
    line(g, '#b08a5a', 1.4, 10, -26, 4 + up * 2, 0);
    outlined(g, '#c8b278', () => {
      g.moveTo(1 + up * 2, -4);
      g.lineTo(8 + up * 2, -4);
      g.lineTo(10 + up * 2, 1);
      g.lineTo(-1 + up * 2, 1);
      g.closePath();
    }, 1.1);
  } else if (k === 'fruit') {
    // A ripe one held up to you.
    outlined(g, fade(g, 6, -26, 16, -14, '#f0c070', '#b07028'), () => g.arc(11, -20 + up, 4.6, 0, Math.PI * 2), 1.2);
    line(g, '#3a4630', 1.2, 11, -24.6 + up, 12.6, -27 + up);
  } else if (k === 'toyman' || k === 'kid2') {
    // A paper windmill on a stick.
    line(g, INK, 2, 8, -17, 10, -38);
    line(g, '#b08a5a', 1, 8, -17, 10, -38);
    g.save();
    g.translate(10, -38);
    g.rotate(fr ? 0.8 : 0);
    for (let n = 0; n < 4; n++) {
      g.rotate(Math.PI / 2);
      outlined(g, n % 2 ? '#e6dfcc' : '#3d5d86', () => {
        g.moveTo(0, 0);
        g.lineTo(7, -1);
        g.lineTo(5, -6);
        g.closePath();
      }, 0.9);
    }
    g.restore();
    outlined(g, GOLD, () => g.arc(10, -38, 1.4, 0, Math.PI * 2), 0.6);
  } else if (k === 'scoop') {
    // A paper scoop for the goldfish.
    line(g, INK, 2, 8, -17, 17 + up, -9);
    line(g, '#c8b48a', 1, 8, -17, 17 + up, -9);
    outlined(g, 'rgba(236,230,210,.55)', () => g.ellipse(20 + up, -8, 4.6, 3, 0.4, 0, Math.PI * 2), 1.1);
  } else if (k === 'masker') {
    // A plain mask with two eye holes, no face on it.
    outlined(g, fade(g, 6, -32, 18, -16, '#f2ece0', '#bfb59c'), () => g.ellipse(12, -24 + up, 6, 8, 0, 0, Math.PI * 2), 1.2);
    g.fillStyle = INK;
    g.fillRect(9, -27 + up, 2.4, 1.6);
    g.fillRect(13.6, -27 + up, 2.4, 1.6);
    line(g, GOLD, 0.8, 7, -30 + up, 17, -30 + up);
  } else if (k === 'fortune') {
    // A cylinder of fortune sticks, shaken.
    g.save();
    g.translate(10, -20);
    g.rotate(fr ? 0.35 : -0.15);
    for (const d of [-2, 0, 2]) line(g, '#d8c08a', 1, d, -6, d * 1.3, -12);
    outlined(g, fade(g, -4, 0, 4, 0, '#4a3528', '#120b07'), () => g.roundRect(-4, -7, 8, 13, 1.4), 1.1);
    line(g, GOLD, 0.8, -4, -4, 4, -4);
    g.restore();
  } else if (k === 'porter') {
    // A pole on the shoulders, a basket at each end.
    const b = up * 0.6;
    line(g, INK, 3, -28, -31 + b, 28, -31 - b);
    line(g, '#a88a5a', 1.6, -28, -31 + b, 28, -31 - b);
    for (const [x, y] of [[-25, -31 + b], [25, -31 - b]]) {
      line(g, 'rgba(30,20,10,.8)', 0.8, x - 5, y + 13, x, y, x + 5, y + 13);
      outlined(g, fade(g, x - 7, y + 13, x + 7, y + 24, '#b89a64', '#6e5634'), () => g.roundRect(x - 7, y + 13, 14, 11, 3), 1.2);
      line(g, 'rgba(60,40,20,.5)', 0.8, x - 6, y + 17, x + 6, y + 17);
    }
  } else if (k === 'elder') {
    // A walking stick.
    line(g, INK, 2.6, 9, -17, 13, 0);
    line(g, '#8a6a44', 1.4, 9, -17, 13, 0);
  } else if (k === 'monk') {
    // A staff with rings at the top.
    line(g, INK, 2.6, 9, 0, 9, -60);
    line(g, '#8a6a44', 1.4, 9, 0, 9, -60);
    g.strokeStyle = GOLD;
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(9, -63, 3.6, 4.4, 0, 0, Math.PI * 2);
    g.stroke();
    for (const d of [-3, 3]) outlined(g, GOLD, () => g.arc(9 + d, -59 + up * 0.4, 1.3, 0, Math.PI * 2), 0.6);
  } else if (k === 'musician') {
    // A long-necked lute, plucked.
    line(g, INK, 2.6, 4, -18, -14, -36);
    line(g, '#6e4e30', 1.4, 4, -18, -14, -36);
    outlined(g, fade(g, 0, -24, 12, -10, '#8a6a44', '#4a3420'), () => g.ellipse(6, -16, 7, 5.6, -0.6, 0, Math.PI * 2), 1.2);
    outlined(g, '#e6dfcc', () => g.rect(3, -18, 6, 3), 0.8);
    line(g, '#e8c49c', 2, 8, -17, 10 + up, -21 + up);
  } else if (k === 'fisher') {
    // A rod over the shoulder, its line hanging.
    line(g, INK, 2.2, 8, -17, -30, -64);
    line(g, '#6e5236', 1.1, 8, -17, -30, -64);
    line(g, 'rgba(220,214,190,.5)', 0.6, -30, -64, -33, -40 + up);
  } else if (k === 'lady') {
    // A folding fan, opened and closed.
    g.save();
    g.translate(10, -22);
    g.rotate(fr ? -0.4 : 0.1);
    outlined(g, fade(g, -8, -10, 8, 0, '#f2e2b8', '#c9a24a'), () => {
      g.moveTo(0, 0);
      g.arc(0, 0, 9, -Math.PI * 0.85, -Math.PI * 0.15);
      g.closePath();
    }, 1);
    g.restore();
  } else if (k === 'kid3') {
    // A sweet on a stick.
    line(g, '#c8b48a', 1.2, 8, -17, 10, -30);
    outlined(g, '#d8a04a', () => g.arc(10, -32 + up * 0.5, 3.4, 0, Math.PI * 2), 1);
  } else if (k === 'drunk') {
    // A gourd of something strong.
    outlined(g, fade(g, 6, -28, 16, -10, '#c08a4a', '#7a4e24'), () => {
      g.ellipse(11, -15 + up, 5, 5.6, 0, 0, Math.PI * 2);
      g.ellipse(11, -24 + up, 3.4, 3.6, 0, 0, Math.PI * 2);
    }, 1.2);
    line(g, '#e6dfcc', 1.2, 8, -20 + up, 14, -20 + up);
  } else if (k === 'guest') {
    // A towel over the shoulder, a little wooden bucket.
    outlined(g, '#f2ece0', () => g.roundRect(-5, -34, 7, 14, 2), 1);
    outlined(g, fade(g, 6, -18, 16, -6, '#b89a64', '#6e5634'), () => g.roundRect(6, -14 + up, 10, 9, 2), 1.1);
  } else if (k === 'mother') {
    // A baby asleep on her back, tied on with a band.
    outlined(g, '#f0c8a0', () => g.arc(-9, -47, 5, 0, Math.PI * 2), 1.1);
    outlined(g, '#1c1916', () => g.ellipse(-9, -50, 5, 2.6, 0, Math.PI, 0), 0.9);
    line(g, '#c9a25e', 2.4, -10, -36, 7, -26);
  }
}

// pose: 'stand', 'walk' (fr is the step), 'sit' (on the square's bench), 'cower' (someone shot near them). On the reworked body (folk.js, Nov 15).
// k may be one of Lantern Row's cast (townfolk.js CAST, Dec 11): their own look and what they hold.
function townsfolk(g, k, fr, pose = 'stand') {
  const look = CAST[k];
  if (!look) return folkBody(g, k, FOLK[k], fr, pose, folkItem);
  folkBody(g, k, look, fr, pose, (h, ik, f) => (TOWN_ITEMS.has(ik) ? townItem(h, ik, f, look) : folkItem(h, ik, f)));
}

// Stamped, never drawn per frame. f: -1 faces left, toward you as you come up the street.
export const folkSprite = (k, fr, f, pose = 'stand') =>
  sprite(`folk${k}|${fr}|${f}|${pose}`, [-46, -84, 92, 92], (g) => {
    if (f < 0) g.scale(-1, 1);
    townsfolk(g, k, fr, pose);
  });


// A hero as a shape only, all of it one dark colour: Kalpe and Mae, glimpsed on Area 15's roofs, are never shown outright.
export const silhouetteSprite = (hero, f, color = '#060a12') =>
  sprite(`sil${hero}|${f}|${color}`, BODY_BOX, (g) => {
    g.save();
    if (f < 0) g.scale(-1, 1);
    BODIES[hero](g, { color: '#000', t: 0, vx: 0 }, 0, 0, false);
    g.restore();
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(BODY_BOX[0], BODY_BOX[1], BODY_BOX[2], BODY_BOX[3]);
  });

const BODIES = {
  [LOOKOUT]: lookout,
  [MASKED]: masked,
  // o.boss (portraits, Nov 28): Area 3's stop on the map shows The Boss himself, crown gone, not one of his men.
  [MAFIA]: (g, o, bob, swing, air) => (o.boss ? bossStandBody(g, { ...o, bare: true }, reach, o.sniperGun, drawGun, kenLook(o)) : mafiaBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun)),
  [FAN_GUARD]: fanGuard,
  [KEN_BOY]: (g, o, bob, swing, air) => kenBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun, true),
  [EMMAN_BOY]: (g, o, bob, swing, air) => emmanBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun, true),
  [SEEDEA]: seedea,
  [CASSIO]: cassio,
  [DEXTAR]: dextar,
  [VI]: vi,
  [MAE]: mae,
  [RIME]: rime,
  [TETHER]: tether,
  [SHADE]: shade,
  [SNIPER]: sniper,
  [TRAPPER]: trapper,
  [NINJA]: ninja,
  [SPRINTER]: sprinter,
  [SHIFTER]: shifter,
  [SANTA]: santa,
  [DUSK]: dusk,
  [AQUILLES]: aquilles,
  [ILLUSIONIST]: illusionist,
  [POACHER]: emman,
  [ANGLER]: angler,
  [HANDLER]: handler,
  [BOURBON]: bourbon,
};

// ---------- Sprites: each picture is drawn once and then stamped, which is what keeps phones at full speed ----------

const sprites = new Map();
let spriteScale = 1;

export function setSpriteScale(q) {
  if (q === spriteScale) return;
  // A step down keeps what's baked: a sharper picture serves a lower quality (Dec 5: clearing here rebaked every tree, perch and prop on
  // screen in one frame, a 0.7 s freeze in Area 9 each time a slow PC stepped down). Only a step up rebakes.
  if (q > spriteScale) sprites.clear();
  spriteScale = q;
}

// box = [left, top, width, height] around the picture's own origin.
export function sprite(key, box, paint) {
  let c = sprites.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = Math.ceil(box[2] * spriteScale);
    c.height = Math.ceil(box[3] * spriteScale);
    const g = c.getContext('2d');
    g.scale(spriteScale, spriteScale);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    sprites.set(key, c);
  }
  return c;
}

export const stamp = (g, c, x = 0, y = 0) => g.drawImage(c, x + c.box[0], y + c.box[1], c.box[2], c.box[3]);

// Spoken lines type on (Adrian, Nov 17: subtitles and bubbles, quick but smooth). A text sprite carries `rows`: [left, top, h, ends], ends
// the x where each letter ends, all in the sprite's units. The sprite is stamped clipped to what's typed, the next letter fading in.
// age undefined: the whole line at once.
export const TYPE_MS = 17;
export const typedMs = (text) => text.length * TYPE_MS;
export function stampTyped(g, c, x, y, age) {
  let n = age / TYPE_MS;
  if (!(n < c.letters)) return stamp(g, c, x, y);
  const a = g.globalAlpha;
  const part = (x0, x1, top, h, alpha) => {
    if (x1 <= x0 || alpha <= 0) return;
    g.save();
    g.globalAlpha = alpha;
    g.beginPath();
    g.rect(x + x0, y + top, x1 - x0, h);
    g.clip();
    stamp(g, c, x, y);
    g.restore();
  };
  for (const [left, top, h, ends] of c.rows) {
    if (n <= 0) break;
    const k = Math.min(ends.length, Math.floor(n));
    // A little either side, for the letters' outline.
    const done = k ? (k === ends.length ? ends[k - 1] + 4 : ends[k - 1]) : left - 4;
    part(left - 4, done, top, h, a);
    if (k < ends.length) part(done, ends[k], top, h, a * (n - k));
    n -= ends.length;
  }
}
// The rows for stampTyped: each row's letters measured once, when its sprite is made.
export function typedRows(m, rows, lefts, baselines, up, h) {
  return rows.map((r, i) => [lefts[i], baselines[i] - up, h, [...r].map((_, j) => lefts[i] + m.measureText(r.slice(0, j + 1)).width)]);
}

const BODY_BOX = [-50, -78, 100, 86];
const GUN_BOX = [-18, -16, 72, 32];
const RUN_FRAMES = 6;
const IDLE_FRAMES = 4;

// The same few frames of animation for everyone, so they can all be reused.
function frameOf(o) {
  if (!o.ground) {
    const t = Math.floor(o.t / 240) % 2;
    return { mode: 'a', i: t, t: t * 240, bob: 0, swing: 0, air: true, vx: o.vx };
  }
  if (Math.abs(o.vx) > 1) {
    const i = Math.floor(o.t / 63) % RUN_FRAMES;
    const t = i * 63;
    return { mode: 'r', i, t, bob: -Math.abs(Math.sin(t / 60)) * 2, swing: Math.sin(t / 60) * 6, air: false, vx: 9 };
  }
  const i = Math.floor(o.t / 500) % IDLE_FRAMES;
  const t = i * 500;
  return { mode: 'i', i, t, bob: Math.sin(t / 320) * 0.8, swing: 0, air: false, vx: 0 };
}

function bodySprite(o, fr) {
  return sprite(`b${o.hero}|${o.color}|${o.ghost ? 1 : 0}|${o.skin ? 1 : 0}|${fr.mode}${fr.i}${o.hero === SNIPER ? `|${wearKey(wear)}` : ''}`, BODY_BOX, (g) => BODIES[o.hero](g, { color: o.color, t: fr.t, vx: fr.vx, ghost: o.ghost, skin: o.skin }, fr.bob, fr.swing, fr.air));
}

const gunSprite = (gun) => sprite(`g${gun}`, GUN_BOX, (g) => drawGun(g, gun, 0, 400));

export const labelSprite = (text, color) =>
  sprite(`l${text}|${color}`, [-60, -12, 120, 18], (g) => {
    g.textAlign = 'center';
    g.font = '800 12px Sora, system-ui, sans-serif';
    g.lineWidth = 3;
    g.strokeStyle = INK;
    g.strokeText(text, 0, 0);
    g.fillStyle = color;
    g.fillText(text, 0, 0);
  });

// Everyone can see who is under Dusk's ink.
const blindTagSprite = () =>
  sprite('blindtag', [-34, -14, 68, 18], (g) => {
    outlined(g, '#18224a', () => g.roundRect(-30, -12, 60, 15, 5), 2);
    g.textAlign = 'center';
    g.font = '800 10px Sora, system-ui, sans-serif';
    g.fillStyle = '#bfefff';
    g.fillText('BLINDED', 0, -1);
  });

const heavySprite = () =>
  sprite('heavy', [-14, -8, 28, 12], (g) => {
    outlined(g, '#6f7684', () => g.roundRect(-11, -5, 11, 6, 2), 2);
    outlined(g, '#6f7684', () => g.roundRect(1, -5, 11, 6, 2), 2);
  });

// Aquilles' guard: the shield comes off his back and up in front of him.
const guardSprite = () => sprite('guard', [-2, -50, 54, 54], (g) => bronzeShield(g, 25, -23, 23));

// ...and the spear swings forward, with a gun's grip and barrel opening out of its shaft.
const spearGunSprite = () => sprite('speargun', [-14, -20, 104, 34], spearGun);

// Mae's wagasa, open in the ground or folded. One picture for every side (it carries no team colour).
export const brollySprite = (color, open) => sprite(`brolly|${open ? 1 : 0}`, open ? [-46, -84, 92, 90] : [-8, -61, 16, 66], (g) => drawBrolly(g, color, open));

// The gun in hand at height y, its muzzle flash, or (throws) the thing thrown instead.
function heldGun(g, o, gun, y, throws) {
  // Whoever raises the Bronze Guard swings its spear, Aquilles or anyone carrying his gear.
  const speared = o.guard && gun === PISTOL;
  if (throws && o.throwing > 0) {
    g.save();
    g.translate(0, y - 7);
    g.rotate(-2.6 + (1 - o.throwing) * 2.8);
    outlined(g, '#c9a27e', () => g.roundRect(0, -3, 22, 6, 3), 2);
    g.restore();
  } else if (!o.noGun) {
    stamp(g, speared ? spearGunSprite() : gunSprite(gun), 0, y);
    if (o.golden) star(g, speared ? SPEAR_MUZZLE : MUZZLE[gun], y, 5 + Math.sin(o.t * 0.02) * 2, GOLD);
  }
  if (o.flash > 0) {
    const big = o.flashGun === SNIPER_GUN || o.flashGun === SHOTGUN || o.flashGun === ROCKET;
    const at = speared && o.flashGun === PISTOL ? SPEAR_MUZZLE : MUZZLE[o.flashGun];
    star(g, at, y, big ? 16 : 9, CREAM);
    star(g, at, y, big ? 8 : 4, '#ff9a2e');
  }
}

// In-match drawing: the same picture as drawHero below, stamped from sprites.
export function stampHero(g, o) {
  const fr = frameOf(o);
  // Area 1's brute is drawn his size (sim.js BRUTE_K).
  const size = o.small ? 0.5 : o.giant ? 2 : o.brute ? BRUTE_K : 1;
  const gun = o.gun || 0;
  const struggle = o.netted ? Math.sin(o.t / 35) * 0.09 : 0;
  const lean = clamp(o.vx * o.f * 0.012, -0.2, 0.2) + struggle;
  g.save();
  g.translate(o.x, o.y);
  if (size !== 1) g.scale(size, size);
  if (o.alpha !== 1) g.globalAlpha = o.alpha;
  // Mae's spin after the teleport: two full turns on the spot (spin runs 1 to 0).
  if (o.spin > 0) g.scale(Math.cos(o.spin * Math.PI * 4), 1);
  g.scale(o.f, 1);
  // A laser sight warns everyone a heavy bullet is coming. Drawn before the body leans, so it stays level.
  if (gun === SNIPER_GUN) {
    g.fillStyle = 'rgba(255,70,70,.5)';
    g.fillRect(48, -18.5, 1300, 1);
  }
  if (o.boots) {
    star(g, -5 - fr.swing * 0.5, 2, 4 + Math.abs(Math.sin(o.t * 0.04)) * 3, '#ff9a2e');
    star(g, 5 + fr.swing * 0.5, 2, 4 + Math.abs(Math.cos(o.t * 0.04)) * 3, '#ffd35c');
  }
  if (o.hero === SNIPER) {
    // The reworked Sniper (sniper.js) leans, flips and holds the gun himself; the gun goes in his hand.
    if (o.heavy) stamp(g, heavySprite());
    stampSniper(g, o, sniperLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === TRAPPER || o.hero === KEN_BOY) {
    if (o.heavy) stamp(g, heavySprite());
    stampKen(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false), o.hero === KEN_BOY);
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === LOOKOUT && o.soldier) {
    // A road foe dressed as one of Parcademy's soldiers (campaign.js foe `soldier`).
    if (o.heavy) stamp(g, heavySprite());
    stampSoldier(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === MAFIA) {
    if (o.heavy) stamp(g, heavySprite());
    (o.brute ? stampBrute : o.boss ? stampBoss : stampMafia)(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === POACHER || o.hero === EMMAN_BOY) {
    if (o.heavy) stamp(g, heavySprite());
    stampEmman(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false), o.hero === EMMAN_BOY);
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === ILLUSIONIST) {
    if (o.heavy) stamp(g, heavySprite());
    stampEuan(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === DUSK) {
    if (o.heavy) stamp(g, heavySprite());
    stampDusk(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === SHADE) {
    if (o.heavy) stamp(g, heavySprite());
    stampShade(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === BOURBON) {
    if (o.heavy) stamp(g, heavySprite());
    stampMoss(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === ANGLER) {
    if (o.heavy) stamp(g, heavySprite());
    stampRods(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === HANDLER) {
    if (o.heavy) stamp(g, heavySprite());
    stampWilliam(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === NINJA || o.hero === MASKED) {
    if (o.heavy) stamp(g, heavySprite());
    stampKalpe(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false), o.hero === MASKED);
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else if (o.hero === MAE || o.hero === FAN_GUARD) {
    if (o.heavy) stamp(g, heavySprite());
    (o.hero === MAE ? stampMae : stampGuard)(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    if (o.guard) stamp(g, guardSprite());
    g.restore();
  } else {
    if (lean) g.rotate(lean);
    if (o.heavy) stamp(g, heavySprite());
    stamp(g, bodySprite(o, fr));
    if (o.guard) stamp(g, guardSprite());
    heldGun(g, o, gun, -17 + fr.bob, true);
    g.restore();
  }
  if (o.guard) {
    g.beginPath();
    g.arc(o.x, o.y - 26, 38, 0, Math.PI * 2);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.stroke();
    g.strokeStyle = GOLD;
    g.lineWidth = 2.5;
    g.stroke();
  }
  if (o.shield > 0) {
    const r = o.giant ? 56 : o.small ? 18 : 34;
    g.beginPath();
    g.arc(o.x, o.y - (o.giant ? 40 : o.small ? 10 : 24), r, 0, Math.PI * 2);
    g.fillStyle = 'rgba(100,190,255,.18)';
    g.fill();
    g.strokeStyle = o.shield > 1 ? '#8ad0ff' : 'rgba(138,208,255,.5)';
    g.lineWidth = 2.5;
    g.stroke();
  }
  stampLabel(g, o);
}
// The name tag (and the blind tag) over a hero; Area 5 draws the body lit (larchfall.js `litHero`) and the tag after it, unlit.
export function stampLabel(g, o) {
  let labelY = o.y - (o.giant ? 124 : o.brute ? 90 : o.small ? 40 : 66);
  if (o.label) {
    const c = labelSprite(o.label, o.isMe ? CREAM : o.tag ?? o.color);
    // The text's own width (12 px Sora caps, about 8.4 a letter), not the sprite's fixed box.
    const tw = Math.min(120, o.label.length * 8.4 + 6);
    labelY = clearOfTags(o.x, labelY, [-tw / 2, c.box[1], tw, 14]);
    stamp(g, c, o.x, labelY);
  }
  if (o.blind) stamp(g, blindTagSprite(), o.x, labelY - 15);
}
// Two tags never print over each other (Dec 12: a watchman's tag on yours read "WAYOUMAN"): one landing on a tag already stamped this
// frame goes up over it. The list empties once the frame's drawing is done.
const tagsNow = [];
function clearOfTags(x, y, box) {
  if (!tagsNow.length) queueMicrotask(() => (tagsNow.length = 0));
  const [bx, by, bw, bh] = box;
  for (let k = 0; k < 4; k++) {
    const hit = tagsNow.find((t) => Math.abs(t.x + t.bx + t.bw / 2 - (x + bx + bw / 2)) < (t.bw + bw) / 2 && Math.abs(t.y - y) < bh);
    if (!hit) break;
    y = hit.y - bh - 1;
  }
  tagsNow.push({ x, y, bx, bw });
  return y;
}

// ---------- Mae's kit poses (Area 17): under her open umbrella. Mine, unconfirmed. Baked once per pose, frame and colour, like every body. ----------
// S: the Long Glide, hanging one-handed from the shaft and throwing with the other. L: a row glide, both hands on it, the canopy out in front
// like a sail. T: the Twirl, standing, both hands up spinning it.
const MAE_POSES = {
  S: { far: [-5, -52], air: true },
  L: { far: [1, -49], near: [10, -46], air: true },
  T: { far: [-1, -50], near: [5, -51], air: false },
};
// The near hand through one throw: fan held shut at the chest, drawn up behind her head as it opens, cocked fully open, whipped over edge-on,
// let go at full stretch, and the follow-through low across her body.
const MAE_THROW = [[9, -19], [-2, -41], [-8, -38], [16, -38], [24, -27], [16, -15]];
export const MAE_THROW_FRAMES = MAE_THROW.length;

// The arc her hand has swept, in cream, from behind her head to where it is now (the whip and the release).
function throwArc(g, to, alpha) {
  const a1 = Math.atan2(to[1] + 29, to[0] - 8);
  g.lineCap = 'round';
  for (const [color, width] of [
    [`rgba(255,241,200,${alpha * 0.35})`, 5],
    [`rgba(255,250,236,${alpha})`, 1.6],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(8, -29, 19, -2.6, a1);
    g.stroke();
  }
  g.lineCap = 'butt';
}

function maeFan(g, k, [x, y]) {
  if (k === 0) warFan(g, x, y, 1.1, 10, 0.1);
  else if (k === 1) warFan(g, x, y, -2.1, 9, 0.5);
  else if (k === 2) warFan(g, x, y, -2.7, 11.5, 1.05);
  else if (k === 3) {
    throwArc(g, [x, y], 0.6);
    warFan(g, x, y, -0.5, 11.5, 0.3);
  } else if (k === 4) throwArc(g, [x, y], 0.9);
  else throwArc(g, [x, y], 0.3);
}

const maeAirBody = (color, pose, k) =>
  sprite(`maeair|${color}|${pose}${k}`, BODY_BOX, (g) => {
    const near = pose === 'S' ? MAE_THROW[k] : MAE_POSES[pose].near;
    // Her near arm goes behind her head when it's drawn back, so the fan she's about to throw shows over her shoulder.
    reach = [MAE_POSES[pose].far, near];
    mae(g, { color, t: 0, vx: pose === 'T' ? 0 : 9, skin: true }, 0, 0, MAE_POSES[pose].air);
    reach = null;
    if (pose === 'S') maeFan(g, k, near);
  });

// A thrown war fan, open, spinning about its middle.
export const fanSprite = () => sprite('thrownfan', [-16, -16, 32, 32], (g) => warFan(g, 0, 7, -Math.PI / 2, 14, 1.25));

// gl: GL_SOAR, GL_LANE or GL_TWIRL (sim.js). k: the throw frame (S only). now: for the sway and the spin, which are live.
export function stampMaeAir(g, o, gl, k, now) {
  const pose = gl === 1 ? 'S' : gl === 2 ? 'L' : 'T';
  const far = MAE_POSES[pose].far;
  g.save();
  g.translate(o.x, o.y);
  if (o.alpha !== 1) g.globalAlpha = o.alpha;
  g.scale(o.f, 1);
  // The canopy tips into the way she's going; the body hangs from the hand on the shaft, legs trailing.
  const sway = Math.sin(now * 0.004);
  const tilt = pose === 'S' ? 0.2 + sway * 0.05 : pose === 'L' ? 0.55 : 0;
  const hang = pose === 'S' ? 0.14 + sway * 0.04 : pose === 'L' ? 0.22 : 0;
  g.save();
  g.translate(pose === 'T' ? 2 : far[0], pose === 'T' ? -42 : far[1] + 8);
  g.rotate(tilt);
  stamp(g, brollySprite(o.color, true));
  if (pose === 'T') twirlRibs(g, now);
  g.restore();
  g.translate(far[0], far[1]);
  g.rotate(hang);
  g.translate(-far[0], -far[1]);
  stamp(g, maeAirBody(o.color, pose, pose === 'S' ? k : 0));
  g.restore();
  if (o.label) stamp(g, labelSprite(o.label, o.isMe ? CREAM : o.tag ?? o.color), o.x, o.y - 66);
}

// ---------- Standing poses for Kalpe's people in Area 17's ending (Adrian, Nov 13: "different cool poses, not just standing there") ----------
// far / near: where each hand goes (`reach`). hold: what the near hand has. low: a crouch (the body pressed down that much). lean: forward.
// Mine, unconfirmed: every pose. Baked once per hero, colour and pose.
const POSES = {
  // The masked men.
  crouch: { far: [-14, -5], near: [1, -17], low: 0.84, lean: 0.12 },
  blade: { far: [-12, -25], near: [15, -24], hold: 'blade', lean: 0.06 },
  star: { far: [12, -26], near: [-3, -43], hold: 'star' },
  arms: { far: [5, -23], near: [-5, -22] },
  reverse: { far: [13, -21], near: [4, -35], hold: 'reverse', low: 0.94, lean: 0.08 },
  // The fan guards.
  fanup: { skin: true },
  fanfront: { far: [-14, -21], near: [15, -26], hold: 'fan' },
  fanlow: { far: [-12, -17], near: [17, -20], hold: 'fanlow', low: 0.92, lean: 0.1 },
  // Kalpe's guard before a fight (Area 19's entrance): open hand forward, a short blade reverse-gripped back by the hip, low.
  stance: { far: [13, -28], near: [-3, -21], hold: 'reverse', low: 0.86, lean: 0.12 },
};
function shuriken(g, x, y, r) {
  outlined(g, '#c9ced6', () => {
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.3;
      const d = i % 2 ? r * 0.38 : r;
      i ? g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) : g.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    g.closePath();
  }, 1.2);
  outlined(g, '#2a2826', () => g.arc(x, y, r * 0.2, 0, Math.PI * 2), 0.6);
}
// A short blade from the hand along (dx, dy): steel with a dark edge, a gold guard at the grip.
function heldBlade(g, [x, y], dx, dy) {
  line(g, INK, 3.6, x, y, x + dx, y + dy);
  line(g, '#d6dae0', 1.8, x, y, x + dx, y + dy);
  outlined(g, GOLD, () => g.arc(x, y, 1.6, 0, Math.PI * 2), 0.8);
}
const poseSprite = (hero, color, name) =>
  sprite(`pose|${hero}|${color}|${name}`, BODY_BOX, (g) => {
    const p = POSES[name];
    reach = p.skin ? null : [p.far, p.near];
    BODIES[hero](g, { color, t: 0, vx: 0, skin: !!p.skin }, 0, 0, false);
    reach = null;
    holdOf(g, p.hold, p.near);
  });
function holdOf(g, hold, near) {
  if (hold === 'blade') heldBlade(g, near, 15, -6);
  else if (hold === 'reverse') heldBlade(g, near, -11, 12);
  else if (hold === 'star') shuriken(g, near[0] + 1, near[1] - 3, 4.4);
  else if (hold === 'fan' || hold === 'fanlow') {
    warFan(g, near[0], near[1], hold === 'fan' ? -1.1 : 0.15, hold === 'fan' ? 14 : 13);
    // Her hand over the fan's handle, not hidden under it.
    outlined(g, '#1d1b1a', () => g.arc(near[0], near[1], 3.4, 0, Math.PI * 2), 1.3);
  }
}
// Pose a eased into pose b (u 0-1), drawn shape by shape, for cutscenes where people move between poses instead of snapping. Hands travel,
// the crouch and lean ease; what the hand holds switches halfway. o: x, y (feet), f, hero, color, alpha, t, and to walk: swing, lift, bob.
// A name that isn't a pose (null) is someone standing with their hands hanging.
const HANG = { far: [-10, -13.6], near: [7.4, -16.6] };
export function drawPose(g, o, a, b = a, u = 0) {
  const p = POSES[a] ?? HANG;
  const q = POSES[b] ?? HANG;
  const m = (x, y) => x + (y - x) * u;
  const pick = u < 0.5 ? p : q;
  const skin = !!pick.skin;
  const hand = (k) => [m((p[k] ?? HANG[k])[0], (q[k] ?? HANG[k])[0]), m((p[k] ?? HANG[k])[1], (q[k] ?? HANG[k])[1])];
  const near = hand('near');
  g.save();
  g.translate(o.x, o.y);
  if (o.alpha !== undefined && o.alpha !== 1) g.globalAlpha = o.alpha;
  g.scale(o.f, 1);
  g.rotate(m(p.lean ?? 0, q.lean ?? 0));
  const low = m(p.low ?? 1, q.low ?? 1);
  if (low !== 1) g.scale(1 + (1 - low) * 0.5, low);
  reach = skin ? null : [hand('far'), near];
  lift = o.lift ?? null;
  const bob = Math.sin((o.t ?? 0) / 420) * 0.5 + (o.bob ?? 0);
  BODIES[o.hero](g, { color: o.color, t: o.t ?? 0, vx: o.vx ?? 0, walkD: o.walkD, run: o.run, skin }, bob, o.swing ?? 0, false);
  reach = null;
  lift = null;
  if (!skin) {
    g.translate(0, bob);
    holdOf(g, pick.hold, near);
  }
  g.restore();
}
// o: x, y (feet), f, hero, color, alpha, t (for the breath).
export function stampPose(g, o, name) {
  const p = POSES[name];
  g.save();
  g.translate(o.x, o.y);
  if (o.alpha !== 1) g.globalAlpha = o.alpha;
  g.scale(o.f, 1);
  if (p.lean) g.rotate(p.lean);
  if (p.low) g.scale(1 + (1 - p.low) * 0.5, p.low);
  stamp(g, poseSprite(o.hero, o.color, name), 0, Math.sin((o.t ?? 0) / 420) * 0.5);
  g.restore();
}

// The Twirl: light running down the wagasa's ribs as it spins, and the air turning with it.
function twirlRibs(g, now) {
  g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = now * 0.014 + (i * Math.PI) / 2;
    const front = Math.cos(a);
    if (front < 0) continue;
    const x = Math.sin(a) * WAGASA.R;
    g.strokeStyle = `rgba(255,241,200,${0.25 + front * 0.5})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, WAGASA.apex + 2);
    g.lineTo(x, WAGASA.rim + ((x * x) / (WAGASA.R * WAGASA.R)) * 1.6);
    g.stroke();
  }
  g.strokeStyle = 'rgba(255,250,236,.5)';
  g.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    const a = now * 0.009 + (i * Math.PI * 2) / 3;
    g.beginPath();
    g.ellipse(0, -56, 48, 12, 0, a, a + 1.1);
    g.stroke();
  }
  g.lineCap = 'butt';
}

// Pick screen and portraits: drawn fresh at any size. Not for use during a fight.
export function drawHero(g, o) {
  // Legs stand still unless a caller walks them (the opening scene does; o.lift raises the swinging foot, o.bob the body).
  const swing = o.swing || 0;
  const bob = Math.sin(o.t / 320) * 0.8 + (o.bob || 0);
  const size = o.scale || 1;
  const gun = o.gun || 0;
  g.save();
  g.translate(o.x, o.y);
  // The Sniper's bandanna tail in films (sniper.js TAIL_AT); portraits go without.
  const tail = o.hero === SNIPER && !o.preview ? { M0: g.getTransform(), x: o.x, y: o.y, mx: 1, my: 1, f: o.f, s: size, id: o.id ?? 'film', t: o.t ?? 0 } : null;
  g.scale(size, size);
  if (o.alpha !== undefined) g.globalAlpha = o.alpha;
  g.scale(o.f, 1);
  reach = o.reach ?? null;
  lift = o.lift ?? null;
  // The Sniper holds his gun himself, between his body and his near hand.
  const own = o.hero === SNIPER || o.hero === TRAPPER || o.hero === POACHER;
  BODIES[o.hero](g, own ? { ...o, sniperGun: o.noGun ? null : gun, tail } : o, bob, swing, !!o.air);
  reach = null;
  lift = null;
  if (!o.noGun && !own) {
    drawGun(g, gun, -17 + bob, o.t);
  }
  g.restore();
}

// ---------- Power-up icons ----------

function text(g, label, size, color) {
  g.font = `800 ${size}px Sora, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 3;
  g.strokeStyle = INK;
  g.strokeText(label, 0, 1);
  g.fillStyle = color;
  g.fillText(label, 0, 1);
  g.textBaseline = 'alphabetic';
}

const ICONS = {
  cd3: (g) => text(g, '-3s', 12, '#8ee6ff'),
  cd5: (g) => text(g, '-5s', 12, '#8ee6ff'),
  cd10: (g) => text(g, '-10', 12, '#8ee6ff'),
  refresh: (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(0, 0, 8, 0.5, Math.PI * 1.7);
    g.stroke();
    g.strokeStyle = '#8ee6ff';
    g.lineWidth = 3;
    g.stroke();
    outlined(
      g,
      '#8ee6ff',
      () => {
        g.moveTo(4, -11);
        g.lineTo(11, -7);
        g.lineTo(4, -1);
        g.closePath();
      },
      1.5,
    );
  },
  shield: (g) => outlined(g, '#8ad0ff', () => {
    g.moveTo(-9, -9);
    g.lineTo(9, -9);
    g.lineTo(8, 3);
    g.lineTo(0, 11);
    g.lineTo(-8, 3);
    g.closePath();
  }),
  heavy: (g) => {
    part(g, '#868d9b', -5, -10, 10, 13, 2);
    part(g, '#5e6573', -7, 2, 16, 7, 2);
  },
  life: (g) => outlined(g, '#ff5a6e', () => {
    g.moveTo(0, 10);
    g.bezierCurveTo(-14, 0, -10, -11, 0, -4);
    g.bezierCurveTo(10, -11, 14, 0, 0, 10);
    g.closePath();
  }),
  boots: (g) => {
    part(g, '#d94f2b', -6, -9, 9, 12, 2);
    part(g, '#d94f2b', -6, 0, 14, 5, 2);
    star(g, -1, 9, 5, '#ffb321');
  },
  golden: (g) => {
    part(g, GOLD, -10, -4, 15, 8, 2);
    outlined(g, GOLD, () => g.arc(5, 0, 5, -Math.PI / 2, Math.PI / 2), 2);
  },
  giant: (g) => outlined(g, '#7fe08a', () => {
    g.moveTo(0, -11);
    g.lineTo(9, -1);
    g.lineTo(4, -1);
    g.lineTo(4, 10);
    g.lineTo(-4, 10);
    g.lineTo(-4, -1);
    g.lineTo(-9, -1);
    g.closePath();
  }),
  lowg: (g) => {
    outlined(g, '#c2e0ff', () => g.arc(0, 0, 7, 0, Math.PI * 2));
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, 0, 12, 4, -0.4, 0, Math.PI * 2);
    g.stroke();
  },
  meteor: (g) => {
    star(g, -2, -2, 10, '#ff9a2e');
    outlined(g, '#6a4f3b', () => g.arc(3, 3, 6, 0, Math.PI * 2));
  },
};

export function drawItemIcon(g, i) {
  const it = ITEMS[i];
  if (it.gun !== undefined) {
    g.save();
    g.scale(0.5, 0.5);
    g.translate(-16, 0);
    drawGun(g, it.gun, 0, 0);
    g.restore();
  } else {
    ICONS[it.id](g);
  }
}

