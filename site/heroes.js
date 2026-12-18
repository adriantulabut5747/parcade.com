// Drawing the heroes, their guns and the power-up icons. All original, all made of plain shapes.
import { BRUTE_K, CRESCENT, ANGLER, ARC, AQUILLES, CASSIO, DEXTAR, DUSK, FAN_GUARD, FLAME, HANDLER, ILLUSIONIST, ITEMS, KEN_BOY, EMMAN_BOY, LASER, LOOKOUT, MAFIA, MASKED, MINIGUN, BOURBON, NINJA, PISTOL, POACHER, RIFLE, MAE, RIME, ROCKET, SANTA, SEEDEA, SHADE, SHIFTER, SHOTGUN, SHURIKEN, SNIPER, SNIPER_GUN, SNUFF, SPRINTER, TETHER, TRAPPER, VI } from './sim.js';
import { castLean, oldBodyProp } from './casts.js';
import { drawCrateGun } from './guns.js';
import { bossStandBody, mafiaBody, stampBoss, stampBrute, stampMafia } from './boss.js';
import { stampSoldier } from './soldier.js';
import { AIM_LIFT, heldRifle, setBag, setWearing, sniperBody, sniperReach as newSniperReach, stampSniper } from './sniper.js';
import { kenBody, stampKen } from './ken.js';
import { folkBody } from './folk.js';
import { CAST, TOWN_ITEMS, townItem } from './townfolk.js';
import { emmanBody, stampEmman } from './emman.js';
import { mossBody, stampMoss } from './moss.js';
import { rodsBody, stampRods } from './rods.js';
import { shadeBody, stampShade } from './shade.js';
import { duskBody, stampDusk } from './dusk.js';
import { santaBody, stampSanta } from './santa.js';
import { shifterBody, stampShifter } from './shifter.js';
import { dextarBody, stampDextar } from './dextar.js';
import { seedeaBody, stampSeedea } from './seedea.js';
import { sprinterBody, stampSprinter } from './sprinter.js';
import { stampTether, tetherBody } from './tether.js';
import { cassioBody, drawBike, stampCassio } from './cassio.js';
import { aquillesBody, stampAquilles, aspis, aspisWear, GUARD_SX, GUARD_DEPTH } from './aquilles.js';
import { stampVi, viBody } from './vi.js';
import { rimeBody, stampRime } from './rime.js';
import { euanBody, stampEuan } from './euan.js';
import { girlFan, girlOf, guardBody, maeBody, stampGuard, stampMae } from './mae.js';
import { williamBody, stampWilliam } from './william.js';
import { BUFF as KALPE_BUFF, kalpeBody, manOf, stampKalpe } from './kalpe.js';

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
// The crate guns (Dec 14) by number: Carbine 11, Battle rifle 12, Sawn-off 13, Pump gun 14, Drum gun 15, Belt gun 16, Crescent 17.
export const MUZZLE = { [PISTOL]: 27, [SNIPER_GUN]: 48, [RIFLE]: 40, [SHOTGUN]: 36, [ROCKET]: 38, [MINIGUN]: 40, [FLAME]: 36, [LASER]: 40, [ARC]: 34, [SHURIKEN]: 24, [SNUFF]: 27, 11: 33, 12: 46, 13: 24, 14: 37, 15: 37, 16: 45, 17: 22 };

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
// slide 0-1: the slide back off the barrel (a shot, Dec 14).
function pistolArt(g, y, slide = 0) {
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
  if (slide) gunSlab(g, 14, y - 2.4, 11, 3, 0.8, '#5a616d', '#3a3f48', null, 1);
  g.save();
  g.translate(-5 * slide, 0);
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
  g.restore();
}

// The Sprinter's arc gun (Dec 12): a royal blue body and grip, a barrel of five coils, lit for each shot left, and two copper prongs.
function arcGun(g, y, ammo) {
  part(g, '#3546a8', -4, y - 4.5, 15, 9, 3);
  part(g, '#1b2358', 2, y + 3, 5.5, 8, 2);
  part(g, '#1b2358', 10, y - 2.6, 18, 5.2, 1.6);
  for (let i = 0; i < 5; i++) {
    const x = 11.6 + i * 3.3;
    const on = i < ammo;
    outlined(g, on ? '#ffe46a' : '#8a5a2a', () => g.roundRect(x, y - 3.8, 2.2, 7.6, 1), 1.2);
    if (on) {
      g.fillStyle = 'rgba(255,255,255,.7)';
      g.fillRect(x + 0.5, y - 3, 0.8, 2);
    }
  }
  for (const d of [-1, 1]) {
    outlined(g, '#c8743a', () => {
      g.moveTo(28, y + d * 1.4);
      g.lineTo(34, y + d * 3.2);
      g.lineTo(34, y + d * 1.6);
      g.lineTo(29.6, y + d * 0.2);
      g.closePath();
    }, 1.2);
  }
  outlined(g, GOLD, () => g.arc(1.6, y, 2, 0, Math.PI * 2), 1.2);
}

export function drawGun(g, gun, y, t, ammo = 5) {
  // The crate guns (Dec 14): guns.js.
  if (drawCrateGun(g, gun, y)) return;
  if (gun === SNIPER_GUN) {
    heldRifle(g, y);
  } else if (gun === ARC) {
    arcGun(g, y, ammo);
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

// ---------- The Sniper's clothes ----------
// Started over Dec 14 (Adrian): six slots, and in each only what he wears now; every other piece is gone (docs/clothes.md lists them and
// where they came from). Slot names his pick. Item 0 of a slot is his own and always yours; a new piece goes after it, found as 'cap1'.
// His eyepiece is no slot: it never comes off (Adrian: "that's his personality"). The red scarf is part of him too. Piece names and
// lines mine, unseen.
export const SLOTS = { cap: 'Headgear', mask: 'Mask', top: 'Jacket', bot: 'Trousers', back: 'Pack', gun: 'Gun Finish' };
// Shut for now (Adrian): shown with a lock, never opened.
export const LOCKED_SLOT = 'gun';
// Thirteen sets from Dec 15 (wg003: "more intimidating"), drawn in wardrobe.js: The Don, The Ronin, The Outlaw, The Stalker, and later that day
// The Plague Doctor, The Berserker, The Raider, then The Machine and The Leviathan, The Breacher, The Warden, The Mourner, The Deep Diver and The Handler. One piece per
// slot each. Four come from chests (campaign.js `CHESTS`); the Don, Outlaw, Stalker, Warden, Breacher, Mourner, Handler, Machine and Ronin from their boss, a
// piece per difficulty (campaign.js `BOSS_SETS`); the Deep Diver has no find yet (Adrian, Dec 16: it goes somewhere else later). A `null` is
// a piece taken out (the Wraith and the Barrow King, Dec 16): its id stays empty so every later piece keeps its own. Names, lines and looks mine.
export const CLOTHES = {
  cap: [
    { name: 'Watch Cap', line: 'Black wool, cuffed. For the long nights on a ridge.' },
    { name: 'Undertaker Fedora', line: 'Black felt, snapped low, a crow feather in the band. Whoever he looks at sees the brim first.', set: 'don' },
    { name: 'Split Kasa', line: 'Black lacquered straw. The notch is where a blade missed.', set: 'ronin' },
    { name: "Dead Man's Brim", line: 'Flat and black, three conchos, a rattle at the back. The hole came with it.', set: 'outlaw' },
    { name: 'Croc Jaw', line: "The Kill Pit's biggest, worn as a helm. Its eye still watches.", set: 'stalker' },
    { name: "Physician's Hat", line: 'Tall, black and waxed, over a hood that keeps the air out.', set: 'plague' },
    { name: 'Horned Helm', line: "Riveted iron, a goat's horns swept back, the brow set in a scowl.", set: 'berserker' },
    { name: 'Sun Wrap', line: 'Bleached by a hundred noons. The goggles come down when the sand does.', set: 'raider' },
    { name: 'Dead Signal Helm', line: 'Gunmetal, one red line where a face should be. The arm over it is listening too.', set: 'machine' },
    { name: 'Angler Hood', line: 'A deep fish worn as a hood. The lure is the last light most things see.', set: 'leviathan' },
    null, // the Wraith, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Boarding Helm', line: 'Steel under a rag cover, five tallies scratched on the side and one shark tooth on a cord. Taken off a boat, with the tooth.', set: 'breach' },
    { name: "Warden's Sallet", line: 'Blackened steel with a long tail down the neck, red under it. The visor stays up so they can see who it is.', set: 'warden' },
    { name: 'Snuffer Cowl', line: 'Slate wool drawn to a point, a silver snuffer ring at the tip. The face inside is dark.', set: 'mourner' },
    null, // the Barrow King, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Drowned Helm', line: 'Brass gone green, the glass cracked. Something lit is still down there with him.', set: 'diver' },
    { name: 'K9 Cap', line: 'Black, the brim pulled low, K9 across the front and a paw on the side. The headset is for calling the dogs off. Usually.', set: 'handler' },
  ],
  mask: [
    { name: 'Face Cloth', line: 'Black cotton, knotted at the back. Eyes only.' },
    { name: 'Black Silk', line: 'Pulled up to the eyes, one gold thread. Knotted behind.', set: 'don' },
    { name: 'Oni Menpo', line: 'Black iron, bone teeth. The snarl is the mask’s, not his.', set: 'ronin' },
    { name: 'Dust Rag', line: 'Up over the nose. The posters never got his face.', set: 'outlaw' },
    { name: 'Mud Veil', line: 'Swamp cloth hanging in strips. Smells like the pit.', set: 'stalker' },
    { name: 'Bone Beak', line: 'Long, pale, stuffed with dried herbs. Nothing he breathes is yours.', set: 'plague' },
    { name: 'Mail Veil', line: 'Iron rings from the eyes down. Nobody has seen him smile.', set: 'berserker' },
    { name: 'Grin Veil', line: 'Blue-black, painted with teeth. His own are behind it.', set: 'raider' },
    { name: 'Vent Jaw', line: 'Steel from the eyes down, three vents glowing. It hums when he breathes.', set: 'machine' },
    { name: 'Needle Maw', line: 'The jaw of something from the trench, needles up. His face is inside it.', set: 'leviathan' },
    null, // the Wraith, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Breach Mask', line: 'Black rubber, a brass grille and two filter cans. The air in there is not for sharing.', set: 'breach' },
    { name: "Warden's Bevor", line: 'Steel up to the nose, a row of breath holes punched in it. Whatever he says comes out cold.', set: 'warden' },
    { name: 'Sewn Hush', line: 'Pale porcelain from the eyes down, the mouth sewn shut. Ash runs from the eyes.', set: 'mourner' },
    null, // the Barrow King, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Breather', line: 'Black rubber over the mouth, a brass valve on the cheek. Every breath is a hiss.', set: 'diver' },
    { name: "Handler's Mask", line: 'Plain black over the nose and mouth. The dogs know him by his smell, not his face.', set: 'handler' },
  ],
  top: [
    { name: 'Field Jacket', line: 'Slate, two pockets. Nothing on it shines.' },
    { name: 'Storm Shell', line: 'Black and hooded, red down the seams. Rain runs off it.' },
    { name: 'Pallbearer Double', line: 'Black pinstripe, square shoulders, a carnation. Dressed for a funeral.', set: 'don' },
    { name: 'Ash Haori', line: 'Black over crimson, one great shoulder plate, a short blade in the sash.', set: 'ronin' },
    { name: 'Long Ride Duster', line: 'Dust brown, a shoulder cape, a gun belt. The tails ride out behind.', set: 'outlaw' },
    { name: 'Ghillie Mantle', line: 'Bound olive wraps under shredded burlap. He stops, and he is gone.', set: 'stalker' },
    { name: 'Waxed Gown', line: 'Black and oiled to the ankle, brass to the throat. Three vials on the belt.', set: 'plague' },
    { name: 'Wolf Pelt', line: 'Over a mail shirt. The wolf still watches the way he came.', set: 'berserker' },
    { name: 'Sand Robe', line: 'A rust sash, a row of brass rounds, a cloak to the heels in rags.', set: 'raider' },
    { name: 'Reactor Cuirass', line: 'Plates over a black flex suit, the core red in the chest. Heat shows at the seams.', set: 'machine' },
    { name: 'Barnacle Hide', line: 'Black-green and crusted, a line of cold lights down the flank.', set: 'leviathan' },
    null, // the Wraith, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Boarding Smock', line: "Quilted charcoal under a leather rig, a trench knife up the front, and the gaff off the back of the belt. The gaff was Harry's.", set: 'breach' },
    { name: 'Fluted Plate', line: 'A blackened breastplate, fluted, bronze at the edges. It has turned a lot of things aside.', set: 'warden' },
    { name: 'Grave Lames', line: "Black lames under a mourner's shroud, a silver crescent at the throat, three knives on the strap.", set: 'mourner' },
    null, // the Barrow King, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Diving Dress', line: 'Canvas and rubber under a brass corselet, lead on the chest. Made to sink.', set: 'diver' },
    { name: 'Bite Coat', line: "Padded dark olive, a jute bite sleeve on the forearm, a leather lead and a treat pouch on the belt, a remote on the strap. The remote was William's.", set: 'handler' },
  ],
  bot: [
    { name: 'Night Trousers', line: 'Black, padded at the knee. Boots to match.' },
    { name: 'Wake Pinstripes', line: 'Black, a sharp crease, grey spats over polished shoes.', set: 'don' },
    { name: 'Ash Hakama', line: 'Wide charcoal pleats, bound shins, straw sandals.', set: 'ronin' },
    { name: 'Rattler Chaps', line: 'Dark range leather, silver conchos. The spurs ring when he walks.', set: 'outlaw' },
    { name: 'Swamp Wraps', line: 'Mud to the knee and bound tight. The boots never dry.', set: 'stalker' },
    { name: 'Tarred Boots', line: 'Black to the knee, two buckles each. They have walked every ward.', set: 'plague' },
    { name: 'Bound Wraps', line: 'Leather crossed knee to ankle, fur at the boot. Made for snow.', set: 'berserker' },
    { name: 'Dune Wraps', line: 'Loose to the knee, bound below. The rust boots make no sound.', set: 'raider' },
    { name: 'Servo Greaves', line: 'Rams at the knee, mag boots below. The floor hears every step.', set: 'machine' },
    { name: 'Reef Talons', line: 'Scaled to the knee, finned at the calf, three talons webbed for the deep.', set: 'leviathan' },
    null, // the Wraith, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Hobnail Puttees', line: 'Wound tight to the knee, a pad on it, nails in the soles. Loud on a deck, on purpose.', set: 'breach' },
    { name: "Warden's Greaves", line: 'Plate from thigh to pointed toe, a fan at each knee. Every step rings.', set: 'warden' },
    { name: 'Mourning Wraps', line: 'Pale wraps crossed to the knee over soft boots. Nobody hears him come.', set: 'mourner' },
    null, // the Barrow King, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Lead Boots', line: 'Brass toes, lead soles, strapped to the knee. He walks where others float.', set: 'diver' },
    { name: 'Kennel Cargos', line: 'Black, hard knee caps, a pouch on the thigh, boots laced to the shin. Built for kneeling beside something with teeth.', set: 'handler' },
  ],
  back: [
    { name: 'Field Pack', line: 'Grey canvas. Never off his back.' },
    { name: "Courier's Pack", line: 'Brown leather, one brass buckle. Worn high on the back.' },
    { name: "Widow's Cape", line: 'Black wool to the hips, lined in oxblood, a gold chain at the throat.', set: 'don' },
    { name: 'Nodachi', line: 'A long blade across the back. The red cord shows which way the wind goes.', set: 'ronin' },
    { name: 'Trail Roll', line: 'A blanket, a rope and a canteen. Everything a long ride needs.', set: 'outlaw' },
    { name: 'Croc Hide Pack', line: 'Hide from the pit, a parang down the side.', set: 'stalker' },
    { name: 'Censer Bag', line: "A physician's bag and a brass censer on a chain. The smoke arrives first.", set: 'plague' },
    { name: 'Bearded Axe', line: 'Carried head down. The edge is the only clean thing on him.', set: 'berserker' },
    { name: 'Sun Lance', line: 'Taller than he is. The black pennant shows which way he rode.', set: 'raider' },
    { name: 'Grasp Rig', line: 'A reactor pack and an arm that rides over his head, claw open. It never sleeps.', set: 'machine' },
    { name: 'Abyss Spine', line: 'Bone spines up the back and three tentacles that drift as if the sea never let go.', set: 'leviathan' },
    null, // the Wraith, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Grapnel', line: 'Four iron prongs over the shoulder, rope wound round the shaft. Whatever it catches comes to him.', set: 'breach' },
    { name: 'Stone Flail', line: 'A corner broken off the old stone in that hall, spiked with iron, on a chain. Bourbon will know it.', set: 'warden' },
    { name: 'Tattered Shroud', line: 'Slate to the boots, torn at the hem. What trails off it is smoke.', set: 'mourner' },
    null, // the Barrow King, taken out Dec 16 (Adrian): the id stays empty so later pieces keep theirs
    { name: 'Air Tank', line: 'Riveted steel, a hose to the helm, a gutting hook on the strap. It swings.', set: 'diver' },
    { name: 'Tug Pack', line: 'K9 on the flap, a long line coiled on top, a bite tug hung off the bottom. Every tooth mark on it is a good day.', set: 'handler' },
  ],
  gun: [{ name: 'Standard', line: 'Walnut and steel, as it came.' }],
};
export const WEAR0 = Object.fromEntries(Object.keys(SLOTS).map((k) => [k, 0]));
// What the Sniper wears everywhere he's drawn. Only the campaign page sets it, so Practice and PvP keep his own look.
let wear = WEAR0;
// In the campaign his scarf is always red (Adrian, Nov 8), portraits included. Elsewhere the scarf is his team colour.
const SCARF_RED = '#ff5a4d';
let red = false;
// Dotted, so cap 1 with top 10 and cap 10 with top 1 are two keys.
const wearKey = (w) => Object.keys(SLOTS).map((k) => w[k] ?? 0).join('.');
export const getWear = () => wear;
export const setWear = (w) => {
  wear = w;
  setWearing(w);
  red = true;
  packOff = false;
  setBag(true);
};
// Area 13 (Adrian, Nov 29): he runs from the cage without his bag; the chest gives it back.
let packOff = false;
export const hidePack = (off) => {
  if (off === packOff || !red) return;
  packOff = off;
  setBag(!off);
};

// The reworked Sniper (sniper.js, Nov 15). `plain`: his own look whatever he wears (the bag's gear preview, Dec 12).
const sniperLook = (o) => ({ color: red || o.plain ? SCARF_RED : o.color, warm: !o.plain && !!o.warm });
// The same look for a film drawing him on the vector body (brutefilm.js "The Rocket", Dec 6), so he matches the stamped one.
export const sniperLookOf = (o) => sniperLook(o);
function sniper(g, o, bob, swing, air) {
  sniperBody(g, o, bob, swing, air, sniperLook(o), reach, o.sniperGun, drawGun);
}

// The Sniper's near arm reaching to a point, drawn again over what he holds (Area 17's reload, rescue.js). Facing right, feet at 0.
export function sniperReach(g, at) {
  newSniperReach(g, at);
}

// A piece on its own, as an object (Adrian, Dec 14: the very thing he wears, in his blacks, never a picture of him): site/clothes, lit
// renders baked by tools/clothes/bake.py from sniper.js's own shapes and colours.
export function clothesIcon(c, slot, i = 0) {
  const img = new Image();
  img.onload = () => {
    const s = Math.min(c.width, c.height);
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(img, (c.width - s) / 2, (c.height - s) / 2, s, s);
  };
  const src = `clothes/${slot}${i}.webp`;
  // One more try for a dropped connection, or the tile stays empty till the screen is opened again.
  img.onerror = () => {
    img.onerror = null;
    setTimeout(() => (img.src = `${src}?again`), 800);
  };
  img.src = src;
}

// A buckskin jacket with a fringe along the hem, open over a dark shirt. Ken's, and his boys copy it.
// Ken, reworked on the Sniper's body (ken.js, look A, Nov 15). Portraits and films; fights stamp him in stampHero.
// drawn: Kalpe's blade is out in his hand (a film), so his back scabbard shows empty (kalpe.js backBlade).
const kenLook = (o) => ({ color: o.color, warm: !!o.warm, drawn: !!o.drawn, bare: !!o.bare });
function trapper(g, o, bob, swing, air) {
  kenBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}
// Emman, reworked the same way (emman.js, look A, Nov 15). His men (EMMAN_BOY) wear it without the pelt and axe.
function emman(g, o, bob, swing, air) {
  emmanBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// ---------- Kalpe, The Wanderer (Adrian picked B, Nov 15; sheet https://claude.ai/artifact/59Qo43qgZTwFyD5zdYWtRQ) ----------

// Kalpe, reworked on the Sniper's body (kalpe.js, his own look kept, Nov 15). Portraits and films; fights stamp him in stampHero.
function ninja(g, o, bob, swing, air) {
  kalpeBody(g, o, bob, swing, air, kenLook(o), reach && reach.map(([x, y]) => [x / KALPE_BUFF, y / KALPE_BUFF]), o.sniperGun, drawGun);
}

// The Sprinter, rebuilt on the Sniper's body (sprinter.js, Dec 12). Portraits and films; fights stamp him in stampHero.
function sprinter(g, o, bob, swing, air) {
  sprinterBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// Shifter on the Sniper's body (shifter.js, Dec 12). Portraits and films; fights stamp him in stampHero.
function shifter(g, o, bob, swing, air) {
  shifterBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// Santa, redrawn on the Sniper's body (santa.js, Dec 12). Portraits and films; fights stamp him in stampHero.
function santa(g, o, bob, swing, air) {
  santaBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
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

// Aquilles, redrawn on the Sniper's body (aquilles.js, Dec 12). Portraits and films; fights stamp him in stampHero.
function aquilles(g, o, bob, swing, air) {
  aquillesBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// Seedea, rebuilt on the Sniper's body (seedea.js, Dec 12), the ocean princess since Dec 14. Portraits and films; fights stamp her in stampHero.
function seedea(g, o, bob, swing, air) {
  seedeaBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// ---------- Cassio: a big biker in leather, and the bike he rides (cassio.js) ----------

// The bike is his own file now (cassio.js); fx.js still finds it here.
export { drawBike };

// Cassio, rebuilt on the Sniper's body as a biker (cassio.js, Dec 12). Portraits and films; fights stamp him in stampHero.
function cassio(g, o, bob, swing, air) {
  cassioBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// ---------- Dextar's knife (his casts and fx throw it; dextar.js draws him) ----------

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

// Dextar, rebuilt on the Sniper's body as a duelist (dextar.js, Dec 12). Portraits and films; fights stamp him in stampHero.
function dextar(g, o, bob, swing, air) {
  dextarBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// VI, redrawn on the Sniper's body (vi.js, Dec 12). Portraits and films; fights stamp her in stampHero.
function vi(g, o, bob, swing, air) {
  viBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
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

// Rime, redrawn on the Sniper's body (rime.js, Dec 12). Portraits and films; fights stamp her in stampHero.
function rime(g, o, bob, swing, air) {
  rimeBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
}

// Tether, rebuilt on the Sniper's body as a climber (tether.js, Dec 12). Portraits and films; fights stamp him in stampHero.
function tether(g, o, bob, swing, air) {
  tetherBody(g, o, bob, swing, air, kenLook(o), reach, o.sniperGun, drawGun);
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
// cols: [lit, dark, disc, rim] (each fan guard's own, mae.js GIRLS; a rim also darkens the ribs).
export function warFan(g, x, y, a, r, spread = 1.05, cols = ['#3a322c', '#0c0a09', '#b02c36']) {
  outlined(g, fade(g, x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, cols[0], cols[1]), () => {
    g.moveTo(x, y);
    g.arc(x, y, r, a - spread, a + spread);
    g.closePath();
  }, 1.5);
  g.fillStyle = cols[2];
  g.beginPath();
  g.arc(x + Math.cos(a) * r * 0.64, y + Math.sin(a) * r * 0.64, r * 0.2, 0, Math.PI * 2);
  g.fill();
  for (let k = -3; k <= 3; k++) {
    const b = a + (k * spread) / 3.4;
    line(g, cols[3] ? 'rgba(0,0,0,.35)' : 'rgba(255,211,92,.55)', 0.7, x + Math.cos(b) * 2, y + Math.sin(b) * 2, x + Math.cos(b) * (r - 1.5), y + Math.sin(b) * (r - 1.5));
  }
  g.strokeStyle = cols[3] ?? GOLD;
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
  // screen in one frame, a 0.7 s freeze in Area 9 each time a slow PC stepped down). Only a step up rebakes, and only what's less sharp
  // than it asks (Dec 18: back up to 1.75, the pictures kept from before the step down were thrown away too).
  if (q > spriteScale) for (const [key, c] of sprites) if (c.sharp < q) sprites.delete(key);
  spriteScale = q;
}

// A GPU reset blanks every baked canvas (client.js 'contextrestored'): bake them all again.
export const dropSprites = () => sprites.clear();
// A stop starting (client.js startStop, Dec 13): what no one has stamped for `ms` goes. Nothing was ever let go, so a tablet held every
// area played since the page loaded (460 MB by Area 2's War Room) until its GPU gave out and the baked bodies went black. The window keeps
// what the last stop warmed ahead for this one.
export function dropOldSprites(ms) {
  const before = performance.now() - ms;
  for (const [key, c] of sprites) if (c.used < before) sprites.delete(key);
}
// A picture keyed on the camera (its height, its x) only serves while the camera stays there: keep the newest of each family, not one per
// spot (Dec 13: Areas 20 and 22 kept a new 9-14 MB copy for every pixel the camera rose or fell, 900 MB on a tablet).
const newest = new Map();
export function latestSprite(family, key, box, paint) {
  const was = newest.get(family);
  if (was !== key) {
    if (was !== undefined) sprites.delete(was);
    newest.set(family, key);
  }
  return sprite(key, box, paint);
}

// box = [left, top, width, height] around the picture's own origin.
// Giant (Dec 14: he was a small picture blown up, blurred): his pieces baked at twice the size while he's stamped.
let big = 1;
// A film's close-up of something the game stamps small (rescue.js's wall): its sprites baked at twice the size while `paint` runs.
export function doubled(paint) {
  big = 2;
  try {
    paint();
  } finally {
    big = 1;
  }
}
export function sprite(key, box, paint) {
  if (big > 1) key += '|big';
  let c = sprites.get(key);
  if (!c) {
    c = document.createElement('canvas');
    const k = spriteScale * big;
    c.width = Math.ceil(box[2] * k);
    c.height = Math.ceil(box[3] * k);
    const g = c.getContext('2d');
    g.scale(k, k);
    g.translate(-box[0], -box[1]);
    paint(g);
    c.box = box;
    c.sharp = spriteScale;
    sprites.set(key, c);
  }
  c.used = performance.now();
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

const slidSprite = (s) => sprite(`g0s${s}`, GUN_BOX, (g) => pistolArt(g, 0, s / 2));
const gunSprite = (gun) => sprite(`g${gun}`, GUN_BOX, (g) => drawGun(g, gun, 0, 400));
const spunSprite = (n) => sprite(`g${MINIGUN}|${n}`, GUN_BOX, (g) => drawCrateGun(g, MINIGUN, 0, n));
// The arc gun shows its shots left, one sprite for each count.
const arcSprite = (n) => sprite(`g${ARC}|${n}`, GUN_BOX, (g) => drawGun(g, ARC, 0, 400, n));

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

// Everyone can see who is under Dusk's ink. Dec 14 (Adrian: "instead of saying BLINDED above their head, an icon, like an eye with a
// slash on it"): a dark disc with a brushed cream eye struck through, and round it a cream ring that drains clockwise as the blind wears
// off. It pops in over the first fifth of a second. The look is mine, from the mockup he passed. left: the blind's share left, 1 to 0.
const BLIND_R = 10;
const blindIconSprite = () =>
  sprite('blindicon', [-15, -15, 30, 30], (g) => {
    const r = BLIND_R;
    g.fillStyle = 'rgba(8,8,10,.92)';
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(236,230,218,.22)';
    g.lineWidth = 0.8;
    g.stroke();
    g.strokeStyle = 'rgba(236,230,218,.14)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(0, 0, r + 2.8, 0, Math.PI * 2);
    g.stroke();
    // The eye, brushed: a heavier lower lid, thin at the corners, and the iris.
    const e = r * 0.62;
    g.fillStyle = '#ece6da';
    g.beginPath();
    g.moveTo(-e, 0);
    g.quadraticCurveTo(0, -e * 0.95, e, 0);
    g.quadraticCurveTo(0, -e * 0.72, -e, 0);
    g.moveTo(-e, 0);
    g.quadraticCurveTo(0, e * 0.95, e, 0);
    g.quadraticCurveTo(0, e * 0.62, -e, 0);
    g.fill();
    g.beginPath();
    g.arc(0, 0, e * 0.3, 0, Math.PI * 2);
    g.fill();
    // The slash: a tapered stroke with a dark gap cut either side.
    const slash = (w, fill) => {
      g.fillStyle = fill;
      g.beginPath();
      g.moveTo(-e * 0.95, e * 0.9);
      g.lineTo(e * 0.95 + w * 0.3, -e * 0.95 - w * 0.2);
      g.lineTo(e * 0.95 - w * 0.4, -e * 0.95 - w * 0.6);
      g.lineTo(-e * 0.95 - w * 0.15, e * 0.9 - w * 0.25);
      g.closePath();
      g.fill();
    };
    slash(3.6, '#08080a');
    g.translate(0.35, 0.5);
    slash(1.8, '#ece6da');
  });
export function blindIcon(g, x, y, left) {
  // Pops in (a little past full size and back) over the first sixth of the blind's 3 s.
  const k = clamp((1 - left) * 15, 0, 1);
  const pop = k < 1 ? 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2 : 1;
  if (pop <= 0.05) return;
  g.save();
  g.translate(x, y);
  g.scale(pop, pop);
  stamp(g, blindIconSprite());
  g.strokeStyle = '#ece6da';
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(0, 0, BLIND_R + 2.8, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(left, 0, 1));
  g.stroke();
  g.restore();
}

const heavySprite = () =>
  sprite('heavy', [-14, -8, 28, 12], (g) => {
    outlined(g, '#6f7684', () => g.roundRect(-11, -5, 11, 6, 2), 2);
    outlined(g, '#6f7684', () => g.roundRect(1, -5, 11, 6, 2), 2);
  });

// The Bronze Guard: the shield comes off the back and up in front, painted in the holder's colour (aquilles.js `aspis`).
const guardSprite = (color, wear = 0) =>
  sprite(`guard|${color}|${wear}`, [-2, -50, 54, 54], (g) => {
    aspis(g, 25, -23, 23, color, GUARD_SX, GUARD_DEPTH);
    // Worn by the rounds it has taken (Dec 14).
    aspisWear(g, 25, -23, 23, wear, GUARD_SX);
  });

// Mae's wagasa, open in the ground or folded. One picture for every side (it carries no team colour).
export const brollySprite = (color, open) => sprite(`brolly|${open ? 1 : 0}`, open ? [-46, -84, 92, 90] : [-8, -61, 16, 66], (g) => drawBrolly(g, color, open));

// A shot's flash (Dec 14): out of the barrel and forward, two short licks off its sides, shrinking to nothing in about 70 ms, so the kick and
// the slide are seen. r: its size; cold: a laser's, blue.
function muzzleBurst(g, x, y, r, cold) {
  if (r < 1) return;
  for (const [k, c] of [[1, cold ? '#58e1ff' : '#ff9a2e'], [0.62, CREAM]]) {
    const q = r * k;
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x - q * 0.2, y);
    g.lineTo(x + q * 0.1, y - q * 1.05);
    g.lineTo(x + q * 0.6, y - q * 0.36);
    g.lineTo(x + q * 2.2, y);
    g.lineTo(x + q * 0.6, y + q * 0.36);
    g.lineTo(x + q * 0.1, y + q * 1.05);
    g.closePath();
    g.fill();
  }
}

// The gun in hand at height y, its muzzle flash, or (throws) the thing thrown instead.
function heldGun(g, o, gun, y, throws) {
  // A gear's cast on the older bodies: the thing in hand rides the swing (casts.js).
  if (throws && o.cast && oldBodyProp(g, o.cast, y, o.t)) {
    // drawn
  } else if (throws && o.throwing > 0) {
    g.save();
    g.translate(0, y - 7);
    g.rotate(-2.6 + (1 - o.throwing) * 2.8);
    outlined(g, '#c9a27e', () => g.roundRect(0, -3, 22, 6, 3), 2);
    g.restore();
  } else if (!o.noGun && !(o.flash > 0 && o.flashGun === CRESCENT)) {
    // (The Crescent's hand is empty as it's thrown; the next one comes up after.)
    const slid = gun === PISTOL ? Math.round((o.slide || 0) * 2) : 0;
    stamp(g, slid ? slidSprite(slid) : gun === ARC && o.ammo !== undefined ? arcSprite(clamp(o.ammo, 0, 5)) : gun === MINIGUN && o.flash > 0 ? spunSprite(Math.floor((o.t || 0) / 34) % 3) : gunSprite(gun), 0, y);
    if (o.golden) star(g, MUZZLE[gun], y, 5 + Math.sin(o.t * 0.02) * 2, GOLD);
  }
  if (o.flash > 0 && o.flashGun !== CRESCENT) {
    const big = o.flashGun === SNIPER_GUN || o.flashGun === SHOTGUN || o.flashGun === ROCKET;
    muzzleBurst(g, MUZZLE[o.flashGun], y, (big ? 15 : 9) * clamp(o.flash / (big ? 4 : 2.5) - 0.3, 0, 1), o.flashGun === LASER || o.flashGun === ARC);
  }
}

// Shrink (Dec 12): the draught first, then down in three jolts, not at once.
function shrunk(o) {
  if (o.cast?.g !== SHIFTER) return 0.5;
  const k = clamp((o.cast.u - 0.55) / 0.35, 0, 1) * 3;
  return 1 - 0.5 * ((Math.floor(k) + smoothstep(k % 1)) / 3);
}
const smoothstep = (t) => t * t * (3 - 2 * t);
// The Bronze Guard swung round off the back with the arm (casts.js), then held.
function guardUp(g, o) {
  if (!o.guard) return;
  const e = o.cast?.g === AQUILLES ? smoothstep(clamp(o.cast.u / 0.45, 0, 1)) : 1;
  const pic = guardSprite(o.color, o.gw || 0);
  const jolt = o.gj > 0 ? o.gj : 0;
  if (e >= 1) return stamp(g, pic, -jolt * 2.2, jolt * 0.6);
  g.save();
  g.translate(0, -30);
  g.rotate(-(1 - e) * 2.7);
  g.globalAlpha *= 0.4 + 0.6 * e;
  stamp(g, pic, 0, 30);
  g.restore();
}

// In-match drawing: the same picture as drawHero below, stamped from sprites.
export function stampHero(g, o) {
  big = o.giant ? 2 : 1;
  try {
    stampHeroNow(g, o);
  } finally {
    big = 1;
  }
}
function stampHeroNow(g, o) {
  const fr = frameOf(o);
  // Area 1's brute is drawn his size (sim.js BRUTE_K).
  const size = o.small ? shrunk(o) : o.giant ? 2 : o.brute ? BRUTE_K : 1;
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
  if (o.hero === SNIPER) {
    // The reworked Sniper (sniper.js) leans, flips and holds the gun himself; the gun goes in his hand.
    stampSniper(g, o, sniperLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === TRAPPER || o.hero === KEN_BOY) {
    stampKen(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false), o.hero === KEN_BOY);
    guardUp(g, o);
    g.restore();
  } else if (o.hero === LOOKOUT && o.soldier) {
    // A road foe dressed as one of Parcademy's soldiers (campaign.js foe `soldier`).
    stampSoldier(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === MAFIA) {
    (o.brute ? stampBrute : o.boss ? stampBoss : stampMafia)(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === POACHER || o.hero === EMMAN_BOY) {
    stampEmman(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false), o.hero === EMMAN_BOY);
    guardUp(g, o);
    g.restore();
  } else if (o.hero === ILLUSIONIST) {
    stampEuan(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === DUSK) {
    stampDusk(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === SHADE) {
    stampShade(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === BOURBON) {
    stampMoss(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === ANGLER) {
    stampRods(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === HANDLER) {
    stampWilliam(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === NINJA || o.hero === MASKED) {
    stampKalpe(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false), o.hero === MASKED);
    guardUp(g, o);
    g.restore();
  } else if (o.hero === SANTA || o.hero === VI || o.hero === RIME || o.hero === AQUILLES || o.hero === DEXTAR || o.hero === SEEDEA || o.hero === SPRINTER) {
    ({ [SANTA]: stampSanta, [VI]: stampVi, [RIME]: stampRime, [AQUILLES]: stampAquilles, [DEXTAR]: stampDextar, [SEEDEA]: stampSeedea, [SPRINTER]: stampSprinter })[o.hero](g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    // Aquilles holds his own up on his far arm, under the gun (aquilles.js); anyone else carrying his gear gets it stamped in front.
    if (o.hero !== AQUILLES) guardUp(g, o);
    g.restore();
  } else if (o.hero === TETHER || o.hero === CASSIO) {
    // On the Sniper's body with their own springs and moves (tether.js, cassio.js; Cassio's bike too).
    (o.hero === TETHER ? stampTether : stampCassio)(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === SHIFTER) {
    // On the Sniper's body (shifter.js).
    stampShifter(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else if (o.hero === MAE || o.hero === FAN_GUARD) {
    (o.hero === MAE ? stampMae : stampGuard)(g, o, kenLook(o), () => heldGun(g, o, gun, 0, false));
    guardUp(g, o);
    g.restore();
  } else {
    const [cl, cd] = o.cast ? castLean(o.cast) : [0, 0];
    if (cd) {
      // Down into the cast about the feet, squashed a little.
      g.translate(0, cd * 0.3);
      g.scale(1 + cd * 0.012, 1 - cd * 0.02);
    }
    if (lean || cl) g.rotate(lean + cl);
    // (Everyone on the Sniper's body wears these on his own feet, sniper.js `wornBoots`.)
    if (o.boots) {
      star(g, -5 - fr.swing * 0.5, 2, 4 + Math.abs(Math.sin(o.t * 0.04)) * 3, '#ff9a2e');
      star(g, 5 + fr.swing * 0.5, 2, 4 + Math.abs(Math.cos(o.t * 0.04)) * 3, '#ffd35c');
    }
    if (o.heavy) stamp(g, heavySprite());
    stamp(g, bodySprite(o, fr));
    guardUp(g, o);
    heldGun(g, o, gun, -17 - AIM_LIFT + fr.bob, true);
    g.restore();
  }
  // The guard's ring is gone (Dec 14, Adrian: the thin curved line round it looked bad); the shield itself shows which way it faces.
  if (o.shield > 0) {
    // Dec 14: a shell of six plates (the crate's claim locks them in), a light along its top, cracked once it's taken a hit. Mine.
    const r = o.giant ? 56 : o.small ? 18 : 34;
    const cy = o.y - (o.giant ? 40 : o.small ? 10 : 24);
    g.beginPath();
    g.arc(o.x, cy, r, 0, Math.PI * 2);
    g.fillStyle = 'rgba(100,190,255,.12)';
    g.fill();
    g.globalAlpha = 0.55;
    g.strokeStyle = INK;
    g.lineWidth = 3.6;
    g.stroke();
    g.globalAlpha = 1;
    g.strokeStyle = o.shield > 1 ? '#8ad0ff' : 'rgba(138,208,255,.55)';
    g.lineWidth = 1.8;
    g.stroke();
    g.strokeStyle = 'rgba(200,235,255,.22)';
    g.lineWidth = 1;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.3;
      g.moveTo(o.x + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55);
      g.lineTo(o.x + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.6)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(o.x, cy, r - 4, 3.7, 4.4);
    g.stroke();
    if (o.shield === 1) {
      g.strokeStyle = 'rgba(230,245,255,.8)';
      g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(o.x + r * 0.7, cy - r * 0.7);
      g.lineTo(o.x + r * 0.42, cy - r * 0.42);
      g.lineTo(o.x + r * 0.5, cy - r * 0.2);
      g.lineTo(o.x + r * 0.22, cy - r * 0.05);
      g.stroke();
    }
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
  if (o.blind) blindIcon(g, o.x, labelY - 17, o.blind);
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
// v: which of Kalpe's men (kalpe.js MEN, Dec 17), so each keeps his own look in a film.
const poseSprite = (hero, color, name, v) =>
  sprite(`pose|${hero}|${color}|${name}|${hero === MASKED ? manOf({ v }) : hero === FAN_GUARD ? girlOf({ v }) : ''}`, BODY_BOX, (g) => {
    const p = POSES[name];
    reach = p.skin ? null : [p.far, p.near];
    BODIES[hero](g, { color, t: 0, vx: 0, skin: !!p.skin, v }, 0, 0, false);
    reach = null;
    holdOf(g, p.hold, p.near, hero === FAN_GUARD ? girlFan({ v }) : undefined);
  });
function holdOf(g, hold, near, fan) {
  if (hold === 'blade') heldBlade(g, near, 15, -6);
  else if (hold === 'reverse') heldBlade(g, near, -11, 12);
  else if (hold === 'star') shuriken(g, near[0] + 1, near[1] - 3, 4.4);
  else if (hold === 'fan' || hold === 'fanlow') {
    warFan(g, near[0], near[1], hold === 'fan' ? -1.1 : 0.15, hold === 'fan' ? 14 : 13, 1.05, fan);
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
  BODIES[o.hero](g, { color: o.color, t: o.t ?? 0, vx: o.vx ?? 0, walkD: o.walkD, run: o.run, skin, v: o.v ?? o.id }, bob, o.swing ?? 0, false);
  reach = null;
  lift = null;
  if (!skin) {
    g.translate(0, bob);
    holdOf(g, pick.hold, near, o.hero === FAN_GUARD ? girlFan(o) : undefined);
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
  stamp(g, poseSprite(o.hero, o.color, name, o.v ?? o.id), 0, Math.sin((o.t ?? 0) / 420) * 0.5);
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
  // The Sniper holds his gun himself, between his body and his near hand; so does everyone with a gun out (sniper.js: aimed, Dec 14).
  const own = (!o.noGun && o.hero !== LOOKOUT) || o.hero === SNIPER || o.hero === TRAPPER || o.hero === POACHER || o.hero === SHIFTER;
  BODIES[o.hero](g, own ? { ...o, sniperGun: o.noGun ? null : gun, tail } : o, bob, swing, !!o.air);
  reach = null;
  lift = null;
  if (!o.noGun && !own) {
    drawGun(g, gun, -17 + bob, o.t);
  }
  g.restore();
}

// ---------- Power-up icons ----------

// A boot side on, toe right: shell and sole.
function bootIcon(g, shell, sole) {
  outlined(g, shell, () => {
    g.moveTo(-7, -9);
    g.lineTo(1, -9);
    g.lineTo(1.6, -2);
    g.quadraticCurveTo(10.6, -2, 11, 5);
    g.lineTo(-7.4, 5);
    g.closePath();
  }, 1.8);
  outlined(g, sole, () => g.roundRect(-8, 4.6, 19.6, 4.4, 1.4), 1.6);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.fillRect(-5, -7, 1.6, 9);
}
const ICONS = {
  // Borrowed gear (Dec 14): a gear ring with an arrow coming into it from outside. Mine.
  borrow: (g) => {
    outlined(g, CREAM, () => g.arc(2, 1, 7.5, 0, Math.PI * 2), 2);
    outlined(g, GOLD, () => g.arc(2, 1, 3, 0, Math.PI * 2), 1.5);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(-11, -9);
    g.quadraticCurveTo(-8, -1, -3, -3);
    g.stroke();
    g.strokeStyle = GOLD;
    g.lineWidth = 2.2;
    g.stroke();
    outlined(g, GOLD, () => {
      g.moveTo(-5, -7);
      g.lineTo(0, -3);
      g.lineTo(-5, 1);
      g.closePath();
    }, 1.4);
  },
  // Adrenaline (Dec 14): a pulse line spiking through. Mine.
  adren: (g) => {
    const pts = [[-11, 2], [-6, 2], [-3, -9], [1, 10], [4, -3], [6, 2], [11, 2]];
    for (const [c, w] of [[INK, 5.5], ['#ff5a4d', 2.6]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineJoin = 'round';
      g.lineCap = 'round';
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
    }
    g.lineCap = 'butt';
  },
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
    bootIcon(g, '#868d9b', '#4d5462');
    g.fillStyle = '#d7dde8';
    for (const x of [-5, 0, 5, 9]) g.fillRect(x, 6.2, 1.6, 1.6);
  },
  life: (g) => outlined(g, '#ff5a6e', () => {
    g.moveTo(0, 10);
    g.bezierCurveTo(-14, 0, -10, -11, 0, -4);
    g.bezierCurveTo(10, -11, 14, 0, 0, 10);
    g.closePath();
  }),
  boots: (g) => {
    for (const [c, k] of [['#f0500f', 1], ['#ffd35c', 0.55]]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-6, 4);
      g.quadraticCurveTo(-8 * k - 2, 9, -4, 5 + 8 * k);
      g.quadraticCurveTo(-1, 9, 1, 4);
      g.fill();
    }
    g.translate(0, -2.5);
    bootIcon(g, '#d94f2b', '#f4ead2');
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
    for (const [c, w] of [[INK, 4.2], [CREAM, 1.8]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.ellipse(0, 0, 12, 4, -0.4, -0.35, Math.PI + 0.35);
      g.stroke();
    }
  },
  meteor: (g) => {
    // A rock coming down, its fire streaming up behind it.
    for (const [c, k] of [['#f0500f', 1], ['#ffb321', 0.66]]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(-2, 8 * k + 1);
      g.quadraticCurveTo(-6 * k, -4, -11 * k, -11 * k);
      g.quadraticCurveTo(-3, -9 * k, -2, -11 * k);
      g.quadraticCurveTo(4 * k, -6, 9, -1);
      g.fill();
    }
    outlined(g, '#7a5c45', () => {
      g.moveTo(-2, 1);
      g.lineTo(4, -2.5);
      g.lineTo(9.6, 1);
      g.lineTo(10, 7);
      g.lineTo(4.5, 10.4);
      g.lineTo(-1.6, 7.4);
      g.closePath();
    }, 1.6);
    g.fillStyle = 'rgba(0,0,0,.3)';
    g.fillRect(2, 3, 2.4, 2);
    g.fillRect(5.6, 5.4, 1.8, 1.6);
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

