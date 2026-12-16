// The Boss's five captains (the War Room, Area 2), redrawn Dec 15 (Adrian: "so cheap looking ... more like a mafia, more detailed, each
// one his own personality, really intimidating, not weak; they're bosses, captains"; the Don set in wardrobe.js as the reference).
// Each keeps his name, his job at the table and his old marks (boss.js, Nov 16); the looks are mine:
//   0 The Accountant: cold, the numbers. Charcoal homburg, steel spectacles, grey hair slicked flat, a charcoal three-piece with a chalk
//     stripe, a gold watch chain over the waistcoat, a fountain pen in the breast pocket, hollow cheeks.
//   1 The Enforcer: the muscle. Tweed flat cap, built wide, jacket off: black shirt rolled over thick forearms, oxblood braces, a leather
//     shoulder holster with a revolver's butt, brass knuckles, the taped broken nose, stubble.
//   2 The Old Man: the elder. Pearl-grey fedora, white hair and heavy white brows, a midnight double-breasted suit with shawl lapels, a
//     white silk scarf down the front, a gold crest pin, a signet ring.
//   3 The Smoker: the hitman. Black stingy-brim trilby, a scar through the brow and down the cheek with its stitch marks, stubble, a navy
//     chalk-stripe double-breasted suit, black shirt, white tie.
//   4 The Young One: the flash. White fedora, slick quiff with a shine, an ivory suit over a black shirt, a gold tie and chain, a big gold
//     watch, two-tone shoes.
// Every one: square padded shoulders, a hard face (narrowed eyes, never an open mouth), the brim's shade on his brow. Drawn on sniper.js's
// body through boss.js `captainBody` (back, front, head); `capHat(g, k)` is the hat alone, for the one a shot knocks off.
import { O, INK, GOLD, TAU, lerp, inked, limb, hand, headPath, drawFace, torsoPath, angOf } from './sniper.js';

const ell = (g, fill, x, y, a, b, r = 0) => {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};
const fillP = (g, fill, path) => {
  g.fillStyle = fill;
  g.beginPath();
  path();
  g.fill();
};
const strokeP = (g, col, w, path, cap = 'round') => {
  g.strokeStyle = col;
  g.lineWidth = w;
  g.lineCap = cap;
  g.lineJoin = 'round';
  g.beginPath();
  path();
  g.stroke();
};
const clipTo = (g, path, draw) => {
  g.save();
  g.beginPath();
  path();
  g.clip();
  draw();
  g.restore();
};
const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// Along a limb from a to b: x runs down it, y across it.
function along(g, a, b, draw) {
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(angOf(a, b));
  draw(Math.hypot(b[0] - a[0], b[1] - a[1]));
  g.restore();
}
const SHEEN = 'rgba(255,255,255,.14)';

// ---------- The five ----------
// cloth/dark: the suit's lit and shaded tones; stripe: its chalk line or null; shirt, tie, lapel; db: double-breasted; shawl: rounded silk
// lapels; vest: a waistcoat between the lapels; bulk: how wide he's built; shoe: [upper, toe cap or null]; hat: which, in what felt.
const LOOKS = [
  {
    skin: '#e2c0a2', hair: '#8f8b86', hairStyle: 'flat', cloth: '#3a3b41', dark: '#25262b', stripe: 'rgba(210,214,226,.16)', shirt: '#ece7dc',
    tie: '#1d2a44', lapel: '#45464d', vest: '#2f3036', chain: true, pen: true, square: null, bulk: 1.08, pants: ['#34353b', '#23242a'],
    shoe: ['#141416', null], hat: { kind: 'homburg', felt: '#3b3d44', brim: '#2f3137', band: '#121216' }, hollow: true, specs: true,
  },
  {
    skin: '#d8a47c', hair: '#1a1410', hairStyle: 'buzz', shirtOnly: true, cloth: '#1d1d22', dark: '#121215', shirt: '#1d1d22', braces: '#6e1a22',
    bulk: 1.24, pants: ['#2c2a27', '#1c1b19'], shoe: ['#17130f', null], boots: true, holster: true, knuckles: true, stubble: 0.2, tape: true, pad: 2.4,
    hat: { kind: 'cap', felt: '#4d3e30', brim: '#3d3125', band: null },
  },
  {
    skin: '#e6bc98', hair: '#ece8df', hairStyle: 'swept', cloth: '#1f2130', dark: '#141520', stripe: null, shirt: '#f1ece1', tie: '#141418',
    bow: false, lapel: '#2c2e40', shawl: true, db: true, scarf: '#f1ece2', crest: true, signet: true, bulk: 1.12, pants: ['#1d1f2c', '#12131c'],
    shoe: ['#0f0f12', null], brows: '#f3efe6', age: true, hat: { kind: 'fedora', felt: '#8c8a86', brim: '#7b7975', band: '#141416', wide: 1.05 },
  },
  {
    skin: '#cf9e78', hair: '#120e0b', hairStyle: 'slick', cloth: '#232a3c', dark: '#161b28', stripe: 'rgba(220,226,240,.2)', shirt: '#121216',
    tie: '#e8e3d8', lapel: '#2c3448', db: true, square: '#e8e3d8', bulk: 1.12, pants: ['#20273a', '#151a27'], shoe: ['#0e0e10', null], stubble: 0.18,
    scar: true, hat: { kind: 'trilby', felt: '#17171b', brim: '#111114', band: '#2a2a30' },
  },
  {
    skin: '#ecc29c', hair: '#2a1a10', hairStyle: 'quiff', cloth: '#e6dfcf', dark: '#c4bba7', stripe: null, shirt: '#151518', tie: '#c9a04a',
    lapel: '#efe9db', square: '#151518', chain: true, bulk: 1.06, pants: ['#ddd5c3', '#bdb39f'], shoe: ['#f0ebe0', '#141416'], watch: true,
    hat: { kind: 'fedora', felt: '#ebe6da', brim: '#dcd5c5', band: '#141416', wide: 0.95 },
  },
  // 5 Vic (not a captain: the Boss's secretary, Dec 15, Adrian: "upgrade vic too, make him look more like a mafia boss secretary"; mine):
  // neat and composed, never a glare: a midnight three-piece with a fine stripe, an oxblood waistcoat and a gold watch chain, a starched
  // collar, a black tie, a folded white square; hair combed flat with a hard side part; the Boss's leather ledger under his arm; a stone fedora.
  {
    skin: '#ecc29c', hair: '#15100c', hairStyle: 'part', cloth: '#20222b', dark: '#14151b', stripe: 'rgba(210,214,226,.12)', shirt: '#f0ebdf',
    tie: '#0e0e12', lapel: '#2a2c36', vest: '#55181f', chain: true, square: '#f0ebdf', bulk: 1.0, pad: 1.0, pants: ['#1e2028', '#13141a'],
    shoe: ['#0f0f12', null], ledger: true, faces: { calm: 'focus', angry: 'focus', worried: 'focus', surprised: 'focus' }, soft: true,
    hat: { kind: 'fedora', felt: '#5a554e', brim: '#4c4741', band: '#121214', wide: 0.9 },
  },
];
export const VIC = 5;

// ---------- The suit ----------
// In the hip frame (translated to r.hip, turned with P.lean), facing +x, the far side toward -x.
function suit(h, P, r, L) {
  const T = O.torso;
  const B = O.bot;
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  h.save();
  h.scale(L.bulk, 1);
  if (!L.shirtOnly) {
    // The jacket's skirt over the hips, cut square, the vent behind.
    inked(h, L.dark, () => {
      h.moveTo(-B - 0.6, -2);
      h.lineTo(B + 0.8, -2);
      h.lineTo(B + 1.1, 5);
      h.lineTo(-B - 1.4, 5.4);
      h.closePath();
    }, 1.3);
    strokeP(h, 'rgba(0,0,0,.45)', 0.7, () => {
      h.moveTo(-B - 0.4, 0.8);
      h.lineTo(-B - 1, 5.2);
    });
  }
  // The ledger under his far arm, pressed to his ribs: the body hides its middle, its ends show past his back and chest; gilt page edges.
  if (L.ledger) {
    h.save();
    h.rotate(0.12);
    inked(h, '#4a2216', () => h.roundRect(-B - 6, -T * 0.64, B * 2 + 11, 6, 0.9), 1.1);
    fillP(h, 'rgba(214,176,92,.85)', () => h.rect(-B - 5.2, -T * 0.64 + 4.4, B * 2 + 9.4, 0.9));
    strokeP(h, 'rgba(255,220,180,.22)', 0.5, () => {
      h.moveTo(-B - 5, -T * 0.64 + 0.9);
      h.lineTo(B + 4, -T * 0.64 + 0.9);
    });
    fillP(h, GOLD, () => h.rect(-B - 5.6, -T * 0.64 + 0.4, 1.4, 1.4));
    h.restore();
  }
  // Padded square shoulders (the Enforcer's are his own).
  const pad = L.pad ?? 1.4;
  inked(h, L.cloth, () => h.roundRect(-O.top - pad, -T - 2.3, O.top * 2 + pad * 2, 4.6, [2.8, 2.8, 0.8, 0.8]), 1.4);
  strokeP(h, SHEEN, 0.6, () => {
    h.moveTo(-O.top - pad + 2, -T - 1.9);
    h.lineTo(O.top + pad - 1.6, -T - 1.9);
  });
  h.beginPath();
  torsoPath(h);
  h.fillStyle = L.cloth;
  h.fill();
  clipTo(h, () => torsoPath(h), () => {
    if (L.stripe) for (let x = -B - 1; x < B + 1; x += 1.5) strokeP(h, L.stripe, 0.3, () => {
      h.moveTo(x, -T - 3);
      h.lineTo(x, 3);
    });
    // The far side in shade, a light down the near front, the fold under the chest.
    ell(h, L.dark, -B * 1.15, -T * 0.45, B * 0.75, T * 0.95);
    ell(h, 'rgba(255,255,255,.1)', O.top * 0.55, -T * 0.72, 2.2, 3.4, 0.3);
    strokeP(h, 'rgba(0,0,0,.3)', 0.7, () => {
      h.moveTo(-B * 0.6, -T * 0.32);
      h.quadraticCurveTo(-B * 0.1, -T * 0.26, B * 0.2, -T * 0.36);
    });
  });
  h.beginPath();
  torsoPath(h);
  h.strokeStyle = INK;
  h.lineWidth = 1.6;
  h.stroke();
  // A rim of the room's light down his back and over his shoulders, so a dark suit stands off the dark panelling.
  strokeP(h, 'rgba(255,236,200,.2)', 0.7, () => {
    h.moveTo(-B + 0.9, -1);
    h.quadraticCurveTo(-B + 0.4, -T * 0.5, -O.top + 0.9, -T + 0.8);
    h.quadraticCurveTo(0, -T - 0.4, O.top - 0.6, -T + 0.7);
  });
  h.restore();
  if (L.shirtOnly) enforcerFront(h, L);
  else jacketFront(h, L);
  h.restore();
}
// FX: the front (shirt, tie, lapel, buttons) sits this far toward the far side, between his arms, where it isn't behind the near one.
const FX = -2.4;
function jacketFront(h, L) {
  const T = O.torso;
  const tp = O.top;
  h.save();
  h.translate(FX, 0);
  // The shirt's V, its collar points.
  inked(h, L.shirt, () => {
    h.moveTo(tp * 0.02, -T + 0.3);
    h.lineTo(tp + 0.7, -T + 0.3);
    h.lineTo(tp * 0.56, -T * 0.4);
    h.closePath();
  }, 0.8);
  // The waistcoat between the lapels, its buttons, the watch chain across it.
  if (L.vest) {
    inked(h, L.vest, () => {
      h.moveTo(tp * 0.12, -T * 0.66);
      h.lineTo(tp * 0.56, -T * 0.42);
      h.lineTo(tp + 0.5, -T * 0.66);
      h.lineTo(tp + 0.8, -T * 0.12);
      h.lineTo(tp * 0.2, -T * 0.12);
      h.closePath();
    }, 0.7);
    for (let k = 0; k < 3; k++) ell(h, '#121214', tp * 0.6, -T * 0.36 + k * 1.6, 0.35, 0.35);
  }
  // The tie: a knot, the blade widening, a crease of light.
  if (L.tie) {
    inked(h, L.tie, () => h.roundRect(tp * 0.48, -T + 0.6, 1.4, 1.3, 0.4), 0.6);
    inked(h, L.tie, () => {
      h.moveTo(tp * 0.5, -T + 1.8);
      h.lineTo(tp * 0.76, -T + 1.8);
      h.lineTo(tp * 0.84, -T * (L.vest ? 0.62 : 0.5));
      h.lineTo(tp * 0.64, -T * (L.vest ? 0.56 : 0.42));
      h.lineTo(tp * 0.44, -T * (L.vest ? 0.62 : 0.5));
      h.closePath();
    }, 0.6);
    strokeP(h, 'rgba(255,255,255,.28)', 0.35, () => {
      h.moveTo(tp * 0.66, -T + 2);
      h.lineTo(tp * 0.7, -T * 0.56);
    });
    fillP(h, GOLD, () => h.rect(tp * 0.38, -T * 0.74, 2.2, 0.5));
  }
  // The near lapel: wide and peaked up toward the shoulder, or a rounded shawl of silk; its face lit, its edge catching the light.
  const lapel = L.shawl
    ? () => {
        h.moveTo(tp * 0.02, -T + 0.2);
        h.quadraticCurveTo(tp * 0.9, -T - 0.6, tp * 0.82, -T * 0.6);
        h.quadraticCurveTo(tp * 0.72, -T * 0.4, tp * 0.56, -T * 0.34);
        h.lineTo(tp * 0.2, -T * 0.34);
        h.closePath();
      }
    : () => {
        h.moveTo(tp * 0.02, -T + 0.2);
        h.lineTo(-tp * 0.14, -T - 2);
        h.lineTo(tp * 0.66, -T - 0.4);
        h.lineTo(tp * 0.42, -T + 1.9);
        h.lineTo(tp * 0.6, -T * 0.4);
        h.lineTo(tp * 0.2, -T * 0.32);
        h.closePath();
      };
  inked(h, L.lapel, lapel, 0.9);
  clipTo(h, lapel, () => ell(h, SHEEN, tp * 0.36, -T * 0.78, 1.4, 4, -0.2));
  h.restore();
  // The silk scarf over both shoulders, its ends hanging down the front past the lapels, fringed: it shows either side of his chin and
  // past his arms, where the rest of his chest can't.
  if (L.scarf) {
    strokeP(h, INK, 3.6, () => {
      h.moveTo(-O.top - 1.6, -T - 0.4);
      h.quadraticCurveTo(0, -T - 2.6, O.top + 1.8, -T - 0.4);
    });
    strokeP(h, L.scarf, 2.2, () => {
      h.moveTo(-O.top - 1.6, -T - 0.4);
      h.quadraticCurveTo(0, -T - 2.6, O.top + 1.8, -T - 0.4);
    });
    for (const [x0, x1, w] of [[-tp * 0.95, -tp * 0.8, 2.3], [tp * 1.05, tp * 0.95, 2.1]]) {
      inked(h, L.scarf, () => {
        h.moveTo(x0 - w * 0.5, -T - 0.8);
        h.lineTo(x0 + w * 0.5, -T - 0.8);
        h.quadraticCurveTo(x1 + w * 0.7, -T * 0.5, x1 + w * 0.5, -1.2);
        h.lineTo(x1 - w * 0.5, -1.2);
        h.quadraticCurveTo(x1 - w * 0.7, -T * 0.5, x0 - w * 0.5, -T - 0.8);
        h.closePath();
      }, 0.8);
      strokeP(h, 'rgba(0,0,0,.16)', 0.45, () => {
        h.moveTo(x0 + 0.2, -T);
        h.quadraticCurveTo(x1 + 0.1, -T * 0.5, x1 + 0.2, -1.6);
      });
      for (let k = -1; k <= 1; k++) strokeP(h, L.scarf, 0.4, () => {
        h.moveTo(x1 + k * w * 0.32, -1.2);
        h.lineTo(x1 + k * w * 0.32, 0.2);
      });
    }
  }
  h.save();
  h.translate(FX, 0);
  // Buttons: two rows for a double-breasted, the wrap's edge down the front.
  const bt = L.db ? [[tp * 0.7, -T * 0.26], [tp * 0.7, -T * 0.08], [-tp * 0.1, -T * 0.26], [-tp * 0.1, -T * 0.08]] : [[tp * 0.66, -T * 0.2], [tp * 0.66, -T * 0.02]];
  for (const [x, y] of bt) {
    inked(h, '#1a1a1e', () => h.arc(x, y, 0.62, 0, TAU), 0.4);
    ell(h, 'rgba(255,255,255,.3)', x - 0.18, y - 0.2, 0.2, 0.2);
  }
  if (L.db) strokeP(h, 'rgba(0,0,0,.5)', 0.6, () => {
    h.moveTo(tp * 0.6, -T * 0.32);
    h.quadraticCurveTo(tp * 0.98, -T * 0.12, tp * 0.86, 1.6);
  });
  // Gold: the watch chain from a button to the pocket, the pen's clip, the crest pin.
  if (L.chain) {
    const [x, y] = L.vest ? [tp * 0.6, -T * 0.3] : bt[0];
    strokeP(h, GOLD, 0.45, () => {
      h.moveTo(x, y);
      h.quadraticCurveTo(tp * 0.1, y + 2.4, -O.bot * 0.5, y + 0.4);
    });
    ell(h, GOLD, -O.bot * 0.5, y + 0.4, 0.6, 0.6);
  }
  // The breast pocket (on the far side of the chest): a pen, a square, or a welt.
  const px = -O.bot * 0.36;
  const py = -T * 0.64;
  if (L.pen) {
    inked(h, '#0f0f12', () => h.roundRect(px + 0.5, py - 2.4, 0.8, 2.8, 0.3), 0.4);
    fillP(h, GOLD, () => h.rect(px + 0.55, py - 2.6, 0.7, 0.5));
    fillP(h, GOLD, () => h.rect(px + 1.15, py - 2.2, 0.25, 1.6));
  }
  if (L.square) inked(h, L.square, () => {
    h.moveTo(px - 0.6, py);
    h.lineTo(px + 2.4, py);
    h.lineTo(px + 1.9, py - 1.6);
    h.lineTo(px + 1.1, py - 0.7);
    h.lineTo(px + 0.4, py - 1.8);
    h.closePath();
  }, 0.6);
  fillP(h, 'rgba(0,0,0,.4)', () => h.rect(px - 0.7, py, 3.2, 0.45));
  if (L.crest) {
    inked(h, GOLD, () => {
      h.moveTo(tp * 0.5, -T * 0.86);
      h.lineTo(tp * 0.5 + 1.1, -T * 0.86 + 0.8);
      h.lineTo(tp * 0.5, -T * 0.86 + 2);
      h.lineTo(tp * 0.5 - 1.1, -T * 0.86 + 0.8);
      h.closePath();
    }, 0.5);
    ell(h, '#7a1016', tp * 0.5, -T * 0.86 + 0.9, 0.45, 0.45);
  }
  h.restore();
}
// The Enforcer has no jacket: a black shirt open at the throat, oxblood braces, a leather shoulder holster with a revolver's butt.
function enforcerFront(h, L) {
  const T = O.torso;
  const tp = O.top;
  const B = O.bot;
  // The open collar: a dark V at the throat, his skin in it, the collar's points.
  inked(h, L.skin, () => {
    h.moveTo(tp * 0.1, -T + 0.2);
    h.lineTo(tp * 0.95, -T + 0.2);
    h.lineTo(tp * 0.56, -T * 0.7);
    h.closePath();
  }, 0.7);
  for (const [a, b] of [[[tp * 0.1, -T + 0.2], [tp * 0.42, -T * 0.78]], [[tp * 0.95, -T + 0.2], [tp * 0.7, -T * 0.78]]]) inked(h, L.shirt, () => {
    h.moveTo(...a);
    h.lineTo(...b);
    h.lineTo(a[0] + (b[0] - a[0]) * 0.2 + 1, a[1] - 0.6);
    h.closePath();
  }, 0.6);
  // The shirt's buttons and placket.
  strokeP(h, 'rgba(255,255,255,.12)', 0.4, () => {
    h.moveTo(tp * 0.56, -T * 0.68);
    h.lineTo(tp * 0.6, 0);
  });
  for (let k = 0; k < 3; k++) ell(h, '#3a3a40', tp * 0.6, -T * 0.52 + k * 3, 0.32, 0.32);
  // Braces: oxblood, over both shoulders to the waistband, their brass clips.
  for (const [x0, x1] of [[tp * 0.85, tp * 0.75], [-tp * 1.05, -tp * 0.8]]) {
    strokeP(h, INK, 3, () => {
      h.moveTo(x0, -T - 1.2);
      h.lineTo(x1, -0.6);
    });
    strokeP(h, L.braces, 1.9, () => {
      h.moveTo(x0, -T - 1.2);
      h.lineTo(x1, -0.6);
    });
    inked(h, '#b08a3c', () => h.rect(x1 - 0.8, -1.6, 1.6, 1.1), 0.4);
  }
  // The shoulder holster: the strap round the far shoulder, the leather pouch under the far arm, the revolver's checkered butt.
  strokeP(h, INK, 2.3, () => {
    h.moveTo(tp * 0.6, -T - 0.4);
    h.quadraticCurveTo(-1, -T * 0.6, -B * 0.85, -T * 0.32);
  });
  strokeP(h, '#5a3a22', 1.4, () => {
    h.moveTo(tp * 0.6, -T - 0.4);
    h.quadraticCurveTo(-1, -T * 0.6, -B * 0.85, -T * 0.32);
  });
  inked(h, '#4a2e1a', () => h.roundRect(-B - 0.6, -T * 0.5, 3.4, 6.2, 1.1), 0.9);
  inked(h, '#2a2a30', () => h.roundRect(-B - 0.2, -T * 0.5 - 2.2, 2.4, 2.8, [0.9, 0.9, 0.3, 0.3]), 0.7);
  strokeP(h, 'rgba(255,255,255,.18)', 0.3, () => {
    h.moveTo(-B + 0.2, -T * 0.5 - 1.6);
    h.lineTo(-B + 1.6, -T * 0.5 - 0.4);
  });
  // A belt with a heavy buckle.
  inked(h, '#191512', () => h.rect(-B - 0.4, -1.6, B * 2 + 0.8, 1.8), 0.7);
  inked(h, '#9a7a3a', () => h.roundRect(tp * 0.3, -1.9, 2, 2.4, 0.4), 0.5);
}

// ---------- Arms and legs ----------
function capArm(g, S, A, L, near, shape) {
  limb(g, O.limbW, [S, A.j, A.e], near);
  const c = near ? L.cloth : L.dark;
  if (L.shirtOnly) {
    // Black sleeves rolled to the elbow, thick bare forearms.
    for (const [col, w] of [[INK, O.limbW + 4.4], [c, O.limbW + 2.8]]) strokeP(g, col, w, () => {
      g.moveTo(S[0], S[1]);
      g.lineTo(A.j[0], A.j[1]);
    });
    inked(g, c, () => g.ellipse(...mid(S, A.j, 0.92), 3.4, 2.6, angOf(S, A.j) + Math.PI / 2, 0, TAU), 0.8);
    const w = mid(A.j, A.e, 0.86);
    for (const [col, lw] of [[INK, O.limbW + 3], [near ? L.skin : '#b88a66', O.limbW + 1.5]]) strokeP(g, col, lw, () => {
      g.moveTo(A.j[0], A.j[1]);
      g.lineTo(w[0], w[1]);
    });
    // Round: lit along the top, the underside in shade, veins of shadow.
    along(g, A.j, w, (l) => {
      fillP(g, 'rgba(110,60,36,.38)', () => g.roundRect(0, 0.4, l, 2, 1));
      if (near) fillP(g, 'rgba(255,240,220,.26)', () => g.roundRect(0.5, -2.2, l - 1, 0.9, 0.45));
    });
  } else {
    const w = mid(A.j, A.e, 0.72);
    for (const [col, lw] of [[INK, O.limbW + 4], [c, O.limbW + 2.3]]) strokeP(g, col, lw, () => {
      g.moveTo(S[0], S[1]);
      g.lineTo(A.j[0], A.j[1]);
      g.lineTo(w[0], w[1]);
    });
    if (near && L.stripe) strokeP(g, L.stripe, 0.4, () => {
      g.moveTo(S[0], S[1] - 1);
      g.lineTo(A.j[0], A.j[1] - 1.2);
      g.lineTo(w[0], w[1] - 1);
    });
    if (near) strokeP(g, SHEEN, 0.6, () => {
      g.moveTo(S[0] + 0.4, S[1] - 1.4);
      g.lineTo(A.j[0] + 0.4, A.j[1] - 1.5);
    });
    // The shirt cuff showing past the sleeve, a gold link on it.
    along(g, A.j, A.e, (l) => {
      inked(g, L.shirt, () => g.roundRect(l * 0.7, -2.1, 1.5, 4.2, 0.5), 0.6);
      if (near) ell(g, GOLD, l * 0.76, 0.7, 0.5, 0.5);
    });
  }
  hand(g, A.e, O.handR * (near ? 1 : 0.94), shape, angOf(A.j, A.e), near);
  if (!near) return;
  // What his hand wears: brass knuckles, a signet ring, a gold watch.
  along(g, A.j, A.e, (l) => {
    if (L.knuckles) {
      inked(g, '#b8964a', () => g.roundRect(l + 0.6, -2.8, 2, 5.6, 0.9), 0.6);
      for (let k = 0; k < 3; k++) ell(g, '#6a5428', l + 1.6, -1.7 + k * 1.7, 0.45, 0.45);
    }
    if (L.signet) {
      inked(g, GOLD, () => g.roundRect(l - 1.2, -1.9, 2, 1.4, 0.4), 0.6);
      fillP(g, '#5c0f19', () => g.rect(l - 0.7, -1.7, 1, 0.9));
    }
    if (L.watch) {
      inked(g, GOLD, () => g.ellipse(l * 0.66, 0, 1.6, 2.4, 0, 0, TAU), 0.6);
      ell(g, '#f3ecd8', l * 0.66 + 0.2, 0, 0.9, 1.5);
      strokeP(g, INK, 0.3, () => {
        g.moveTo(l * 0.66 + 0.2, 0);
        g.lineTo(l * 0.66 + 0.2, -1);
      });
    }
  });
}
function capLegs(g, P, r, L) {
  for (const i of [1, 0]) {
    const Lg = r.legs[i];
    const near = i === 0;
    const hip = r.hips[i];
    limb(g, O.limbW, [hip, Lg.j, Lg.e], near);
    const c = L.pants[i];
    for (const [col, lw] of [[INK, O.limbW + 3.8], [c, O.limbW + 2.1]]) strokeP(g, col, lw, () => {
      g.moveTo(hip[0], hip[1]);
      g.lineTo(Lg.j[0], Lg.j[1]);
      g.lineTo(Lg.e[0], Lg.e[1] - 1.2);
    }, 'butt');
    ell(g, c, Lg.j[0], Lg.j[1], (O.limbW + 2.1) / 2, (O.limbW + 2.1) / 2);
    // The crease, lit, and the trousers' turn-up over the shoe.
    if (near) strokeP(g, 'rgba(255,255,255,.16)', 0.45, () => {
      g.moveTo(Lg.j[0] + 1.2, Lg.j[1] - 0.6);
      g.lineTo(Lg.e[0] + 1.2, Lg.e[1] - 1.6);
    });
    along(g, Lg.j, Lg.e, (l) => strokeP(g, 'rgba(0,0,0,.4)', 0.5, () => {
      g.moveTo(l - 1.6, -2.9);
      g.lineTo(l - 1.6, 2.9);
    }));
    capShoe(g, Lg.e, P.feet[i].ang || 0, near, L);
  }
}
function capShoe(g, a, ang, near, L) {
  const [Lb, h] = O.boot;
  const [upper, cap] = L.shoe;
  g.save();
  g.translate(a[0], a[1]);
  g.rotate(ang);
  const body = () => {
    g.moveTo(-Lb * 0.3, h * 0.55);
    g.lineTo(Lb * 0.66, h * 0.55);
    g.quadraticCurveTo(Lb * 0.88, h * 0.52, Lb * 0.82, h * 0.2);
    g.quadraticCurveTo(Lb * 0.6, (L.boots ? -h * 0.5 : -h * 0.05), Lb * 0.2, (L.boots ? -h * 0.62 : -h * 0.2));
    g.lineTo(-Lb * 0.32, L.boots ? -h * 0.62 : -h * 0.12);
    g.closePath();
  };
  inked(g, upper, body, 1.4);
  // A spectator's toe cap and heel in black over the white.
  if (cap) clipTo(g, body, () => {
    fillP(g, cap, () => g.ellipse(Lb * 0.72, h * 0.3, Lb * 0.26, h * 0.6, 0, 0, TAU));
    fillP(g, cap, () => g.rect(-Lb * 0.4, -h, Lb * 0.24, h * 2));
  });
  fillP(g, '#2a1d12', () => g.rect(-Lb * 0.26, h * 0.36, Lb * 0.9, h * 0.18));
  fillP(g, cap ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.3)', () => g.ellipse(Lb * 0.56, h * 0.08, Lb * 0.14, h * 0.07, -0.35, 0, TAU));
  if (L.boots && near) strokeP(g, 'rgba(255,255,255,.14)', 0.4, () => {
    g.moveTo(Lb * 0.1, -h * 0.5);
    g.lineTo(Lb * 0.36, -h * 0.2);
  });
  g.restore();
}

// ---------- Heads ----------
// Hard faces only (Nov 17, Adrian: no wacky faces on his men): narrowed eyes and heavy brows, never an open mouth. 'ko' keeps its spirals.
const HARD = { calm: 'menace', focus: 'menace', angry: 'cold', surprised: 'cold', worried: 'cold', grit: 'menace', hurt: 'cold', effort: 'menace' };
function hair(g, rx, ry, L) {
  const c = L.hair;
  if (L.hairStyle === 'buzz') {
    // Cropped close: the scalp shows through, a hard line at the brow and round the ear.
    fillP(g, 'rgba(30,22,16,.72)', () => {
      g.moveTo(-rx * 1.2, ry * 0.2);
      g.quadraticCurveTo(-rx * 0.9, -ry * 0.2, -rx * 0.3, -ry * 0.3);
      g.quadraticCurveTo(rx * 0.3, -ry * 0.38, rx * 0.7, -ry * 0.62);
      g.lineTo(rx * 1.2, -ry * 1.3);
      g.lineTo(-rx * 1.2, -ry * 1.3);
      g.closePath();
    });
    ell(g, 'rgba(255,255,255,.12)', rx * 0.1, -ry * 0.72, rx * 0.4, ry * 0.1, -0.2);
    return;
  }
  fillP(g, c, () => {
    g.moveTo(-rx * 1.2, ry * (L.hairStyle === 'swept' ? 0.3 : 0.15));
    g.quadraticCurveTo(-rx * 0.6, -ry * 0.28, rx * 0.15, -ry * 0.44);
    g.quadraticCurveTo(rx * 0.7, -ry * 0.56, rx * 1.2, -ry * 0.48);
    g.lineTo(rx * 1.2, -ry * 1.3);
    g.lineTo(-rx * 1.2, -ry * 1.3);
    g.closePath();
  });
  // The comb lines, and the quiff's lit roll at the front.
  strokeP(g, L.hairStyle === 'swept' ? 'rgba(160,150,140,.4)' : 'rgba(255,255,255,.16)', 0.55, () => {
    for (const k of [0.5, 0.72, 0.92]) {
      g.moveTo(rx * 0.7, -ry * (0.5 + k * 0.2));
      g.quadraticCurveTo(-rx * 0.1, -ry * (0.42 + k * 0.34), -rx * 1.0, -ry * (0.05 + k * 0.4));
    }
  });
  if (L.hairStyle === 'quiff') {
    fillP(g, c, () => g.ellipse(rx * 0.5, -ry * 0.62, rx * 0.5, ry * 0.26, -0.25, 0, TAU));
    ell(g, 'rgba(255,255,255,.34)', rx * 0.45, -ry * 0.72, rx * 0.32, ry * 0.07, -0.3);
  }
  if (L.hairStyle === 'swept') ell(g, c, -rx * 0.92, ry * 0.22, rx * 0.2, ry * 0.3);
  // A hard side part, pale scalp in a thin line, and the comb's shine along it.
  if (L.hairStyle === 'part') {
    strokeP(g, 'rgba(236,194,156,.7)', 0.5, () => {
      g.moveTo(rx * 0.62, -ry * 0.62);
      g.quadraticCurveTo(rx * 0.1, -ry * 0.9, -rx * 0.5, -ry * 0.98);
    });
    ell(g, 'rgba(255,255,255,.22)', rx * 0.2, -ry * 0.7, rx * 0.42, ry * 0.07, -0.2);
  }
}
function capHead(L, withHat, k) {
  return (g, face, blink, lk) => {
    face = (L.faces ?? HARD)[face] ?? face;
    const rx = O.headRx;
    const ry = O.headRy;
    g.beginPath();
    headPath(g, rx, ry);
    g.fillStyle = L.skin;
    g.fill();
    g.save();
    g.clip();
    ell(g, 'rgba(150,90,50,.22)', -rx, ry * 0.25, rx * 0.55, ry * 1.1);
    ell(g, 'rgba(150,90,50,.18)', 0, ry * 1.05, rx * 0.9, ry * 0.3);
    ell(g, 'rgba(255,240,220,.26)', rx * 0.35, -ry * 0.3, rx * 0.35, ry * 0.25);
    // A hard jaw: the shade along it; stubble; hollow cheeks; the lines of age.
    ell(g, 'rgba(110,60,40,.18)', rx * 0.3, ry * 1.02, rx * 0.85, ry * 0.22);
    if (L.stubble) fillP(g, `rgba(40,36,44,${L.stubble})`, () => {
      g.moveTo(-rx * 0.5, ry * 0.5);
      g.quadraticCurveTo(-rx * 0.1, ry * 0.66, rx * 0.06, ry * 0.62);
      g.quadraticCurveTo(rx * 0.3, ry * 0.7, rx * 0.5, ry * 0.62);
      g.quadraticCurveTo(rx * 0.8, ry * 0.56, rx * 1.1, ry * 0.3);
      g.lineTo(rx * 1.1, ry * 1.2);
      g.lineTo(-rx * 0.5, ry * 1.2);
      g.closePath();
    });
    if (L.hollow) ell(g, 'rgba(120,70,50,.2)', rx * 0.5, ry * 0.66, rx * 0.26, ry * 0.16);
    if (L.age) strokeP(g, 'rgba(120,70,50,.35)', 0.45, () => {
      g.moveTo(rx * 0.72, ry * 0.36);
      g.lineTo(rx * 0.86, ry * 0.3);
      g.moveTo(rx * 0.7, ry * 0.46);
      g.lineTo(rx * 0.86, ry * 0.46);
      g.moveTo(rx * 0.12, ry * 0.62);
      g.quadraticCurveTo(rx * 0.28, ry * 0.78, rx * 0.22, ry * 0.92);
    });
    hair(g, rx, ry, L);
    // The brim's shade over his brow, down to the middle of his eyes: he looks out from under it.
    if (withHat) {
      ell(g, 'rgba(0,0,0,.3)', rx * 0.2, -ry * 0.05, rx * 1.3, ry * 0.42);
      fillP(g, 'rgba(10,6,4,.32)', () => {
        g.moveTo(-rx * 1.1, ry * 0.18);
        g.quadraticCurveTo(rx * 0.2, ry * 0.46, rx * 1.1, ry * 0.36);
        g.lineTo(rx * 1.1, -ry);
        g.lineTo(-rx * 1.1, -ry);
        g.closePath();
      });
    }
    g.restore();
    g.beginPath();
    headPath(g, rx, ry);
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.stroke();
    drawFace(g, face, blink, lk);
    if (face !== 'ko' && !blink && !L.soft) lids(g, rx, ry, L, lk, withHat);
    if (face !== 'ko') marks(g, rx, ry, L);
    if (withHat) capHat(g, k, false);
  };
}
// Heavy upper lids (Dec 15): the top of each eye cut off on a slant, low toward the nose, so he glares; in the brim's shade under a hat.
// The eyes' places are sniper.js drawFace's.
function lids(g, rx, ry, L, look = 0, hat) {
  const lx = look * rx * 0.1;
  const ey = ry * 0.42;
  const tone = hat ? shade(L.skin, 0.62) : shade(L.skin, 0.86);
  for (const [x, d, w] of [[-rx * 0.06 + lx, 1, 1], [rx * 0.46 + lx, -1, 0.86]]) {
    const hw = 1.9 * w;
    const lid = () => {
      g.moveTo(x - hw, ey - 0.5 - d * 0.75);
      g.lineTo(x + hw, ey - 0.5 + d * 0.75);
      g.lineTo(x + hw, ey - 3.4);
      g.lineTo(x - hw, ey - 3.4);
      g.closePath();
    };
    // Only over the eye itself (a box over the skin showed as a patch of another tone).
    clipTo(g, () => g.ellipse(x, ey, 1.45 * w, 2.5, 0, 0, TAU), () => fillP(g, tone, lid));
    strokeP(g, INK, 0.9, () => {
      g.moveTo(x - hw, ey - 0.5 - d * 0.75);
      g.lineTo(x + hw, ey - 0.5 + d * 0.75);
    });
  }
}
// A skin tone darkened by k (0-1), as #rrggbb.
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.round(v * k).toString(16).padStart(2, '0');
  return `#${c(n >> 16)}${c((n >> 8) & 255)}${c(n & 255)}`;
}
// What's on his face: the spectacles, the tape, the scar, the white brows.
function marks(g, rx, ry, L) {
  const ey = ry * 0.42;
  if (L.specs) {
    // Steel, small and rectangular, low on the nose: he looks over them.
    for (const [x, w] of [[-rx * 0.06, 2.9], [rx * 0.46, 2.5]]) {
      fillP(g, 'rgba(220,235,255,.16)', () => g.roundRect(x - w, ey - 0.4, w * 2, 2.6, 0.6));
      strokeP(g, INK, 1.2, () => g.roundRect(x - w, ey - 0.4, w * 2, 2.6, 0.6));
      strokeP(g, '#c9ced6', 0.5, () => g.roundRect(x - w, ey - 0.4, w * 2, 2.6, 0.6));
    }
    strokeP(g, '#c9ced6', 0.55, () => {
      g.moveTo(-rx * 0.06 + 2.9, ey + 0.4);
      g.lineTo(rx * 0.46 - 2.5, ey + 0.4);
      g.moveTo(-rx * 0.06 - 2.9, ey + 0.4);
      g.lineTo(-rx * 0.66, ey - 0.6);
    });
    ell(g, 'rgba(255,255,255,.6)', -rx * 0.06 + 1.6, ey + 0.3, 0.8, 0.35, -0.4);
  }
  if (L.tape) {
    const x = rx * 0.2;
    const y = ry * 0.58;
    inked(g, '#efe6d2', () => g.roundRect(x - 2.8, y - 0.75, 5.6, 1.5, 0.4), 0.5);
    inked(g, '#efe6d2', () => g.roundRect(x - 0.75, y - 2.5, 1.5, 5, 0.4), 0.5);
    ell(g, 'rgba(140,40,30,.35)', x + 1.6, y + 1.4, 0.8, 0.5);
  }
  if (L.scar) {
    // An old cut, healed pale: through the near brow, past the eye, down the cheek; a darker edge on its lower side.
    const path = () => {
      g.moveTo(rx * 0.38, ry * 0.0);
      g.quadraticCurveTo(rx * 0.56, ry * 0.42, rx * 0.64, ry * 0.84);
    };
    strokeP(g, 'rgba(110,50,36,.45)', 1.2, path);
    strokeP(g, 'rgba(244,214,196,.95)', 0.55, path);
  }
  if (L.brows) {
    // Heavy white brows over the narrowed eyes, drawn down at the middle.
    // d: which end is the inner one (toward the other eye), drawn down.
    for (const [x, d, w] of [[-rx * 0.06, 1, 1], [rx * 0.46, -1, 0.86]]) {
      const yo = ey - 3.4;
      inked(g, L.brows, () => {
        g.moveTo(x - 2.8 * w, yo - d * 0.9);
        g.quadraticCurveTo(x, yo - 1.6, x + 2.8 * w, yo + d * 0.9);
        g.lineTo(x + 2.6 * w, yo + 1.6 + d * 0.9);
        g.quadraticCurveTo(x, yo + 0.4, x - 2.6 * w, yo + 1.6 - d * 0.9);
        g.closePath();
      }, 0.6);
    }
  }
}

// ---------- Hats (head frame, facing +x) ----------
// k: who; alone: drawn on its own (the one knocked off), its brim's middle at 0,0.
export function capHat(g, k, alone = true) {
  const H = LOOKS[k].hat;
  const rx = O.headRx;
  const ry = O.headRy;
  g.save();
  if (alone) g.translate(0, -ry * 0.02);
  if (H.kind === 'cap') flatCap(g, rx, ry, H);
  else if (H.kind === 'homburg') homburg(g, rx, ry, H);
  else fedora(g, rx, ry, H, H.kind === 'trilby');
  g.restore();
}
// The fedora (the Old Man's, the Young One's) and the trilby (the Smoker's: a short stingy brim, a taller crown). The Don's shape without
// the feather: a brim snapped down at the front, a creased crown pinched at the front.
function fedora(g, rx, ry, H, trilby) {
  const w = trilby ? 0.72 : H.wide ?? 1;
  g.rotate(0.05);
  const brim = () => {
    g.moveTo(-rx * 1.5 * w, -ry * 0.28);
    g.quadraticCurveTo(-rx * 1.2 * w, -ry * 0.02, -rx * 0.4, ry * 0.05);
    g.quadraticCurveTo(rx * 0.8, ry * 0.12, rx * 1.62 * w, ry * (trilby ? 0.24 : 0.36));
    g.quadraticCurveTo(rx * 1.7 * w, ry * 0.24, rx * 1.56 * w, ry * 0.14);
    g.quadraticCurveTo(rx * 0.7, -ry * 0.1, -rx * 0.5, -ry * 0.18);
    g.quadraticCurveTo(-rx * 1.2 * w, -ry * 0.24, -rx * 1.5 * w, -ry * 0.28);
    g.closePath();
  };
  inked(g, H.brim, brim, 1.7);
  clipTo(g, brim, () => fillP(g, 'rgba(255,255,255,.08)', () => g.ellipse(rx * 0.6, ry * 0.02, rx * 0.9, ry * 0.08, 0.14, 0, TAU)));
  strokeP(g, 'rgba(255,255,255,.22)', 0.55, () => {
    g.moveTo(-rx * 0.4, ry * 0.06);
    g.quadraticCurveTo(rx * 0.8, ry * 0.14, rx * 1.5 * w, ry * (trilby ? 0.2 : 0.31));
  });
  const top = trilby ? 1.16 : 1.02;
  const crown = () => {
    g.moveTo(-rx * 0.9, -ry * 0.14);
    g.lineTo(-rx * 0.8, -ry * (top - 0.24));
    g.quadraticCurveTo(-rx * 0.76, -ry * top, -rx * 0.46, -ry * top);
    g.quadraticCurveTo(-rx * 0.1, -ry * (top - 0.12), rx * 0.2, -ry * (top - 0.04));
    g.quadraticCurveTo(rx * 0.6, -ry * (top + 0.02), rx * 0.76, -ry * (top - 0.18));
    g.quadraticCurveTo(rx * 0.94, -ry * (top - 0.44), rx * 0.98, ry * 0.02);
    g.quadraticCurveTo(0, -ry * 0.2, -rx * 0.9, -ry * 0.14);
    g.closePath();
  };
  inked(g, H.felt, crown, 1.8);
  clipTo(g, crown, () => {
    fillP(g, 'rgba(0,0,0,.34)', () => g.ellipse(-rx * 0.9, -ry * 0.5, rx * 0.4, ry * 0.7, 0.1, 0, TAU));
    fillP(g, 'rgba(255,255,255,.1)', () => g.ellipse(rx * 0.35, -ry * 0.62, rx * 0.32, ry * 0.22, -0.3, 0, TAU));
    fillP(g, 'rgba(0,0,0,.35)', () => g.ellipse(rx * 0.7, -ry * 0.62, rx * 0.12, ry * 0.2, -0.3, 0, TAU));
    strokeP(g, 'rgba(0,0,0,.5)', 1, () => {
      g.moveTo(-rx * 0.6, -ry * (top - 0.08));
      g.quadraticCurveTo(-rx * 0.1, -ry * (top - 0.22), rx * 0.54, -ry * (top - 0.12));
    });
  });
  // The band, its bow behind.
  const band = () => {
    g.moveTo(-rx * 0.95, -ry * 0.4);
    g.quadraticCurveTo(0, -ry * 0.52, rx * 0.98, -ry * 0.22);
    g.lineTo(rx * 0.97, ry * 0.0);
    g.quadraticCurveTo(0, -ry * 0.2, -rx * 0.92, -ry * 0.14);
    g.closePath();
  };
  inked(g, H.band, band, 1.1);
  strokeP(g, 'rgba(255,255,255,.16)', 0.4, () => {
    g.moveTo(-rx * 0.9, -ry * 0.36);
    g.quadraticCurveTo(0, -ry * 0.47, rx * 0.95, -ry * 0.19);
  });
  inked(g, H.band, () => g.roundRect(-rx * 0.98, -ry * 0.36, 2.6, 3, 0.6), 0.8);
  if (trilby) ell(g, '#c9ced6', -rx * 0.62, -ry * 0.27, 0.6, 0.6);
}
// The homburg: a stiff brim turned up all round with a bound edge, a crown with one dent down its middle and no pinch, a broad band.
function homburg(g, rx, ry, H) {
  g.rotate(0.03);
  const brim = () => {
    g.moveTo(-rx * 1.32, -ry * 0.42);
    g.quadraticCurveTo(-rx * 1.26, -ry * 0.06, -rx * 0.5, ry * 0.02);
    g.quadraticCurveTo(rx * 0.7, ry * 0.08, rx * 1.36, -ry * 0.2);
    g.quadraticCurveTo(rx * 1.46, -ry * 0.34, rx * 1.3, -ry * 0.34);
    g.quadraticCurveTo(rx * 0.6, -ry * 0.12, -rx * 0.5, -ry * 0.16);
    g.quadraticCurveTo(-rx * 1.1, -ry * 0.2, -rx * 1.32, -ry * 0.42);
    g.closePath();
  };
  inked(g, H.brim, brim, 1.7);
  // The curled edge, bound in grosgrain: a lit roll along the front.
  strokeP(g, 'rgba(255,255,255,.24)', 0.7, () => {
    g.moveTo(-rx * 0.5, ry * 0.0);
    g.quadraticCurveTo(rx * 0.7, ry * 0.05, rx * 1.3, -ry * 0.24);
  });
  const crown = () => {
    g.moveTo(-rx * 0.88, -ry * 0.16);
    g.quadraticCurveTo(-rx * 0.92, -ry * 0.9, -rx * 0.6, -ry * 1.08);
    g.quadraticCurveTo(0, -ry * 1.16, rx * 0.6, -ry * 1.06);
    g.quadraticCurveTo(rx * 0.92, -ry * 0.9, rx * 0.9, -ry * 0.12);
    g.quadraticCurveTo(0, -ry * 0.22, -rx * 0.88, -ry * 0.16);
    g.closePath();
  };
  inked(g, H.felt, crown, 1.8);
  clipTo(g, crown, () => {
    fillP(g, 'rgba(0,0,0,.36)', () => g.ellipse(-rx * 0.86, -ry * 0.55, rx * 0.38, ry * 0.7, 0.1, 0, TAU));
    fillP(g, 'rgba(255,255,255,.1)', () => g.ellipse(rx * 0.4, -ry * 0.7, rx * 0.3, ry * 0.24, -0.2, 0, TAU));
    // The one dent down the middle, lit along its far lip.
    strokeP(g, 'rgba(0,0,0,.55)', 1.2, () => {
      g.moveTo(-rx * 0.55, -ry * 1.04);
      g.quadraticCurveTo(0, -ry * 0.94, rx * 0.5, -ry * 1.02);
    });
    strokeP(g, 'rgba(255,255,255,.14)', 0.5, () => {
      g.moveTo(-rx * 0.5, -ry * 1.1);
      g.quadraticCurveTo(0, -ry * 1.02, rx * 0.46, -ry * 1.08);
    });
  });
  const band = () => {
    g.moveTo(-rx * 0.9, -ry * 0.46);
    g.quadraticCurveTo(0, -ry * 0.56, rx * 0.92, -ry * 0.44);
    g.lineTo(rx * 0.9, -ry * 0.14);
    g.quadraticCurveTo(0, -ry * 0.24, -rx * 0.88, -ry * 0.16);
    g.closePath();
  };
  inked(g, H.band, band, 1.1);
  inked(g, H.band, () => g.roundRect(-rx * 0.96, -ry * 0.42, 2.4, 3.2, 0.6), 0.8);
}
// The flat cap: tweed, eight panels puffed forward over his brow, a short stiff peak pulled low, a button on top.
function flatCap(g, rx, ry, H) {
  g.rotate(0.06);
  const body = () => {
    g.moveTo(-rx * 1.02, -ry * 0.1);
    g.quadraticCurveTo(-rx * 1.1, -ry * 0.86, -rx * 0.3, -ry * 1.02);
    g.quadraticCurveTo(rx * 0.7, -ry * 1.1, rx * 1.3, -ry * 0.5);
    g.quadraticCurveTo(rx * 1.42, -ry * 0.24, rx * 1.1, -ry * 0.1);
    g.quadraticCurveTo(0, -ry * 0.24, -rx * 1.02, -ry * 0.1);
    g.closePath();
  };
  inked(g, H.felt, body, 1.8);
  clipTo(g, body, () => {
    fillP(g, 'rgba(0,0,0,.34)', () => g.ellipse(-rx * 0.9, -ry * 0.45, rx * 0.45, ry * 0.6, 0.1, 0, TAU));
    fillP(g, 'rgba(255,255,255,.1)', () => g.ellipse(rx * 0.4, -ry * 0.78, rx * 0.5, ry * 0.18, -0.25, 0, TAU));
    // The panels' seams.
    strokeP(g, 'rgba(0,0,0,.4)', 0.5, () => {
      for (const x of [-0.5, 0.1, 0.7]) {
        g.moveTo(rx * 0.1, -ry * 1.04);
        g.quadraticCurveTo(rx * x, -ry * 0.7, rx * (x * 1.4 + 0.1), -ry * 0.16);
      }
    });
  });
  // The peak: short, stiff, pulled down over the brow.
  const peak = () => {
    g.moveTo(rx * 0.5, -ry * 0.16);
    g.quadraticCurveTo(rx * 1.3, -ry * 0.22, rx * 1.62, ry * 0.12);
    g.quadraticCurveTo(rx * 1.3, ry * 0.2, rx * 0.5, ry * 0.02);
    g.closePath();
  };
  inked(g, H.brim, peak, 1.4);
  strokeP(g, 'rgba(255,255,255,.16)', 0.45, () => {
    g.moveTo(rx * 0.6, -ry * 0.12);
    g.quadraticCurveTo(rx * 1.3, -ry * 0.16, rx * 1.56, ry * 0.08);
  });
  inked(g, H.brim, () => g.arc(rx * 0.1, -ry * 1.04, 1.1, 0, TAU), 0.6);
}

// ---------- The costumes (sniper.js's C) ----------
export const CAPTAIN_LOOKS = LOOKS.map((L, k) => {
  const C = {
    id: `cap${k}r`,
    maxK: 12,
    back: (h, P, r) => {
      capArm(h, r.fS, r.farArm, L, false, 'fist');
      capLegs(h, P, r, L);
      suit(h, P, r, L);
    },
    front: (h, r, shape) => capArm(h, r.nS, r.nearArm, L, true, shape),
    head: capHead(L, false, k),
  };
  return { bare: C, hat: { ...C, id: `cap${k}rh`, head: capHead(L, true, k) } };
});
