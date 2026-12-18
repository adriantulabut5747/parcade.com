// Things flying through the arena and every skill and hit animation. No game rules here.
import { PHONE, cueKey, glow as glowAt, waterRim, waterGlints } from './paint.js';
import { drawNade } from './powder.js';
import { BRUTE_K, LASER_FADE, LASER_LIVE, LASER_WARN, MAPS, STEPS_PER_SEC, TURRET_HP, TURRET_WARM } from './sim.js';
import { BIG_FOLLOW, BIG_LAND, BIG_LIE, BIG_R, BIG_WIND, SLIDE_WARN, boulderStage } from './sim.js';
import { BEAR, BEAR_H, BEAR_HP, BEAR_ROAR, CAGE_HANG, CAGE_W, CAGE_WARN, DRIVE_LIVE, DRIVE_WARN, PH, PLATFORMS, SNARE_HOLD, SNARE_LIFT, SNARE_R, SNARE_WARN } from './sim.js';
import { ARC, GUNS, DECOY_STEPS, DOG_HP, FALL_STEPS, FALL_W, FLAME, H, LASER, MINIGUN, NET_STEPS, PISTOL, RIFLE, ROCKET, SHOTGUN, SHURIKEN, SNIPER_GUN, SNUFF, VAC_RADIUS, VAC_STEPS, W, WALL_H, WALL_HP, WALL_STEPS, WALL_W } from './sim.js';
import { play, playAt } from './audio.js';
import { BATTLE, BELT, CARBINE, CRESCENT, DRUM, PUMP, SAWNOFF } from './sim.js';
import { dropGone, dropLand, pickupFx } from './drops.js';
export { drawCrate, drawAdrenaline } from './drops.js';
import { MARK_STEPS, SHADE } from './sim.js';
import { HUSH_CANDLES, LAVA_Y, babySprite, groveSlab, setCandles } from './art.js';
import { HAWK_FOLLOW, HAWK_DROP, HAWK_R, HAWK_UP, NINJA, RIDE_AIM, RIDE_HAND, RIDE_WARN, SINK_DOWN, SINK_R, SINK_RISE, SUB_SEAL, SUB_TWITCH, SUB_WAIT, TLOG_A, TLOG_H, TLOG_PASS, TLOG_W, TLOG_WARN, logAngle, logAt } from './sim.js';
import { LURK_R, LURK_UP, LURK_WARN, SNUFF_DARK, SNUFF_LIGHT, SNUFF_WARN, VEIL_LIFE, VEIL_W, VEIL_WARN } from './sim.js';
import { LASH_AFTER, LASH_RUN, LASH_WARN, LAST_RISE, LITTLE, LITTLE_FLAT, LITTLE_FROM, LITTLE_GAP, LITTLE_LIFE, LITTLE_R, LITTLE_UP, LITTLE_WARN, lashFront } from './sim.js';
import { GROVE_END, GROVE_FORMS, GROVE_MOVE, GROVE_WARN, slabAt } from './sim.js';
import { FLOOD_AFTER, FLOOD_END, FLOOD_FROM, FLOOD_HOLD, FLOOD_RISE, FLOOD_WARN, GILL_LIFE, GILL_TALL, GILL_W, GILL_WARN, SWING_CAST, SWING_ROOF, SWING_TIME, SWING_WARN, floodLevel, swingAt } from './sim.js';
import { ANGLER } from './sim.js';
import { SPRAY_FADE, SPRAY_SWEEP, SPRAY_WARN, sprayX } from './sim.js';
// Seedea's kit's white water (Dec 13): foam, spray, the sea under it.
const TIDE_SPRAY = ['#ffffff', '#e8f1f5', '#eaf4f1', '#9fd3d6'];
import { rodTip, swingGrip } from './rods.js';
import { rigToll } from './rig.js';
import { FIRE_LIFE, FIRE_W, GLIDE_OVER, GLIDE_WARN, LANTERN_FALL, LANTERN_HANG, PW, TWIRL_BURST, TWIRL_PULL, TWIRL_R, TWIRL_WARN } from './sim.js';
import { stampEavesLantern } from './art.js';
import { paintTrap } from './trap.js';
import { stampNet } from './netwrap.js';
import { drawTake, TAKE_MS } from './shark.js';
import { drawCrocTake, CROC_TAKE_MS } from './pitcroc.js';
import { drawRiseWall } from './kenrise.js';
import { fanSprite, silhouetteSprite } from './heroes.js';
import { bruteBody } from './boss.js';
import { AIM_LIFT, stand } from './sniper.js';
import { DOG, DOG_COATS, drawHound } from './dog.js';
import { propSprite } from './casts.js';
import { BUBBLE_STEPS, DOG_STEPS, FREEZE_STEPS, LIFT_H, STORM_LIFE, STORM_RADIUS, WAVE_LIFE } from './sim.js';
export { DOG, DOG_COATS, drawHound };
import { CREAM, GOLD, INK, drawBike, drawHero, drawKnife, outlined, sprite, stamp, star, brollySprite } from './heroes.js';
// The card stills (browser-tests/area-cards.mjs): `&empty` draws a place without its people or prompts.
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');

const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
// The title screen's fight plays behind a menu, so it doesn't shake the screen.
let noShake = false;
export const setNoShake = (on) => (noShake = on);
// What the map's ground throws up, and what a fall into its hazard splashes.
const MAP_LOOK = [
  { dust: '#b9b3a8', splash: [CREAM, GOLD, '#ff8c16', '#f04a0d'] },
  { dust: '#b9d48a', splash: ['#dcffb4', '#a6e86a', '#55b84a', '#1f7f3c'] },
  { dust: '#e8c98a', splash: [CREAM, '#ffe28f', '#e6ab3c', '#b97a1e'] },
  { dust: '#c9b4ff', splash: ['#f3e6ff', '#c79cff', '#8a4fe0', '#4a2296'] },
  { dust: '#c8b49a', splash: ['#eefaff', '#a8e0ec', '#4f9fb8', '#1f5f78'] },
  { dust: '#c9a26a', splash: [CREAM, '#e0a24a', '#9a5a1e', '#4a2410'] },
  { dust: '#9fc98a', splash: ['#d8f59a', '#7fc47a', '#2f7f5a', '#123f30'] },
  { dust: '#c4b8a4', splash: [CREAM, '#fff0cc', '#f1cf9b', '#d9a878'] },
  // Rods' fight, the Fishery (Nov 28): brick and timber grit; a fall goes into the basin's black water with a white crown (`water`).
  // Dec 4: his shark lives in that water; a fall in, it comes up and takes you (`shark`).
  { dust: '#9a8270', water: true, shark: true, splash: ['#cfeee8', '#7cbcb0', '#1f5450', '#0b2624'] },
  // Shade's Hush: pale old dust, and still black water with mist on it.
  { dust: '#a7aca6', splash: ['#e6ece6', '#9aa6a8', '#3a4448', '#151b1e'] },
  // William's workshop: iron grit, and molten metal. Dec 5: in his fight a fall goes into the grinder bed (`grind`: sparks, and
  // workbench.js plays the take); Area 18's road on his map keeps the molten splash (`road`).
  { dust: '#9a8e7a', grind: true, splash: ['#fff1c8', '#ffd35c', '#ff9a3a', '#6a6e72'], road: { dust: '#9a8e7a', splash: ['#fff8e0', '#ffe08a', '#ffc44a', '#d9761a'] } },
  // William's mech bay: the same foundry, iron grit and molten metal.
  { dust: '#9a8e7a', splash: ['#fff8e0', '#ffe08a', '#ffc44a', '#d9761a'] },
];
// Mae's Five Eaves, found by name so another new map can't shift it: old cedar dust, and dark pond water with moonlight on it.
// water: the fall throws up a white crown and rings spread on the surface, not a lava splash (Adrian, Nov 7).
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Five Eaves')] = { dust: '#a89c86', water: true, splash: ['#f4f0e0', '#c8d2dc', '#5a6e88', '#1c2a40'] };
// Kalpe's Gorge Rig, by name too: pale timber dust, and a fall goes into grey mist with a puff, not a splash. Every life lost tolls his bell.
const MIST = ['#eef0ea', '#c4c9c5'];
const NIGHT_FALL = { mist: true, splash: ['#b4bfd6', '#7f8aa4', '#4e5a78', '#2e3854'], smoke: ['#6e7a98', '#46516e'] };
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Gorge Rig')] = { dust: '#b8ae9c', mist: true, rig: true, splash: ['#f6f4ec', '#dfe1da', '#b4bab6', '#848e8e'] };
// Area 20's shrine, by name too: stone dust, and a fall goes into the cloud sea with a puff, as on the rig (no bell here).
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Vow')] = { dust: '#b4aa9a', mist: true, splash: ['#f6f2ee', '#e2dcd8', '#bab2b2', '#8a8288'] };
// Area 2's vault (Nov 16): iron and gold grit; a fall goes down a gold chute into the dark, no splash.
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Vault')] = { dust: '#9a8e7a', dark: true, splash: ['#ffe8a0', '#d9a83a', '#8a6a2a', '#2a2010'] };
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Speakeasy')] = { dust: '#8a7a6a', dark: true, splash: ['#c8d8d8', '#6a8a8a', '#2a3a3a', '#0a1010'] };
// Area 6, Ken's Rise (Nov 21): turf and earth underfoot; a fall goes into the river at the Rise's foot.
// Area 8, Emman's Kill Pit (Nov 24): a fall was onto his stakes. Dec 9 (Adrian: "lots of crocs below... this one is crocs, they will eat
// you"): his wallow; a fall throws up black mud and water and a croc comes up out of it and takes you (`croc`, pitcroc.js). Area 9's road
// starts in the same pit, so it gets them too while you're over it.
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Kill Pit')] = { dust: '#8a7254', croc: true, splash: ['#b8b08a', '#6a6448', '#3a3424', '#16140c'] };
// Bourbon's Hall (Nov 26): a fall goes into the dark under the cave's floor, no splash.
MAP_LOOK[MAPS.findIndex((m) => m.name === 'Bourbon’s Hall')] = { dust: '#7c7a64', dark: true, splash: ['#b8b49a', '#6e6c58', '#3a3a30', '#141410'] };
MAP_LOOK[MAPS.findIndex((m) => m.name === 'Ken’s Rise')] = { dust: '#9a8a6a', water: true, splash: ['#f2f4ee', '#c4d6d4', '#4e6e70', '#1a2e30'] };
// Area 1's brute (Nov 26): snow underfoot; a fall goes into Area 1's night cloud sea with a puff, as on its road.
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Broken Bridge')] = { dust: '#cfd8e8', mist: true, splash: NIGHT_FALL.splash, smoke: NIGHT_FALL.smoke };
// Tether's Bell Loft (Dec 14): ash and soot underfoot; a fall goes into the coals with a spray of sparks.
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Bell Loft')] = { dust: '#8a7a68', splash: ['#ffd8a0', '#ffb060', '#d4541c', '#5a1a08'] };
// Seedea's Tide Steps (Dec 13): pale coral grit underfoot; a fall goes into the sea with a white crown, as at Mae's pond.
// Dec 14: the splash warmed to the sunset redraw. Dec 15 (Adrian: reuse Ken's Rise's death effect): Ken's splash, in his water's colours,
// as the sea here is his water now.
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Tide Steps')] = { dust: '#c8bca4', water: true, splash: ['#f2f4ee', '#c4d6d4', '#4e6e70', '#1a2e30'] };
// Vesper's Rose Window (Dec 14): old roof-stone dust; a fall goes down past the eaves into the dark over the city (pale ash, no splash colour).
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Rose Window')] = { dust: '#a8a294', mist: true, splash: ['#f3ecda', '#d6ccb4', '#8d8577', '#2a3337'] };
// The Storm Keep (Dec 15): wet stone and tile grit underfoot; a fall goes down past the castle's stone base into the ravine's mist.
MAP_LOOK[MAPS.findIndex((m) => m.name === 'The Storm Keep')] = { dust: '#8e96a4', mist: true, splash: ['#e8ecf4', '#c4ccd8', '#7e889a', '#2c3444'] };
let look = MAP_LOOK[0];
// A map without its own entry borrows the first one's, rather than breaking every effect (Rods' grotto once had none, and every landing threw).
// Dec 5 (Adrian: "why is there a shark here"): Rods' shark is his fight's only; Areas 13-14's roads run on his map without it.
let onRoad = false;
export const setFxMap = (map, road = false) => {
  look = (road && MAP_LOOK[map]?.road) || (MAP_LOOK[map] ?? MAP_LOOK[0]);
  onRoad = road;
};
// A road can colour the dust by the floor under it (Dec 4, Adrian: green off Area 11's moss, pale off its brick): null keeps the map's.
let dustAt = null;
export const setDustAt = (f) => (dustAt = f);
const dustOf = (x, y) => dustAt?.(x, y) ?? look.dust;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
let view = { l: 0, t: 0, w: W, h: H };
let maxParticles = 300;

export const setFxView = (v) => (view = v);
export const setFxQuality = (q) => (maxParticles = q === 'low' ? 110 : 300);
const rand = (lo, hi) => lo + Math.random() * (hi - lo);

// ---------- Flying things ----------

const shurikenSprite = () =>
  sprite('shuriken', [-24, -24, 48, 48], (g) => {
    star(g, 0, 0, 23, INK);
    star(g, 0, 0, 19, '#e4e9f0');
    outlined(g, '#3b4058', () => g.arc(0, 0, 4, 0, Math.PI * 2), 2);
  });

// Shade's snuff bolt, baked once, heading right: glow, the flame streaming back from the wick, its blue root and white core, the wick.
const snuffSprite = () =>
  sprite('snuffbolt', [-30, -16, 50, 32], (g) => {
    // The glow: a round fade squashed to an oval, so it dies to nothing at every edge.
    g.save();
    g.translate(-4, 0);
    g.scale(1.5, 0.8);
    const rg = g.createRadialGradient(0, 0, 0, 0, 0, 15);
    rg.addColorStop(0, 'rgba(255,232,160,.42)');
    rg.addColorStop(1, 'rgba(255,232,160,0)');
    g.fillStyle = rg;
    g.fillRect(-16, -16, 32, 32);
    g.restore();
    const flame = (tip, r, h) => {
      g.moveTo(tip, 0);
      g.quadraticCurveTo(tip * 0.3, -h, r * 0.4, -h * 0.72);
      g.quadraticCurveTo(r, -h * 0.5, r, 0);
      g.quadraticCurveTo(r, h * 0.5, r * 0.4, h * 0.72);
      g.quadraticCurveTo(tip * 0.3, h, tip, 0);
      g.closePath();
    };
    outlined(g, '#ffb24a', () => flame(-19, 7, 6.4), 1.3);
    g.fillStyle = '#ffe6a0';
    g.beginPath();
    flame(-13, 6, 4.4);
    g.fill();
    g.fillStyle = '#fffaf0';
    g.beginPath();
    flame(-6, 5, 2.6);
    g.fill();
    g.fillStyle = 'rgba(110,180,255,.5)';
    g.beginPath();
    g.ellipse(5.4, 0, 1.3, 2.6, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(5, 0);
    g.quadraticCurveTo(9.5, -0.4, 10.5, -3.4);
    g.stroke();
    g.fillStyle = '#ff6a2a';
    g.beginPath();
    g.arc(10.6, -3.6, 1.1, 0, Math.PI * 2);
    g.fill();
  });

// Guns are held at the shoulder, over the line the rules fly a round on (Dec 14, sniper.js `AIM_LIFT`): a round is drawn from the barrel,
// coming down to its real line LIFT_RUN px on (long shots over their whole run, so a tracer stays straight). Looks only.
const LIFT_RUN = 300;
const LONG_RUN = 1100;
const gunLift = (lift, gone, run = LIFT_RUN) => lift * clamp(1 - gone / run, 0, 1);
const liftOf = (id, gun) => (gun === SNUFF || id < 0 ? 0 : (positionOf(id)?.lift ?? AIM_LIFT));
// Where each round was first seen, by its id.
const firedAt = new Map();
function bulletLift(b, x) {
  // The Sniper's round rides its own tracer.
  if (b.g === SNIPER_GUN) return lastTracer?.y === b.y ? gunLift(lastTracer.lift, Math.abs(x - lastTracer.start), LONG_RUN) : 0;
  // Turrets, Vesper and the mech aim from barrels of their own: never level at the gun's own speed.
  if (b.red || Math.abs(b.vx) !== GUNS[b.g]?.speed) return 0;
  let s = firedAt.get(b.id);
  // A new room counts its rounds from 1 again.
  if (!s || s.o !== b.o || s.t < b.t) {
    firedAt.delete(b.id);
    firedAt.set(b.id, (s = { x, o: b.o, lift: liftOf(b.o, b.g) }));
    if (firedAt.size > 200) firedAt.delete(firedAt.keys().next().value);
  }
  s.t = b.t;
  return gunLift(s.lift, Math.abs(x - s.x));
}

export function drawBullet(g, b, x) {
  const dir = Math.sign(b.vx);
  const lift = bulletLift(b, x);
  if (lift) b = { ...b, y: b.y - lift };
  if (b.g === SHURIKEN) {
    g.save();
    g.translate(x, b.y);
    g.rotate(x * 0.05);
    stamp(g, shurikenSprite());
    g.restore();
    return;
  }
  if (b.g === SNUFF) {
    // Shade's candle-snuff bolt: a candle flame streaming back off a curled black wick, blue at its root, a white core, a soft glow; it
    // flickers, and a thin grey thread of smoke wavers behind it. Slow on purpose, so it's easy to see coming. Dec 10 (mine, unseen).
    const now = performance.now();
    if (Math.random() < 0.5) smoke(x - dir * 18, b.y + rand(-2, 2), 1, 0.6, ['#6b6862', '#4a4844']);
    g.save();
    g.translate(x, b.y);
    if (dir < 0) g.scale(-1, 1);
    g.strokeStyle = 'rgba(150,146,140,.35)';
    g.lineWidth = 1.2;
    g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      g.lineTo(-16 - u * 34, Math.sin(now * 0.012 + u * 6 + x * 0.05) * (1 + u * 3));
    }
    g.stroke();
    g.scale(1 + 0.07 * Math.sin(now * 0.031), 1 + 0.12 * Math.sin(now * 0.043 + 1));
    stamp(g, snuffSprite());
    g.restore();
    return;
  }
  if (b.g === SNIPER_GUN) {
    const tail = g.createLinearGradient(x, 0, x - dir * 120, 0);
    tail.addColorStop(0, 'rgba(255,241,184,.95)');
    tail.addColorStop(1, 'rgba(255,160,50,0)');
    g.fillStyle = tail;
    g.fillRect(dir > 0 ? x - 120 : x, b.y - 2.5, 120, 5);
    g.fillStyle = '#fff';
    g.fillRect(x - 9, b.y - 2, 18, 4);
    return;
  }
  if (b.g === ROCKET) {
    bit(x - dir * 16, b.y + rand(-3, 3), -dir * rand(0.5, 2), rand(-1, 1), Math.random() < 0.5 ? '#ffb321' : '#6a6a70', rand(1.4, 2.8), 16, 0, 'smoke');
    // Dec 14: its motor's flame and its fins.
    const tail = 8 + Math.random() * 7;
    g.fillStyle = '#ffb321';
    g.beginPath();
    g.moveTo(x - dir * 12, b.y - 3.4);
    g.lineTo(x - dir * (12 + tail), b.y);
    g.lineTo(x - dir * 12, b.y + 3.4);
    g.fill();
    g.fillStyle = CREAM;
    g.beginPath();
    g.moveTo(x - dir * 12, b.y - 1.6);
    g.lineTo(x - dir * (12 + tail * 0.5), b.y);
    g.lineTo(x - dir * 12, b.y + 1.6);
    g.fill();
    for (const s of [-1, 1]) outlined(g, '#5b636e', () => {
      g.moveTo(x - dir * 6, b.y + s * 4);
      g.lineTo(x - dir * 13, b.y + s * 8);
      g.lineTo(x - dir * 13, b.y + s * 4);
      g.closePath();
    }, 1.4);
    outlined(g, '#5c6b47', () => g.roundRect(x - 13, b.y - 4.4, 22, 8.8, 2.6), 1.8);
    g.fillStyle = 'rgba(255,255,255,.28)';
    g.fillRect(x - 11, b.y - 3.2, 18, 1.6);
    g.fillStyle = '#f0e4c6';
    g.fillRect(x + dir * 3 - 1.4, b.y - 4, 2.8, 8);
    outlined(g, '#d9412b', () => {
      g.moveTo(x + dir * 9, b.y - 5);
      g.lineTo(x + dir * 18, b.y);
      g.lineTo(x + dir * 9, b.y + 5);
      g.closePath();
    }, 2);
    return;
  }
  if (b.g === FLAME) {
    // Dec 14: a tongue of fire as long as the gap to the next one, so the stream reads as one flame: its head ragged, its root thin, licking
    // up as it goes, cream at its heart while young, dark red at its end. Mine.
    const age = Math.min(1, 1 - b.t / GUNS[FLAME].life);
    const r = 2.6 + age * 9;
    const fy = b.y + Math.sin(b.id * 2.4) * age * 8 - age * age * 10;
    const len = GUNS[FLAME].speed * GUNS[FLAME].cool * (1.5 + Math.abs(Math.sin(b.id * 1.7)));
    const tongue = (h, back, fwd) => {
      const tip = fy - h * (0.5 + 0.6 * Math.sin(b.id * 3.1));
      g.beginPath();
      g.moveTo(x - dir * back, fy + age * 5);
      g.quadraticCurveTo(x - dir * back * 0.3, fy - h * 1.1, x + dir * fwd, tip);
      g.quadraticCurveTo(x + dir * fwd * 0.5, fy + h * 0.1, x + dir * fwd * 0.8, fy + h * 0.5);
      g.quadraticCurveTo(x, fy + h * 1.2, x - dir * back, fy + age * 5);
      g.fill();
    };
    g.globalAlpha = 1 - age * age * 0.8;
    g.fillStyle = age < 0.35 ? '#ff9a2e' : age < 0.7 ? '#f0500f' : '#9a2a14';
    tongue(r, len, r * 1.5);
    if (age < 0.55) {
      g.fillStyle = age < 0.3 ? CREAM : '#ffd06a';
      tongue(r * 0.5, len * 0.75, r * 0.7);
    }
    g.globalAlpha = 1;
    return;
  }
  if (b.g === CRESCENT) {
    // The Crescent (Dec 14): the blade spinning, two fading copies of it behind. Mine.
    const a = performance.now() * 0.035 * dir;
    for (let k = 2; k >= 0; k--) {
      g.save();
      g.globalAlpha = k ? 0.22 / k : 1;
      g.translate(x - b.vx * k * 1.2, b.y);
      g.rotate(a - k * 0.5 * dir);
      stamp(g, crescentSprite());
      g.restore();
    }
    g.globalAlpha = 1;
    return;
  }
  // Mech William's cannon (Adrian): plain red tracers with a short trail, no glow; laid along their flight (Dec 7: the minigun aims).
  if (b.red) {
    g.save();
    g.translate(x, b.y);
    g.rotate(Math.atan2(b.vy || 0, b.vx));
    g.fillStyle = 'rgba(214,40,32,.5)';
    g.fillRect(-26, -1.5, 26, 3);
    outlined(g, '#e2342a', () => g.roundRect(-6, -3, 12, 6, 3), 1.5);
    g.restore();
    return;
  }
  // Dec 14, each family its own round (mine): a rifle's a long brass tracer, a machine gun's a short hot one, a shotgun's lead pellets.
  const fam = FAMILY[b.g];
  if (fam === 'rifle') {
    const len = b.g === BATTLE ? 36 : b.g === CARBINE ? 18 : 26;
    const w = b.g === BATTLE ? 2.6 : 1.8;
    tail(g, 'rgba(255,190,70,.4)', x, b.y, dir, len, w / 2 + 0.7);
    tail(g, CREAM, x, b.y, dir, len * 0.55, w / 2);
    outlined(g, GOLD, () => g.roundRect(x - 3.6, b.y - 1.7, 7.2, 3.4, 1.7), 1.1);
    return;
  }
  if (fam === 'mg') {
    const len = b.g === BELT ? 16 : 12;
    tail(g, 'rgba(255,120,40,.5)', x, b.y, dir, len, 1.5);
    outlined(g, '#ffd06a', () => g.roundRect(x - 3, b.y - 1.5, 6, 3, 1.5), 1);
    return;
  }
  if (fam === 'pellet') {
    // Each a little ahead or behind, never a ruled column.
    const px = x - dir * ((b.id * 7) % 5) * 2.4;
    tail(g, 'rgba(255,241,184,.45)', px, b.y, dir, 11, 1.3);
    outlined(g, '#c9cdd2', () => g.arc(px, b.y, 1.9, 0, Math.PI * 2), 1);
    return;
  }
  g.fillStyle = 'rgba(255,190,70,.45)';
  g.fillRect(dir > 0 ? x - 18 : x, b.y - 1.5, 18, 3);
  outlined(g, CREAM, () => g.roundRect(x - 5, b.y - 3, 10, 6, 3), 1.5);
}
// A round's light behind it, to a point.
function tail(g, color, x, y, dir, len, w) {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y - w);
  g.lineTo(x - dir * len, y);
  g.lineTo(x, y + w);
  g.fill();
}
const FAMILY = { [RIFLE]: 'rifle', [CARBINE]: 'rifle', [BATTLE]: 'rifle', [MINIGUN]: 'mg', [DRUM]: 'mg', [BELT]: 'mg', [SHOTGUN]: 'pellet', [SAWNOFF]: 'pellet', [PUMP]: 'pellet' };
// The Crescent's blade in flight, centred: steel, bright edges, ink.
const crescentSprite = () =>
  sprite('crescentfly', [-16, -16, 32, 32], (g) => {
    outlined(g, '#c9d0da', () => {
      g.moveTo(-2, -13);
      g.quadraticCurveTo(17, 0, -2, 13);
      g.quadraticCurveTo(7, 0, -2, -13);
      g.closePath();
    }, 1.6);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(0, -10);
    g.quadraticCurveTo(13, -2, 6, 6);
    g.stroke();
    outlined(g, '#6d4524', () => g.roundRect(-5, -1.7, 9, 3.4, 1.6), 1.2);
  });

// Dec 12 revamp (Adrian: every skill's look "outdated"): a cast net, not a wheel of spokes (that read as a web, Tether's). A diamond mesh
// of cream cord bellied out a little at its middle, a heavier rope round its rim, lead weights hung on the rim, the throwing line's
// ring at the top. Mine.
export function netShape(g, r, spin, weights = true) {
  if (r < 1) return;
  g.save();
  g.rotate(spin);
  const rim = (k) => {
    g.beginPath();
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const w = r * k * (1 + 0.05 * Math.sin(a * 3));
      (i ? g.lineTo : g.moveTo).call(g, Math.cos(a) * w, Math.sin(a) * w);
    }
    g.closePath();
  };
  g.save();
  rim(1);
  g.clip();
  g.fillStyle = 'rgba(40,30,18,.12)';
  g.fill();
  // The mesh: two sets of cords crossing on the diagonal, spaced so a full net has about five meshes across, bowed out from the hub.
  const cell = Math.max(5, r / 2.6);
  g.beginPath();
  for (let d = -2 * r; d <= 2 * r; d += cell) {
    for (const s of [1, -1]) {
      for (let t = -r * 1.3; t <= r * 1.3; t += r / 5) {
        const x = (d + t) / Math.SQRT2;
        const y = (s * (t - d)) / Math.SQRT2;
        const bow = 1 + 0.12 * (1 - Math.min(1, Math.hypot(x, y) / r));
        (t === -r * 1.3 ? g.moveTo : g.lineTo).call(g, x * bow, y * bow);
      }
    }
  }
  g.lineJoin = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.stroke();
  g.strokeStyle = '#e6d4a0';
  g.lineWidth = 1.2;
  g.stroke();
  g.restore();
  rim(1);
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.stroke();
  g.strokeStyle = '#c8a868';
  g.lineWidth = 2;
  g.stroke();
  g.setLineDash([1.5, 2.5]);
  g.strokeStyle = 'rgba(90,60,24,.7)';
  g.lineWidth = 1;
  g.stroke();
  g.setLineDash([]);
  for (let i = 0; i < (weights ? 8 : 0); i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const w = r * 1.04 * (1 + 0.05 * Math.sin(a * 3));
    const x = Math.cos(a) * w;
    const y = Math.sin(a) * w;
    outlined(g, '#565b63', () => g.ellipse(x, y, 2.6, 2, a, 0, Math.PI * 2), 1.2);
    g.fillStyle = 'rgba(220,226,234,.55)';
    g.fillRect(x - 1.2, y - 1.4, 1, 1);
  }
  g.restore();
}

// The net opens as it flies, spinning, on a rope back to the thrower's hand.
export function drawNet(g, n, x, y, from, t) {
  const open = 1;
  if (from) {
    const midX = (from.x + x) / 2;
    const midY = Math.max(from.y - 18, y) + 26;
    for (const [color, width] of [
      [INK, 3.5],
      ['#f3e1b0', 1.5],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(from.x, from.y - 22);
      g.quadraticCurveTo(midX, midY, x, y);
      g.stroke();
    }
  }
  // Dec 12: still rolled for its first two steps out of the hand, tumbling, then it opens wide with a little overshoot.
  const st = sinceSeen(n.id, t) / (1000 / STEPS_PER_SEC);
  g.save();
  g.translate(x, y);
  if (st < 2) {
    g.rotate(t * 0.03);
    g.scale(1.6, 1.6);
    stamp(g, propSprite('netroll'));
    g.restore();
    return;
  }
  const u = clamp((st - 2) / 4, 0, 1);
  g.scale(1, 0.82);
  netShape(g, 26 * Math.min(open, 0.3 + 0.7 * (1 - (1 - u) ** 3) + Math.sin(u * Math.PI) * 0.08), t * 0.016);
  g.restore();
}
// When this page first drew a thing by id (a thrown net, a landed umbrella): its age on screen.
const firstSeen = new Map();
function sinceSeen(id, now) {
  if (!firstSeen.has(id)) {
    if (firstSeen.size > 200) firstSeen.clear();
    firstSeen.set(id, now);
  }
  return now - firstSeen.get(id);
}

// Wrapped up (Dec 8, netwrap.js): Ken's net comes down over the man and hangs from his head and shoulders to a weighted hem round his
// feet, the body seen through it; a gold ring counts down the hold. Its shape is by hand (heroes differ; a thrown net hangs loose).
const MAN_NET = (() => {
  const t = [];
  const b = [];
  for (let x = -25; x <= 25; x++) {
    const head = Math.abs(x) < 13 ? -46 - Math.sqrt(169 - x * x) : Infinity;
    // A cast net lands as a bell: over his head and his arms (up in the struggle, the gun in one hand), not just his shoulders.
    t.push(Math.min(head, -55 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 27) ** 4))));
    // The hem: its weights spread on the ground round his feet, the bell's rim curling up at its sides.
    b.push(Math.abs(x) <= 12 ? 0 : -13 * ((Math.abs(x) - 12) / 15) ** 1.8);
  }
  return { x0: -25, t, b };
})();
export function drawSnare(g, x, y, n, t, full = NET_STEPS) {
  g.save();
  g.translate(x, y);
  stampNet(g, 'man', MAN_NET, { mode: 'drape', cell: 8.5, R: 6, Rb: 4, sag: 0.12, cap: 4, ground: 1.5, lift: 1 }, t, { age: ((full - n) / STEPS_PER_SEC) * 1000, gone: 0 });
  g.restore();
  g.lineCap = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.beginPath();
  g.arc(x, y - 84, 8, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * n) / full);
  g.stroke();
  g.strokeStyle = GOLD;
  g.lineWidth = 3;
  g.stroke();
  g.lineCap = 'butt';
}

// The ninja's decoy: a log wearing the ninja's headband, with a ring showing the 7 s left to swap back.
// Shots left over your own head (Adrian, Nov 13): Shade's bolts while hidden (pale flames), the Sniper's rifle rounds (brass). Only you see it.
const ammoMark = (kind) =>
  sprite(`ammo-${kind}`, [-5, -8, 10, 14], (g) => {
    if (kind === 'flame') {
      outlined(g, '#fff4d6', () => {
        g.moveTo(0, -7);
        g.quadraticCurveTo(5, 0, 0, 5);
        g.quadraticCurveTo(-5, 0, 0, -7);
      }, 1.5);
      g.fillStyle = '#ff9a4d';
      g.fillRect(-1, -1, 2, 4);
    } else {
      outlined(g, '#d9a441', () => g.roundRect(-2.5, -6, 5, 11, [2.5, 2.5, 1, 1]), 1.5);
      g.fillStyle = '#8a6a2a';
      g.fillRect(-2.5, 2, 5, 1.5);
    }
  });

export function drawAmmoMarks(g, x, y, n, kind) {
  const mark = ammoMark(kind);
  for (let i = 0; i < n; i++) stamp(g, mark, x + (i - (n - 1) / 2) * 9, y);
}

// Kalpe's log and Mae's umbrella can only be reached from inside this ring, measured from your feet (Adrian, Nov 13).
function reachRing(g, x, y, r) {
  g.save();
  g.setLineDash([10, 8]);
  g.strokeStyle = 'rgba(255,241,184,.38)';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

// Kalpe's shadow (Adrian, Nov 15: a black person-shaped shadow in black smoke, not a log; he's a shadow ninja). A thin edge of pale light so it
// reads on the night, dark smoke curling round it, and it barely lives (Adrian: "really subtle"): a slow sway and a breath.
const SHADOW = '#05070b';
const SHADOW_SMOKE = ['#07090d', '#1d2027', '#30343d'];
export function shadowFigure(g, hero, x, y, f, t, seed = 0) {
  g.save();
  g.globalAlpha = 0.3;
  g.fillStyle = SHADOW;
  for (let i = 0; i < 5; i++) {
    const a = t * 0.0009 + i * 1.26 + seed;
    g.beginPath();
    g.arc(x + Math.cos(a) * 12, y - 24 + Math.sin(a * 1.3) * 18, 11 + Math.sin(a * 2) * 3, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
  g.translate(x + Math.sin(t * 0.0011 + seed * 2.1) * 2, y);
  g.scale(1, 1 + Math.sin(t * 0.0017 + seed) * 0.015);
  stamp(g, silhouetteSprite(hero, f, 'rgba(200,210,228,.4)'), 1.2, -1.2);
  stamp(g, silhouetteSprite(hero, f, SHADOW));
  g.restore();
  if (Math.random() < 0.22) smoke(x + rand(-10, 10), y - rand(4, 40), 1, 0.5, SHADOW_SMOKE);
}

// A shadow lying flat on a floor, with a faint pale edge.
function shadowPool(g, x, y, r, a) {
  g.save();
  g.translate(x, y);
  g.scale(1, 0.26);
  g.globalAlpha = a;
  g.fillStyle = SHADOW;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = a * 0.3;
  g.strokeStyle = 'rgba(200,210,228,1)';
  g.lineWidth = 3;
  g.stroke();
  g.restore();
}

// The swap shadow: the caster's own shape, facing them, with a ring showing the time left to swap back.
export function drawDecoy(g, o, t) {
  const left = o.st / (o.full ?? DECOY_STEPS);
  if (o.r) reachRing(g, o.x, o.y, o.r);
  const urgent = left < 0.3;
  const { x, y } = o;
  // Dec 12: it comes up out of a pool of shadow spreading at the feet, over its first third of a second.
  const age = (o.full ?? DECOY_STEPS) - o.st;
  if (age < 12) {
    const e = clamp(age / 10, 0, 1);
    shadowPool(g, x, y, 10 + 22 * Math.min(1, age / 4), 0.85);
    g.save();
    g.beginPath();
    g.rect(x - 70, y - 140, 140, 141);
    g.clip();
    g.translate(0, (1 - e * e * (3 - 2 * e)) * 60);
    shadowFigure(g, o.hero ?? NINJA, x, y, o.f ?? 1, t, o.seed ?? 0);
    g.restore();
  } else shadowFigure(g, o.hero ?? NINJA, x, y, o.f ?? 1, t, o.seed ?? 0);
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.beginPath();
  g.arc(x, y - 26, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
  g.stroke();
  g.strokeStyle = urgent ? '#ff6a6a' : CREAM;
  g.lineWidth = 3;
  g.stroke();
}

// Santa's gift (Dec 12, redrawn with him): a box in 2.5D (its front, its top seen), red paper, a gold ribbon both ways; the lid apart so it
// can hop on a short fuse, a bow with two loops on it. lit: the fuse's flash.
const giftBody = (lit) =>
  sprite(`giftb${lit ? 1 : 0}`, [-12, -10, 24, 22], (g) => {
    outlined(g, lit ? '#ff6a4d' : '#d0301f', () => g.roundRect(-9, -6, 18, 15, 2), 2.2);
    g.fillStyle = 'rgba(0,0,0,.22)';
    g.fillRect(4, -5, 4, 13);
    g.fillStyle = 'rgba(255,255,255,.18)';
    g.fillRect(-7.5, -5, 3, 13);
    outlined(g, GOLD, () => g.rect(-1.8, -6, 3.6, 15), 1);
  });
const giftLid = (lit) =>
  sprite(`giftl${lit ? 1 : 0}`, [-14, -20, 28, 16], (g) => {
    outlined(g, lit ? '#ff8a6a' : '#e8452f', () => {
      g.moveTo(-10.5, -6);
      g.lineTo(-7, -10);
      g.lineTo(11, -10);
      g.lineTo(10.5, -6);
      g.closePath();
    }, 1.8);
    outlined(g, lit ? '#ff6a4d' : '#c02818', () => g.roundRect(-10.5, -6.5, 21, 4, 1), 1.8);
    outlined(g, GOLD, () => g.rect(-1.8, -6.5, 3.6, 4), 0.9);
    // The bow: two loops and the knot.
    outlined(g, GOLD, () => g.ellipse(-4.2, -13, 4.4, 2.6, 0.45, 0, Math.PI * 2), 1.6);
    outlined(g, GOLD, () => g.ellipse(4.6, -13, 4.4, 2.6, -0.45, 0, Math.PI * 2), 1.6);
    g.fillStyle = 'rgba(150,100,20,.5)';
    g.beginPath();
    g.ellipse(-4.2, -12.6, 1.8, 0.9, 0.45, 0, Math.PI * 2);
    g.ellipse(4.6, -12.6, 1.8, 0.9, -0.45, 0, Math.PI * 2);
    g.fill();
    outlined(g, '#ffe48a', () => g.arc(0.2, -11.4, 1.9, 0, Math.PI * 2), 1.2);
  });
// Its turn per gift: it tumbles with its speed in the air and along the floor, and rights itself when it stops.
const giftTurn = new Map();

// A wrapped present, tumbling in the air, the lid hopping and light leaking out as the fuse runs out.
export function drawGift(g, n, x, y, t) {
  // Big Juno's grenades ride the gifts (Nov 29, powder.js).
  if (n.nd) return drawNade(g, n, x, y, t);
  let a = giftTurn.get(n.id) ?? 0;
  if (Math.abs(n.vx) > 0.4 || Math.abs(n.vy) > 1.5) a += n.vx * 0.06;
  else a = ((((a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * 0.8;
  giftTurn.set(n.id, a);
  if (giftTurn.size > 32) giftTurn.delete(giftTurn.keys().next().value);
  const hot = n.t < 15;
  const k = hot ? 1 - n.t / 15 : 0;
  const lit = Math.floor(t / (hot ? 60 : 200)) % 2;
  const hop = hot ? Math.abs(Math.sin(t * 0.03)) * (1 + 4 * k) : 0;
  g.save();
  g.translate(x, y - 3);
  g.rotate(a + (hot ? Math.sin(t * 0.08) * 0.1 * k : 0));
  stamp(g, giftBody(lit));
  // Gold light out of the gap under the lifted lid.
  if (hop > 0.6) {
    g.fillStyle = `rgba(255,226,140,${0.5 + 0.4 * k})`;
    g.fillRect(-9, -6.5 - hop, 18, hop + 0.5);
  }
  g.translate(0, -hop);
  stamp(g, giftLid(lit));
  // The bow's two ribbon tails, loose: they flutter.
  g.strokeStyle = GOLD;
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  g.beginPath();
  for (const s of [-1, 1]) {
    const w = Math.sin(t * 0.02 + s) * 1.6;
    g.moveTo(0.2, -11.4);
    g.quadraticCurveTo(s * 3, -8 + w, s * 6 + w, -6.5);
  }
  g.stroke();
  g.restore();
}

// Emman's trap, one design everywhere (trap.js; Area 7's): lying open on a floor, or shut.
export const trapSprite = (shut) => sprite(`rwtrap${shut}`, [-42, -26, 84, 40], (g) => paintTrap(g, shut));
// In the air: bare, tumbling.
const flyingTrap = () => sprite('trapfly', [-34, -12, 68, 22], (g) => paintTrap(g, false, false));
const clampSprite = () => sprite('trapclamp', [-19, -12, 38, 16], (g) => {
  g.scale(0.62, 0.62);
  paintTrap(g, true, false);
});

// Its owner sees it clearly. Everyone else has to look for it, and it blinks for the last 3 seconds.
export function drawTrap(g, n, x, y, mine, t) {
  if (n.t < 90 && Math.floor(t / 150) % 2) return;
  if (n.g && !mine) g.globalAlpha = 0.6;
  if (n.g) stamp(g, trapSprite(false), x, y + 1);
  else {
    g.save();
    g.translate(x, y);
    g.rotate((n.vx < 0 ? -1 : 1) * t * 0.014);
    stamp(g, flyingTrap());
    g.restore();
  }
  g.globalAlpha = 1;
  // Its owner also sees how far it reaches.
  if (n.g && mine) {
    g.strokeStyle = 'rgba(255,211,92,.65)';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.ellipse(x, y - 2, 67, 8, 0, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
  }
}

// Rime's Whiteout (Dec 15 redraw, Adrian: "subtle cuz its too big, but make it look like its there"; stats untouched). No ball of snow
// any more: a squall of driven snow. A faint cold haze the size of a body (about two thirds of the old ball, not its full reach), churning
// in two drifting lobes; snow streaking through it the way it rolls, thick in the middle and thinning out to its real reach
// (STORM_RADIUS) so the edge that throws you is still marked; a few flakes tumbling in it; two thin gusts off its back. Every streak has a
// cool hairline under its white so it reads on the bright maps too. Baked sprites only, nothing made per frame. Every shape and number mine.
// (Dec 13 before it: a lumpy ink-edged snowball the size of its reach with a three-armed swirl inside, "too thick", then "too big".)
const STORM_HAZE = () => ilSoftSprite('rimehaze', [[0, '232,244,250', 0.62], [0.45, '214,234,244', 0.34], [1, '200,226,240', 0]]);
// Its shade: a cool grey-blue under the haze, near nothing on a night map, the body of the squall against a bright sky.
const STORM_SHADE = () => ilSoftSprite('rimeshade', [[0, '78,112,138', 0.5], [0.55, '90,124,150', 0.26], [1, '100,134,160', 0]]);
// One streak of driven snow: a short tapered white dash on a cool hairline, pointing +x.
const streakSprite = () =>
  sprite('rimestreak', [-9, -3, 18, 6], (g) => {
    g.lineCap = 'round';
    for (const [c, w] of [['rgba(46,84,112,.52)', 2.6], ['rgba(250,253,255,.95)', 1.3]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-7, 0.6);
      g.quadraticCurveTo(0, -0.4, 7, 0);
      g.stroke();
    }
  });
// A six-armed flake, small, a cool hairline under the white.
const flakeSprite = () =>
  sprite('flake4', [-6, -6, 12, 12], (g) => {
    g.lineCap = 'round';
    for (const [c, w] of [['rgba(52,92,120,.45)', 2], ['#ffffff', 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const b = (k * Math.PI) / 3;
        g.moveTo(-Math.cos(b) * 4, -Math.sin(b) * 4);
        g.lineTo(Math.cos(b) * 4, Math.sin(b) * 4);
      }
      g.stroke();
    }
  });
// A gust off its back: a long thin curl of wind, faint.
const gustSprite = () =>
  sprite('gust4', [-28, -5, 56, 10], (g) => {
    g.lineCap = 'round';
    for (const [c, w] of [['rgba(40,70,95,.3)', 2.2], ['rgba(246,251,255,.85)', 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(-24, 1.5);
      g.bezierCurveTo(-8, -2.5, 8, 2.5, 24, -1);
      g.stroke();
    }
  });
// The streaks: [lane (-1 top .. 1 bottom), phase, speed, length]. Lanes bunch toward the middle; a few run the outer reach.
const SQUALL = Array.from({ length: 30 }, (_, i) => {
  const h = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
  const outer = i % 5 === 4;
  const lane = outer ? (h(1) < 0.5 ? -1 : 1) * (0.72 + h(2) * 0.24) : (h(1) * 2 - 1) * (0.25 + 0.4 * h(2));
  return [lane, h(3), 0.75 + h(4) * 0.6, 0.45 + h(5) * 0.7, outer, (h(6) - 0.5) * 0.3];
});
// Grains of snow in the thick of it: [x, y] across its middle (fractions of the reach), phase, size.
const GRAINS = Array.from({ length: 16 }, (_, i) => {
  const h = (n) => ((Math.sin(i * 39.346 + n * 11.135) * 24634.6345) % 1 + 1) % 1;
  return [h(1) * 2 - 1, (h(2) * 2 - 1) * 0.6, h(3), 0.9 + h(4) * 1.1];
});
const grainSprite = () =>
  sprite('rimegrain', [-3, -3, 6, 6], (g) => {
    g.fillStyle = 'rgba(52,92,120,.4)';
    g.beginPath();
    g.arc(0, 0.4, 1.9, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.arc(0, 0, 1.3, 0, Math.PI * 2);
    g.fill();
  });
const FLAKES = [[0.1, -0.2, 0], [0.55, 0.3, 1.7], [0.3, -0.55, 3.1], [0.8, 0.05, 4.4], [0.45, 0.62, 5.2]];

export function drawStorm(g, w, x, y, t) {
  const fade = Math.min(1, w.t / 15);
  // Out of the horn small, full size by 0.4 s.
  const u = clamp(((w.n ?? STORM_LIFE) - w.t) / 12, 0, 1);
  const grow = 0.3 + 0.7 * (1 - (1 - u) ** 3);
  const dir = Math.sign(w.vx) || 1;
  const R = STORM_RADIUS;
  const a0 = g.globalAlpha;
  g.save();
  g.translate(x, y);
  g.scale(grow, grow);
  // Gusts curling off its back, faint, well inside the old ball's span.
  for (let k = 0; k < 2; k++) {
    const ph = (t * 0.0019 + k * 0.5) % 1;
    g.globalAlpha = a0 * fade * Math.sin(ph * Math.PI) * 0.4;
    g.save();
    g.translate(-dir * (R * 0.45 + ph * 46), k ? 12 : -16);
    g.scale(-dir * (0.7 + k * 0.2), 1);
    stamp(g, gustSprite());
    g.restore();
  }
  // The haze: two lobes drifting round each other, so it churns and never sits as one round shape. Wider than tall, low, faint.
  const ch = t * 0.0021;
  g.globalAlpha = a0;
  ilSoft(g, STORM_SHADE(), Math.cos(ch) * 5 * dir, 6 + Math.sin(ch) * 3, R * 0.7, R * 0.5, fade * 0.38);
  ilSoft(g, STORM_HAZE(), Math.cos(ch) * 7 * dir, 4 + Math.sin(ch) * 4, R * 0.66, R * 0.52, fade * 0.5);
  ilSoft(g, STORM_HAZE(), -Math.cos(ch) * 9 * dir, -6 - Math.sin(ch) * 3, R * 0.5, R * 0.42, fade * 0.36);
  // The driven snow: each streak runs back to front across its lane, slanting down a little, faded in at the back and out at the front;
  // a lane's width follows the round of its reach. Faster than the squall itself, so it reads as wind carrying it forward.
  const slant = 0.2;
  for (const [lane, ph, sp, len, outer, tilt] of SQUALL) {
    const p = (ph + t * 0.0011 * sp) % 1;
    const half = Math.sqrt(1 - lane * lane) * R * (outer ? 0.95 : 0.8);
    const sx = (p * 2 - 1) * half;
    const sy = lane * R * 0.62 + (p - 0.5) * half * 2 * slant * 0.5 + Math.sin(p * 6 + ph * 9) * 2.2;
    const edge = Math.sin(p * Math.PI);
    g.globalAlpha = a0 * fade * edge * (outer ? 0.45 : 0.85 - Math.abs(lane) * 0.35);
    g.save();
    g.translate(dir * sx, sy);
    g.rotate(dir * (slant + tilt));
    g.scale(dir * len * (outer ? 0.8 : 1), 1);
    stamp(g, streakSprite());
    g.restore();
  }
  // Grains of snow in its thick, drifting forward slower than the streaks and settling a little as they go.
  for (const [gx, gy, ph, sz] of GRAINS) {
    const p = (ph + t * 0.0006) % 1;
    const half = Math.sqrt(Math.max(0, 1 - gy * gy)) * R * 0.62;
    const px = ((gx * 0.5 + 0.5 + p) % 1) * 2 - 1;
    g.globalAlpha = a0 * fade * Math.sin(((px + 1) / 2) * Math.PI) * 0.85;
    stamp(g, grainSprite(), dir * px * half, gy * R * 0.5 + p * 6 - 3);
  }
  // Flakes tumbling in its middle, carried round slowly the way it rolls.
  for (const [r, v, s] of FLAKES) {
    const a = dir * t * 0.0016 + s;
    g.globalAlpha = a0 * fade * 0.8;
    g.save();
    g.translate(Math.cos(a) * r * R * 0.62, v * R * 0.3 + Math.sin(a) * r * R * 0.35);
    g.rotate(t * 0.003 + s);
    stamp(g, flakeSprite());
    g.restore();
  }
  g.restore();
  g.globalAlpha = a0;
  // Snow shed off its back and underside, falling.
  if (Math.random() < 0.28) bit(x - dir * rand(16, 44), y + rand(-18, 40), -dir * rand(0.4, 1.6) + w.vx * 0.2, rand(0.2, 1.3), Math.random() < 0.6 ? '#ffffff' : '#cfe8f1', rand(1.6, 2.8), 24, 0.05, 'snow');
}

// Tether's web, drawn tight from hand to target, with sticky fibres branching off along it.
// Tether's Zip Line (Dec 12, rebuilt): a taut line of silk from him to who he's pulling to, two strands twisted round each other, and a splat
// where it's stuck on them. Flat strokes only, it's drawn every frame. Mine.
export function drawZip(g, from, to) {
  const x0 = from.x;
  const y0 = from.y - 26;
  const x1 = to.x;
  const y1 = to.y - 28;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const long = Math.hypot(dx, dy) || 1;
  const nx = -dy / long;
  const ny = dx / long;
  const turns = Math.max(3, Math.round(long / 14));
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [color, w, w2] of [[INK, 3.4, 2.4], ['#efe9da', 1.6, 0.9]]) {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    // The second strand wound round the first: a sine about the line, fading to nothing at both ends.
    g.lineWidth = w2;
    g.beginPath();
    for (let i = 0; i <= turns * 10; i++) {
      const u = i / (turns * 10);
      const a = Math.sin(u * turns * Math.PI * 2) * 2.2 * Math.sin(u * Math.PI);
      const px = x0 + dx * u + nx * a;
      const py = y0 + dy * u + ny * a;
      if (i) g.lineTo(px, py);
      else g.moveTo(px, py);
    }
    g.stroke();
  }
  // The splat where it stuck: short strands out from a blob.
  g.strokeStyle = '#efe9da';
  g.lineWidth = 1;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.4;
    g.moveTo(x1, y1);
    g.lineTo(x1 + Math.cos(a) * 6, y1 + Math.sin(a) * 6);
  }
  g.stroke();
  g.fillStyle = INK;
  g.beginPath();
  g.arc(x1, y1, 3.2, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#efe9da';
  g.beginPath();
  g.arc(x1, y1, 2.2, 0, Math.PI * 2);
  g.fill();
}
// Someone Tether's line caught, slowed (sim.js `tr` after a zip): silk wound round the legs and tied off to the floor either side, fading
// as the slow runs out. age: ms since it caught. Mine.
const webbedSprite = () => sprite('webbed', [-22, -34, 44, 36], (g) => {
  g.lineCap = 'round';
  for (const [c, w] of [[INK, 2.6], ['#efe9da', 1.3]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    // Wound round the shins and the thighs, a few turns each, slanting.
    for (const [y, r, sl] of [[-6, 8.5, 3], [-10, 9, -2.5], [-17, 9.5, 3], [-22, 10, -2]]) {
      g.moveTo(-r, y + sl);
      g.quadraticCurveTo(0, y + 3, r, y - sl);
    }
    // Tied off to the floor both sides.
    g.moveTo(-8, -6);
    g.lineTo(-19, 0);
    g.moveTo(8, -8);
    g.lineTo(18, 0);
    g.moveTo(-9, -17);
    g.lineTo(-20, 0);
    g.stroke();
  }
  for (const x of [-19, 18]) {
    g.fillStyle = '#efe9da';
    g.beginPath();
    g.ellipse(x, -0.5, 3, 1.4, 0, 0, Math.PI * 2);
    g.fill();
  }
});
export function drawWebbed(g, x, y, age, left) {
  const a = g.globalAlpha;
  g.globalAlpha = a * Math.min(1, age / 120) * (0.35 + 0.65 * Math.min(1, left));
  stamp(g, webbedSprite(), x, y);
  g.globalAlpha = a;
}

// Rime's ice boots (Dec 13, Adrian's pick A: the snow spikes on the feet read as nothing): anyone her Whiteout caught stands in a block
// of ice to the shins, chunky and faceted, ink-edged, a little clear so the legs show through, crystals up its top edge, a frost patch on
// the floor round it; it cracks in its last half second, a breath puffs off them, and it breaks off when the slow ends (iceShatter).
const ICE = ['#f2fbff', '#bfe9f5', '#86cbe2', '#4f9fc2'];
const bootSprite = (cracked) =>
  sprite(`iceboot${cracked ? 1 : 0}`, [-26, -30, 52, 36], (g) => {
    // The frost on the floor round it, flat.
    g.fillStyle = 'rgba(214,240,250,.75)';
    g.beginPath();
    g.ellipse(0, 1, 23, 3.6, 0, 0, Math.PI * 2);
    g.fill();
    const outline = () => {
      g.moveTo(-17, 1);
      g.lineTo(-18, -9);
      g.lineTo(-15, -17);
      g.lineTo(-11, -15);
      g.lineTo(-8, -24);
      g.lineTo(-3, -18);
      g.lineTo(2, -21);
      g.lineTo(6, -16);
      g.lineTo(10, -26);
      g.lineTo(13, -17);
      g.lineTo(17, -15);
      g.lineTo(18, -6);
      g.lineTo(16, 1);
      g.closePath();
    };
    g.globalAlpha = 0.86;
    outlined(g, ICE[1], outline, 2.2);
    // The facets: a lit face up left, a shaded one down right, a darker foot.
    g.save();
    g.beginPath();
    outline();
    g.clip();
    g.fillStyle = ICE[0];
    g.beginPath();
    g.moveTo(-18, -9);
    g.lineTo(-8, -24);
    g.lineTo(-3, -12);
    g.lineTo(-12, -4);
    g.closePath();
    g.fill();
    g.fillStyle = ICE[2];
    g.beginPath();
    g.moveTo(4, -12);
    g.lineTo(10, -26);
    g.lineTo(19, -12);
    g.lineTo(17, 2);
    g.lineTo(6, 2);
    g.closePath();
    g.fill();
    g.fillStyle = ICE[3];
    g.globalAlpha = 0.5;
    g.fillRect(-20, -3, 40, 6);
    g.restore();
    g.globalAlpha = 1;
    // Light along two edges, a glint.
    g.strokeStyle = 'rgba(255,255,255,.9)';
    g.lineWidth = 1.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-14, -13);
    g.lineTo(-10, -20);
    g.moveTo(-12, -6);
    g.lineTo(-6, -15);
    g.moveTo(8, -20);
    g.lineTo(9.5, -23);
    g.stroke();
    // The facet seams, faint.
    g.strokeStyle = 'rgba(40,90,120,.45)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-3, -18);
    g.lineTo(-3, -12);
    g.lineTo(4, -12);
    g.lineTo(6, -16);
    g.moveTo(-3, -12);
    g.lineTo(-6, 1);
    g.stroke();
    if (cracked) {
      g.strokeStyle = INK;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(-1, -19);
      g.lineTo(1, -12);
      g.lineTo(-2, -7);
      g.lineTo(1, -1);
      g.moveTo(1, -12);
      g.lineTo(7, -9);
      g.moveTo(-2, -7);
      g.lineTo(-9, -9);
      g.stroke();
    }
  });
// left: 1 as it catches to 0 as it breaks. f: their facing, for the breath.
export function drawFrost(g, x, y, left = 1, f = 1, t = 0) {
  const grow = clamp(((1 - left) * FREEZE_STEPS) / 3, 0, 1);
  g.save();
  g.translate(x, y + 1);
  // It climbs up from the floor in its first steps, and shivers as it gives.
  g.scale(1, 0.2 + 0.8 * (1 - (1 - grow) ** 2));
  if (left < 0.3) g.translate(Math.sin(t * 0.09) * 0.8, 0);
  stamp(g, bootSprite(left < 0.34));
  g.restore();
  // Their breath, cold: a small white puff off the face now and then.
  const p = (t % 1100) / 1100;
  if (p < 0.55) {
    const q = p / 0.55;
    g.globalAlpha = (1 - q) * 0.5;
    g.fillStyle = '#f4fbff';
    const bx = x + f * (9 + q * 10);
    const by = y - 44 - q * 5;
    const r = 1.4 + q * 2.6;
    g.beginPath();
    g.arc(bx, by, r, 0, Math.PI * 2);
    g.arc(bx + f * r * 1.1, by - r * 0.5, r * 0.8, 0, Math.PI * 2);
    g.arc(bx + f * r * 1.9, by + r * 0.2, r * 0.6, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = 1;
  }
}
export function iceLock(x, y) {
  play('icelock');
  inkRing(x, y, 6, 30, '#bfe9f5', 260, 0.25);
  for (let i = 0; i < 5; i++) bit(x + rand(-14, 14), y - rand(2, 16), rand(-1, 1), -rand(0.5, 2), '#f2fbff', rand(1.5, 2.6), 14, 0.1);
}
export function iceShatter(x, y) {
  play('iceshatter');
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + rand(-1.3, 1.3);
    const v = rand(2, 5);
    bit(x + rand(-14, 14), y - rand(4, 20), Math.cos(a) * v, Math.sin(a) * v, i % 3 ? ICE[1] : ICE[0], rand(3, 5.5), rand(18, 28), 0.35, 'ice');
  }
  for (let i = 0; i < 8; i++) bit(x + rand(-16, 16), y - rand(0, 10), rand(-1.4, 1.4), -rand(0.5, 2.5), '#f2fbff', rand(1.4, 2.4), 16, 0.15);
}

// Dec 12 revamp (Adrian: Shade's smoke bomb "so outdated"): painted smoke, not grey balls. Each puff three or four soft lobes of a dark
// body, a lit cap up and to the left of each and a darker heart low, so the cloud has volume; baked once, stamped turning and growing.
// Shade's is cold slate; the Illusionist's a warm dark with gold dust (no purple: VI's alone). Mine.
// `dust`: Ken's rockslide's warning column (Dec 12: it still called the old one-argument puff, threw every frame and left the frame half
// drawn at its alpha, which read as the whole Rise's shading changing).
const SMOKE_INKS = { shade: ['24,27,34', '78,86,100', '8,9,12'], mask: ['34,29,22', '104,88,58', '12,10,8'], dust: ['112,98,80', '176,160,132', '62,54,44'] };
const LOBES = [
  [[0, 4, 26], [-12, -2, 18], [12, -4, 17], [2, -12, 15]],
  [[0, 2, 24], [-14, 4, 16], [10, -8, 18]],
  [[-4, 4, 22], [10, 2, 20], [0, -10, 16], [-14, -8, 12]],
];
const puffSprite = (kind, v) =>
  sprite(`puff2${kind}${v}`, [-40, -40, 80, 80], (g) => {
    const [body, cap, core] = SMOKE_INKS[kind];
    const blob = (x, y, r, c, a) => {
      const f = g.createRadialGradient(x, y, r * 0.3, x, y, r);
      f.addColorStop(0, `rgba(${c},${a})`);
      f.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = f;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    };
    for (const [x, y, r] of LOBES[v]) blob(x, y, r, body, 0.95);
    for (const [x, y, r] of LOBES[v]) blob(x - r * 0.25, y - r * 0.32, r * 0.62, cap, 0.5);
    blob(3, 9, 15, core, 0.55);
  });

// The bomb goes: a flat ring and glass along the floor, a low roll of smoke out both ways, a column up over where they stood, two
// wisps curling off the top. It hangs 3 s and thins. kind 'shade' or 'mask' (the Illusionist's copies).
function smokeCloud(x, y, kind = 'shade') {
  const fy = y + 18;
  effect(300, (g, p) => {
    g.globalAlpha = (1 - p) * 0.8;
    g.strokeStyle = kind === 'mask' ? '#f2dca0' : '#dfe4ec';
    g.lineWidth = 2.4 * (1 - p) + 0.5;
    g.beginPath();
    g.ellipse(x, fy - 1, 8 + p * 70, 2 + p * 9, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  });
  burst(x, fy - 4, 10, 5, kind === 'mask' ? ['#f2dca0', GOLD, CREAM] : ['#dfe4ec', '#9aa3b0', '#ffffff'], 2.2, 14, 0.28);
  const puffs = [];
  for (let i = 0; i < 6; i++) {
    const d = i % 2 ? 1 : -1;
    puffs.push({ x0: d * 4, y0: 13, x1: d * (24 + i * 8), y1: 7 - (i % 3) * 4, s0: 0.3, s1: 0.72 + (i % 3) * 0.12, v: i % 3, d: i * 0.02, rise: 5 + i * 1.5, spin: d });
  }
  for (let i = 0; i < 5; i++) puffs.push({ x0: (i - 2) * 3, y0: 8, x1: (i - 2) * 10 + rand(-4, 4), y1: -10 - i * 9, s0: 0.3, s1: 0.8 + (i % 2) * 0.2, v: (i + 1) % 3, d: 0.03 + i * 0.025, rise: 9, spin: 1 });
  const wisps = [rand(-14, -4), rand(4, 14)];
  effect(3000, (g, p) => {
    const sec = p * 3;
    const life = Math.min(1, sec / 0.09, (1 - p) / 0.35);
    for (const q of puffs) {
      const u = clamp((sec - q.d) / 0.45, 0, 1);
      if (u <= 0) continue;
      const e = 1 - (1 - u) ** 3;
      const sc = lerpN(q.s0, q.s1, e) * (1 + sec * 0.12);
      g.globalAlpha = life;
      g.save();
      g.translate(x + lerpN(q.x0, q.x1, e) + Math.sin(sec * 1.3 + q.v) * 3, y + lerpN(q.y0, q.y1, e) - sec * q.rise);
      g.rotate(sec * 0.15 * q.spin);
      g.scale(sc, sc * 0.9);
      stamp(g, puffSprite(kind, q.v));
      g.restore();
    }
    // Wisps curling up off the top as it settles.
    g.globalAlpha = life * 0.3 * clamp(sec / 0.4, 0, 1);
    g.strokeStyle = kind === 'mask' ? '#8a7650' : '#6a7282';
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    for (const wx of wisps) {
      const top = y - 50 - sec * 14;
      g.beginPath();
      g.moveTo(x + wx, y - 36 - sec * 8);
      g.bezierCurveTo(x + wx + 10 * Math.sin(sec * 1.6 + wx), top + 14, x + wx - 12, top + 6, x + wx + 4 * Math.sin(sec * 2 + wx), top);
      g.stroke();
    }
    g.lineCap = 'butt';
    g.globalAlpha = 1;
  });
  // A few flecks drifting up out of it: ash for her, gold dust for his.
  for (let i = 0; i < 8; i++) bit(x + rand(-30, 30), y + rand(-30, 10), rand(-0.3, 0.3), -rand(0.3, 0.9), kind === 'mask' ? (i % 2 ? GOLD : CREAM) : '#c8ccd4', rand(1.4, 2.2), rand(40, 80), -0.002);
}
const lerpN = (a, b, k) => a + (b - a) * k;

// Lantern Row's vanish (Dec 12, mine): leaves (or her petals) thrown out on a spiral, turning as they fall, with a dark flick and a faint ring.
// Each leaf its own speed and spin, drawn as a pointed lens; no soft puffs.
function leafVanish(x, y, petal) {
  const cols = petal ? ['#f2c4cc', '#e8a0b0', '#fbe4e8'] : ['#b8642e', '#7a2e1e', '#2a2420', '#d08a3c'];
  const leaves = Array.from({ length: maxParticles < 300 ? 9 : 16 }, (_, i) => ({ a: (i / 16) * Math.PI * 2 + rand(-0.3, 0.3), v: rand(40, 86), s: rand(3, 6), sp: rand(-9, 9), c: cols[i % cols.length], d: rand(0, 0.12) }));
  ring(x, y + 10, 4, 34, 'rgba(20,18,26,.8)', 240, 3);
  effect(1100, (g, p) => {
    // A dark flick, gone in a fifth of a second.
    if (p < 0.2) {
      g.globalAlpha = (1 - p / 0.2) * 0.5;
      g.fillStyle = '#0e0d12';
      g.beginPath();
      g.ellipse(x, y, 16 + p * 60, 22 + p * 40, 0, 0, Math.PI * 2);
      g.fill();
    }
    for (const q of leaves) {
      const u = Math.max(0, p - q.d) / (1 - q.d);
      if (u <= 0) continue;
      const out = 1 - (1 - u) * (1 - u);
      const lx = x + Math.cos(q.a + u * 2.2) * q.v * out;
      const ly = y + Math.sin(q.a + u * 2.2) * q.v * out * 0.6 + u * u * 46;
      g.globalAlpha = Math.min(1, (1 - u) / 0.35);
      g.save();
      g.translate(lx, ly);
      g.rotate(q.sp * u + q.a);
      g.fillStyle = q.c;
      g.beginPath();
      g.moveTo(-q.s, 0);
      g.quadraticCurveTo(0, -q.s * 0.55, q.s, 0);
      g.quadraticCurveTo(0, q.s * 0.55, -q.s, 0);
      g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
  });
}

// Puffs off the ground when you take off or land.
function dust(x, y, count, reach) {
  const n = maxParticles < 300 ? Math.ceil(count / 2) : count;
  const col = dustOf(x, y);
  for (let i = 0; i < n; i++) {
    const dir = i % 2 ? 1 : -1;
    bit(x + dir * rand(2, 12), y - rand(0, 4), dir * rand(0.6, reach), -rand(0.1, 0.8), col, rand(2.4, 5), rand(12, 22), -0.01, 'dust');
  }
}

// Off the floor: a little dust kicked back from the push (Nov 27).
function kickBack(x, y, f, n) {
  for (let i = 0; i < n; i++) bit(x - f * rand(2, 6), y - rand(0, 3), -f * rand(0.8, 2.2), -rand(0.2, 0.7), dustOf(x, y), rand(2, 4), rand(10, 16), -0.01, 'dust');
}
// The second jump (Nov 27: no flip, a drive off nothing): the air pushed down under the feet, two pale flattened rings sinking and
// spreading, short streaks driven down, a breath of dust. Quiet, no colour.
function airKick(x, y) {
  for (const [delay, w0] of [[0, 8], [60, 5]]) {
    setTimeout(() => {
      effect(280, (g, p) => {
        const w = w0 + p * 30;
        g.globalAlpha = (1 - p) * 0.7;
        g.strokeStyle = '#e9e2d0';
        g.lineWidth = 2 * (1 - p) + 0.5;
        g.beginPath();
        g.ellipse(x, y + 2 + p * 12, w, w * 0.26, 0, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      });
    }, delay);
  }
  effect(200, (g, p) => {
    g.globalAlpha = (1 - p) * 0.55;
    g.strokeStyle = '#e9e2d0';
    g.lineWidth = 1.2;
    g.beginPath();
    for (const dx of [-9, -3, 3, 9]) {
      g.moveTo(x + dx * (1 + p * 0.4), y + 4 + p * 10);
      g.lineTo(x + dx * (1 + p * 0.5), y + 12 + p * 22);
    }
    g.stroke();
    g.globalAlpha = 1;
  });
  dust(x, y + 4, 3, 1.2);
}
// Landing, by how hard he came down (v, the fall speed; Nov 27): a short drop is a puff, a full jump spreads dust both ways along the
// floor, a big fall also throws a low ring of dust out along the floor, bits of grit up and a small shake.
function landBurst(x, y, v) {
  const lv = v < 12 ? 0 : v < 19 ? 1 : 2;
  dust(x, y, [4, 8, 12][lv], [1.6, 2.6, 3.6][lv]);
  if (lv < 2) return;
  effect(360, (g, p) => {
    const w = 10 + p * 46;
    g.globalAlpha = (1 - p) * 0.6;
    g.strokeStyle = dustOf(x, y);
    g.lineWidth = 3 * (1 - p) + 0.6;
    g.beginPath();
    g.ellipse(x, y - 1, w, w * 0.18, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  });
  for (let i = 0; i < 8; i++) {
    const dir = i % 2 ? 1 : -1;
    bit(x + dir * rand(2, 10), y - 2, dir * rand(1, 3.2), -rand(2, 4.5), i % 3 ? '#5b4d3c' : dustOf(x, y), rand(1.4, 2.4), rand(14, 22), 0.32);
  }
  addShake(2);
}

// Slowed: the trap stays clamped on the feet.
export const drawClamp = (g, x, y) => stamp(g, clampSprite(), x, y - 2);

// Dec 5 (Adrian): the respawn ward, a thin cream shell round the body so it reads as untouchable, a gold arc draining with the time left
// (`left` 1 to 0). It blinks as it runs out and flashes white for a moment when a shot glances off it (`struckAgo` ms).
export function drawWard(g, x, y, left, now, struckAgo, size = 1) {
  if (left < 0.3 && Math.floor(now / 90) % 2) return;
  const cy = y - 28 * size;
  const rx = 27 * size;
  const ry = 38 * size;
  const flash = struckAgo < 160 ? 1 - struckAgo / 160 : 0;
  g.beginPath();
  g.ellipse(x, cy, rx, ry, 0, 0, Math.PI * 2);
  if (flash) {
    g.globalAlpha = 0.45 * flash;
    g.fillStyle = '#ffffff';
    g.fill();
  }
  g.globalAlpha = 0.5 + 0.5 * flash;
  g.lineWidth = 3.5;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 1.6;
  g.strokeStyle = flash ? '#ffffff' : CREAM;
  g.stroke();
  g.globalAlpha = 0.9;
  g.lineWidth = 2.4;
  g.strokeStyle = GOLD;
  g.beginPath();
  g.ellipse(x, cy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
  g.stroke();
  g.globalAlpha = 1;
}

// Stunned by a hook: stars circling the head.
export function drawStun(g, x, y, t) {
  for (let i = 0; i < 3; i++) {
    const a = t * 0.012 + (i * Math.PI * 2) / 3;
    star(g, x + Math.cos(a) * 16, y - 66 + Math.sin(a) * 5, 5, CREAM);
  }
}

// Dec 12 revamp (Adrian: "rods hooks ... so outdated"): a forged steel J-hook. Its eye at the origin, tied on, the shank down, the bend
// round and up to a barbed point; lit down its left, an ink edge, a lead shot pinched on the line just above. Drawn curling back toward
// the thrower so the point catches as it comes home. Mine.
const hookSprite = () =>
  sprite('hook2', [-8, -8, 22, 32], (g) => {
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const bend = () => {
      g.beginPath();
      g.moveTo(0, 2);
      g.lineTo(0, 15);
      g.arc(4, 15, 4, Math.PI, 0, true);
      g.lineTo(8, 11);
    };
    for (const [c, w] of [[INK, 4.6], ['#9aa5b2', 2.4]]) {
      bend();
      g.strokeStyle = c;
      g.lineWidth = w;
      g.stroke();
    }
    // The light down the shank and round the bend's outside.
    g.strokeStyle = 'rgba(240,246,252,.85)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(-0.6, 3);
    g.lineTo(-0.6, 15);
    g.arc(4, 15, 4.6, Math.PI, Math.PI * 0.62, true);
    g.stroke();
    // The point and its barb.
    // The point, leaning in toward the shank, and its barb.
    outlined(g, '#b6c0cc', () => {
      g.moveTo(6.8, 11.5);
      g.lineTo(6.6, 5.6);
      g.lineTo(9.2, 11.5);
      g.closePath();
    }, 1.1);
    outlined(g, '#9aa5b2', () => {
      g.moveTo(8.2, 12.5);
      g.lineTo(10.6, 8.6);
      g.lineTo(8.6, 10);
      g.closePath();
    }, 1);
    // The eye, and the knot on it.
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.beginPath();
    g.arc(0, 0, 2.2, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#c9a24a';
    g.lineWidth = 1.1;
    g.stroke();
    outlined(g, '#e6e0d0', () => g.ellipse(0, -3, 1.4, 1.9, 0, 0, Math.PI * 2), 0.8);
  });
function fishLine(g, x0, y0, x1, y1, sag) {
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2 + sag;
  for (const [c, w] of [[INK, 2.8], ['#e4e9ef', 1.1]]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(mx, my, x1, y1);
    g.stroke();
  }
}
// A line from the thrower's hand (Rods: his rod's tip) to the hook, a little slack in it while it flies, two streaks behind.
export function drawHook(g, k, x, y, from) {
  if (from) {
    const [tx, ty] = from.hero === ANGLER ? rodTip() : [10, -24];
    const x0 = from.x + k.f * tx;
    const y0 = from.y + ty;
    fishLine(g, x0, y0, x, y - 3, Math.min(10, Math.abs(x - x0) * 0.04));
    // The lead shot on the line, just above the eye.
    const d = Math.hypot(x - x0, y - 3 - y0) || 1;
    outlined(g, '#5a5f68', () => g.arc(x - ((x - x0) / d) * 9, y - 3 - ((y - 3 - y0) / d) * 9, 1.9, 0, Math.PI * 2), 1);
  }
  g.globalAlpha = 0.35;
  g.fillStyle = '#e4e9ef';
  g.fillRect(k.f > 0 ? x - 34 : x + 10, y + 6, 24, 1.2);
  g.fillRect(k.f > 0 ? x - 24 : x + 6, y + 11, 16, 1);
  g.globalAlpha = 1;
  g.save();
  g.translate(x, y - 3);
  g.scale(-k.f, 1);
  stamp(g, hookSprite());
  g.restore();
}

// Area 10: Rods' line from his rod to whatever it's on. ln: [kind, x, y, hanging]. Hanging from a ring, the line is short and taut over your head.
// Area 14: a blast's light, which drownway.js adds over its light map for 3 s (effects are drawn under it).
export const FLASHES = [];

export function drawHookLine(g, ln, from) {
  const [, x, y, hold] = ln;
  const f = Math.sign(x - from.x) || 1;
  if (!hold) return drawHook(g, { f }, x, y, from);
  fishLine(g, from.x, from.y - 34, x, y + 8, 0);
}

// What the hook will take if you press now (Adrian, Nov 7: no aiming, it lights up). Gold corner brackets that breathe, and over them a plaque with the
// verb and, on a PC, the key: the same cream keycap on a dark ledge as every key hint. Dim while the hook is still coming back.
const GRAB_VERB = { ring: 'SWING', crate: 'REEL', raft: 'REEL IN', bar: 'RIP', keg: 'THROW', back: 'SEND BACK', foe: 'HOOK', lock: 'TRY LOCK', lift: 'TAKE LIFT', door: 'ENTER', out: 'LEAVE', talk: 'TALK', read: 'READ', glass: 'GO IN', hatch: 'ROPE DOWN', charge: 'SET CHARGES', forge: 'FORGE', strike: 'STRIKE' };
const GRAB_SIZE = { ring: 22, crate: 24, raft: 34, bar: 46, keg: 22, back: 26, foe: 30, lock: 40, lift: 62, door: 58, out: 58, talk: 40, read: 56, glass: 46, hatch: 34, charge: 44, forge: 40, strike: 44 };
const grabTagSprite = (verb, key) =>
  sprite(`grabtag${verb}${key}`, [-70, -18, 140, 36], (g) => {
    g.font = '800 13px Sora, sans-serif';
    const text = g.measureText(verb).width;
    const cap = key ? 22 : 0;
    const w = Math.ceil(text + cap + (key ? 26 : 20));
    const left = -w / 2;
    // A small engraved plaque: dark slate, bronze inlay, a stud at each end.
    outlined(g, '#151a1c', () => g.roundRect(left, -13, w, 26, 6), 2);
    g.strokeStyle = 'rgba(185,138,62,.55)';
    g.lineWidth = 1;
    g.beginPath();
    g.roundRect(left + 3.5, -9.5, w - 7, 19, 4);
    g.stroke();
    g.fillStyle = 'rgba(185,138,62,.8)';
    for (const sx of [left + 7, left + w - 7]) {
      g.beginPath();
      g.arc(sx, 0, 1.4, 0, Math.PI * 2);
      g.fill();
    }
    let x = left + 12;
    if (key) {
      g.fillStyle = '#3a2c18';
      g.beginPath();
      g.roundRect(x, -8, cap, 18, 4);
      g.fill();
      outlined(g, CREAM, () => g.roundRect(x, -10, cap, 17, 4), 1.4);
      g.fillStyle = INK;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(key, x + cap / 2, -1.5);
      x += cap + 6;
    }
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillStyle = CREAM;
    g.fillText(verb, x, 0.5);
  });
const bracketSprite = (r) =>
  sprite(`grabmark${r}`, [-r - 8, -r - 8, r * 2 + 16, r * 2 + 16], (g) => {
    const arm = Math.max(7, r * 0.45);
    for (const [color, width] of [
      [INK, 5],
      [GOLD, 2.4],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineCap = 'round';
      g.beginPath();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        g.moveTo(sx * r, sy * (r - arm));
        g.lineTo(sx * r, sy * r);
        g.lineTo(sx * (r - arm), sy * r);
      }
      g.stroke();
    }
  });
// Every prompt but the hook's (Adrian, Nov 21: the door's was too big): no brackets, no plaque, a small keycap and the word in small type just over
// the thing, inked so it reads on any wall. Sizes mine.
const HOOKED = new Set(['ring', 'crate', 'raft', 'bar', 'keg', 'back', 'foe']);
const softTagSprite = (verb, key) =>
  sprite(`softtag${verb}${key}`, [-60, -12, 120, 24], (g) => {
    const word = verb[0] + verb.slice(1).toLowerCase();
    g.font = '700 10px Sora, sans-serif';
    const cap = key ? 14 : 0;
    const w = g.measureText(word).width + (key ? cap + 5 : 0);
    let x = -w / 2;
    g.textBaseline = 'middle';
    if (key) {
      g.fillStyle = '#3a2c18';
      g.beginPath();
      g.roundRect(x, -6, cap, 13, 3);
      g.fill();
      outlined(g, CREAM, () => g.roundRect(x, -7.5, cap, 13, 3), 1.2);
      g.fillStyle = INK;
      g.textAlign = 'center';
      g.fillText(key, x + cap / 2, -0.5);
      x += cap + 5;
    }
    g.textAlign = 'left';
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = 3;
    g.strokeText(word, x, 0);
    g.fillStyle = CREAM;
    g.fillText(word, x, 0);
  });
export function drawGrabTag(g, ht, ready, key, t) {
  // &empty (the card stills, Adrian, Dec 16): no J tags over doors and boards.
  if (EMPTY) return;
  const [k, x, y] = ht;
  const r = GRAB_SIZE[k];
  // A phone marks its button (paint.js `cueKey`); the hook's only outlines (`.lit`), as it's in reach of something most of a road.
  if (PHONE) {
    if (ready && (!HOOKED.has(k) || k === 'back')) cueKey(key);
    key = '';
  }
  if (!HOOKED.has(k)) {
    g.save();
    g.globalAlpha = ready ? 1 : 0.45;
    stamp(g, softTagSprite(GRAB_VERB[k], key), clamp(x, view.l + 50, view.l + view.w - 50), Math.max(view.t + 20, y - r - 6 + (ready ? Math.sin(t / 260) * 1.5 : 0)));
    g.restore();
    return;
  }
  const breathe = ready ? 1 + Math.sin(t / 170) * 0.08 : 1;
  g.save();
  g.globalAlpha = ready ? 1 : 0.4;
  g.translate(x, y);
  g.scale(breathe, breathe);
  stamp(g, bracketSprite(r));
  g.restore();
  g.save();
  g.globalAlpha = ready ? 1 : 0.5;
  stamp(g, grabTagSprite(GRAB_VERB[k], key), clamp(x, view.l + 76, view.l + view.w - 76), Math.max(view.t + 30, y - r - 24 + (ready ? Math.sin(t / 260) * 2 : 0)));
  g.restore();
}

// A dog anywhere, in any coat. Greg is drawn a third bigger on Area 9, so you can always tell the leader.
// Adrian, Nov 7: all of Area 9's dogs smaller, Greg still the biggest.
export const DOG_SIZE = 0.8;
export const GREG_SIZE = 1.05;

export function drawDog(g, d, x, y, t) {
  if (d.t < 45 && Math.floor(t / 110) % 2) g.globalAlpha = 0.5;
  // Dec 12: he comes running in from behind the whistle over his first third of a second, kicking up dirt, not popped in.
  const age = DOG_STEPS - d.t;
  if (age < 10) {
    const e = age / 10;
    x -= d.f * (1 - e * (2 - e)) * 48;
    g.globalAlpha *= 0.35 + 0.65 * e;
    if (Math.random() < 0.6) kickBack(x, y, d.f, 1);
  }
  drawHound(g, x, y, d.f, !d.g ? 3 : Math.abs(d.vx) > 1 || age < 10 ? 0 : 2, 0, 1, 1, t);
  g.globalAlpha = 1;
  // One pip per shot it can still take.
  const left = Math.ceil(d.hp);
  const max = d.mh ?? DOG_HP;
  if (left < max) {
    const w = max * 8 + 2;
    g.fillStyle = INK;
    g.fillRect(x - w / 2, y - 47, w, 7);
    g.fillStyle = '#ff5a4d';
    for (let i = 0; i < left; i++) g.fillRect(x - w / 2 + 2 + i * 8, y - 45, 6, 3);
  }
}

export function drawWall(g, w, x, y, t) {
  // Ken's Rise's 2.5D wall everywhere (Adrian, Nov 26); the Rise itself calls drawRiseWall with its own light.
  drawRiseWall(g, w, x, y, t, true);
}

// ---------- William's turret and laser (Area 13) ----------

// Dec 5 (Adrian: keep the turret and the lasers, as old machines): his turret is a spring-wound gun now, a riveted iron receiver and a
// brass barrel on a cast tripod, wound by a key on its spring drum; the laser rows are electric arcs between the copper rods on his
// posts (workbench.js). Rules, sizes and timings unchanged; every shape and colour mine.
// Folded: a riveted iron case with brass corners and a carrying handle, thrown spinning.
const turretCaseSprite = () =>
  sprite('turretcase', [-15, -14, 30, 27], (g) => {
    outlined(g, '#3a3c40', () => g.roundRect(-11, -9, 22, 18, 2), 2);
    g.fillStyle = 'rgba(255,240,214,.18)';
    g.fillRect(-10, -8, 20, 1.4);
    g.fillStyle = INK;
    g.fillRect(-11, -0.8, 22, 1.6);
    for (const [x, y] of [[-11, -9], [8, -9], [-11, 6], [8, 6]]) {
      g.fillStyle = '#c9a24a';
      g.fillRect(x, y, 3, 3);
    }
    for (const x of [-6, 0, 6]) {
      g.fillStyle = 'rgba(210,200,180,.4)';
      g.fillRect(x - 0.6, -5, 1.2, 1.2);
      g.fillRect(x - 0.6, 3, 1.2, 1.2);
    }
    outlined(g, '#c9a24a', () => g.roundRect(-5, -13, 10, 4, 2), 1.3);
  });
// Standing: three cast legs on pads, the brass spring drum on its pintle, three jewel lamps on a plate.
const turretBaseSprite = (lit) =>
  sprite(`turretbase${lit}`, [-26, -30, 52, 34], (g) => {
    g.lineCap = 'round';
    for (const [x2, c] of [[-20, '#26272a'], [20, '#26272a'], [0, '#45474b']]) {
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(0, -12);
      g.lineTo(x2, 0);
      g.stroke();
      g.strokeStyle = c;
      g.lineWidth = 2.6;
      g.stroke();
      outlined(g, '#2c2d30', () => g.roundRect(x2 - 3.5, -1.5, 7, 3, 1), 1.2);
    }
    // The spring drum: a brass barrel lying across the pintle.
    outlined(g, '#a07a32', () => g.roundRect(-12, -22, 24, 11, 4), 2);
    g.fillStyle = 'rgba(255,236,190,.35)';
    g.fillRect(-10, -21, 20, 1.6);
    g.fillStyle = 'rgba(0,0,0,.3)';
    for (const x of [-6, 0, 6]) g.fillRect(x - 0.5, -21, 1, 9);
    // The jewel lamps on a plate under it.
    outlined(g, '#2c2d30', () => g.roundRect(-10, -11, 20, 5, 1), 1.2);
    for (let i = 0; i < 3; i++) outlined(g, i < lit ? '#ffcf6a' : '#4a2a10', () => g.arc(-6 + i * 6, -8.5, 1.9, 0, Math.PI * 2), 0.9);
  });
// The head, pointing right: the riveted receiver, a drum magazine on top, the brass barrel with cooling rings and a flared muzzle.
const turretHeadSprite = () =>
  sprite('turrethead', [-15, -16, 50, 28], (g) => {
    outlined(g, '#b08a3e', () => g.roundRect(6, -2.8, 20, 5.6, 1.2), 1.6);
    for (const x of [10, 14, 18]) {
      g.fillStyle = '#6a4e1e';
      g.fillRect(x, -3.4, 1.6, 6.8);
    }
    outlined(g, '#c9a24a', () => {
      g.moveTo(25, -3);
      g.lineTo(31, -5);
      g.lineTo(31, 5);
      g.lineTo(25, 3);
      g.closePath();
    }, 1.3);
    outlined(g, '#3a3c40', () => g.roundRect(-11, -8, 19, 15, 3), 2);
    g.fillStyle = 'rgba(255,240,214,.22)';
    g.fillRect(-9, -7, 15, 1.4);
    for (const x of [-7, -2, 3]) {
      g.fillStyle = 'rgba(210,200,180,.45)';
      g.fillRect(x - 0.6, 3.5, 1.2, 1.2);
    }
    outlined(g, '#26272a', () => g.ellipse(-2, -10, 7, 4, 0, 0, Math.PI * 2), 1.6);
    outlined(g, '#c9a24a', () => g.arc(-2, -10, 1.6, 0, Math.PI * 2), 1);
  });
// The folded case where it lies (his entrance has it on the bench).
export const drawTurretCase = (g, x, y) => stamp(g, turretCaseSprite(), x, y - 9);
const TURRET_HEAD = -26;

export function drawTurret(g, u, x, y, t) {
  if (!u.g) {
    g.save();
    g.translate(x, y - 10);
    g.rotate(t * 0.02 * u.f);
    stamp(g, turretCaseSprite());
    g.restore();
    return;
  }
  if (u.t < 45 && Math.floor(t / 110) % 2) g.globalAlpha = 0.5;
  // It unfolds in the first 0.4 s, then its lamps come on one a second; the third is the first shot.
  const since = TURRET_WARM - u.c;
  const open = u.c === 0 ? 1 : Math.min(1, since / 12);
  const lit = u.c === 0 ? 3 : Math.min(3, Math.floor(since / STEPS_PER_SEC));
  g.save();
  g.translate(x, y);
  g.scale(1, 0.35 + open * 0.65);
  stamp(g, turretBaseSprite(lit));
  g.restore();
  // The winding key on the drum's end: it turns while the spring runs it.
  if (open >= 1) {
    const a = t * (u.c > 0 ? 0.012 : 0.006);
    const kx = x + 13;
    const ky = y - 16.5;
    g.strokeStyle = INK;
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(kx - Math.cos(a) * 4.5, ky - Math.sin(a) * 4.5 * 0.5);
    g.lineTo(kx + Math.cos(a) * 4.5, ky + Math.sin(a) * 4.5 * 0.5);
    g.stroke();
    g.strokeStyle = '#d8b462';
    g.lineWidth = 1.8;
    g.stroke();
  }
  g.save();
  g.translate(x, y + TURRET_HEAD * open);
  g.rotate(open < 1 ? (u.f > 0 ? 0 : Math.PI) : u.a);
  if (Math.cos(u.a) < 0) g.scale(1, -1);
  stamp(g, turretHeadSprite());
  g.restore();
  g.globalAlpha = 1;
  const left = Math.ceil(u.hp);
  if (left < TURRET_HP) {
    g.fillStyle = INK;
    g.fillRect(x - 25, y - 52, 50, 7);
    g.fillStyle = '#ff5a4d';
    for (let i = 0; i < left; i++) g.fillRect(x - 23 + i * 8, y - 50, 6, 3);
  }
}

// The arc: nothing while it waits its turn; while it warns, the rods' tips glow and crackle and sparks crawl in along the row from
// both posts, faster as it nears; then the arc jumps the whole row, white-hot, jagged, flickering, and fades.
const BEAM_FROM = 20;
const BEAM_TO = W - 20;
const jag = (k) => {
  const v = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// A jagged path from x0 to x1 along y, new every `frame`.
function arcPath(g, x0, x1, y, amp, frame, salt) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 22));
  g.beginPath();
  g.moveTo(x0, y);
  for (let i = 1; i < n; i++) g.lineTo(x0 + ((x1 - x0) * i) / n + (jag(frame * 31 + i * 7 + salt) - 0.5) * 8, y + (jag(frame * 17 + i * 13 + salt) - 0.5) * 2 * amp);
  g.lineTo(x1, y);
}
export function drawLaser(g, m, t) {
  if (m.t < 0) return;
  const y = m.y;
  const frame = Math.floor(t / 45);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  if (m.t < LASER_WARN) {
    const u = m.t / LASER_WARN;
    const on = Math.sin(t * (0.012 + u * 0.05)) > -0.2;
    // Tendrils crawling in from each tip, reaching further as it nears.
    const reach = 30 + u * u * 200;
    for (const [x0, d] of [[BEAM_FROM, 1], [BEAM_TO, -1]]) {
      for (let k = 0; k < 2; k++) {
        const len = reach * (0.5 + jag(frame * 3 + k + d) * 0.5);
        arcPath(g, x0, x0 + d * len, y, 3 + u * 3, frame, k * 50 + d);
        g.globalAlpha = (on ? 0.5 : 0.2) + u * 0.35;
        g.strokeStyle = '#ffe2a0';
        g.lineWidth = 1.2;
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = on ? '#fff4d4' : '#e0a060';
      g.beginPath();
      g.arc(x0, y, 2.5 + u * 2.5, 0, Math.PI * 2);
      g.fill();
      glowAt(g, '255,226,170', x0, y, 14 + u * 14, 0.35 + u * 0.4);
    }
    g.globalAlpha = 1;
    return;
  }
  const fade = 1 - Math.max(0, m.t - LASER_WARN - LASER_LIVE) / LASER_FADE;
  const flick = 0.8 + 0.2 * jag(frame);
  for (let k = 0; k < 2; k++) {
    arcPath(g, BEAM_FROM, BEAM_TO, y, k ? 9 : 5, frame, k * 97);
    g.globalAlpha = (k ? 0.25 : 0.4) * fade * flick;
    g.strokeStyle = '#ffb860';
    g.lineWidth = k ? 9 : 14;
    g.stroke();
    g.globalAlpha = (k ? 0.5 : 0.9) * fade;
    g.strokeStyle = '#ffe6b0';
    g.lineWidth = k ? 2.2 : 4.5;
    g.stroke();
    if (!k) {
      g.globalAlpha = fade;
      g.strokeStyle = '#fffaf0';
      g.lineWidth = 1.8;
      g.stroke();
    }
  }
  for (const x0 of [BEAM_FROM, BEAM_TO]) glowAt(g, '255,236,200', x0, y, 34, 0.7 * fade);
  g.globalAlpha = 1;
}

// ---------- The Boss's Typewriter (Area 2's vault, Nov 16) ----------
// Warning: cream chevrons marching along the row the way the stream will run, faster as it nears, and the drum gun up at his chest.
// Sweep: tracers from the muzzle to where the stream is on the row, sparks and chips there, a line of bullet holes left behind it.
// Mine, unconfirmed.
export function drawSpray(g, m, t) {
  const y = m.y;
  const gun = () => {
    g.save();
    g.translate(m.gx, m.gy);
    g.scale(m.dir, 1);
    outlined(g, '#5a3a20', () => g.roundRect(-14, -2, 12, 6, 2), 1.4);
    outlined(g, '#26272c', () => g.rect(-4, -3, 26, 4.5), 1.4);
    outlined(g, '#1a1b20', () => g.arc(4, 4, 6, 0, Math.PI * 2), 1.4);
    g.fillStyle = 'rgba(255,255,255,.18)';
    g.beginPath();
    g.arc(2.5, 2.5, 2.4, 0, Math.PI * 2);
    g.fill();
    outlined(g, '#26272c', () => g.rect(10, 1, 4, 6), 1);
    g.restore();
  };
  if (m.t < SPRAY_WARN) {
    const u = m.t / SPRAY_WARN;
    const step = 46;
    const shift = ((t * (0.05 + u * 0.12)) % step) * m.dir;
    g.globalAlpha = 0.45 + u * 0.45;
    for (let x = -step + shift; x < W + step; x += step) {
      g.fillStyle = INK;
      sprayChevron(g, x, y - 10, m.dir, 7.5);
      g.fillStyle = CREAM;
      sprayChevron(g, x, y - 10, m.dir, 6);
    }
    g.globalAlpha = 1;
    gun();
    return;
  }
  const sweep = m.t - SPRAY_WARN;
  const sx = sprayX(m);
  const live = sweep <= SPRAY_SWEEP;
  const fade = live ? 1 : 1 - (sweep - SPRAY_SWEEP) / SPRAY_FADE;
  // Holes along what it's crossed.
  const from = m.dir > 0 ? -20 : W + 20;
  g.fillStyle = `rgba(10,8,6,${0.7 * fade})`;
  for (let x = from; m.dir > 0 ? x < sx : x > sx; x += m.dir * 11) g.fillRect(x + Math.sin(x * 3.1) * 3, y - 3 - Math.abs(Math.sin(x * 1.7)) * 6, 2, 2);
  if (live) {
    const mx = m.gx + m.dir * 24;
    const my = m.gy + 1;
    for (let k = 0; k < 3; k++) {
      const jx = sx + Math.sin(t * 0.9 + k * 2.1) * 10;
      const jy = y - 6 - Math.abs(Math.sin(t * 1.3 + k)) * 14;
      g.strokeStyle = k ? 'rgba(255,214,107,.55)' : 'rgba(255,248,226,.9)';
      g.lineWidth = k ? 1 : 1.6;
      g.beginPath();
      g.moveTo(mx, my);
      g.lineTo(jx, jy);
      g.stroke();
    }
    // Muzzle flash, flickering.
    if (Math.floor(t / 40) % 2) {
      g.fillStyle = '#fff6d8';
      g.beginPath();
      g.moveTo(mx, my - 4);
      g.lineTo(mx + m.dir * 16, my);
      g.lineTo(mx, my + 4);
      g.closePath();
      g.fill();
    }
    // Sparks and chips where it's chewing the floor.
    for (let k = 0; k < 6; k++) {
      const a = -Math.PI / 2 + Math.sin(t * 0.7 + k * 1.9) * 1.1;
      const d = 4 + ((t * 0.3 + k * 17) % 18);
      g.fillStyle = k % 2 ? '#ffd66b' : CREAM;
      g.fillRect(sx + Math.cos(a) * d, y - 2 + Math.sin(a) * d, 2, 2);
    }
    gun();
  }
}
function sprayChevron(g, x, y, dir, s) {
  g.beginPath();
  g.moveTo(x - dir * s * 0.6, y - s);
  g.lineTo(x + dir * s * 0.6, y);
  g.lineTo(x - dir * s * 0.6, y + s);
  g.lineTo(x - dir * s * 0.1, y);
  g.closePath();
  g.fill();
}
// The vault's lift as the page draws it: the dial swinging down after his call, the doors open while his men step out.
const liftAt = { call: -1e9, open: -1e9 };
export function liftNow(now) {
  const c = (now - liftAt.call) / 1500;
  const o = (now - liftAt.open) / 1000;
  return { dial: c < 0 || c > 3 ? 0 : c < 1 ? c : Math.max(0, 1 - (c - 2)), open: o < 0 || o > 2.6 ? 0 : o < 0.4 ? o / 0.4 : o < 2 ? 1 : 1 - (o - 2) / 0.6 };
}

// ---------- Ken's kit (Area 2): the rockslide and the big throw ----------
const STONE = ['#8a8178', '#5d564f', '#b3a998', '#3e3833'];
const DUST = ['#a89c8a', '#6e655a'];

// Dec 15 revamp (Adrian: "upgrade visuals ... make em destructable via shooting 3 times, destroying animation, texture"; and, of another
// map's rocks, "circular rocks are bad looking"): every rock is a broken block of the Rise's own grey stone, not a round. Its outline is
// seven to nine corners, each face lit by which way it turns (top left lit, the underside in shade), edges between the faces, a bed or two
// of the stone's grain, lichen on some, a contact shade low right. Four shapes (by id), and three states (by shots left): whole; cracked,
// a corner knocked off showing raw pale stone; about to split, cracks right across it and a second corner gone. All mine, unseen.
const ROCK_TONES = [
  ['#4e5059', '#6c6f78', '#8a8d95', '#a9abb1'],
  ['#55504b', '#736c64', '#918980', '#ada59a'],
  ['#4a4e57', '#666b75', '#848a93', '#a3a8b0'],
  ['#51565a', '#6f7574', '#8d9391', '#abb0ad'],
];
const RAW = ['#b3aca1', '#cfc8bb'];
const rockHash = (a, b) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// The outline, around (0, 0), radius about r: corners and how far each sits out. `v` picks the shape.
export function rockPoly(r, v) {
  const h = (k) => rockHash(v * 17 + 3, k);
  const n = 7 + (v % 3);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5 + (h(i) - 0.5) * 0.5) / n) * Math.PI * 2 + v * 0.7;
    const d = r * (0.86 + h(i + 20) * 0.18);
    pts.push([Math.cos(a) * d, Math.sin(a) * d * (0.88 + (v % 2) * 0.1)]);
  }
  return pts;
}
// The stone's faces: the outline split along chords between its corners (a break runs nearly across, then each half breaks again), so
// the faces are irregular plates, not slices round a point. Also the pieces it splits into.
function splitPoly(P, i, j) {
  const A = [];
  const B = [];
  for (let k = i; ; k = (k + 1) % P.length) {
    A.push(P[k]);
    if (k === j) break;
  }
  for (let k = j; ; k = (k + 1) % P.length) {
    B.push(P[k]);
    if (k === i) break;
  }
  return [A, B];
}
export function rockFaces(r, v) {
  const P = rockPoly(r, v);
  const n = P.length;
  const i0 = v % n;
  const [A, B] = splitPoly(P, i0, (i0 + Math.floor(n / 2)) % n);
  const out = [];
  for (const [Q, sd] of [[A, 1], [B, 2]]) {
    if (Q.length >= 5) {
      const k = 1 + Math.floor(rockHash(v, sd) * (Q.length - 3));
      // A break from the middle of the chord out to a corner, kinked.
      const mid = [(Q[0][0] + Q[Q.length - 1][0]) / 2 + (rockHash(v, sd + 4) - 0.5) * r * 0.2, (Q[0][1] + Q[Q.length - 1][1]) / 2 + (rockHash(v, sd + 5) - 0.5) * r * 0.2];
      out.push([mid, ...Q.slice(0, k + 1)], [mid, ...Q.slice(k)]);
    } else out.push(Q);
  }
  return out;
}
// A corner knocked off: the outline with corner i cut back to a raw face between its neighbours.
function knock(pts, i, k) {
  const n = pts.length;
  const [ax, ay] = pts[(i + n - 1) % n];
  const [bx, by] = pts[i];
  const [cx, cy] = pts[(i + 1) % n];
  const p = [ax + (bx - ax) * (1 - k), ay + (by - ay) * (1 - k)];
  const q = [cx + (bx - cx) * (1 - k), cy + (by - cy) * (1 - k)];
  const m = [(p[0] + q[0]) / 2 - bx * 0.1, (p[1] + q[1]) / 2 - by * 0.1];
  return { pts: [...pts.slice(0, i), p, m, q, ...pts.slice(i + 1)], face: [p, m, q, [bx * 0.9, by * 0.9]] };
}
// Its outline and raw faces in a state (0 whole, 1 cracked, 2 about to split). Cached: the client strokes it every frame.
const shapes = new Map();
function rockShape(r, v, st) {
  const key = `${r},${v},${st}`;
  let o = shapes.get(key);
  if (o) return o;
  let pts = rockPoly(r, v);
  const raw = [];
  if (st >= 1) {
    const k = knock(pts, (v + 1) % pts.length, 0.4);
    pts = k.pts;
    raw.push(k.face);
  }
  if (st >= 2) {
    const k = knock(pts, (Math.floor(pts.length / 2) + v + 3) % pts.length, 0.36);
    pts = k.pts;
    raw.push(k.face);
  }
  o = { pts, raw };
  shapes.set(key, o);
  return o;
}
function rockPath(g, pts) {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}
// A jagged crack from a to b, ink with a pale lip beside it.
function crack(g, a, b, w, sd) {
  const pts = [a];
  for (let i = 1; i < 4; i++) {
    const t = i / 4;
    const j = (rockHash(sd, i) - 0.5) * w * 3.2;
    pts.push([a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) * 0.08 * j, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) * 0.08 * j]);
  }
  pts.push(b);
  const line = (c, lw, dx, dy) => {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.lineJoin = 'miter';
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
    g.stroke();
  };
  line('rgba(236,230,218,.4)', w * 0.55, -0.9, -0.7);
  line('#16141a', w, 0, 0);
}
// The stone itself, turning with the rock: its faces (each its own value), the grain, mottling, lichen, raw corners and cracks. The light
// isn't in it: drawBoulder lays the sun's light and the underside's shade over it, fixed, so a tumbling rock stays lit from above.
const boulderSprite = (r, v = 0, st = 0) =>
  sprite(`rock${r},${v},${st}`, [-r - 4, -r - 4, r * 2 + 8, r * 2 + 8], (g) => {
    const tone = ROCK_TONES[v % 4];
    const { pts, raw } = rockShape(r, v, st);
    g.save();
    rockPath(g, pts);
    g.fillStyle = tone[1];
    g.fill();
    g.clip();
    const faces = rockFaces(r, v);
    faces.forEach((F, i) => {
      g.fillStyle = tone[[1, 2, 0, 2, 1, 3][(i + v) % 6]];
      g.globalAlpha = 0.85;
      rockPath(g, F);
      g.fill();
    });
    g.globalAlpha = 1;
    // The breaks between faces: a dark line and a pale one beside it.
    for (const F of faces) {
      g.strokeStyle = 'rgba(22,20,28,.42)';
      g.lineWidth = 1.2;
      rockPath(g, F);
      g.stroke();
      g.strokeStyle = 'rgba(244,240,230,.14)';
      g.lineWidth = 1;
      g.save();
      g.translate(-0.9, -0.9);
      rockPath(g, F);
      g.stroke();
      g.restore();
    }
    // Mottling: small irregular patches, a shade lighter or darker.
    for (let i = 0; i < 7; i++) {
      const mx = (rockHash(v + 51, i) - 0.5) * r * 1.5;
      const my = (rockHash(v + 61, i) - 0.5) * r * 1.4;
      const ms = r * (0.08 + rockHash(v + 71, i) * 0.12);
      g.fillStyle = i % 2 ? 'rgba(255,250,240,.08)' : 'rgba(14,12,20,.12)';
      g.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + i;
        const d = ms * (0.7 + rockHash(i, k + v) * 0.6);
        g.lineTo(mx + Math.cos(a) * d * 1.4, my + Math.sin(a) * d);
      }
      g.closePath();
      g.fill();
    }
    // The grain: a bed or two across it.
    g.strokeStyle = 'rgba(20,18,26,.26)';
    g.lineWidth = Math.max(0.8, r * 0.05);
    for (let b = 0; b < 1 + (v % 2); b++) {
      const yb = r * (0.05 + b * 0.36) - r * 0.08;
      g.beginPath();
      g.moveTo(-r * 1.1, yb + r * 0.1 * (v % 2 ? 1 : -1));
      g.lineTo(-r * 0.2, yb + r * 0.04);
      g.lineTo(r * 0.3, yb + r * 0.07);
      g.lineTo(r * 1.1, yb - r * 0.07 * (v % 2 ? -1 : 1));
      g.stroke();
    }
    // Lichen on two of the four: flecks of grey-green and ochre.
    if (v % 2 === 0) {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 3 ? 'rgba(150,164,110,.8)' : 'rgba(196,160,84,.75)';
        const lx = -r * 0.6 + rockHash(v + 31, i) * r * 0.8;
        const ly = -r * 0.65 + rockHash(v + 41, i) * r * 0.55;
        g.beginPath();
        g.ellipse(lx, ly, 0.9 + rockHash(v, i) * r * 0.07, 0.7 + rockHash(v + 2, i) * r * 0.045, 0.4, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Raw faces where corners came off: pale, unweathered, a ragged dark rim.
    for (const f of raw) {
      g.fillStyle = RAW[0];
      rockPath(g, f);
      g.fill();
      g.fillStyle = RAW[1];
      g.globalAlpha = 0.7;
      rockPath(g, [f[0], f[1], [(f[0][0] + f[3][0]) / 2, (f[0][1] + f[3][1]) / 2]]);
      g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = 'rgba(20,18,22,.6)';
      g.lineWidth = 1;
      rockPath(g, f);
      g.stroke();
    }
    // Cracks: one from the first broken corner in toward the middle; then one right across and a branch.
    const n = pts.length;
    if (st >= 1) crack(g, raw[0][3], [r * 0.05, r * 0.08], Math.max(1.3, r * 0.085), v + 5);
    if (st >= 2) {
      const a = pts[(v + 4) % n];
      const b = pts[(v + 4 + Math.floor(n / 2)) % n];
      crack(g, [a[0] * 0.97, a[1] * 0.97], [b[0] * 0.97, b[1] * 0.97], Math.max(1.6, r * 0.11), v + 7);
      crack(g, [r * 0.05, r * 0.08], [pts[(v + 2) % n][0] * 0.92, pts[(v + 2) % n][1] * 0.92], Math.max(1.1, r * 0.075), v + 9);
    }
    g.restore();
  });

// The warning: the ground shakes where the rocks will land, pebbles and dust run down from the top of the screen onto that spot,
// cracks open on the ledge, and chevrons along the row show which way they'll roll.
// by: Ken (ken.js heaves on it): a trip line from a stake at his feet, through his fists, up out of sight to the pin over the far end.
// When the pin goes the falling rocks rip the line up the mountain, stake and all, and it's gone in 0.3 s (Adrian, Nov 15: it mustn't stay).
export function drawSlide(g, sl, t, by) {
  const rip = (sl.t - SLIDE_WARN) / 9;
  if (by && rip < 1) {
    const f = by.f || 1;
    const stake = { x: by.x + f * 26, y: by.y };
    const pin = { x: sl.x, y: view.t - 60 };
    const line = (pts) => {
      for (const [color, width] of [
        [INK, 3.5],
        [CREAM, 1.5],
      ]) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(pts[0], pts[1]);
        if (pts.length > 4) g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
        else g.lineTo(pts[2], pts[3]);
        g.stroke();
      }
    };
    if (sl.t < SLIDE_WARN) {
      g.fillStyle = INK;
      g.fillRect(stake.x - 2.5, stake.y - 11, 5, 12);
      g.fillStyle = '#6b4424';
      g.fillRect(stake.x - 1.5, stake.y - 10, 3, 10);
      const hand = { x: by.x + f * 14, y: by.y - 36 };
      const shake = Math.sin(t * 0.07) * 2;
      line([stake.x, stake.y - 9, (stake.x + hand.x) / 2, Math.max(stake.y, hand.y) - 4, hand.x, hand.y]);
      line([hand.x, hand.y, (hand.x + pin.x) / 2 + shake, (hand.y + pin.y) / 2, pin.x, pin.y]);
    } else {
      // Its tail flies up after the pin, snaking, and leaves the screen.
      const k = rip * rip;
      const tail = { x: stake.x + (pin.x - stake.x) * k, y: stake.y - 9 + (pin.y - stake.y + 9) * k };
      line([tail.x, tail.y, (tail.x + pin.x) / 2 + f * 30 * Math.sin(rip * 9), (tail.y + pin.y) / 2, pin.x, pin.y]);
    }
  }
  if (sl.t >= SLIDE_WARN) return;
  const u = sl.t / SLIDE_WARN;
  const top = view.t - 10;
  const fall = sl.y - top;
  g.globalAlpha = 0.12 + u * 0.22;
  for (let i = 0; i < 5; i++) {
    const py = top + ((t * 0.18 + i * (fall / 5)) % fall);
    stamp(g, puffSprite('dust', i % 3), sl.x + Math.sin(i * 2.3 + t * 0.002) * 10, py);
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 12; i++) {
    const py = top + ((t * (0.32 + (i % 3) * 0.08) + i * 61) % fall);
    const px = sl.x + Math.sin(i * 7.1) * 20;
    const s = 2 + (i % 3);
    g.fillStyle = INK;
    g.fillRect(px - s / 2 - 1, py - s / 2 - 1, s + 2, s + 2);
    g.fillStyle = i % 2 ? STONE[0] : STONE[2];
    g.fillRect(px - s / 2, py - s / 2, s, s);
  }
  // Cracks spreading from where the first rock will land.
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.beginPath();
  for (const [a, len] of [
    [-0.3, 22],
    [0.25, 18],
    [Math.PI + 0.2, 20],
    [Math.PI - 0.35, 14],
  ]) {
    g.moveTo(sl.x, sl.y + 1);
    g.lineTo(sl.x + Math.cos(a) * len * u, sl.y + 1 + Math.abs(Math.sin(a)) * 6 * u);
  }
  g.stroke();
  // Which way they'll go: cream chevrons marching away from the spot, brighter as it nears.
  const on = Math.sin(t * (0.01 + u * 0.03)) > -0.3;
  const shift = (t * 0.1) % 46;
  g.lineCap = 'round';
  for (let k = 0; k < 14; k++) {
    const cx = sl.x + sl.f * (36 + k * 46 + shift);
    if (cx < view.l - 20 || cx > view.l + view.w + 20) break;
    const a = (on ? 0.55 : 0.3) * (0.4 + u * 0.6) * (1 - k / 16);
    for (const [color, width] of [
      [INK, 4.5],
      [CREAM, 2],
    ]) {
      g.globalAlpha = a;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(cx - sl.f * 5, sl.y - 22);
      g.lineTo(cx + sl.f * 3, sl.y - 15);
      g.lineTo(cx - sl.f * 5, sl.y - 8);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  g.lineCap = 'butt';
}

// Falling, a shadow grows on the ledge it's headed for. Rolling, it tumbles with the ground, a contact shade under it, grit kicked up.
// Its face shows how many shots it has left (sim.js `boulderStage`), and a shot makes it jolt for a moment (`rockKick`).
const rockKick = new Map();
const rockTurn = (x, y, r) => (x + y * 0.2) / r;
export function drawBoulder(g, b, x, y) {
  const { r } = b;
  if (b.to > 0) {
    const near = clamp(1 - (b.to - y) / b.to, 0, 1);
    g.fillStyle = `rgba(10,8,6,${0.15 + near * 0.35})`;
    g.beginPath();
    g.ellipse(x, b.to + 1, r * (0.6 + near * 0.6), 4 + near * 3, 0, 0, Math.PI * 2);
    g.fill();
  } else if (b.g) {
    g.fillStyle = 'rgba(8,6,10,.38)';
    g.beginPath();
    g.ellipse(x + r * 0.15, y + 0.5, r * 0.95, 3.6, 0, 0, Math.PI * 2);
    g.fill();
    if (Math.random() < 0.3) bit(x - b.f * r * rand(0.4, 0.8), y - rand(1, 4), -b.f * rand(0.3, 1), -rand(0.05, 0.3), DUST[rand(0, 1) < 0.5 ? 0 : 1], rand(2.4, 4), rand(14, 22), -0.005, 'dust');
    if (Math.random() < 0.18) bit(x - b.f * r * 0.5, y - 2, -b.f * rand(0.8, 2.4), -rand(1, 3), STONE[rand(0, 1) < 0.5 ? 0 : 2], rand(1.6, 3), 18, 0.22, 'chip');
  }
  const kick = rockKick.get(b.id);
  const k = kick ? clamp(1 - (performance.now() - kick.at) / 120, 0, 1) : 0;
  const v = (b.id ?? 0) % 4;
  const st = boulderStage(b);
  const turn = rockTurn(x, y, r) + (kick ? kick.f * 0.06 * k : 0);
  g.save();
  g.translate(x + (kick ? kick.f * 2.5 * k : 0), y - r);
  g.rotate(turn);
  stamp(g, boulderSprite(r, v, st));
  // The light, fixed while it turns: the sun on its upper left, shade under it, a cool bounce on its lower rim. Then its ink edge.
  const { pts } = rockShape(r, v, st);
  g.save();
  rockPath(g, pts);
  g.clip();
  g.rotate(-turn);
  g.fillStyle = 'rgba(255,240,214,.08)';
  g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 1.25);
  g.fillStyle = 'rgba(255,240,214,.12)';
  g.beginPath();
  g.moveTo(-r * 1.2, r * 0.1);
  g.lineTo(-r * 0.3, -r * 0.18);
  g.lineTo(r * 0.5, -r * 0.42);
  g.lineTo(r * 1.2, -r * 0.6);
  g.lineTo(r * 1.2, -r * 1.2);
  g.lineTo(-r * 1.2, -r * 1.2);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(14,12,22,.26)';
  g.beginPath();
  g.moveTo(-r * 1.2, r * 0.42);
  g.lineTo(-r * 0.2, r * 0.3);
  g.lineTo(r * 0.5, r * 0.05);
  g.lineTo(r * 1.2, -r * 0.2);
  g.lineTo(r * 1.2, r * 1.2);
  g.lineTo(-r * 1.2, r * 1.2);
  g.closePath();
  g.fill();
  g.fillStyle = 'rgba(14,12,22,.22)';
  g.fillRect(-r * 1.2, r * 0.62, r * 2.4, r);
  g.restore();
  rockPath(g, pts);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.stroke();
  g.restore();
}

// Grit and chips of the Rise's grey (Dec 15): `bit`s of kind 'chip', thrown out (dir 0: all round) and falling.
const CHIP_TONES = ['#6d717b', '#8e929b', '#4a4d57', '#a39d94'];
function chips(x, y, n, speed, size, dir) {
  const count = maxParticles < 300 ? Math.ceil(n / 2) : n;
  for (let i = 0; i < count; i++) {
    const a = dir ? (dir > 0 ? 0 : Math.PI) + rand(-0.9, 0.5) * (dir > 0 ? 1 : -1) : rand(Math.PI, Math.PI * 2);
    const v = rand(speed * 0.35, speed);
    bit(x, y, Math.cos(a) * v, Math.sin(a) * v - 1, CHIP_TONES[i % 4], rand(size * 0.5, size), rand(20, 34), 0.26, 'chip');
  }
}
// The rock split: wedges of its outline (as it last turned) from a point near its middle, each thrown out from it, spinning, falling onto
// the floor it lay on, a bounce, then they lie and fade. Each wedge keeps the value of the face it carries.
function rockSplit(f) {
  const r = f.r;
  const v = (f.s ?? 0) % 4;
  const tone = ROCK_TONES[v];
  const turn = rockTurn(f.x, f.y, r);
  const cx = f.x;
  const cy = f.y - r;
  const pieces = [];
  // It comes apart along its own faces, the bigger faces broken once more.
  const faces = rockFaces(r, v).flatMap((F) => (F.length >= 5 ? splitPoly(F, 0, Math.floor(F.length / 2)) : [F]));
  faces.forEach((poly, i) => {
    const mx = poly.reduce((a2, p) => a2 + p[0], 0) / poly.length;
    const my = poly.reduce((a2, p) => a2 + p[1], 0) / poly.length;
    const wx = mx * Math.cos(turn) - my * Math.sin(turn);
    const wy = mx * Math.sin(turn) + my * Math.cos(turn);
    const lit = wy < -r * 0.15 ? 2 : wy > r * 0.2 ? 0 : 1;
    pieces.push({ poly: poly.map(([px, py]) => [px - mx, py - my]), x: cx + wx, y: cy + wy, vx: wx * 0.18 + f.f * 0.8 + rand(-0.4, 0.4), vy: -2.4 + wy * 0.1 - rand(0, 1.6), a: turn, w: rand(-0.2, 0.2), c: tone[lit + (i % 2)], rest: 0 });
  });
  const floor = f.y;
  let last = performance.now();
  effect(1100, (g, p) => {
    const now = performance.now();
    const steps = Math.min(4, Math.max(0, Math.round((now - last) / 16.7)));
    last = now;
    for (let s1 = 0; s1 < steps; s1++) {
      for (const q of pieces) {
        if (q.rest > 1) continue;
        q.vy += 0.42;
        q.x += q.vx;
        q.y += q.vy;
        q.a += q.w;
        if (q.y > floor - 3 && q.vy > 0) {
          q.y = floor - 3;
          q.vy *= -0.32;
          q.vx *= 0.55;
          q.w *= 0.5;
          if (++q.rest > 1) (q.vx = 0, q.vy = 0, q.w = 0);
        }
      }
    }
    g.globalAlpha = p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25;
    for (const q of pieces) {
      g.save();
      g.translate(q.x, q.y);
      g.rotate(q.a);
      rockPath(g, q.poly);
      g.fillStyle = q.c;
      g.fill();
      // Its broken side, pale, on the edge that faced the middle.
      g.strokeStyle = RAW[0];
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(q.poly[0][0], q.poly[0][1]);
      g.lineTo(q.poly[q.poly.length - 1][0], q.poly[q.poly.length - 1][1]);
      g.stroke();
      rockPath(g, q.poly);
      g.strokeStyle = INK;
      g.lineWidth = 1.6;
      g.lineJoin = 'round';
      g.stroke();
      g.restore();
    }
    g.globalAlpha = 1;
  });
}

// The big net. Whirling: spun flat over his head on its rope, faster and wider as it winds up. Thrown: it goes up and out of sight.
// Meanwhile its shadow follows you on the floor (a dashed ring is exactly where it catches), then holds still, solid, and the net comes down out of the sky.
// Landed: it lies draped over the spot a moment, gold weights along its hem, and he drags it back.
export function drawBigNet(g, n, x, t, by) {
  // Ken's fists while he whirls it (ken.js whirlPose): up in front of his face.
  const hand = by && { x: by.x + (by.f || 1) * 16, y: by.y - 37 };
  const top = view.t - 90;
  const rope = (fx, fy, tx, ty, sag) => {
    // Dec 15: the net's own rim rope (netShape's tan), not a cream cord.
    for (const [color, width] of [
      [INK, 3],
      ['#c8a868', 1.4],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(fx, fy);
      g.quadraticCurveTo((fx + tx) / 2, Math.max(fy, ty) + sag, tx, ty);
      g.stroke();
    }
  };
  const disc = (cx, cy, r, flat, spin) => {
    g.save();
    g.translate(cx, cy);
    g.scale(1, flat);
    netShape(g, r, spin);
    g.restore();
  };
  if (n.t < BIG_WIND) {
    if (!hand) return;
    const u = n.t / BIG_WIND;
    const r = 16 + u * 26;
    const cx = by.x;
    const cy = by.y - 78 - u * 6;
    const spin = t * (0.012 + u * 0.03);
    const rim = { x: cx + Math.cos(spin) * r, y: cy + Math.sin(spin) * r * 0.34 };
    rope(hand.x, hand.y, rim.x, rim.y, -10);
    disc(cx, cy, r, 0.34, spin);
    // Air torn round behind the rim.
    g.strokeStyle = `rgba(243,225,176,${0.25 + u * 0.4})`;
    g.lineWidth = 2;
    g.save();
    g.translate(cx, cy);
    g.scale(1, 0.34);
    g.beginPath();
    g.arc(0, 0, r + 9, spin - 1.6, spin - 0.2);
    g.stroke();
    g.beginPath();
    g.arc(0, 0, r + 9, spin + Math.PI - 1.6, spin + Math.PI - 0.2);
    g.stroke();
    g.restore();
    return;
  }
  const rise = (n.t - BIG_WIND) / 10;
  if (rise < 1 && by) {
    const e = rise * rise;
    disc(by.x + (by.f || 1) * e * 40, by.y - 84 + (top - by.y + 84) * e, 42 - e * 12, 0.55, t * 0.03);
  }
  if (n.t < BIG_LAND) {
    const u = (n.t - BIG_WIND) / (BIG_LAND - BIG_WIND);
    const locked = n.t >= BIG_WIND + BIG_FOLLOW;
    const grow = 0.45 + u * 0.55;
    g.fillStyle = `rgba(8,6,4,${0.16 + u * 0.34})`;
    g.beginPath();
    g.ellipse(x, n.y + 2, BIG_R * grow, 9 * grow, 0, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = locked ? 0.65 + Math.sin(t * 0.04) * 0.3 : 0.55;
    g.lineWidth = 2;
    g.strokeStyle = CREAM;
    if (!locked) {
      g.setLineDash([7, 6]);
      g.lineDashOffset = -t * 0.03;
    }
    g.beginPath();
    g.ellipse(x, n.y + 2, BIG_R, 10, 0, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
    // Dec 15: its lead weights' shadows round the ring, sharpening as it comes (no posts standing up off the floor).
    g.globalAlpha = 1;
    g.fillStyle = `rgba(8,6,4,${0.2 + u * 0.4})`;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.2;
      g.beginPath();
      g.ellipse(x + Math.cos(a) * BIG_R * grow, n.y + 2 + Math.sin(a) * 10 * grow, 3.4, 1.6, 0, 0, Math.PI * 2);
      g.fill();
    }
    // The last 0.4 s: down out of the sky, opening as it comes, its rope trailing back to him.
    const down = 1 - (BIG_LAND - n.t) / 12;
    if (down > 0) {
      const e = down * down;
      const cy = top + (n.y - 30 - top) * e;
      if (hand) rope(hand.x, hand.y, x, cy, 30);
      // Dec 15: spread wide as it drops, the same cast net as his Snare Net (netShape), weights swinging out on its rim.
      disc(x, cy, BIG_R * (0.55 + e * 0.5), 0.3 + 0.1 * (1 - e), t * 0.004);
    }
    return;
  }
  // Landed (Dec 15, Adrian: "fix that, it should be similar to the one we have rn, the skill"): his Snare Net's own mesh, rim rope and lead
  // weights, lying spread on the floor in the arena's depth. Anyone caught wears the Snare Net's drape (drawSnare, drawn with them); the
  // floor net's middle is gathered up into it, so the mesh runs from their hem out to the weights. Then he hauls it back: it slides toward
  // him and bunches, its weights dragging, and is gone.
  const k = (n.t - BIG_LAND) / BIG_LIE;
  const pull = by ? Math.sign(by.x - x) || 1 : 1;
  const haul = k * k;
  const cx = x + pull * haul * 34;
  const squeeze = 1 - haul * 0.45;
  const R = BIG_R * squeeze;
  const at = n.c ? (n.cx ?? x) + pull * haul * 34 : null;
  g.globalAlpha = 1 - Math.max(0, k - 0.65) / 0.35;
  // Its shade on the floor.
  g.fillStyle = 'rgba(8,6,4,.26)';
  g.beginPath();
  g.ellipse(cx, n.y + 1.5, R + 4, 9, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  if (at !== null) {
    // The middle taken up into the drape: clip it out round the caught one's feet.
    g.beginPath();
    g.rect(cx - R - 20, n.y - 40, (R + 20) * 2, 60);
    g.ellipse(at, n.y + 1, 22, 5.5, 0, 0, Math.PI * 2);
    g.clip('evenodd');
  }
  g.translate(cx, n.y + 1);
  g.scale(1, 0.15);
  netShape(g, R, 0.3, false);
  g.restore();
  // The weights, at their own size, sitting on the floor (the near ones a little lower and larger), dragging a groove while it's hauled.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    const near = Math.sin(a);
    const wx = cx + Math.cos(a) * R * 1.03;
    const wy = n.y + 1 + near * R * 0.155;
    const sz = 1 + near * 0.12;
    g.fillStyle = 'rgba(8,6,4,.35)';
    g.beginPath();
    g.ellipse(wx + 1, wy + 1.6, 3.6 * sz, 1.4, 0, 0, Math.PI * 2);
    g.fill();
    outlined(g, '#565b63', () => g.ellipse(wx, wy - 1.6 * sz, 3 * sz, 2.3 * sz, 0, 0, Math.PI * 2), 1.2);
    g.fillStyle = 'rgba(220,226,234,.55)';
    g.fillRect(wx - 1.4, wy - 3 * sz, 1.2, 1);
  }
  // Caught: cords from the drape's hem down to the floor net, so the two are one net.
  if (at !== null) {
    for (const [color, width] of [
      [INK, 2],
      ['#c8a868', 0.9],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      for (const side of [-1, 1]) {
        for (const d of [0.3, 0.65]) {
          const fx2 = at + side * (14 + d * 5);
          const fy2 = n.y - 3 - d * 2;
          const tx2 = at + side * (26 + d * (R - 30));
          const ty2 = n.y + 1 + (d - 0.5) * 4;
          g.moveTo(fx2, fy2);
          g.quadraticCurveTo((fx2 + tx2) / 2, Math.max(fy2, ty2) + 2, tx2, ty2);
        }
      }
      g.stroke();
    }
  }
  // The throwing line back to his fists, off the rim's near side.
  if (hand) rope(hand.x, hand.y, cx + pull * R * 0.95, n.y - 2, 20);
  g.globalAlpha = 1;
}

// ---------- Emman's kit (Area 4): his caged bear, the snare line, the drive ----------
const BEAR_C = { coat: '#4b3121', dark: '#2a1a10', far: '#33221a', light: '#7d5a3c', muzzle: '#b39270', nose: '#17100b', claw: '#efe4c8', mouth: '#4a1914' };
const WOOD = ['#7a5432', '#5a3a20', '#9a6e3e'];
const IRON = '#7c8186';
const LEAVES = ['#5f7f34', '#86913f', '#a07a3a', '#c9a24a'];
export const CAGE_H = 58;

// A thick limb through three points, ink under fur, round at the joints.
function limb(g, pts, color, w) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [c, width] of [
    [INK, w + 3.5],
    [color, w],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
}

// From a joint to a paw, bent at the knee by `bend` (positive bends it back).
const legPts = (jx, jy, px, py, bend) => {
  const dx = px - jx;
  const dy = py - jy;
  const len = Math.hypot(dx, dy) || 1;
  return [
    [jx, jy],
    [(jx + px) / 2 - (dy / len) * bend, (jy + py) / 2 + (dx / len) * bend],
    [px, py],
  ];
};

function paw(g, x, y, color, claws, a = 0) {
  g.save();
  // Its sole on y (Dec 9: it sank 1.2 below the floor).
  g.translate(x + 2, y - 4.2);
  g.rotate(a);
  outlined(g, color, () => g.ellipse(0, 0, 7.5, 4.2, 0, 0, Math.PI * 2), 2);
  if (claws) {
    // Dec 9: inked, rooted in the paw's front-bottom rim and curled down to the ground (they stuck out sideways in mid air).
    g.lineCap = 'round';
    for (const [c, w] of [[INK, 2.2], [BEAR_C.claw, 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (const q of [0.1, 0.55, 1]) {
        const x0 = 7.5 * Math.cos(q) - 0.8;
        const y0 = 4.2 * Math.sin(q) - 0.4;
        g.moveTo(x0, y0);
        g.quadraticCurveTo(x0 + 2.2, y0, x0 + 2.4, Math.min(3.8, y0 + 2));
      }
      g.stroke();
    }
    g.lineCap = 'butt';
  }
  g.restore();
}

// The pose's tilt and bounce, shared by the sprite and by drawBear (which pins the live chain to the collar with it).
function bearFrame({ ph = 0, rear = 0, skid = 0, air = 0, still = 0 }) {
  const a = ph * Math.PI * 2;
  const run = still || rear || skid || air ? 0 : 1;
  return { a, run, bob: run ? Math.sin(a * 2) * 1.6 : 0, ang: (run ? Math.sin(a) * 0.05 : skid ? -0.13 : air ? -0.07 : 0) - rear * 1.05 };
}
const BEAR_HX = -24;
const BEAR_HY = -27;
const BEAR_HW = -32;
// A point in the body's own frame, where it sits under the pose (feet at 0, facing right).
const bearPoint = (fr, px, py) => {
  const c = Math.cos(fr.ang);
  const s = Math.sin(fr.ang);
  return [BEAR_HX + c * (px - BEAR_HX) - s * (py - BEAR_HY), BEAR_HW + fr.bob + s * (px - BEAR_HX) + c * (py - BEAR_HY)];
};
// The bear, facing right, feet on y = 0. One pose per sprite: a gallop step (ph), rearing up (rear, mouth open), skidding round, or in the air.
// A big shouldered brown bear with a pale muzzle and a scowl, an iron collar with a broken chain, and Emman's sale tag still on it.
export function paintBear(g, pose) {
  const { rear = 0, mouth = 0, skid = 0, air = 0, still = 0, chain = 1, wild = 0, buff = 0, bare = 0 } = pose;
  const C = pose.C ?? BEAR_C;
  // buff (poster.js, Dec 9): a bulkier bear, thicker legs, a deeper body and a bigger head; 0 in every fight. bare: no chain or tag (a
  // reared head hides the collar they hang from, so they float).
  const LW = 3 * buff;
  // A leg ends where its round inked cap sits inside the paw, never below the sole (Dec 9: the caps poked under the floor).
  const toe = (y, w) => y - (w + 3.5) / 2 - 0.5;
  const { a, run, bob, ang } = bearFrame(pose);
  const HX = BEAR_HX;
  // The hip in the body's own frame (HY), and where it sits in the world (HW): the gap is how long the legs are.
  const HY = BEAR_HY;
  const HW = BEAR_HW;
  const SX = 16;
  const SY = -29;
  const cs = Math.cos(-ang);
  const sn = Math.sin(-ang);
  // A point on the ground, in the tilted body's own frame.
  const toBody = ([x, y]) => {
    const dx = x - HX;
    const dy = y - (HW + bob);
    return [HX + dx * cs - dy * sn, HY + dx * sn + dy * cs];
  };
  const body = (draw) => {
    g.save();
    g.translate(HX, HW + bob);
    g.rotate(ang);
    g.translate(-HX, -HY);
    draw();
    g.restore();
  };
  const step = (o, base, reach) => [base + Math.sin(a + o) * reach, -Math.max(0, -Math.cos(a + o)) * 12];
  const hindPaw = (far) =>
    rear ? [HX + (far ? -9 : 5), 0] : skid ? [HX + 18 + (far ? -7 : 0), 0] : air ? [HX - 18 + (far ? 7 : 0), -7] : still ? [HX + (far ? -6 : 3), 0] : step(far ? Math.PI + 0.55 : Math.PI, HX, 18);
  const frontPaw = (far) => {
    const ground = skid ? [SX + 22 + (far ? -6 : 0), 0] : air ? [SX + 22 + (far ? -5 : 0), -10] : still ? [SX + (far ? -5 : 3), 0] : step(far ? 0.55 : 0, SX + 2, 19);
    if (!rear) return toBody(ground);
    const up = [SX + 15 + (far ? -4 : 0), SY + 7 + (far ? -4 : 0)];
    const low = toBody(ground);
    return [lerp(low[0], up[0], rear), lerp(low[1], up[1], rear)];
  };

  g.fillStyle = 'rgba(12,8,5,.3)';
  g.beginPath();
  g.ellipse(-6 * rear, 1, 42 - rear * 16, 5, 0, 0, Math.PI * 2);
  g.fill();

  // Far legs, darker, behind everything.
  const fh = hindPaw(true);
  limb(g, legPts(HX + 4, HW + bob, fh[0], toe(fh[1], 9.5 + LW), -6), C.far, 9.5 + LW);
  paw(g, fh[0], fh[1], C.far, false);
  body(() => {
    const ff = frontPaw(true);
    limb(g, legPts(SX - 2, SY, ff[0], toe(ff[1], 9.5 + LW), 3), C.far, 9.5 + LW);
    paw(g, ff[0], ff[1], C.far, false, rear * 0.9);
    g.save();
    g.translate(-2, -12);
    g.scale(1 + 0.08 * buff, 1 + 0.16 * buff);
    g.translate(2, 12);
    // A stub of a tail.
    outlined(g, C.coat, () => g.ellipse(-40, -34, 5, 4, 0, 0, Math.PI * 2), 2);
    const shape = () => {
      g.moveTo(-36, -16);
      g.bezierCurveTo(-46, -26, -40, -42, -26, -43);
      g.bezierCurveTo(-14, -44, -4, -45, 4, -49);
      g.bezierCurveTo(14, -54, 26, -50, 30, -40);
      g.bezierCurveTo(34, -30, 33, -19, 25, -13);
      g.bezierCurveTo(12, -9, -6, -11, -20, -12);
      g.bezierCurveTo(-28, -12, -33, -13, -36, -16);
      g.closePath();
    };
    const fur = g.createLinearGradient(0, -54, 0, -10);
    fur.addColorStop(0, C.light);
    fur.addColorStop(0.45, C.coat);
    fur.addColorStop(1, C.dark);
    outlined(g, fur, shape, 2.6);
    g.save();
    g.beginPath();
    shape();
    g.clip();
    g.fillStyle = 'rgba(20,12,8,.38)';
    g.beginPath();
    g.ellipse(0, -8, 42, 9, 0, 0, Math.PI * 2);
    g.fill();
    // The haunch as a soft shade and the light along the hump as a soft band (Dec 9: a ruled arc and a thin stripe read as loose lines).
    const hs = g.createRadialGradient(HX + 4, HY + 2, 2, HX + 4, HY + 2, 14);
    hs.addColorStop(0, 'rgba(20,12,8,.22)');
    hs.addColorStop(1, 'rgba(20,12,8,0)');
    g.fillStyle = hs;
    g.beginPath();
    g.arc(HX + 4, HY + 2, 14, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(243,225,176,.12)';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-32, -40);
    g.bezierCurveTo(-14, -42, -2, -44, 6, -48);
    g.bezierCurveTo(14, -51, 22, -49, 27, -43);
    g.stroke();
    // The fur's lie along the flank: three long soft strokes with the body's curve (Dec 9: the short scratches and the shoulder zigzag read
    // as loose marks; smooth fur, Dec 5).
    g.strokeStyle = 'rgba(28,17,10,.22)';
    g.lineWidth = 2.2;
    g.beginPath();
    for (const [x0, y0, cx, cy, x1, y1] of [[-30, -30, -14, -36, 4, -38], [-26, -22, -8, -27, 12, -30], [6, -44, 16, -46, 24, -40]]) {
      g.moveTo(x0, y0);
      g.quadraticCurveTo(cx, cy, x1, y1);
    }
    g.stroke();
    g.lineCap = 'butt';
    if (wild) {
      // Dec 6 (Adrian: the two bears too alike, one with a little more texture): a darker saddle over the hump, a paler belly, and the long
      // smooth sheen of a glossy coat in soft bands (no tufts: smooth fur, Dec 5).
      g.fillStyle = 'rgba(0,0,0,.28)';
      g.beginPath();
      g.ellipse(-4, -44, 30, 7, -0.08, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(120,104,92,.18)';
      g.beginPath();
      g.ellipse(-4, -14, 30, 5, 0, 0, Math.PI * 2);
      g.fill();
      g.lineCap = 'round';
      for (const [x0, y0, x1, y1, cx, cy, a] of [[-30, -34, 2, -40, -14, -42, 0.2], [-26, -26, 8, -30, -8, -33, 0.14], [-34, -22, -12, -20, -24, -24, 0.1], [6, -42, 24, -38, 16, -44, 0.18]]) {
        g.strokeStyle = `rgba(220,214,230,${a})`;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(cx, cy, x1, y1);
        g.stroke();
      }
      g.lineCap = 'butt';
    }
    g.restore();
    g.restore();
  });
  const nh = hindPaw(false);
  limb(g, legPts(HX, HW + bob, nh[0], toe(nh[1], 11.5 + LW), -6), C.coat, 11.5 + LW);
  paw(g, nh[0], nh[1], C.coat, true);
  body(() => {
    const nf = frontPaw(false);
    limb(g, legPts(SX, SY, nf[0], toe(nf[1], 11.5 + LW), 3), C.coat, 11.5 + LW);
    paw(g, nf[0], nf[1], C.coat, true, rear * 0.9);
    // The collar, its broken chain and the tag he hung on it. A wild one has none: the moon bear's cream crescent on its chest instead.
    if (wild) {
      g.lineCap = 'round';
      for (const [c, w] of [[INK, 4.6], [C.moon, 2.8]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(18, -33);
        g.quadraticCurveTo(25, -21, 33, -31);
        g.stroke();
      }
      g.lineCap = 'butt';
    } else {
    g.save();
    g.translate(27, -34);
    g.rotate(-0.25);
    outlined(g, IRON, () => g.roundRect(-3.2, -11, 6.5, 21, 2), 1.8);
    g.fillStyle = INK;
    for (const y of [-6, 0, 6]) g.fillRect(-0.8, y - 0.8, 1.6, 1.6);
    g.restore();
    const sway = run ? Math.sin(a + 2) * 3 : 0;
    for (let k = 0; k < (chain && !bare ? 3 : 0); k++) {
      const cx = 25 - k * 1.5 + (sway * k) / 3;
      const cy = -21 + k * 4.6;
      for (const [c, w] of [
        [INK, 3.2],
        [IRON, 1.6],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.ellipse(cx, cy, k % 2 ? 1.6 : 3, k % 2 ? 3 : 2, 0, k === 2 ? 0.6 : 0, k === 2 ? Math.PI * 1.6 : Math.PI * 2);
        g.stroke();
      }
    }
    // The tag's cord, inked so it joins the collar to the tag (Dec 9).
    if (!bare) {
    g.lineCap = 'round';
    for (const [c, w] of [[INK, 2.6], ['#e2cf9f', 1]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(29.5, -28);
      g.lineTo(32, -21);
      g.stroke();
    }
    g.lineCap = 'butt';
    outlined(
      g,
      CREAM,
      () => {
        g.moveTo(29, -21);
        g.lineTo(35, -21);
        g.lineTo(36.5, -18);
        g.lineTo(35, -15);
        g.lineTo(29, -15);
        g.closePath();
      },
      1.1,
    );
    }
    }
    // The head, lifted to look ahead when he rears.
    g.save();
    g.translate(28, -38);
    g.rotate(rear * 0.55 - mouth * 0.12 + (run ? Math.sin(a * 2 + 1) * 0.03 : 0));
    g.scale(1 + 0.1 * buff, 1 + 0.1 * buff);
    g.translate(-28, 38);
    const ear = wild ? 1.3 : 1;
    outlined(g, C.far, () => g.arc(28, -48, 4.5 * ear, 0, Math.PI * 2), 2);
    const skull = g.createLinearGradient(0, -50, 0, -26);
    skull.addColorStop(0, C.light);
    skull.addColorStop(1, C.coat);
    outlined(g, skull, () => g.ellipse(35, -37, 13, 11.5, 0, 0, Math.PI * 2), 2.5);
    // Dec 9: the three fur dashes on the skull's back edge are gone; they read as loose marks.
    outlined(g, C.coat, () => g.arc(36, -48.5, 4.8 * ear, 0, Math.PI * 2), 2);
    g.fillStyle = C.dark;
    g.beginPath();
    g.arc(36.3, -48.2, 2.1, 0, Math.PI * 2);
    g.fill();
    if (mouth > 0) {
      const j = mouth * 0.62;
      const tip = [41 + Math.cos(j) * 15, -31 + Math.sin(j) * 15];
      outlined(
        g,
        C.mouth,
        () => {
          // The front corner tucked under the snout and the opening's edge bowed in, so the red never shows past the muzzle (Dec 9).
          g.moveTo(41, -32);
          g.lineTo(54.5, -33.2);
          g.quadraticCurveTo(tip[0] - 0.5, (tip[1] - 33) / 2 - 1, tip[0], tip[1]);
          g.closePath();
        },
        1.8,
      );
      // The lower jaw, rounded under the chin (Dec 9: a straight-sided block before).
      outlined(
        g,
        C.muzzle,
        () => {
          g.moveTo(40, -31.5);
          g.lineTo(tip[0], tip[1]);
          g.quadraticCurveTo(tip[0] + 1.2, tip[1] + 3.4, tip[0] - 2.6, tip[1] + 4);
          g.quadraticCurveTo((tip[0] + 38) / 2, (tip[1] - 22) / 2 + 3, 38.5, -26.5);
          g.quadraticCurveTo(37.5, -29.5, 40, -31.5);
          g.closePath();
        },
        2,
      );
      g.fillStyle = CREAM;
      g.strokeStyle = INK;
      g.lineWidth = 0.8;
      for (const u of [0.55, 0.85]) {
        const bx = lerp(41, tip[0], u);
        const by = lerp(-31, tip[1], u);
        g.beginPath();
        g.moveTo(bx - 1.4, by);
        g.lineTo(bx, by - 3.2);
        g.lineTo(bx + 1.4, by);
        g.closePath();
        g.fill();
        g.stroke();
      }
    }
    outlined(
      g,
      C.muzzle,
      () => {
        g.moveTo(40, -43);
        g.quadraticCurveTo(50, -44, 56, -40.5);
        g.quadraticCurveTo(59.5, -37, 57, -32.5);
        g.lineTo(42, -30);
        g.quadraticCurveTo(37.5, -36, 40, -43);
        g.closePath();
      },
      2.2,
    );
    g.strokeStyle = 'rgba(255,240,210,.35)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(42, -42);
    g.quadraticCurveTo(49, -43, 54, -40.5);
    g.stroke();
    if (mouth > 0) {
      g.fillStyle = CREAM;
      g.strokeStyle = INK;
      g.lineWidth = 1;
      for (const x of [46, 53]) {
        g.beginPath();
        g.moveTo(x - 1.6, -31.6);
        g.lineTo(x, -27.4);
        g.lineTo(x + 1.6, -31.8);
        g.closePath();
        g.fill();
        g.stroke();
      }
    } else {
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(45, -32.2);
      g.lineTo(52, -33);
      g.stroke();
    }
    outlined(g, C.nose, () => g.ellipse(56.5, -39.5, 3.6, 2.7, 0.2, 0, Math.PI * 2), 1.2);
    g.fillStyle = 'rgba(243,225,176,.7)';
    g.beginPath();
    g.arc(55.6, -40.6, 0.9, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = INK;
    g.beginPath();
    g.arc(42, -40, 2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = CREAM;
    g.beginPath();
    g.arc(42.7, -40.8, 0.75, 0, Math.PI * 2);
    g.fill();
    // The brow: a short tapered scowl in ink over the eye, low at the snout end (Dec 9: a thick arched bar over the skull's edge before).
    outlined(
      g,
      C.dark,
      () => {
        // Steep, as the reared head tips it back toward level.
        g.moveTo(37.4, -47.6);
        g.quadraticCurveTo(42.4, -46.8, 47, -40.6);
        g.lineTo(45.4, -40);
        g.quadraticCurveTo(41.6, -44.4, 37.8, -45.6);
        g.closePath();
      },
      1.2,
    );
    g.restore();
  });
}

const BEAR_POSES = {
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`g${i}`, { ph: i / 8 }])),
  r1: { rear: 0.4, still: 1, mouth: 0.15 },
  r2: { rear: 0.8, still: 1, mouth: 0.55 },
  r3: { rear: 1, still: 1, mouth: 1 },
  skid: { skid: 1, mouth: 0.35 },
  air: { air: 1, mouth: 0.25 },
};
// Dec 6 (Adrian: Rootwater's two bears too alike): the second a wild moon bear, near-black and glossy, a cream crescent on its chest, a
// tan muzzle, big round ears, no collar (rootwater.js draws it 0.8 the size). Mine, unseen.
const MOON_C = { coat: '#24201f', dark: '#100d0c', far: '#191514', light: '#4a4240', muzzle: '#a88a66', nose: '#0c0908', claw: '#efe4c8', mouth: '#4a1914', moon: '#e8dcbc', ruff: 'rgba(96,88,90,.55)' };
// live: no chain baked in, drawBear swings it (Rootwater's bear keeps the baked one).
export const bearSprite = (k, live = false, look = '') =>
  sprite(`bear${live ? 'L' : ''}${look}${k}`, [-66, -120, 140, 130], (g) => paintBear(g, { ...BEAR_POSES[k], chain: !live && !look, ...(look === 'moon' && { C: MOON_C, wild: 1 }) }));

// His cage for big game (Dec 5 pass): rough pine posts and beams with their grain, knots and end grain, iron brackets riveted over each
// corner, hand-forged bars lit down one side and rusted at the foot, a riveted band with his padlock, straw on the floor and the bear's
// dark bulk filling it behind the bars, hung by a four-leg chain bridle from a ring. Claw gouges on the post, his tag outside.
const grain = (g, x0, y0, x1, y1, n, seed) => {
  // Lengthwise grain along a beam or post, each line wandering a little.
  const vert = Math.abs(y1 - y0) > Math.abs(x1 - x0);
  g.strokeStyle = 'rgba(40,24,12,.42)';
  g.lineWidth = 0.9;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const w = Math.sin(seed + i * 2.3) * 1.2;
    if (vert) {
      const x = lerp(x0, x1, u);
      g.moveTo(x, y0 + 2);
      g.bezierCurveTo(x + w, lerp(y0, y1, 0.35), x - w, lerp(y0, y1, 0.65), x + w * 0.5, y1 - 2);
    } else {
      const y = lerp(y0, y1, u);
      g.moveTo(x0 + 2 + i * 3, y);
      g.bezierCurveTo(lerp(x0, x1, 0.35), y + w, lerp(x0, x1, 0.65), y - w, x1 - 2 - i * 2, y + w * 0.5);
    }
  }
  g.stroke();
};
function chainLine(g, x0, y0, x1, y1, color = IRON) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const a = Math.atan2(y1 - y0, x1 - x0);
  const n = Math.max(2, Math.round(len / 3.6));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    g.save();
    g.translate(lerp(x0, x1, u), lerp(y0, y1, u));
    g.rotate(a);
    for (const [c, w] of [
      [INK, 2.6],
      [color, 1.1],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      if (i % 2) {
        g.moveTo(-2.2, 0);
        g.lineTo(2.2, 0);
      } else g.ellipse(0, 0, 2.4, 1.3, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
}
function rivet(g, x, y, r = 1.2) {
  g.fillStyle = INK;
  g.beginPath();
  g.arc(x, y, r + 0.5, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#9aa0a6';
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = 'rgba(243,240,230,.7)';
  g.beginPath();
  g.arc(x - r * 0.35, y - r * 0.35, r * 0.4, 0, Math.PI * 2);
  g.fill();
}
const CAGE_BARS = [-18, -9, 0, 9, 18];
// How far over the roof the bridle meets its ring.
const CAGE_RING = 18;
const cageSprite = () =>
  sprite('bearcage2', [-46, -CAGE_H - 28, 92, CAGE_H + 34], (g) => {
    const half = CAGE_W / 2;
    const T = -CAGE_H;
    g.fillStyle = 'rgba(14,9,6,.94)';
    g.fillRect(-half + 3, T + 6, CAGE_W - 6, CAGE_H - 12);
    // The bear's bulk, filling it: back, head and ears, a rim of coat catching what light gets in.
    const bulk = () => {
      g.moveTo(-25, -7);
      g.bezierCurveTo(-27, -26, -18, -38, -6, -40);
      g.bezierCurveTo(-8, -45, -4, -47, -1, -44);
      g.bezierCurveTo(1, -47, 6, -46, 6, -41);
      g.bezierCurveTo(18, -39, 27, -26, 25, -7);
      g.closePath();
    };
    g.fillStyle = '#26180f';
    g.beginPath();
    bulk();
    g.fill();
    g.strokeStyle = 'rgba(125,90,60,.4)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-23, -18);
    g.bezierCurveTo(-21, -30, -14, -37, -6, -39);
    g.moveTo(7, -40);
    g.bezierCurveTo(16, -38, 22, -30, 23, -20);
    g.stroke();
    g.fillStyle = 'rgba(10,6,4,.6)';
    g.beginPath();
    g.ellipse(0, -28, 9, 7, 0, 0, Math.PI * 2);
    g.fill();
    // Straw on the floor, pushed up at the sides.
    g.lineCap = 'round';
    for (const [c, w] of [
      ['#7d602c', 1.6],
      ['#c9a24a', 1],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i < 16; i++) {
        const x = -half + 5 + i * 3.3;
        const y = -8 - Math.abs(Math.sin(i * 1.7)) * 2.5 - (Math.abs(x) > 18 ? 2 : 0);
        g.moveTo(x, y);
        g.lineTo(x + Math.sin(i * 2.9) * 4, y + 2.4);
      }
      g.stroke();
    }
    g.lineCap = 'butt';
    // Hand-forged bars: ink, iron, a lit edge, rust where they sit in the floor beam.
    for (const x of CAGE_BARS) {
      for (const [c, w] of [
        [INK, 4.4],
        ['#6d7277', 2.4],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x, T + 6);
        g.lineTo(x, -6);
        g.stroke();
      }
      g.strokeStyle = 'rgba(214,218,222,.5)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.moveTo(x - 0.6, T + 8);
      g.lineTo(x - 0.6, -9);
      g.stroke();
      g.strokeStyle = 'rgba(138,84,52,.85)';
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x, -12 - Math.abs(Math.sin(x)) * 3);
      g.lineTo(x, -7);
      g.stroke();
    }
    // Posts: lit on the left, grain down them, a knot each.
    for (const [x, seed] of [
      [-half, 1],
      [half - 7, 4],
    ]) {
      const post = g.createLinearGradient(x, 0, x + 7, 0);
      post.addColorStop(0, WOOD[0]);
      post.addColorStop(1, WOOD[1]);
      outlined(g, post, () => g.roundRect(x, T + 5, 7, CAGE_H - 11, 1.5), 2);
      grain(g, x + 1, T + 6, x + 6, -7, 2, seed);
      outlined(g, '#4a2f1a', () => g.ellipse(x + 3.5, T + 22 + seed * 3, 1.6, 2.4, 0, 0, Math.PI * 2), 0.9);
    }
    // Claw gouges down the left post, pale wood under dark edges.
    g.lineCap = 'round';
    for (const [c, w, dx] of [
      ['rgba(30,18,10,.7)', 1.8, 0.5],
      ['rgba(236,214,170,.75)', 0.9, 0],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (const d of [0, 2.2, 4.4]) {
        g.moveTo(-half + 1.5 + d * 0.3 + dx, -40 + d);
        g.quadraticCurveTo(-half + 3.5 + d * 0.3 + dx, -35 + d, -half + 5.5 + d * 0.3 + dx, -29 + d);
      }
      g.stroke();
    }
    g.lineCap = 'butt';
    // Floor and roof beams, grain and end grain.
    for (const [x, y, w, h, seed] of [
      [-half, -7, CAGE_W, 7, 2],
      [-half - 2, T, CAGE_W + 4, 8, 5],
    ]) {
      const wood = g.createLinearGradient(0, y, 0, y + h);
      wood.addColorStop(0, WOOD[2]);
      wood.addColorStop(0.55, WOOD[0]);
      wood.addColorStop(1, WOOD[1]);
      outlined(g, wood, () => g.roundRect(x, y, w, h, 2), 2);
      grain(g, x + 6, y + 1.5, x + w - 6, y + h - 1.5, 2, seed);
      g.strokeStyle = 'rgba(243,225,176,.3)';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x + 3, y + 1.2);
      g.lineTo(x + w - 3, y + 1.2);
      g.stroke();
      for (const ex of [x + 3, x + w - 3]) {
        g.strokeStyle = 'rgba(40,24,12,.5)';
        g.lineWidth = 0.8;
        g.beginPath();
        g.ellipse(ex, y + h / 2, 1.6, h / 2 - 1.4, 0, 0, Math.PI * 2);
        g.stroke();
      }
    }
    // Iron brackets over each corner, riveted.
    for (const sx of [-1, 1]) {
      for (const [y, dy] of [
        [T, 1],
        [0, -1],
      ]) {
        const cx = sx * (half + (y === T ? 2 : 0));
        outlined(
          g,
          '#5f6469',
          () => {
            g.moveTo(cx, y);
            g.lineTo(cx - sx * 13, y);
            g.lineTo(cx - sx * 13, y + dy * 4);
            g.lineTo(cx - sx * 4, y + dy * 4);
            g.lineTo(cx - sx * 4, y + dy * 15);
            g.lineTo(cx, y + dy * 15);
            g.closePath();
          },
          1.5,
        );
        rivet(g, cx - sx * 9, y + dy * 2, 0.9);
        rivet(g, cx - sx * 2, y + dy * 11, 0.9);
      }
    }
    // The band round the middle, riveted at every bar, rust bleeding under it, and his padlock.
    const by = -CAGE_H / 2 - 2;
    outlined(g, '#666b70', () => g.rect(-half - 1, by, CAGE_W + 2, 4.5), 1.6);
    g.fillStyle = 'rgba(214,218,222,.35)';
    g.fillRect(-half, by + 0.6, CAGE_W, 1);
    g.fillStyle = 'rgba(138,84,52,.6)';
    for (const x of [-13, 6, 22]) {
      g.beginPath();
      g.ellipse(x, by + 5.5, 2, 2.6, 0, 0, Math.PI);
      g.fill();
    }
    for (const x of CAGE_BARS) rivet(g, x, by + 2.2, 1);
    for (const [c, w] of [
      [INK, 3.4],
      ['#8f9499', 1.6],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(4.5, by + 6.5, 2.6, Math.PI, 0);
      g.stroke();
    }
    outlined(g, '#9a7a3a', () => g.roundRect(1, by + 6.5, 7, 6, 1.4), 1.4);
    g.fillStyle = INK;
    g.beginPath();
    g.arc(4.5, by + 8.8, 0.9, 0, Math.PI * 2);
    g.fill();
    g.fillRect(4.1, by + 8.8, 0.8, 2);
    // The bridle: two chains in front, two behind (darker), up to the ring.
    const ringY = T - CAGE_RING;
    for (const x of [-10, 10]) chainLine(g, x, T + 1, x * 0.15, ringY + 4.5, '#4f5357');
    for (const x of [-half + 5, half - 5]) chainLine(g, x, T + 1, x * 0.1, ringY + 4.5);
    for (const [c, w] of [
      [INK, 4.2],
      [IRON, 2.2],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, ringY, 5, 0, Math.PI * 2);
      g.stroke();
    }
    g.strokeStyle = 'rgba(230,232,236,.6)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.arc(0, ringY, 5, Math.PI * 1.05, Math.PI * 1.6);
    g.stroke();
    // His tag, tied to the right post.
    g.strokeStyle = '#e2cf9f';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(half, T + 10);
    g.lineTo(half + 4, T + 18);
    g.stroke();
    outlined(
      g,
      CREAM,
      () => {
        g.moveTo(half + 1, T + 18);
        g.lineTo(half + 9, T + 18);
        g.lineTo(half + 11, T + 22);
        g.lineTo(half + 9, T + 26);
        g.lineTo(half + 1, T + 26);
        g.closePath();
      },
      1.1,
    );
    g.strokeStyle = 'rgba(90,58,32,.7)';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(half + 3, T + 21);
    g.lineTo(half + 8, T + 21);
    g.moveTo(half + 3, T + 23.5);
    g.lineTo(half + 6.5, T + 23.5);
    g.stroke();
  });

// What's left of it: the floor split, one post still up and leaning, bars bent out, the roof beam on its side.
const wreckSprite = () =>
  sprite('cagewreck', [-62, -46, 124, 52], (g) => {
    const bars = () => {
      g.beginPath();
      g.moveTo(-14, -4);
      g.quadraticCurveTo(-18, -18, -8, -34);
      g.moveTo(-4, -4);
      g.quadraticCurveTo(2, -16, 14, -24);
      g.moveTo(8, -4);
      g.quadraticCurveTo(22, -8, 30, -18);
      g.moveTo(-36, -3);
      g.lineTo(-54, -2);
    };
    g.strokeStyle = INK;
    g.lineWidth = 4;
    bars();
    g.stroke();
    g.strokeStyle = IRON;
    g.lineWidth = 2;
    bars();
    g.stroke();
    outlined(
      g,
      WOOD[0],
      () => {
        g.moveTo(-32, -7);
        g.lineTo(-2, -7);
        g.lineTo(2, -3);
        g.lineTo(-1, 0);
        g.lineTo(-32, 0);
        g.closePath();
      },
      2,
    );
    outlined(
      g,
      WOOD[0],
      () => {
        g.moveTo(5, -7);
        g.lineTo(31, -6);
        g.lineTo(31, 0);
        g.lineTo(6, 0);
        g.lineTo(3, -3);
        g.closePath();
      },
      2,
    );
    grain(g, -30, -6, -3, -1, 2, 3);
    grain(g, 7, -6, 29, -1, 2, 6);
    g.save();
    g.translate(-27, -5);
    g.rotate(-0.38);
    outlined(g, WOOD[1], () => g.roundRect(-3.5, -40, 7, 40, 1.5), 2);
    grain(g, -2.5, -39, 2.5, -1, 2, 1);
    // Its bracket hanging off by one rivet.
    outlined(g, '#5f6469', () => g.rect(-3.5, -40, 7, 4), 1.4);
    rivet(g, 0, -38, 0.9);
    g.restore();
    outlined(g, WOOD[1], () => g.roundRect(18, -12, 40, 7, 1.5), 2);
    grain(g, 22, -11, 54, -6, 2, 4);
    g.save();
    g.translate(36, -12);
    g.rotate(0.22);
    outlined(g, WOOD[2], () => g.roundRect(-14, -8, 26, 7, 2), 2);
    grain(g, -12, -7, 10, -2, 2, 7);
    g.restore();
    // Straw thrown out over the floor, and the padlock, sprung.
    g.lineCap = 'round';
    for (const [c, w] of [
      ['#7d602c', 1.6],
      ['#c9a24a', 1],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i < 14; i++) {
        const x = -56 + i * 8.3 + Math.sin(i * 3.1) * 3;
        g.moveTo(x, -1 - Math.abs(Math.sin(i * 1.3)) * 2);
        g.lineTo(x + 5 * Math.sin(i * 2.2), 0.5);
      }
      g.stroke();
    }
    g.lineCap = 'butt';
    for (const [c, w] of [
      [INK, 3.2],
      ['#8f9499', 1.5],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.arc(-44, -6, 2.6, Math.PI * 1.1, Math.PI * 1.9);
      g.stroke();
    }
    outlined(g, '#9a7a3a', () => g.roundRect(-46, -5, 7, 5.5, 1.4), 1.3);
  });

const hatchetSprite = () =>
  sprite('hatchet', [-14, -16, 28, 30], (g) => {
    outlined(g, '#8a5a30', () => g.roundRect(-2, -11, 4, 23, 2), 1.6);
    outlined(
      g,
      '#9aa0a6',
      () => {
        g.moveTo(1, -11);
        g.lineTo(9, -14);
        g.quadraticCurveTo(12, -7, 9, -1);
        g.lineTo(1, -5);
        g.closePath();
      },
      1.6,
    );
    g.strokeStyle = CREAM;
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(9.4, -12.5);
    g.quadraticCurveTo(11, -7, 8.8, -2.5);
    g.stroke();
  });

// His hunting horn: an ox horn, brass at the mouthpiece and two bands.
const hareSprite = (k) =>
  sprite(`hare${k}`, [-18, -26, 36, 28], (g) => {
    const coat = '#8a7356';
    g.lineCap = 'round';
    for (const [c, w] of [
      [INK, 3.4],
      [coat, 1.8],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      if (k) {
        g.moveTo(-8, -7);
        g.lineTo(-15, -3);
        g.moveTo(7, -8);
        g.lineTo(14, -4);
      } else {
        g.moveTo(-5, -5);
        g.lineTo(-1, -1);
        g.moveTo(5, -5);
        g.lineTo(6, -1);
      }
      g.stroke();
    }
    g.lineCap = 'butt';
    outlined(g, coat, () => (k ? g.ellipse(0, -10, 11, 5, -0.1, 0, Math.PI * 2) : g.ellipse(0, -9, 9, 6, 0, 0, Math.PI * 2)), 1.8);
    outlined(g, '#efe4c8', () => g.arc(k ? -11 : -9, -11, 2.6, 0, Math.PI * 2), 1.2);
    outlined(g, coat, () => g.arc(10, -14, 4.6, 0, Math.PI * 2), 1.8);
    for (const [x, a] of [
      [7, -0.6],
      [9.5, -0.35],
    ]) {
      g.save();
      g.translate(x, -18);
      g.rotate(a);
      outlined(g, coat, () => g.ellipse(0, -4, 1.9, 5.5, 0, 0, Math.PI * 2), 1.4);
      g.restore();
    }
    g.fillStyle = INK;
    g.beginPath();
    g.arc(12, -14.5, 1.2, 0, Math.PI * 2);
    g.fill();
  });

function leaf(g, x, y, r, a, color) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.fillStyle = INK;
  g.beginPath();
  g.ellipse(0, 0, r + 1, r * 0.5 + 1, 0, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(0, 0, r, r * 0.5, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function bird(g, x, y, s, flap) {
  const w = Math.sin(flap) * 5 * s;
  g.beginPath();
  g.moveTo(x - 8 * s, y - w);
  g.quadraticCurveTo(x - 3 * s, y - 2 * s - w * 0.3, x, y);
  g.quadraticCurveTo(x + 3 * s, y - 2 * s - w * 0.3, x + 8 * s, y - w);
  g.strokeStyle = INK;
  g.lineWidth = 3.4 * s;
  g.stroke();
  g.strokeStyle = '#3a342c';
  g.lineWidth = 1.6 * s;
  g.stroke();
}

// Cream chevrons along a floor, the way the push goes.
function chevrons(g, x0, x1, y, f, t, a) {
  const shift = (t * 0.12) % 40;
  g.lineCap = 'round';
  for (let cx = x0 + 10 + (f > 0 ? shift : 40 - shift); cx < x1 - 6; cx += 40) {
    for (const [color, width] of [
      [INK, 4.5],
      [CREAM, 2],
    ]) {
      g.globalAlpha = a;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(cx - f * 5, y - 22);
      g.lineTo(cx + f * 3, y - 15);
      g.lineTo(cx - f * 5, y - 8);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
  g.lineCap = 'butt';
}

function rope(g, x0, y0, x1, y1, bend = 0) {
  for (const [color, width] of [
    [INK, 3.5],
    ['#d9c48f', 1.5],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
    g.stroke();
  }
}

// Live motion for the cage and the bear (Dec 5, the same springs as Emman's own pass, emman.js swayOf): picture only, the rules are
// sim.js's (where it lands, when, how hard it hits). One state per bear id, reset after a gap.
const BEAR_LIVE = new Map();
const LIVE_G = 900;
function bearLive(b, t) {
  let m = BEAR_LIVE.get(b.id);
  if (!m || t - m.t > 500 || t < m.t) {
    m = { t, t0: t - (b.st === BEAR.HANG ? (b.t / STEPS_PER_SEC) * 1000 : 0), th: 0, w: 0, ph: 0, kick: -1, grip: null, tf: 0, ringY: 0 };
    Object.assign(m, { x: null, y: 0, vx: 0, vy: 0, sq: 0, sqv: 0, ln: 0, lnv: 0, ch: 0, chv: 0, px: 0, py: 0, pvx: 0, pvy: 0, fr: -1 });
    BEAR_LIVE.set(b.id, m);
    if (BEAR_LIVE.size > 16) BEAR_LIVE.delete(BEAR_LIVE.keys().next().value);
  }
  return m;
}
const hash01 = (n) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

// The cage: paid out of the canopy on its rope, caught with a bounce, then hanging as a pendulum from its ring while the bear inside
// throws itself at the bars, harder as the hatchet comes; a paw shows round a bar at each throw. Cut, the swing dies on the way down and
// the rope whips back up into the branches. The floor under it shows exactly where it lands: a shadow, and cream corners at its width.
function drawCage(g, b, x, cy, t) {
  const m = bearLive(b, t);
  const dt = clamp((t - m.t) / 1000, 0, 0.05);
  m.t = t;
  const falling = b.st === BEAR.FALL;
  const warn = CAGE_WARN / STEPS_PER_SEC;
  // The client's own clock, smooth between snapshots, pulled back to the server's count if they drift apart.
  if (!falling && Math.abs((t - m.t0) / 1000 - b.t / STEPS_PER_SEC) > 0.15) m.t0 = t - (b.t / STEPS_PER_SEC) * 1000;
  const tau = falling ? warn : clamp((t - m.t0) / 1000, 0, warn);
  const u = tau / warn;
  const top = view.t - CAGE_H - 40;
  let yb = cy;
  const n = Math.ceil(dt / (1 / 240));
  const h = n ? dt / n : 0;
  if (!falling) {
    const D = 0.62;
    const s = Math.min(1, tau / D);
    yb = lerp(top, cy, (s * (2 - s * 0.8)) / 1.2);
    if (tau > D) {
      // The rope takes it: it overshoots by what it was still moving at, and bounces out.
      const w0 = 26;
      const amp = Math.min(10, ((cy - top) * 0.33) / D / w0);
      yb = cy + amp * Math.exp(-(tau - D) / 0.22) * Math.sin((tau - D) * w0);
      m.ph += dt * (1.4 + u * 4.2);
      const k = Math.floor(m.ph);
      if (k !== m.kick) {
        m.kick = k;
        const dir = hash01(k + b.id * 31) < 0.5 ? -1 : 1;
        m.w += dir * (0.35 + u * 0.65);
        m.grip = { x: dir * (hash01(k * 7 + b.id) < 0.5 ? 9 : 18), t, up: hash01(k * 3) * 10 };
        burst(x + rand(-20, 20), view.t + 4, 2, 1.2, LEAVES, 3, 50, 0.1);
      }
    }
    for (let i = 0; i < n; i++) {
      m.w += (-(LIVE_G / 47) * Math.sin(m.th) - 1.6 * m.w) * h;
      m.th = clamp(m.th + m.w * h, -0.35, 0.35);
    }
  } else {
    if (!m.tf) {
      m.tf = t;
      m.cutY = m.ringY || cy - CAGE_H - CAGE_RING;
    }
    m.th *= Math.exp(-dt / 0.15);
    m.w = 0;
  }
  const near = falling ? clamp(1 - (b.y - yb) / CAGE_HANG, 0, 1) : u * 0.5;
  g.fillStyle = `rgba(10,8,6,${0.15 + near * 0.4})`;
  g.beginPath();
  g.ellipse(x, b.y + 1, (CAGE_W / 2) * (0.6 + near * 0.5), 4 + near * 3, 0, 0, Math.PI * 2);
  g.fill();
  const half = CAGE_W / 2;
  const pulse = 0.45 + u * 0.35 + Math.sin(t * (0.01 + u * 0.03)) * 0.2;
  for (const [color, width] of [
    [INK, 4.5],
    [CREAM, 2],
  ]) {
    g.globalAlpha = clamp(pulse, 0, 1);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (const s of [-1, 1]) {
      g.moveTo(x + s * (half - 9), b.y - 1);
      g.lineTo(x + s * half, b.y - 1);
      g.lineTo(x + s * half, b.y - 12);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  // It swings from the ring; the ring gives a little the other way.
  const ring = { x: x - Math.sin(m.th) * 4, y: yb - CAGE_H - CAGE_RING };
  if (!falling) m.ringY = ring.y;
  if (falling) {
    const tf = (t - m.tf) / 1000;
    // The cut end whips back up into the branches.
    const anchor = view.t - 30;
    const endY = lerp(m.cutY, anchor, 1 - Math.exp(-tf / 0.09));
    if (endY > anchor + 3) rope(g, x, anchor, x + Math.sin(tf * 34) * 10 * Math.exp(-tf / 0.2), endY, Math.sin(tf * 28) * 8);
    rope(g, ring.x, ring.y - 4, ring.x + Math.sin(t * 0.05) * 6, ring.y - 16, 5);
    g.strokeStyle = 'rgba(243,225,176,.45)';
    g.lineWidth = 2;
    g.beginPath();
    for (const dx of [-half * 0.7, 0, half * 0.7]) {
      g.moveTo(x + dx, yb - CAGE_H - 12);
      g.lineTo(x + dx, yb - CAGE_H - 42 - Math.abs(dx) * 0.4);
    }
    g.stroke();
  } else {
    rope(g, ring.x, ring.y - 4, x, view.t - 30, -m.w * 10);
    // Needles shaken loose up in the branches it hangs from.
    for (let i = 0; i < 4; i++) {
      const fall = ((t * 0.05 + i * 47) % 140) / 140;
      leaf(g, x + Math.sin(t * 0.003 + i * 2) * 26 + (i - 1.5) * 14, view.t + fall * 140, 3, t * 0.006 + i, LEAVES[i % 4]);
    }
  }
  g.save();
  g.translate(ring.x, ring.y);
  g.rotate(m.th);
  g.translate(0, CAGE_H + CAGE_RING);
  stamp(g, cageSprite());
  // Its eyes, following you, and blinking now and then.
  if ((t + b.id * 700) % 2600 > 140) {
    const look = clamp(-m.th * 12, -2, 2);
    g.fillStyle = '#f3e1b0';
    for (const ex of [-5, 4]) {
      g.beginPath();
      g.ellipse(ex + b.f * 4 + look, -CAGE_H * 0.58, 1.8, 1.3, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  // A paw round a bar at each throw, claws hooked over it.
  const gr = m.grip;
  if (gr && !falling && t - gr.t < 280) {
    const gy = -CAGE_H * 0.5 - gr.up;
    g.globalAlpha = 1 - Math.max(0, (t - gr.t - 180) / 100);
    outlined(g, '#3a2618', () => g.ellipse(gr.x, gy, 4.4, 3.6, 0, 0, Math.PI * 2), 1.4);
    g.strokeStyle = BEAR_C.claw;
    g.lineWidth = 1.1;
    g.lineCap = 'round';
    g.beginPath();
    for (const d of [-2.2, 0, 2.2]) {
      g.moveTo(gr.x + d, gy - 2.6);
      g.quadraticCurveTo(gr.x + d + 0.4, gy - 5, gr.x + d + 1.6, gy - 4.4);
    }
    g.stroke();
    g.lineCap = 'butt';
    g.globalAlpha = 1;
  }
  g.restore();
}

// Its broken chain, three links from the collar, swinging live (the fight's sprites leave it off).
function bearChain(g, px, py, th) {
  const dx = Math.sin(th);
  const dy = Math.cos(th);
  for (let k = 0; k < 3; k++) {
    g.save();
    g.translate(px + dx * (2 + k * 4.4), py + dy * (2 + k * 4.4));
    g.rotate(-th);
    for (const [c, w] of [
      [INK, 3.2],
      [IRON, 1.6],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      if (k === 2) g.ellipse(0, 0, 2.2, 2.8, 0, 0.5, Math.PI * 1.5);
      else if (k % 2) g.ellipse(0, 0, 0.9, 3, 0, 0, Math.PI * 2);
      else g.ellipse(0, 0, 2.2, 2.8, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
}

// The bear itself, from the cage to the trees. Its gallop is picked by distance run, so its feet never skate. Live on top of the sprite:
// it squashes landing and stretches leaving the ground, pitches forward braking and nose-up in the air, and the chain swings off it.
export function drawBear(g, b, x, y, cy, t) {
  if (b.st <= BEAR.FALL) return drawCage(g, b, x, cy, t);
  const m = bearLive(b, t);
  const dt0 = (t - m.t) / 1000;
  m.t = t;
  const age = b.st === BEAR.ROAR ? 0 : b.t;
  if (age < 60) {
    g.globalAlpha = Math.min(1, (60 - age) / 20);
    stamp(g, wreckSprite(), b.wx, b.wy);
    g.globalAlpha = 1;
  }
  let k;
  const fi = Math.floor(Math.abs(x) / 9) % 8;
  if (b.st === BEAR.ROAR) {
    const u = b.t / BEAR_ROAR;
    k = u < 0.12 ? 'r1' : u < 0.24 ? 'r2' : u < 0.78 ? 'r3' : u < 0.9 ? 'r2' : 'r1';
  } else if (!b.g) k = 'air';
  else if (b.st === BEAR.SKID) k = 'skid';
  else k = `g${fi}`;
  // Dust where a paw comes down: the near hind foot lands on frame 2, the near fore on frame 6.
  if (b.g && (b.st === BEAR.RUN || b.st === BEAR.FLEE) && fi !== m.fr && (fi === 2 || fi === 6)) smoke(x + b.f * (fi === 2 ? -22 : 20), y - 2, 1, 0.7, DUST);
  m.fr = fi;
  if (b.st === BEAR.SKID && Math.random() < 0.6) burst(x + b.f * 34, y - 2, 2, 2.5, ['#6b4a2b', '#8f6a41'], 2.6, 14, 0.25, b.f);
  const fr = bearFrame(BEAR_POSES[k]);
  const rot = () => m.ln * b.f;
  const pinAt = () => {
    const p = bearPoint(fr, 26, -23);
    const lx = b.f * (1 + m.sq * 0.55) * p[0];
    const ly = (1 - m.sq) * p[1];
    const c = Math.cos(rot());
    const s = Math.sin(rot());
    return [x + lx * c - ly * s, y + lx * s + ly * c];
  };
  if (m.x === null || dt0 <= 0 || dt0 > 0.5 || Math.hypot(x - m.x, y - m.y) > 120) {
    Object.assign(m, { x, y, vx: 0, vy: 0, sq: 0, sqv: 0, ln: 0, lnv: 0, ch: 0, chv: 0, pvx: 0, pvy: 0 });
    [m.px, m.py] = pinAt();
  } else {
    const dt = Math.min(dt0, 0.05);
    const kk = 1 - Math.exp(-dt / 0.03);
    const vx = m.vx + ((x - m.x) / dt0 - m.vx) * kk;
    const vy = m.vy + ((y - m.y) / dt0 - m.vy) * kk;
    const ay = clamp((vy - m.vy) / dt, -4000, 4000);
    const ax = clamp((vx - m.vx) / dt, -4000, 4000);
    Object.assign(m, { x, y, vx, vy });
    const sqq = clamp(-0.00006 * ay, -0.12, 0.22) - (b.g ? 0 : clamp(Math.abs(vy) * 0.00025, 0, 0.08));
    const lnq = clamp(-0.00009 * ax * b.f, -0.14, 0.14) + (b.g ? 0 : clamp(vy * 0.0005, -0.14, 0.14));
    // The chain's pin moves with the pose as well as the body, so a rear or a gallop step throws it.
    const [px, py] = pinAt();
    const pvx = m.pvx + ((px - m.px) / dt0 - m.pvx) * kk;
    const pvy = m.pvy + ((py - m.py) / dt0 - m.pvy) * kk;
    const pax = clamp((pvx - m.pvx) / dt, -5000, 5000);
    const pay = clamp((pvy - m.pvy) / dt, -5000, 5000);
    Object.assign(m, { px, py, pvx, pvy });
    const n = Math.ceil(dt / (1 / 240));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      m.sqv += (420 * (sqq - m.sq) - 15 * m.sqv) * h;
      m.sq += m.sqv * h;
      m.lnv += (260 * (lnq - m.ln) - 12 * m.lnv) * h;
      m.ln += m.lnv * h;
      m.chv += ((-(LIVE_G - pay) * Math.sin(m.ch) - (pax + 0.3 * pvx) * Math.cos(m.ch)) / 13 - 3 * m.chv) * h;
      m.ch = clamp(m.ch + m.chv * h, -2.4, 2.4);
    }
    m.sq = clamp(m.sq, -0.15, 0.25);
    m.ln = clamp(m.ln, -0.2, 0.2);
  }
  g.save();
  g.translate(x, y);
  g.rotate(rot());
  g.scale(b.f * (1 + m.sq * 0.55), 1 - m.sq);
  stamp(g, bearSprite(k, true));
  g.restore();
  const [cx, cyy] = pinAt();
  bearChain(g, cx, cyy, m.ch);
  // One pip per shot it can still take.
  if (b.hp < BEAR_HP && b.st !== BEAR.FLEE) {
    g.fillStyle = INK;
    g.fillRect(x - 15, y - 70, 30, 7);
    g.fillStyle = '#ff5a4d';
    for (let i = 0; i < b.hp; i++) g.fillRect(x - 13 + i * 9, y - 68, 7, 3);
  }
}

// How far a hanging body swings; client.js turns the hero by the same angle, so the rope always meets the ankles.
export const hangSway = (t, id) => Math.sin(t * 0.005 + id * 1.7) * 0.16;

// Snare Line (Adrian, Nov 15: the sheet's new look). Emman flings the nooses sidearm (emman.js); each flies from his hand to its floor, lands
// with its line tied to a sapling bent down beside it, and quivers, its catch ring glinting, until it springs. Sprung, the sapling whips upright:
// empty, the loop swings shut under the tip and goes; caught, you hang from it by the ankles until a hit cuts you down and the stub swings.
// by: Emman, where the nooses fly from. Only the picture: the rules are sim.js's (a noose catches at SNARE_WARN, wherever it's drawn flying).
export const SNARE_FLING = 12;
const SNARE_LEAVE = 4;
const SAP_UP = 150;
function sapling(g, r, t) {
  const side = r.side;
  const root = [r.x + side * 34, r.y];
  const set = [r.x + side * 6, r.y - 30];
  const u = (r.t - SNARE_WARN) / STEPS_PER_SEC;
  let tip;
  if (u < 0) {
    const w = clamp(r.t / SNARE_WARN, 0, 1);
    tip = [set[0] + Math.sin(t * (0.03 + 0.05 * w)) * w * 2.4, set[1] + Math.cos(t * 0.041) * w * 1.2];
  } else {
    const k = 1 - Math.exp(-u / 0.05) * Math.cos(u * 26);
    tip = [lerp(set[0], r.x, k), lerp(set[1], r.y - SAP_UP, k)];
  }
  const c = [root[0] - side * 4, Math.min(r.y - 90, tip[1] - 40)];
  g.lineCap = 'round';
  for (const [col, w] of [
    [INK, 5.2],
    ['#4a3520', 3],
  ]) {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(root[0], root[1]);
    g.quadraticCurveTo(c[0], c[1], tip[0], tip[1]);
    g.stroke();
  }
  for (let k = 0; k < 3; k++) {
    const q = 0.55 + k * 0.17;
    const x = (1 - q) * (1 - q) * root[0] + 2 * (1 - q) * q * c[0] + q * q * tip[0];
    const y = (1 - q) * (1 - q) * root[1] + 2 * (1 - q) * q * c[1] + q * q * tip[1];
    outlined(g, '#2f4226', () => g.ellipse(x + 4, y - 2, 5, 2.6, 0.5 + k, 0, Math.PI * 2), 1);
  }
  g.lineCap = 'butt';
  return tip;
}
function noose(g, x, y, rx, ry, a = 0) {
  for (const [color, width] of [
    [INK, 3.2],
    ['#d9c48f', 1.4],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.ellipse(x, y, rx, ry, a, 0, Math.PI * 2);
    g.stroke();
  }
}
export function drawSnareLine(g, r, t, hung, by) {
  if (r.t < 0) return;
  const k = r.t - SNARE_WARN;
  const cut = r.c === -2;
  // Sprung and done with: everything goes over the last SNARE_AFTER (0.6 s).
  const since = cut ? r.t - SNARE_WARN - SNARE_HOLD : k;
  const gone = r.c >= 0 ? 0 : clamp((since - 0) / 18, 0, 1);
  g.globalAlpha = k < 0 ? 1 : 1 - gone * gone;
  const tip = sapling(g, r, t);
  if (k < 0) {
    if (r.t < SNARE_FLING && by) {
      // In flight from his hand, or still in it.
      if (r.t >= SNARE_LEAVE) {
        const p = (r.t - SNARE_LEAVE) / (SNARE_FLING - SNARE_LEAVE);
        const x = lerp(by.x + (by.f || 1) * 12, r.x, p);
        const y = lerp(by.y - 30, r.y - 1, p) - 70 * Math.sin(Math.PI * p);
        rope(g, tip[0], tip[1], x, y, 0);
        noose(g, x, y, 5, 4);
      }
      g.globalAlpha = 1;
      return;
    }
    const u = r.t / SNARE_WARN;
    rope(g, tip[0], tip[1], r.x - r.side * 6, r.y - 1, 0);
    noose(g, r.x, r.y - 1, 13, 2.2);
    // Its catch ring, glinting faster as it gets ready: stand in it when it springs and you're caught.
    for (const [color, width] of [
      [INK, 3.2],
      [CREAM, 1.4],
    ]) {
      g.globalAlpha = clamp((0.3 + 0.5 * u) * (0.6 + 0.4 * Math.sin(t * (0.01 + u * 0.03))), 0, 1);
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.ellipse(r.x, r.y - 1, SNARE_R, 4.5, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;
    return;
  }
  if (r.c >= 0 && hung) {
    const a = hangSway(t, r.c);
    const fx = hung.x + (PH / 2) * Math.sin(a);
    const fy = hung.y - PH / 2 - (PH / 2) * Math.cos(a);
    rope(g, tip[0], tip[1], fx, fy, 0);
    noose(g, fx, fy + 2, 6, 3, a);
    g.globalAlpha = 1;
    return;
  }
  // Empty, the loop pulled shut and swinging under the tip; cut, the stub.
  const u = since / STEPS_PER_SEC;
  const len = cut ? 26 : 40;
  const sw = Math.sin(u * (cut ? 9 : 12)) * 0.5 * Math.exp(-u / (cut ? 0.6 : 0.4));
  const end = [tip[0] + Math.sin(sw) * len, tip[1] + Math.cos(sw) * len];
  rope(g, tip[0], tip[1], end[0], end[1], 0);
  if (!cut) noose(g, end[0], end[1] + 3, 2.5, 3.5);
  g.globalAlpha = 1;
}

// The drive. The horn at his lips first, its call rolling off the bell, the undergrowth on one side shaking with the beaters' sticks in it,
// and every floor marked with the way it'll go. Then the whole wood runs past you: birds, leaves, hares, the air itself.
export function drawDrive(g, d, t, by) {
  const f = d.f;
  const live = d.t >= DRIVE_WARN;
  const u = Math.min(1, d.t / DRIVE_WARN);
  const v = live ? (d.t - DRIVE_WARN) / DRIVE_LIVE : 0;
  const fade = live ? Math.min(1, v * 8, (1 - v) * 5) : 0;
  const L = view.l;
  const R = view.l + view.w;
  if (!live && by) {
    // The horn itself is in his hand (emman.js); its call rolls off the bell.
    const bf = by.f || 1;
    const c = bf > 0 ? -0.55 : Math.PI + 0.55;
    g.strokeStyle = CREAM;
    g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.0018 + i / 3) % 1;
      g.globalAlpha = (1 - p) * 0.6;
      g.beginPath();
      g.arc(by.x + bf * 20, by.y - 42, 6 + p * 34, c - 0.7, c + 0.7);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  // The beaters: never seen, only the ferns thrashing at the edge and their sticks coming down in it.
  const edge = f > 0 ? L : R;
  const thrash = live ? 1 - v : u;
  for (let i = 0; i < 6; i++) {
    const y = view.t + 70 + i * ((H - view.t - 90) / 6);
    const s = Math.sin(t * 0.03 + i * 1.9) * 7 * thrash;
    const tip = edge + f * (34 + (i % 3) * 12) + s;
    for (const [c, w] of [
      ['#1c2616', 7],
      ['#3f5f2c', 3.4],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(edge - f * 4, y + 16);
      g.quadraticCurveTo(edge + f * 18, y - 6 + s * 0.5, tip, y + 4);
      g.stroke();
    }
    if (i % 2) {
      const a = Math.sin(t * 0.024 + i) * 0.8 * thrash;
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(edge - f * 6, y + 12);
      g.lineTo(edge + f * Math.cos(a) * 42, y + 12 - Math.sin(a + 0.6) * 30);
      g.stroke();
      g.strokeStyle = '#8a6a44';
      g.lineWidth = 2;
      g.stroke();
    }
  }
  const a = live ? 0.3 * fade : 0.12 + u * 0.43;
  for (const pl of PLATFORMS) chevrons(g, pl.x, pl.x + pl.w, pl.y, f, t, a);
  if (!live) return;
  const span = view.w + 160;
  const at = (speed, seed) => {
    const p = (((t * speed + seed * 997) % span) + span) % span;
    return f > 0 ? L - 80 + p : R + 80 - p;
  };
  const tall = H - view.t - 80;
  g.globalAlpha = 0.24 * fade;
  g.strokeStyle = CREAM;
  g.lineWidth = 1.6;
  g.beginPath();
  for (let i = 0; i < 14; i++) {
    const x = at(0.9 + (i % 4) * 0.15, i);
    const y = view.t + 40 + ((i * 89) % tall);
    g.moveTo(x, y);
    g.lineTo(x - f * (40 + (i % 3) * 20), y);
  }
  g.stroke();
  g.globalAlpha = fade;
  for (let i = 0; i < 18; i++) leaf(g, at(0.42 + (i % 5) * 0.06, i + 30), view.t + 30 + ((i * 131) % tall) + Math.sin(t * 0.004 + i) * 14, 4 + (i % 3), t * 0.01 * (i % 2 ? 1 : -1) + i, LEAVES[i % 4]);
  for (let i = 0; i < 7; i++) bird(g, at(0.55 + (i % 3) * 0.08, i + 60), view.t + 30 + ((i * 53) % 160) + Math.sin(t * 0.003 + i) * 10, 1 + (i % 2) * 0.3, t * 0.025 + i * 1.3);
  const floor = Math.max(...PLATFORMS.map((pl) => pl.y));
  for (let i = 0; i < 3; i++) {
    const hop = Math.abs(Math.sin(t * 0.016 + i * 2));
    g.save();
    g.translate(at(0.5 + i * 0.07, i + 90), floor - hop * 12);
    g.scale(f, 1);
    stamp(g, hareSprite(hop > 0.5 ? 1 : 0));
    g.restore();
  }
  g.globalAlpha = 1;
}

// ---------- Bourbon's kit (Area 6): the Groundswell, the Standing Stone, his little ones ----------
// The grove's own stone (the slabs and the old columns), its moss, and his marks in the green of his entrance.
const GROVE_STONE = ['#6d7664', '#4a5345', '#8f9a84', '#2c332a'];
const MOSS = ['#6fb84a', '#4f8a3a', '#8ed45e'];
const GROVE_DUST = ['#8a8f7a', '#5c6152'];
const RUNE = '#9dff8a';

// One of his old marks: a stem with two branches, like his horns. A wide faint stroke under a thin one is the glow, as in his entrance.
function mossRune(g, x, y, s, alpha) {
  if (alpha <= 0.01) return;
  g.save();
  g.strokeStyle = RUNE;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x, y + s);
  g.lineTo(x, y - s);
  g.moveTo(x, y - s * 0.1);
  g.lineTo(x - s * 0.7, y - s);
  g.moveTo(x, y - s * 0.1);
  g.lineTo(x + s * 0.7, y - s);
  g.globalAlpha = alpha * 0.3;
  g.lineWidth = s * 1.3;
  g.stroke();
  g.globalAlpha = alpha;
  g.lineWidth = Math.max(1.3, s * 0.42);
  g.stroke();
  g.restore();
}

// The body tell for every move: his marks light one by one down his stone body, as when he raised the grove.
function runesOn(g, by, u, t) {
  const f = by.f || 1;
  [
    [-5, -44],
    [5, -34],
    [-6, -25],
    [3, -16],
  ].forEach(([dx, dy], i) => mossRune(g, by.x + dx * f, by.y + dy, 3.4, clamp(u * 4 - i * 0.6, 0, 1) * (0.8 + 0.2 * Math.sin(t / 90 + i))));
}

function chevron(g, x, y, f, a) {
  g.lineCap = 'round';
  for (const [color, width] of [
    [INK, 4.5],
    [CREAM, 2],
  ]) {
    g.globalAlpha = a;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x - f * 5, y - 7);
    g.lineTo(x + f * 3, y);
    g.lineTo(x - f * 5, y + 7);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.lineCap = 'butt';
}

// Root Lash (Dec 9, Adrian's move; the look mine): in the warning the hall's wall on his side splits at your row, root tips feeling out of it,
// and cream chevrons run along the row the way they'll come. Then three roots whip out of it one after another along the row, each a tapered
// limb of bark with a curled tip and rootlets, lashing as it runs; after, they sag and fade back into the wall.
const ROOT = ['#3e2c20', '#6b4d34', '#94714c'];
// One root: a tapered limb of bark from x0 (the wall) to x1 (its tip), thick at the wall, whipping harder toward the tip; ink outline, a lit
// ridge, bark ticks, moss on its back, rootlets, the tip curled. `sag` 0-1 lets it droop and fall away.
// `gap(x)`: 1 where nothing holds it up (a gap between the row's slabs), 0 over a slab: it sags into the gaps and lies on the slabs.
function rootLimb(g, x0, x1, y, d, now, seed, a, sag, thick = 15, gap = null) {
  const len = Math.abs(x1 - x0);
  if (len < 6 || a <= 0.01) return;
  const n = Math.max(3, Math.round(len / 10));
  const top = [];
  const bot = [];
  const mid = [];
  // How far it hangs at each point: the gaps' sag, smoothed so it bows down between slabs and rides up onto them.
  let hang = Array.from({ length: n + 1 }, (_, i) => (gap ? gap(x0 + ((x1 - x0) * i) / n) : 0));
  for (let pass = 0; pass < 3; pass++) hang = hang.map((h, i) => (h * 2 + (hang[i - 1] ?? h) + (hang[i + 1] ?? h)) / 4);
  for (let i = 0; i <= n; i++) {
    const v = i / n;
    // A short root (feeling out of the wall) whips and winds less, or it kinks.
    const amp = Math.min(1, len / 260);
    const whip = Math.sin(v * 7 + seed - now / 55) * (2 + 15 * v ** 1.5) * (1 - sag) * amp;
    const droop = sag * (10 + 40 * v) * Math.sin((Math.PI / 2) * v) + sag * sag * 30;
    const x = x0 + (x1 - x0) * v;
    // Each strand winds about the others along its length.
    const cy = y + whip + droop + hang[i] * 16 * Math.min(1, len / 200) + (Math.sin(v * 6 + seed * 2.3) * 7 + Math.sin(v * 23 + seed * 3) * 1.5) * amp;
    const w = (thick * (1 - v) ** 1.15 + 3) / 2;
    mid.push([x, cy, w]);
    top.push([x, cy - w]);
    bot.push([x, cy + w]);
  }
  g.globalAlpha = a;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  top.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
  for (let i = bot.length - 1; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]);
  g.closePath();
  g.fillStyle = ROOT[1];
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 2.5;
  g.stroke();
  // Shade under, a lit ridge over.
  g.strokeStyle = ROOT[0];
  g.lineWidth = 2;
  g.beginPath();
  mid.forEach(([px, py, w], i) => (i ? g.lineTo(px, py + w * 0.5) : g.moveTo(px, py + w * 0.5)));
  g.stroke();
  g.strokeStyle = ROOT[2];
  g.lineWidth = 1.4;
  g.beginPath();
  mid.forEach(([px, py, w], i) => (i ? g.lineTo(px, py - w * 0.45) : g.moveTo(px, py - w * 0.45)));
  g.stroke();
  // Bark ticks, moss on its back near the wall, rootlets off it.
  g.strokeStyle = 'rgba(20,14,10,.55)';
  g.lineWidth = 1;
  for (let i = 1; i < n - 2; i++) {
    if ((i + Math.round(seed * 3)) % 4 === 3) continue;
    const [px, py, w] = mid[i];
    const [qx, qy] = mid[i + 1];
    const off = Math.sin(i * 1.7 + seed) * w * 0.35;
    g.beginPath();
    g.moveTo(px, py + off);
    g.lineTo(qx, qy + off);
    g.stroke();
  }
  for (let i = 1; i < n * 0.6; i += 3 + ((i * 7 + Math.round(seed * 5)) % 4)) {
    const [px, py, w] = mid[i];
    g.fillStyle = MOSS[i % 2];
    g.beginPath();
    g.ellipse(px, py - w + 0.5, 4 + (i % 3), 2.2, 0, Math.PI, 0);
    g.fill();
  }
  g.lineWidth = 1.6;
  for (let i = 3; i < n - 2; i += 5) {
    const [px, py, w] = mid[i];
    const up = i % 2 ? -1 : 1;
    g.beginPath();
    g.moveTo(px, py + up * w * 0.6);
    g.quadraticCurveTo(px - d * 5, py + up * (w + 5), px - d * 11, py + up * (w + 9) + Math.sin(now / 90 + i) * 2);
    g.stroke();
  }
  const [tx, ty] = mid[n];
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(tx - d * 5, ty);
  g.quadraticCurveTo(tx + d * 7, ty - 1, tx + d * 3, ty - 9 + Math.sin(now / 50 + seed) * 3);
  g.stroke();
  g.globalAlpha = 1;
  g.lineCap = 'butt';
  g.lineJoin = 'miter';
}

// Out of the hall's wall: the screen's edge on his side (the room's walls stand past the arena's ends, in the dark).
export function drawLash(g, l, now, mix) {
  const k = l.t - 1 + mix;
  const wall = l.d > 0 ? view.l - 8 : view.l + view.w + 8;
  const y = l.y - 12;
  const open = clamp(k / LASH_WARN, 0, 1);
  const fade = k > LASH_WARN + LASH_RUN ? 1 - clamp((k - LASH_WARN - LASH_RUN) / LASH_AFTER, 0, 1) : 1;
  if (k < LASH_WARN) {
    // Tips feeling out of the edge, longer as it comes; the row marked, chevrons running the way the roots will.
    for (let j = 0; j < 3; j++) rootLimb(g, wall, wall + l.d * (14 + open * 40 + j * 8), y + (j - 1) * 8, l.d, now, j * 2.1, 1, 0, 12);
    const a = 0.35 + 0.45 * open;
    for (let x = 30; x < W - 20; x += 46) {
      const cx = l.d > 0 ? x : W - x;
      const run = (((now / 600 - x / W) % 1) + 1) % 1;
      chevron(g, cx, l.y - 14, l.d, a * (0.55 + 0.45 * run));
    }
    return;
  }
  const sag = clamp((k - LASH_WARN - LASH_RUN) / LASH_AFTER, 0, 1);
  const row = PLATFORMS.filter((pl) => pl.y === l.y);
  const gap = (x) => (row.some((pl) => x > pl.x + 6 && x < pl.x + pl.w - 6) ? 0 : 1);
  // Their shadow on the slabs of the row, as far as they've come.
  const f0 = lashFront(l, k);
  g.fillStyle = `rgba(8,10,6,${(0.32 * fade).toFixed(3)})`;
  for (const pl of row) {
    const lo = Math.max(pl.x + 4, l.d > 0 ? -1e9 : f0);
    const hi = Math.min(pl.x + pl.w - 4, l.d > 0 ? f0 : 1e9);
    if (hi - lo < 4) continue;
    g.beginPath();
    g.ellipse((lo + hi) / 2, l.y + 3, (hi - lo) / 2, 4.5, 0, 0, Math.PI * 2);
    g.fill();
  }
  for (let j = 0; j < 3; j++) {
    // The room's front runs from the arena's edge; drawn from the screen's edge to it.
    const f = lashFront(l, k - j * 3);
    const front = l.d > 0 ? (f <= 0 ? wall : f) : f >= W ? wall : f;
    rootLimb(g, wall, front, y + (j - 1) * 7, l.d, now, j * 2.1, fade, sag, 22 - j * 5, gap);
  }
}

// The Last Stone (Dec 9): while it runs, his marks lit down his body, stones and grit lifting off the slab round him and rising past him,
// a slow ring of pebbles turning about his middle, his old marks lit in the stone at his feet. In his stone and moss: no coloured glow.
// A round stone, inked, lit on its upper side.
// A chip of rock: six rough corners, inked, its top lit.
const BIT_COLS = ['#8f9a84', '#6d7664', '#7d8676'];
export function stoneBit(g, x, y, r, i, a = 1) {
  g.globalAlpha = a;
  g.beginPath();
  for (let k = 0; k < 6; k++) {
    const an = (k / 6) * Math.PI * 2 + i;
    const rr = r * (0.75 + 0.35 * (((i * 7 + k * 3) % 5) / 5));
    k ? g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.85) : g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.85);
  }
  g.closePath();
  g.fillStyle = BIT_COLS[i % 3];
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = 'rgba(160,170,140,.5)';
  g.fillRect(x - r * 0.5, y - r * 0.55, r * 0.8, r * 0.3);
  g.globalAlpha = 1;
}

export function drawLastStone(g, t, now, by) {
  if (!by) return;
  const u = clamp(t / LAST_RISE, 0, 1);
  // Dust turning slowly round his feet.
  for (let i = 0; i < 6; i++) {
    const a = now / 1100 + (i / 6) * Math.PI * 2;
    g.fillStyle = `rgba(120,118,98,${(0.13 * u).toFixed(3)})`;
    g.beginPath();
    g.ellipse(by.x + Math.cos(a) * 30, by.y - 6 + Math.sin(a) * 4, 22, 9, 0, 0, Math.PI * 2);
    g.fill();
  }
  runesOn(g, by, u, now);
  // Stones lifting off the slab round him and rising past him, smaller and fainter as they go.
  for (let i = 0; i < 12; i++) {
    const v = (now / 1900 + i / 12 + ((i * 0.618) % 1) * 0.3) % 1;
    const side = i % 2 ? 1 : -1;
    const x = by.x + side * (30 + 14 * ((i * 0.382) % 1) + v * 10 + Math.sin(i * 2.4 + now / 1000) * 4);
    stoneBit(g, x, by.y - 4 - v * 110, (2.6 + (i % 3)) * (1 - v * 0.5), i, u * Math.min(1, (1 - v) * 3));
  }
  // A slow ring of stones about his middle, the ones behind him hidden by him.
  for (let i = 0; i < 6; i++) {
    const a = now / 800 + (i / 6) * Math.PI * 2;
    if (Math.sin(a) < 0) continue;
    stoneBit(g, by.x + Math.cos(a) * 40, by.y - 16 + Math.sin(a) * 7, 3.4 + (i % 2), i + 1, u);
  }
}

export function drawGroveSlabs(g, gv, t, now) {
  const warn = t < GROVE_WARN ? t / GROVE_WARN : 0;
  const u = clamp((t - GROVE_WARN) / GROVE_MOVE, 0, 1);
  const flying = u > 0 && u < 1;
  const by = flying && positionOf(gv.o);
  const A = GROVE_FORMS[0];
  for (let i = 0; i < A.length; i++) {
    const at = slabAt(gv.f, gv.to, i, t);
    if (!at) continue;
    const from = GROVE_FORMS[gv.f][i];
    const to = GROVE_FORMS[gv.to][i];
    const goes = t < GROVE_END && from && (!to || to.x !== from.x || to.y !== from.y);
    const shake = goes && warn ? Math.sin(now / (to ? 26 : 16) + i * 1.7) * (to ? 1.2 : 2.4) * Math.min(1, warn * 1.5) : 0;
    const glide = flying && from && to;
    if (glide && by) {
      g.globalAlpha = Math.sin(Math.PI * u) * 0.5;
      g.strokeStyle = '#9dff8a';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(by.x, by.y - 64);
      g.quadraticCurveTo((by.x + at.x + at.w / 2) / 2, Math.min(by.y, at.y) - 70, at.x + at.w / 2, at.y + 6);
      g.stroke();
      g.globalAlpha = 1;
    }
    const home = A[i];
    g.save();
    g.translate(at.x + at.w / 2 + shake, at.y);
    if (glide) g.rotate(Math.sin(Math.PI * u) * Math.sign(to.x - from.x) * 0.035);
    stamp(g, groveSlab(home), -home.x - home.w / 2, -home.y);
    if (glide) {
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = `rgba(157,255,138,${(0.4 * Math.sin(Math.PI * u)).toFixed(3)})`;
      g.lineWidth = 2;
      g.beginPath();
      g.roundRect(-at.w / 2, -6, at.w, 18, 5);
      g.stroke();
      g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  if (t >= GROVE_END) return;
  // The marks: the true spot of every slab that moves or arrives, from the wind-up until it locks there.
  const show = warn ? Math.min(1, warn * 3) : 1 - u;
  g.save();
  g.strokeStyle = CREAM;
  g.lineWidth = 1.4;
  g.setLineDash([6, 5]);
  for (let i = 0; i < A.length; i++) {
    const from = GROVE_FORMS[gv.f][i];
    const to = GROVE_FORMS[gv.to][i];
    if (!to || (from && from.x === to.x && from.y === to.y)) continue;
    g.globalAlpha = show * (0.45 + 0.25 * Math.sin(now / 140 + i));
    g.beginPath();
    g.roundRect(to.x, to.y + 1, to.w, 20, 4);
    g.stroke();
  }
  g.restore();
}

function canopyClump(g, x, y, sway) {
  for (const [dx, dy, r, a, c] of [
    [-16, 2, 6, 0.4, 1],
    [14, 0, 6, -0.5, 1],
    [-6, 8, 6.5, 0.9, 0],
    [7, 9, 6, -0.9, 0],
    [0, 14, 5.5, 1.6, 2],
    [-11, 13, 5, 1.2, 2],
    [12, 14, 5, -1.3, 0],
  ]) leaf(g, x + dx + sway * (dy / 14), y + dy, r, a + sway * 0.05, MOSS[c]);
}

// His little ones. Coming: the canopy over each landing spot shakes, leaves pour out of it onto a cream ring (the bump's reach).
// Falling: curled up and spinning, with a shadow that grows. Landed: squashed flat, then up with a stretch. Then the waddle, a flattened one
// seeing stars, or one shot and spinning away.
export function drawLittle(g, b, x, cy, t) {
  const { y } = b;
  const ring = (a) => {
    for (const [color, width] of [
      [INK, 4],
      [CREAM, 1.8],
    ]) {
      g.globalAlpha = a;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.ellipse(x, y - 1, LITTLE_R, 5, 0, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  if (b.st === LITTLE.WAIT) {
    const u = clamp((b.t + 2 * LITTLE_GAP) / (LITTLE_WARN + 2 * LITTLE_GAP), 0, 1);
    const top = view.t + 26;
    canopyClump(g, x, top, Math.sin(t * (0.02 + u * 0.05) + b.id) * (1.5 + u * 4));
    g.globalAlpha = 0.4 + u * 0.6;
    for (let i = 0; i < 7; i++) {
      const q = (t * 0.0008 + i / 7 + b.id * 0.13) % 1;
      leaf(g, x + Math.sin(q * 9 + i) * 14, top + 14 + q * (y - top - 18), 3, q * 8 + i, LEAVES[i % LEAVES.length]);
    }
    g.globalAlpha = 1;
    ring(0.35 + u * 0.4 + Math.sin(t * (0.01 + u * 0.03)) * 0.15);
    return;
  }
  if (b.st === LITTLE.FALL) {
    const near = clamp(1 - (y - cy) / (y - LITTLE_FROM), 0, 1);
    ring(0.7);
    g.fillStyle = `rgba(10,8,6,${(0.15 + near * 0.35).toFixed(2)})`;
    g.beginPath();
    g.ellipse(x, y + 1, 8 + near * 9, 2 + near * 2, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(243,225,176,.4)';
    g.lineWidth = 2;
    g.beginPath();
    for (const dx of [-7, 0, 7]) {
      g.moveTo(x + dx, cy - 30);
      g.lineTo(x + dx, cy - 52 - Math.abs(dx));
    }
    g.stroke();
    g.save();
    g.translate(x, cy - 12);
    g.rotate(t * 0.02 * b.f);
    stamp(g, babySprite(0), 0, 12);
    g.restore();
    return;
  }
  g.save();
  if (b.st === LITTLE.FLOWN) {
    g.translate(x, cy - 14);
    g.rotate((t / 70) * b.f);
    stamp(g, babySprite(3), 0, 14);
  } else if (b.st === LITTLE.FLAT) {
    g.globalAlpha = clamp((LITTLE_FLAT - b.t) / 10, 0, 1);
    stamp(g, babySprite(2), x, y);
  } else if (b.st === LITTLE.UP) {
    const u = b.t / LITTLE_UP;
    const sy = u < 0.3 ? 0.55 + (u / 0.3) * 0.6 : 1.15 - ((u - 0.3) / 0.7) * 0.15;
    g.translate(x, y);
    g.scale(b.f * (2 - sy), sy);
    stamp(g, babySprite(0));
  } else {
    if (b.t > LITTLE_LIFE - 30 && Math.floor(t / 110) % 2) g.globalAlpha = 0.5;
    g.translate(x, y - Math.abs(Math.sin(t / 150 + b.id)) * 2.2);
    g.scale(b.f, 1);
    stamp(g, babySprite(Math.floor(x / 6) % 2));
  }
  g.restore();
}

// ---------- Rods' kit (Area 8): the flood, the swing, the gill nets. My looks, all of them: the grotto's black-green water, his steel line, hemp nets
// with cork floats and lead weights. ----------
const POOL = ['#6aa89c', '#1f5450', '#0b2624', '#030c0c'];
const POOL_RIM = '#bfe6dc';
const SUN = '#ffe2a0';
const GRIT = ['#8f9c96', '#5d6a66', '#3c4744'];
const HEMP = '#cdbf94';
// Where the water pours in while the flood comes. [x, width, from y]. Nov 28, the Fishery (fishery.js): out of the far wall's culvert (its lip
// seen at about y 300), the two drain mouths beside it, and the drain mouth in the right wall's headwall.
const ROOF_HOLES = [
  [480, 120, 300],
  [226, 22, 249],
  [734, 22, 249],
  [896, 30, 147],
];

// The flood's skin and deep (Dec 6): lit just under its surface, going dark down into it. Baked once.
let skinC = null;
function floodSkin() {
  if (skinC) return skinC;
  skinC = document.createElement('canvas');
  skinC.width = 4;
  skinC.height = 300;
  const k = skinC.getContext('2d');
  const gr = k.createLinearGradient(0, 0, 0, 300);
  gr.addColorStop(0, 'rgba(106,168,156,0.55)');
  gr.addColorStop(0.06, 'rgba(47,98,91,0.4)');
  gr.addColorStop(0.2, 'rgba(11,38,36,0)');
  gr.addColorStop(0.55, 'rgba(3,12,12,0.35)');
  gr.addColorStop(1, 'rgba(3,12,12,0.7)');
  k.fillStyle = gr;
  k.fillRect(0, 0, 4, 300);
  return skinC;
}
function upChevron(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(-Math.PI / 2);
  chevron(g, 0, 0, 1, a);
  g.restore();
}

// The Flood Tide. Coming: the roof holes run to streams, the pool trembles in rings, and a cream waterline crosses the whole cave at the exact height
// the water will reach, the band under it faintly lit, arrows rising off every floor that goes under. Then the water climbs up over the bottom row,
// churning and spraying where the streams land; it stands with the sun glinting on it; it drains; the floors it covered shine wet and drip.
// streams: false where the arena pours its own (the Fishery: fishery.js drawStreams, behind what stands in it).
export function drawFlood(g, fd, t, mix, streams = true) {
  const k = fd.t - 1 + mix;
  const level = floodLevel(fd, Math.min(k, FLOOD_END));
  const left = view.l - 40;
  const right = view.l + view.w + 40;
  const warn = clamp(k / FLOOD_WARN, 0, 1);
  const hold = FLOOD_WARN + FLOOD_RISE;
  const pour = k < FLOOD_WARN ? warn * warn : k < hold ? 1 : k < hold + FLOOD_HOLD ? 0.3 : 0;
  // Streams from the roof, each landing in a spray.
  if (pour > 0.02 && streams) {
    for (const [hx, w, from = view.t - 10] of ROOF_HOLES) {
      const bw = Math.max(3, w * 0.32 * pour);
      const x = hx + Math.sin(t * 0.004 + hx) * 1.5;
      if (level <= from) continue;
      g.globalAlpha = 0.25 + 0.5 * pour;
      g.fillStyle = POOL[1];
      g.fillRect(x - bw / 2 - 1, from, bw + 2, level - from);
      g.fillStyle = POOL[0];
      g.fillRect(x - bw / 2, from, bw, level - from);
      g.fillStyle = POOL_RIM;
      for (let y = from + ((t * 0.45 + hx) % 46); y < level; y += 46) g.fillRect(x - bw * 0.25, y, 1.6, 18);
      g.globalAlpha = 1;
      if (Math.random() < 0.35 * pour) burst(x, level - 2, 2, 3.2, [POOL_RIM, POOL[0], CREAM], 2.6, 20, 0.28);
    }
  }
  // The warning: rings trembling on the pool, the waterline, the band, arrows off the floors that go under.
  if (k < hold) {
    const fadeOut = k < FLOOD_WARN ? 1 : 1 - (k - FLOOD_WARN) / FLOOD_RISE;
    const pulse = (Math.sin(t * (0.006 + warn * 0.022)) + 1) / 2;
    g.strokeStyle = POOL_RIM;
    g.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const q = (t * (0.0009 + warn * 0.0016) + i / 6) % 1;
      g.globalAlpha = (1 - q) * warn * 0.6 * fadeOut;
      g.beginPath();
      g.ellipse(left + 60 + ((i * 173) % (right - left - 120)), FLOOD_FROM + 3, 8 + q * 46, 2 + q * 4, 0, 0, Math.PI * 2);
      g.stroke();
    }
    // Dec 6 (Adrian: revamp the water filling up): where it will come to, as a ghost of the water itself, not a dashed line: a faint
    // teal sheet up to it, its surface line rippling there, brighter as it nears.
    g.globalAlpha = (0.05 + 0.1 * warn) * (0.6 + 0.4 * pulse) * fadeOut;
    g.fillStyle = POOL[1];
    g.fillRect(left, fd.y, right - left, FLOOD_FROM - fd.y);
    const ghost = [];
    for (let x = left; x <= right + 12; x += 12) ghost.push([x, fd.y + Math.sin(x * 0.03 + t * 0.004) * 1.6 + Math.sin(x * 0.071 - t * 0.0027)]);
    waterRim(g, ghost, t, 1.8, (0.25 + 0.3 * warn) * fadeOut, 1.6, '#020a0a');
    waterRim(g, ghost, t, 0, (0.45 + 0.35 * warn + 0.2 * pulse) * fadeOut, 1.6, POOL_RIM);
    for (const pl of PLATFORMS) {
      // The Fishery's boats ride it up: no arrows off them.
      if (pl.y <= fd.y || pl.boat) continue;
      for (let cx = pl.x + 20; cx < pl.x + pl.w - 10; cx += 40) {
        const q = (t * (0.001 + warn * 0.002) + cx * 0.013) % 1;
        upChevron(g, cx, pl.y - 8 - q * 20, (0.25 + warn * 0.6) * Math.sin(q * Math.PI) * fadeOut);
      }
    }
    g.globalAlpha = 1;
  }
  // The water itself.
  if (level < FLOOD_FROM - 1) {
    const rising = k < hold;
    const draining = k > hold + FLOOD_HOLD;
    const amp = rising ? 4.5 : draining ? 2.6 : 1.6;
    const step = maxParticles < 300 ? 24 : 14;
    // Dec 6 (Adrian: revamp it): the basin's own water (the film's and the fight's standing water, art.js `theme.film`) carried up: long
    // swells and a fine chop, the floors under it seen dim through it, a lit skin just under the surface, the deep going dark, the surface's
    // dark thickness and its broken bright line, glints; churning foam along its line while it climbs and falls.
    const surf = (x) => level + (Math.sin(x * 0.012 - t * 0.0009) * 1.9 * (0.55 + 0.45 * Math.sin(x * 0.0041 + t * 0.00031)) + Math.sin(x * 0.03 + t * 0.004) * 1.2 + Math.sin(x * 0.071 - t * 0.0017) * 0.8) * (amp / 1.6) + Math.sin(x * 0.19 + t * 0.0061) * 0.3;
    const pts = [];
    for (let x = left; x <= right + step; x += step) pts.push([x, surf(x)]);
    g.beginPath();
    g.moveTo(left, H + 60);
    for (const [x, y] of pts) g.lineTo(x, y);
    g.lineTo(right + step, H + 60);
    g.closePath();
    g.globalAlpha = 0.78;
    g.fillStyle = POOL[2];
    g.fill();
    g.save();
    g.clip();
    g.globalAlpha = 1;
    g.drawImage(floodSkin(), left, level - 6, right - left, 300);
    // The basin's own surface line is under this water now: covered, so the flood shows one surface only.
    if (level < LAVA_Y - 12) {
      g.globalAlpha = 0.85;
      g.fillStyle = POOL[2];
      g.fillRect(left, LAVA_Y - 8, right - left, 16);
    }
    g.restore();
    waterRim(g, pts, t, 1.8, 0.4, 1.8, '#020a0a');
    waterRim(g, pts, t, 0, 0.95, 1.6, POOL_RIM);
    waterGlints(g, left, right - left, t, surf, rising ? 0.9 : 0.65, POOL_RIM, 1.2);
    // Foam heaping along its line while it climbs (and thinner as it goes back down), each puff swelling and bursting.
    if (rising || draining) {
      const n = maxParticles < 300 ? 18 : 34;
      g.fillStyle = '#e4f2ee';
      for (let i = 0; i < n; i++) {
        const per = 380 + ((i * 97) % 300);
        const u = ((t + i * 131) % per) / per;
        const x = left + ((i * 211.7) % (right - left));
        g.globalAlpha = Math.sin(u * Math.PI) * (rising ? 0.75 : 0.4);
        g.beginPath();
        g.ellipse(x, surf(x) - u * 3, 3 + u * (rising ? 9 : 5), 1.4 + u * 2.2, 0, 0, Math.PI * 2);
        g.fill();
      }
      if (rising && Math.random() < 0.5) burst(rand(left + 40, right - 40), level, 2, 3, [POOL_RIM, CREAM], 2.4, 18, 0.25);
    }
    g.globalAlpha = 1;
  }
  // After: the floors it covered shine wet, and drip off their edges.
  if (k > FLOOD_END) {
    const a = clamp(1 - (k - FLOOD_END) / FLOOD_AFTER, 0, 1);
    g.globalAlpha = a * 0.7;
    g.strokeStyle = POOL_RIM;
    g.lineWidth = 1.6;
    for (const pl of PLATFORMS) {
      if (pl.y <= fd.y) continue;
      g.beginPath();
      g.moveTo(pl.x + 4, pl.y + 1);
      g.lineTo(pl.x + pl.w - 4, pl.y + 1);
      g.stroke();
      if (Math.random() < 0.25 * a) bit(Math.random() < 0.5 ? pl.x + 3 : pl.x + pl.w - 3, pl.y + 6, 0, 1.5, POOL_RIM, 2, 24, 0.25);
    }
    g.globalAlpha = 1;
  }
}

// The Swing. The mark is his feet's whole path, dashed cream on an ink edge, with a soft band as wide as his body over it and arrows the way he'll
// come. The line flies up from his rod and bites the roof right over you; he's hauled up on it and hangs; then he comes down the arc, streaks behind him.
export function drawSwing(g, sw, t, mix, by) {
  const k = sw.t - 1 + mix;
  const bite = { x: sw.cx, y: SWING_ROOF };
  const span = Math.abs(sw.a);
  const end = SWING_WARN + SWING_TIME;
  const show = k < SWING_WARN ? clamp((k - SWING_CAST * 0.5) / 8, 0, 1) : clamp(1 - (k - SWING_WARN) / SWING_TIME, 0, 1);
  if (show > 0) {
    const pulse = (Math.sin(t * 0.02) + 1) / 2;
    g.globalAlpha = (0.08 + 0.06 * pulse) * show;
    g.strokeStyle = CREAM;
    g.lineWidth = PH;
    g.beginPath();
    g.arc(bite.x, bite.y, sw.r - PH / 2, Math.PI / 2 - span, Math.PI / 2 + span);
    g.stroke();
    g.setLineDash([10, 7]);
    g.lineDashOffset = sw.f * t * 0.05;
    for (const [color, width] of [
      [INK, 4.5],
      [CREAM, 2],
    ]) {
      g.globalAlpha = (0.5 + 0.35 * pulse) * show;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.arc(bite.x, bite.y, sw.r, Math.PI / 2 - span, Math.PI / 2 + span);
      g.stroke();
    }
    g.setLineDash([]);
    g.lineDashOffset = 0;
    for (let i = 1; i < 6; i++) {
      const a = sw.a * (1 - (i * 2) / 6);
      const at = swingAt(sw, a);
      g.save();
      g.translate(at.x, at.y - PH / 2);
      g.rotate(Math.atan2(-Math.sin(a) * sw.f, Math.cos(a) * sw.f));
      chevron(g, 0, 0, 1, (0.35 + 0.4 * Math.sin(t * 0.012 - i)) * show);
      g.restore();
    }
    g.globalAlpha = 1;
  }
  if (!by) return;
  const gr = by.hero === ANGLER ? swingGrip() : [8, -26];
  const hand = { x: by.x + (by.f || 1) * gr[0], y: by.y + gr[1] };
  // The line: flying up, then taut to the roof.
  const u = clamp(k / SWING_CAST, 0, 1);
  const tip = { x: hand.x + (bite.x - hand.x) * u, y: hand.y + (bite.y - hand.y) * u };
  for (const [color, width] of [
    [INK, 3.5],
    ['#dfe6ee', 1.5],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(hand.x, hand.y);
    g.lineTo(tip.x, tip.y);
    g.stroke();
  }
  drawHook(g, { f: sw.f }, tip.x, tip.y + (u < 1 ? 0 : 2));
  // Coming down: speed streaks along the arc behind him, strongest at the bottom.
  if (k > SWING_WARN && k < end) {
    const q = (k - SWING_WARN) / SWING_TIME;
    const a = sw.a * Math.cos(Math.PI * q);
    const fast = Math.sin(Math.PI * q);
    const phi = Math.PI / 2 - a;
    const back = sw.f * 0.28 * fast;
    g.lineCap = 'round';
    for (const [dr, w, al] of [
      [-PH * 0.25, 5, 0.32],
      [-PH * 0.6, 3, 0.22],
      [-PH * 0.9, 2, 0.14],
    ]) {
      g.globalAlpha = al * fast;
      g.strokeStyle = CREAM;
      g.lineWidth = w;
      g.beginPath();
      g.arc(bite.x, bite.y, sw.r + dr, Math.min(phi, phi + back), Math.max(phi, phi + back));
      g.stroke();
    }
    g.lineCap = 'butt';
    g.globalAlpha = 1;
    if (Math.random() < fast * 0.5) bit(by.x - sw.f * 10, by.y - rand(4, PH), -sw.f * rand(1, 3), rand(-1, 1), CREAM, rand(2, 3.5), 12, 0);
  }
}

// One gill net: hung from two lines (into the roof's dark, or the underside of the floor above), a float line of cork along the top, square hemp
// mesh, lead weights at the foot. Coming: the bundle flies from his hand turning, over a cream frame at its exact size. It drops open, sways,
// bellies round whoever it catches, and slides away at the end.
export function drawGill(g, n, t, mix, by) {
  const k = n.t - 1 + mix;
  const half = GILL_W / 2;
  const anchor = n.top > n.y - GILL_TALL ? n.top - 6 : view.t - 10;
  if (k < GILL_WARN) {
    const pulse = (Math.sin(t * 0.02) + 1) / 2;
    g.setLineDash([6, 5]);
    for (const [color, width] of [
      [INK, 4],
      [CREAM, 1.8],
    ]) {
      g.globalAlpha = 0.45 + 0.35 * pulse;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.strokeRect(n.x - half, n.top, GILL_W, n.bot - n.top);
    }
    g.setLineDash([]);
    g.globalAlpha = 0.25;
    g.fillStyle = CREAM;
    g.fillRect(n.x - half, n.top, GILL_W, n.bot - n.top);
    g.globalAlpha = 1;
    if (by && k >= 0) {
      const u = k / GILL_WARN;
      const sx = by.x + (by.f || 1) * 10;
      const sy = by.y - 30;
      const x = sx + (n.x - sx) * u;
      const y = sy + (n.top + 20 - sy) * u - Math.sin(u * Math.PI) * 90;
      g.save();
      g.translate(x, y);
      netShape(g, 9 + u * 5, t * 0.02);
      g.restore();
    }
    return;
  }
  const age = k - GILL_WARN;
  const open = 1 - (1 - clamp(age / 7, 0, 1)) ** 3;
  const left = n.c >= 0 ? Infinity : GILL_WARN + GILL_LIFE - k;
  const fade = clamp(left / 12, 0, 1);
  const slide = (1 - fade) * 30;
  const top = n.top + slide;
  const bot = top + (n.bot - n.top) * open;
  const sway = Math.sin(t * 0.0022 + n.id) * 3 + (age < 14 ? Math.sin(age * 0.8) * (14 - age) * 0.5 : 0);
  const caught = n.c >= 0;
  const hy = n.hy - PH / 2;
  // Where a point of the mesh hangs: u across, v down. It swings at the foot and bellies round a catch.
  const at = (u, v) => {
    const y = top + v * (bot - top);
    const belly = caught ? Math.exp(-(((y - hy) / 22) ** 2)) * 9 : 0;
    return [n.x - half + u * GILL_W + sway * v * v + (u - 0.5) * 2 * belly, y];
  };
  g.globalAlpha = fade;
  // The two lines it hangs from.
  for (const [color, width] of [
    [INK, 3],
    [HEMP, 1.3],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(n.x - half - 4, anchor);
    g.lineTo(n.x - half, top);
    g.moveTo(n.x + half + 4, anchor);
    g.lineTo(n.x + half, top);
    g.stroke();
  }
  const rows = Math.max(3, Math.round((bot - top) / 11));
  const strand = (pts) => {
    g.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i]);
  };
  for (const [color, width] of [
    [INK, 2.4],
    [HEMP, 1],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (let c = 0; c <= 4; c++) strand(Array.from({ length: rows + 1 }, (_, r) => at(c / 4, r / rows)));
    for (let r = 1; r <= rows; r++) strand(Array.from({ length: 5 }, (_, c) => at(c / 4, r / rows)));
    g.stroke();
  }
  // The float line and its corks.
  for (const [color, width] of [
    [INK, 4.5],
    [HEMP, 2],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(n.x - half - 3, top);
    g.lineTo(n.x + half + 3, top);
    g.stroke();
  }
  for (const u of [0.1, 0.5, 0.9]) outlined(g, '#c8964e', () => g.ellipse(n.x - half + u * GILL_W, top, 4.5, 3.2, 0, 0, Math.PI * 2), 1.5);
  // Lead weights at the foot, once it has dropped open.
  if (open > 0.6) {
    for (const u of [0, 0.5, 1]) {
      const [x, y] = at(u, 1);
      outlined(g, '#5d6468', () => g.roundRect(x - 3, y - 1, 6, 5, 1.5), 1.4);
    }
  }
  g.globalAlpha = 1;
  if (Math.random() < 0.03) bit(at(Math.random(), 1)[0], bot + 3, 0, 1.2, POOL_RIM, 1.8, 26, 0.2);
}

// ---------- Shade's kit (Area 11). All of the look is mine, unconfirmed. ----------
const PALE = '#dfe6e2';
let lastCloth = 0;
const VEIL_CLOTH = '#b4bbb6';
const HOLE = 130;

// Black everywhere but a little light around (cx, cy). Shade's entrance uses it, and so does her Snuff. The hole is baked once.
const holeSprite = () =>
  sprite('hushhole', [-HOLE, -HOLE, HOLE * 2, HOLE * 2], (g) => {
    const d = g.createRadialGradient(0, 0, 18, 0, 0, HOLE - 2);
    d.addColorStop(0, 'rgba(1,2,3,0)');
    d.addColorStop(0.55, 'rgba(1,2,3,.72)');
    d.addColorStop(1, 'rgba(1,2,3,1)');
    g.fillStyle = d;
    g.fillRect(-HOLE, -HOLE, HOLE * 2, HOLE * 2);
  });

export function darkness(g, a, cx, cy) {
  if (a <= 0.003) return;
  g.globalAlpha = a;
  g.fillStyle = '#010203';
  const [L, T, R, B] = [-700, -500, 1700, 1100];
  g.fillRect(L, T, R - L, cy - HOLE - T);
  g.fillRect(L, cy + HOLE, R - L, B - cy - HOLE);
  g.fillRect(L, cy - HOLE, cx - HOLE - L, HOLE * 2);
  g.fillRect(cx + HOLE, cy - HOLE, R - cx - HOLE, HOLE * 2);
  stamp(g, holeSprite(), cx, cy);
  g.globalAlpha = 1;
}

// Behind You: her smoke-curl on the floor behind you, cold mist lifting off it. The ring is exactly where feet get thrown, the dashed box how high.
export function drawLurk(g, lk, t, mix) {
  const u = clamp((lk.t - 1 + mix) / LURK_WARN, 0, 1);
  const { x, y } = lk;
  const pulse = (Math.sin(t * (0.01 + u * 0.03)) + 1) / 2;
  for (const [color, width] of [
    [INK, 4.5],
    [CREAM, 2],
  ]) {
    g.globalAlpha = 0.5 + u * 0.3 + pulse * 0.2;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.ellipse(x, y - 1, LURK_R, 5, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.globalAlpha = (0.12 + u * 0.25) * (0.6 + pulse * 0.4);
  g.setLineDash([5, 5]);
  g.strokeStyle = CREAM;
  g.lineWidth = 2;
  g.strokeRect(x - LURK_R, y - LURK_UP, LURK_R * 2, LURK_UP);
  g.setLineDash([]);
  // The curl itself, painted on the rock, winding tighter as it comes.
  const turns = Math.PI * (1.2 + u * 1.8);
  for (const [color, width] of [
    [INK, 4],
    [PALE, 1.8],
  ]) {
    g.globalAlpha = 0.45 + u * 0.5;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (let a = 0; a <= turns; a += 0.25) {
      const r = 2 + a * 3.4;
      const px = x + Math.cos(a + lk.f) * r;
      const py = y - 1 + Math.sin(a + lk.f) * r * 0.22;
      if (a === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.stroke();
  }
  // Cold mist lifting, faster as she comes.
  g.fillStyle = PALE;
  for (let i = 0; i < 6; i++) {
    const q = (t * 0.0012 * (1 + u * 1.5) + i / 6) % 1;
    g.globalAlpha = (1 - q) * (0.12 + u * 0.3);
    g.beginPath();
    g.arc(x + (i - 2.5) * LURK_R * 0.3 + Math.sin(q * 6 + i) * 4, y - 4 - q * (26 + u * 34), 3 + q * 6, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;
}

// A veil: the cream frame of its exact size while it's coming, then torn grey cloth from the roof to the floor, swaying at its ragged foot.
// Drawn over the fighters, so whoever stands in one is hard to see.
export function drawVeil(g, v, t, mix) {
  const k = v.t - 1 + mix;
  const half = VEIL_W / 2;
  const top = view.t - 10;
  if (k < 0) return;
  if (k < VEIL_WARN) {
    const pulse = (Math.sin(t * 0.02) + 1) / 2;
    g.setLineDash([6, 5]);
    for (const [color, width] of [
      [INK, 4],
      [CREAM, 1.8],
    ]) {
      g.globalAlpha = 0.45 + 0.35 * pulse;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.strokeRect(v.x - half, top, VEIL_W, v.bot - top);
    }
    g.setLineDash([]);
    g.globalAlpha = 0.18;
    g.fillStyle = CREAM;
    g.fillRect(v.x - half, top, VEIL_W, v.bot - top);
    g.globalAlpha = 1;
    return;
  }
  const age = k - VEIL_WARN;
  const drop = 1 - (1 - clamp(age / 6, 0, 1)) ** 3;
  const fade = clamp((VEIL_WARN + VEIL_LIFE - k) / 12, 0, 1);
  const y0 = top + (1 - fade) * 40;
  const y1 = y0 + (v.bot - top) * drop;
  const sway = Math.sin(t * 0.0018 + v.id) * 3 + (age < 14 ? Math.sin(age * 0.9) * (14 - age) * 0.6 : 0);
  const n = 6;
  const side = (s, i) => v.x + s * half + sway * (i / n) ** 2 + Math.sin(i * 2.1 + v.id + s) * 1.5;
  g.beginPath();
  g.moveTo(v.x - half, y0);
  g.lineTo(v.x + half, y0);
  for (let i = 1; i <= n; i++) g.lineTo(side(1, i), y0 + ((y1 - y0) * i) / n);
  for (let j = 1; j < 4; j++) g.lineTo(v.x + half - (j * VEIL_W) / 4 + sway, y1 - (j % 2 ? 8 : 2) - ((v.id * 7 + j * 13) % 5));
  for (let i = n; i >= 1; i--) g.lineTo(side(-1, i), y0 + ((y1 - y0) * i) / n);
  g.closePath();
  g.globalAlpha = fade * 0.8;
  g.fillStyle = VEIL_CLOTH;
  g.fill();
  g.globalAlpha = fade;
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.stroke();
  // Two folds.
  g.globalAlpha = fade * 0.4;
  g.strokeStyle = '#737b78';
  g.lineWidth = 1.4;
  g.beginPath();
  for (const dx of [-4, 5]) {
    g.moveTo(v.x + dx, y0);
    g.lineTo(v.x + dx + sway * 0.8, y1 - 10);
  }
  g.stroke();
  g.globalAlpha = 1;
}

// Snuff: how lit candle i is k steps in. They gutter and lean, go out together, and come back one after another.
function snuffLit(k, i) {
  if (k < SNUFF_WARN) return 1 - (0.5 * k) / SNUFF_WARN - 0.2 * Math.abs(Math.sin(k * 0.7 + i * 1.3)) * (k / SNUFF_WARN);
  const back = k - SNUFF_WARN - SNUFF_DARK;
  return back < 0 ? 0 : clamp((back - (i * (SNUFF_LIGHT - 4)) / HUSH_CANDLES.length) / 4, 0, 1);
}
let candlesHeld = false;
// Every frame: the Hush's candles follow her Snuff while one is out, and are handed back after.
export function snuffCandles(d, mix) {
  if (!d) {
    if (candlesHeld) setCandles(null);
    candlesHeld = false;
    return;
  }
  const k = d.t - 1 + mix;
  candlesHeld = true;
  setCandles((i) => snuffLit(k, i));
}

// Over everything: the dark with a little light around you, then the eyes of everyone it can't hide, then the shots.
export function drawSnuff(g, d, mix, b, a, myId) {
  const k = d.t - 1 + mix;
  const dark = k < SNUFF_WARN ? 0.3 * (k / SNUFF_WARN) : 0.9 * (1 - clamp((k - SNUFF_WARN - SNUFF_DARK) / SNUFF_LIGHT, 0, 1));
  const me = positionOf(myId);
  if (!me || dark <= 0.01) return;
  darkness(g, dark, me.x, me.y - 22);
  g.globalAlpha = dark;
  for (const p of b.p) {
    const at = positionOf(p.id);
    if (p.id === myId || !at || p.lives <= 0 || p.hero === null || (p.iv > 0 && !(p.wu > 0))) continue;
    const ex = at.x + (at.f || 1) * 2;
    const ey = at.y - 44;
    g.fillStyle = PALE;
    g.globalAlpha = dark * 0.25;
    g.beginPath();
    g.arc(ex, ey, 8, 0, Math.PI * 2);
    g.fill();
    g.globalAlpha = dark;
    g.fillStyle = '#eef6f0';
    g.beginPath();
    g.arc(ex - 4, ey, 1.7, 0, Math.PI * 2);
    g.arc(ex + 4, ey, 1.7, 0, Math.PI * 2);
    g.fill();
  }
  // The shots, as streaks of light.
  g.strokeStyle = CREAM;
  g.lineWidth = 2;
  g.beginPath();
  for (const nb of b.u) {
    const na = a.u.find((o) => o.id === nb.id);
    const x = na ? na.x + (nb.x - na.x) * mix : nb.x;
    g.moveTo(x, nb.y);
    g.lineTo(x - Math.sign(nb.vx) * 14, nb.y);
  }
  g.stroke();
  g.globalAlpha = 1;
}

// ---------- Dusk's Ink Tide (Dec 14 revamp, Adrian's calls: "go dark, black, ink"; one wave, the air one, its underside not flat so it
// reads right mid-air and on the floor; no ink on the hit enemy's eyes; the slashed eye in place of BLINDED; a brush stroke as the cast).
// The shapes, sizes and timings are mine, from the mockup he passed (Dec 13). No gradients made per frame; the ink is flat black with
// cream streaks and rims painted over it.
const DINK = '#050506';
const DCREAM = '236,230,218';
const hashD = (a, b = 0) => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const easeD = (v) => 1 - (1 - clamp(v, 0, 1)) ** 3;
const smD = (v) => {
  v = clamp(v, 0, 1);
  return v * v * (3 - 2 * v);
};
// A ragged blob round (x, y), as a path.
function inkBlob(g, x, y, rx, ry, seed) {
  g.beginPath();
  const n = 24;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU2;
    const k = 1 + 0.16 * (hashD(i % n, seed) - 0.5) + 0.08 * Math.sin(a * 3 + seed);
    if (i) g.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
    else g.moveTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k);
  }
  g.closePath();
}
// The nearest floor at or below y under x (PLATFORMS only), Infinity off every edge.
function floorBelow(x, y) {
  let best = Infinity;
  for (const pl of PLATFORMS) if (x >= pl.x && x <= pl.x + pl.w && pl.y >= y - 1 && pl.y < best) best = pl.y;
  return best;
}

// The wave's outline, facing right from its front x = 0, its base at y = 0 (positive down). Where its underside runs, from the front (s 0)
// back to its tail (s 1): it hangs below the base at the front and lifts toward the tail, drooping in soft lobes, never flat.
const underAt = (H, L, s, t) => [lerp(-4, -L, s), lerp(H * 0.08, -H * 0.2, s ** 1.5) + Math.sin(s * Math.PI) * H * 0.06 + Math.sin(s * 9 + t * 0.005) * 1.2];
const faceAt = (y, t) => Math.sin(y * 0.045 + t * 0.01) * 4 + Math.sin(y * 0.11 - t * 0.017) * 1.8;
function waveOutline(g, x, H, t, L) {
  const tail = underAt(H, L, 1, t);
  g.moveTo(x + tail[0], tail[1]);
  // The back, sweeping up to the crest; the crest curling over ahead and tucking under; the face down to the front.
  g.bezierCurveTo(x - L * 0.6, -H * 0.36, x - L * 0.45 + Math.sin(t * 0.006) * 3, -H * 0.72, x - 20, -H * 0.97);
  g.quadraticCurveTo(x - 6, -H * 1.04, x + 10, -H * 0.98);
  g.bezierCurveTo(x + 22, -H * 0.93, x + 22, -H * 0.8, x + 12, -H * 0.8);
  g.quadraticCurveTo(x + 6, -H * 0.8, x + 7, -H * 0.86);
  g.quadraticCurveTo(x + 3, -H * 0.8, x + 2 + faceAt(-H * 0.78, t), -H * 0.74);
  for (let i = 1; i <= 8; i++) {
    const y = lerp(-H * 0.74, -H * 0.24, i / 8);
    g.lineTo(x + faceAt(y, t) + (i / 8) * 6, y);
  }
  // The front rolls under itself.
  const f0 = underAt(H, L, 0, t);
  g.bezierCurveTo(x + 9, -H * 0.12, x + 6, H * 0.06, x + f0[0], f0[1]);
  const n = 8;
  let prev = f0;
  for (let i = 1; i <= n; i++) {
    const p = underAt(H, L, i / n, t);
    const droop = (2 + 4 * hashD(i, 11)) * (1 - (i / n) * 0.6);
    g.quadraticCurveTo(x + (prev[0] + p[0]) / 2, (prev[1] + p[1]) / 2 + droop, x + p[0], p[1]);
    prev = p;
  }
  g.closePath();
}

// When each wave was first drawn (by id), so it grows smoothly between the 30 steps a second it moves on.
const waveBorn = new Map();
const WAVE_H = 140;
const STEP_MS = 1000 / STEPS_PER_SEC;
// A breaking wall of black ink rolling sideways at the height she cast from: three thinner veils trailing behind, dry-brush streaks up
// its back, a sheen on the curl, a wet rim down the face broken like a brush running dry, drops flung off the crest, drips hanging under
// it and ink raining from it to the floor below, spotting where it lands.
export function drawWave(g, w, x, t) {
  const dir = Math.sign(w.vx) || 1;
  if (!waveBorn.has(w.id)) {
    if (waveBorn.size > 40) waveBorn.clear();
    waveBorn.set(w.id, { at: t - (WAVE_LIFE - w.t) * STEP_MS, rain: 0 });
  }
  const born = waveBorn.get(w.id);
  const age = t - born.at;
  const u = easeD(age / 260);
  const H = WAVE_H * u + 6;
  const L = 44 + 40 * u;
  const fade = Math.min(1, w.t / 10) * smD(age / 110);
  // Its base: a little above the caster's feet (w.y is her middle), so the front's roll just meets a floor she stood on.
  const base = w.y + 12;
  g.save();
  g.globalAlpha = fade;
  g.translate(x, base);
  g.scale(dir, 1);
  for (const [back, hk, al] of [[66, 0.46, 0.08], [42, 0.66, 0.16], [20, 0.84, 0.3]]) {
    g.fillStyle = `rgba(5,5,6,${al})`;
    g.beginPath();
    waveOutline(g, -back, H * hk, t + back * 40, L);
    g.fill();
  }
  g.fillStyle = DINK;
  g.beginPath();
  waveOutline(g, 0, H, t, L);
  g.fill();
  g.save();
  g.clip();
  g.lineCap = 'round';
  for (let k = 0; k < 18; k++) {
    const x0 = -L * (0.35 + 0.6 * hashD(k, 2)) + ((t * 0.03 + k * 7) % 14);
    const x1 = -26 + hashD(k, 6) * 26;
    const y1 = -H * (0.45 + 0.5 * hashD(k, 5));
    g.strokeStyle = `rgba(${DCREAM},${0.03 + 0.07 * hashD(k, 7)})`;
    g.lineWidth = 0.4 + hashD(k, 1) * 1.2;
    g.beginPath();
    g.moveTo(x0, 2);
    g.quadraticCurveTo(x0 + (x1 - x0) * 0.2, y1 * 0.55, x1, y1);
    g.stroke();
  }
  g.strokeStyle = `rgba(${DCREAM},.32)`;
  g.lineWidth = 1.1;
  g.beginPath();
  g.moveTo(-24, -H * 0.94);
  g.quadraticCurveTo(-6, -H * 1.02, 10, -H * 0.955);
  g.stroke();
  g.restore();
  g.strokeStyle = `rgba(${DCREAM},.26)`;
  g.lineWidth = 0.9;
  g.setLineDash([12, 5, 3, 8]);
  g.lineDashOffset = -t * 0.05;
  g.beginPath();
  for (let i = 1; i <= 9; i++) {
    const y = -H * 0.74 * (1 - i / 10);
    g.lineTo(faceAt(y, t) + (i / 10) * 7 - 2.4, y);
  }
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = DINK;
  // Drips hanging off the underside.
  for (let k = 0; k < 7; k++) {
    const [px, py] = underAt(H, L, ((k + 0.3 + 0.4 * hashD(k, 8)) / 7) * 0.8, t);
    const len = (1 + 9 * hashD(k, 3) ** 2) * u * (0.7 + 0.3 * Math.sin(t * 0.006 + k * 2));
    g.fillRect(px - 0.9, py - 1, 1.8, len + 2);
    g.beginPath();
    g.arc(px, py + 1 + len, 1.3, 0, TAU2);
    g.fill();
  }
  // Drops flung off the crest.
  for (let k = 0; k < 12; k++) {
    const from = (k * 97) % 900;
    if (age < from || u < 0.6) continue;
    const sec = ((((age - from) % 520) + 520) % 520) / 1000;
    const px = 18 + 110 * (0.6 + hashD(k, 3)) * sec;
    const py = -H * 0.88 - 50 * hashD(k, 5) * sec + 340 * sec * sec;
    if (py > 0) continue;
    g.beginPath();
    g.arc(px, py, 0.7 + hashD(k, 6) * 1.2, 0, TAU2);
    g.fill();
  }
  g.restore();
  // Rain: a drop lets go of the underside every 70 ms or so once it has grown, falling to whatever floor is below.
  if (u > 0.5 && w.t > 6 && t - born.rain > 70) {
    born.rain = t;
    const s = Math.random() * 0.8;
    const [ux, uy] = underAt(H, L, s, t);
    inkDrop(x + dir * ux, base + uy + 4);
  }
}
// One drop of the wave's rain: a teardrop falling, a small splash where it lands, a spot drying there.
function inkDrop(x, y) {
  const fl = floorBelow(x, y);
  const r = 0.8 + Math.random() * 0.6;
  // Its fall, in ms, at 120 px/s off the wave and 520 px/s² down.
  const land = fl === Infinity ? 1400 : ((-120 + Math.sqrt(120 * 120 + 4 * 260 * (fl - y))) / 520) * 1000;
  const dur = land + 1500;
  effect(dur, (g, p) => {
    const ms = p * dur;
    g.fillStyle = DINK;
    if (ms < land) {
      const sec = ms / 1000;
      const py = y + 120 * sec + 260 * sec * sec;
      g.beginPath();
      g.moveTo(x, py - r * 2.2);
      g.quadraticCurveTo(x + r * 1.3, py, x, py + r);
      g.quadraticCurveTo(x - r * 1.3, py, x, py - r * 2.2);
      g.fill();
      return;
    }
    if (fl === Infinity) return;
    const after = ms - land;
    g.globalAlpha = 0.8 * (1 - smD((after - 400) / 1100));
    g.beginPath();
    g.ellipse(x, fl - 0.4, (1.6 + r) * (after < 90 ? 1.5 : 1), 0.7, 0, 0, TAU2);
    g.fill();
    g.globalAlpha = 1;
  });
}

// The brush stroke she paints in the air as she casts (casts.js: the brush comes off her back, sweeps from up behind her to out in
// front between 50 and 190 ms): a tapered ribbon, thick in the middle, splitting into dry bristle lines at its end, cream dry-brush
// streaks through it; then, as the wave takes it, it runs in drips and fades. It hangs where she painted it. x, feet: where she stood.
function inkStroke(x, feet, f) {
  const S0 = 50;
  const S1 = 190;
  const N = 24;
  // The brush's tip, about her shoulder: from up behind her head round to out in front, a little below the shoulder.
  const sh = [x + f * 1, feet - 31];
  const tip = (k) => {
    const th = lerp(-1.55, 0.55, smD(k));
    return [sh[0] + f * 37 * Math.cos(th), sh[1] + 37 * Math.sin(th)];
  };
  effect(460, (g, p) => {
    const ms = p * 460;
    if (ms < S0) return;
    const done = clamp((ms - S0) / (S1 - S0), 0, 1);
    const fade = 1 - smD((ms - S1) / 260);
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push(tip((i / N) * done));
    const side = (i, k) => {
      const q = pts[Math.min(N, i + 1)];
      const o = pts[Math.max(0, i - 1)];
      const dx = q[0] - o[0];
      const dy = q[1] - o[1];
      const l = Math.hypot(dx, dy) || 1;
      const w = 0.6 + 4.2 * Math.sin(Math.PI * Math.min(1, (i / N) * done * 1.15)) ** 0.6;
      return [pts[i][0] - (dy / l) * w * k, pts[i][1] + (dx / l) * w * k];
    };
    g.save();
    g.globalAlpha = fade;
    g.fillStyle = DINK;
    const cut = Math.round(N * 0.8);
    g.beginPath();
    for (let i = 0; i <= cut; i++) {
      const s = side(i, 1);
      if (i) g.lineTo(s[0], s[1]);
      else g.moveTo(s[0], s[1]);
    }
    for (let i = cut; i >= 0; i--) {
      const s = side(i, -1);
      g.lineTo(s[0], s[1]);
    }
    g.closePath();
    g.fill();
    g.strokeStyle = DINK;
    g.lineCap = 'round';
    for (let b = 0; b < 5; b++) {
      const k = (b / 4) * 2 - 1;
      g.lineWidth = 1.3 - Math.abs(k) * 0.5;
      g.beginPath();
      const last = N - Math.round(hashD(b, 3) * 3);
      for (let i = cut - 1; i <= last; i++) {
        const s = side(i, k * 0.8);
        if (i === cut - 1) g.moveTo(s[0], s[1]);
        else g.lineTo(s[0], s[1]);
      }
      g.stroke();
    }
    g.lineWidth = 0.45;
    for (let b = 0; b < 4; b++) {
      g.strokeStyle = `rgba(${DCREAM},${0.06 + 0.06 * hashD(b, 5)})`;
      g.beginPath();
      const k = -0.6 + b * 0.35;
      const i0 = Math.round(N * (0.1 + 0.3 * hashD(b, 6)));
      for (let i = i0; i <= Math.min(cut, i0 + 12); i++) {
        const s = side(i, k);
        if (i === i0) g.moveTo(s[0], s[1]);
        else g.lineTo(s[0], s[1]);
      }
      g.stroke();
    }
    if (ms > S1) {
      g.fillStyle = DINK;
      for (let k = 0; k < 5; k++) {
        const s = side(Math.round(N * (0.25 + k * 0.12)), 1);
        const len = 5 * smD((ms - S1) / 200) * (0.5 + hashD(k, 9));
        g.fillRect(s[0] - 0.7, s[1], 1.4, len);
        g.beginPath();
        g.arc(s[0], s[1] + len, 1, 0, TAU2);
        g.fill();
      }
    }
    g.restore();
  });
}

// Blinded (what the blinded player sees): ink bleeding in from the screen's edges, a ragged hole left round you about as wide as the old
// dark's clear circle, blots blooming on its rim each on its own time and runs creeping down from the top, then it all draws back. The
// ink is painted at a quarter size and scaled up, so its edges come out soft without a gradient. left/total: steps.
let blindLayer = null;
let blindAt = 0;
let blindLeft = 0;
export function drawBlindness(g, x, y, left, total) {
  const now = performance.now();
  const spent = (total - left) * STEP_MS;
  if (left > blindLeft || Math.abs(now - blindAt - spent) > 120) blindAt = now - spent;
  blindLeft = left;
  const b = now - blindAt;
  const k = easeD(b / 520) * (1 - smD((b - total * STEP_MS + 420) / 420));
  if (k <= 0.005) return;
  const q = 0.25;
  const W0 = view.w + 80;
  const H0 = view.h + 80;
  const L0 = view.l - 40;
  const T0 = view.t - 40;
  const lw = Math.ceil(W0 * q);
  const lh = Math.ceil(H0 * q);
  if (!blindLayer) blindLayer = document.createElement('canvas');
  if (blindLayer.width !== lw || blindLayer.height !== lh) {
    blindLayer.width = lw;
    blindLayer.height = lh;
  }
  const e = blindLayer.getContext('2d');
  e.setTransform(1, 0, 0, 1, 0, 0);
  e.clearRect(0, 0, lw, lh);
  e.setTransform(q, 0, 0, q, -L0 * q, -T0 * q);
  const cx = x;
  const cy = y - 18;
  const far = Math.hypot(W0, H0) * 0.75;
  const R = lerp(far, 70, k);
  const rAt = (a) => R * (1 + 0.06 * Math.sin(a * 5 + b * 0.0011) + 0.04 * Math.sin(a * 11 - b * 0.0017) + 0.025 * Math.sin(a * 23 + 2));
  e.fillStyle = DINK;
  e.beginPath();
  e.rect(L0, T0, W0, H0);
  const n = 96;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU2;
    const r = rAt(a);
    if (i) e.lineTo(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r);
    else e.moveTo(cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r);
  }
  e.closePath();
  e.fill('evenodd');
  const out = smD((b - total * STEP_MS + 420) / 420);
  for (let j = 0; j < 11; j++) {
    const a = hashD(j, 1) * TAU2;
    const grow = easeD((b - 150 - hashD(j, 2) * 1100) / 1000) * (1 - out);
    if (grow <= 0) continue;
    const r = rAt(a) * 1.02;
    const br = R * (0.1 + 0.16 * hashD(j, 3)) * grow;
    inkBlob(e, cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r, br * 1.2, br, j * 3);
    e.fill();
    const r2 = r - br * 1.3;
    inkBlob(e, cx + Math.cos(a + 0.08) * r2 * 1.3, cy + Math.sin(a + 0.08) * r2, br * 0.38, br * 0.34, j * 5);
    e.fill();
  }
  for (let j = 0; j < 5; j++) {
    const age = b - (500 + j * 430);
    if (age < 0 || age > 1400) continue;
    const a = -Math.PI / 2 + (hashD(j, 6) - 0.5) * 1.5;
    const r0 = rAt(a) * 0.98;
    const x0 = cx + Math.cos(a) * r0 * 1.3;
    const y0 = cy + Math.sin(a) * r0;
    const len = easeD(age / 1000) * 30 * (0.6 + hashD(j, 7) * 0.6);
    e.globalAlpha = 1 - smD((age - 1000) / 400);
    e.fillRect(x0 - 1.2, y0 - 4, 2.4, len + 4);
    e.beginPath();
    e.arc(x0, y0 + len, 2.2, 0, TAU2);
    e.fill();
    e.globalAlpha = 1;
  }
  // A soft dark ring inside the rim (the layer stamped a little smaller, fainter), then the ink itself.
  g.save();
  g.imageSmoothingEnabled = true;
  for (const [sc, a] of [[0.94, 0.14], [0.965, 0.2], [0.985, 0.3], [1, 0.97]]) {
    g.globalAlpha = a;
    g.translate(cx * (1 - sc), cy * (1 - sc));
    g.scale(sc, sc);
    g.drawImage(blindLayer, L0, T0, W0, H0);
    g.scale(1 / sc, 1 / sc);
    g.translate(-cx * (1 - sc), -cy * (1 - sc));
  }
  g.restore();
}

// ---------- The Illusionist's revamp (Dec 14; Adrian's picks 1 to 3, "upgrade sfx and visual effects"; every look here mine) ----------
// His own things, from euan.js: black, bone, silver, his gold eye, the black cards with bone edges that hang behind him. No purple.
const IL_CARD = ['#1d1c22', '#09080b'];
const IL_BONE = '#ece6d6';
const IL_BONE_DARK = '#b9b19c';
const IL_GOLD = '#ffd35c';
// Coat-black smoke, three shades (r,g,b).
const IL_SMOKE = ['20,19,25', '36,33,42', '56,52,63'];
// Soft round spots (light, smoke, a hole), each painted once with its gradient and stamped at any size and alpha after that, so no
// gradient is made per frame (CLAUDE.md). stops: [at, 'r,g,b', alpha].
const ilSoftSprite = (key, stops) =>
  sprite(`ilsoft${key}`, [-32, -32, 64, 64], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 32);
    for (const [at, c, a] of stops) f.addColorStop(at, `rgba(${c},${a})`);
    g.fillStyle = f;
    g.beginPath();
    g.arc(0, 0, 32, 0, Math.PI * 2);
    g.fill();
  });
function ilSoft(g, c, x, y, rx, ry = rx, alpha = 1) {
  if (alpha <= 0.005 || rx <= 0 || ry <= 0) return;
  const a = g.globalAlpha;
  g.globalAlpha = a * Math.min(1, alpha);
  g.drawImage(c, x - rx, y - ry, rx * 2, ry * 2);
  g.globalAlpha = a;
}
const IL_PUFF = (i) => ilSoftSprite(`puff${i}`, [[0, IL_SMOKE[i], 1], [0.65, IL_SMOKE[i], 1], [1, '10,9,13', 0]]);
const IL_GLOW = () => ilSoftSprite('glow', [[0, '255,252,240', 0.75], [0.35, '236,240,250', 0.35], [1, '220,230,250', 0]]);
const IL_BLOOM = () => ilSoftSprite('bloom', [[0, '255,250,236', 0.8], [0.35, '255,240,205', 0.42], [1, '255,232,190', 0]]);
const IL_STAR = () => ilSoftSprite('star', [[0, '255,255,250', 0.9], [1, '255,240,210', 0]]);
const IL_FLARE = () => ilSoftSprite('flare', [[0, '255,255,255', 0.6], [0.3, '255,250,236', 0.22], [1, '255,250,236', 0]]);
const IL_HOLE = () => ilSoftSprite('hole', [[0, '0,0,0', 1], [0.3, '0,0,0', 1], [1, '0,0,0', 0]]);
const IL_BLOT = (warm) => ilSoftSprite(`blot${warm}`, [[0, warm ? '255,214,150' : '170,214,230', 1], [1, '255,255,255', 0]]);
// One of his cards, w x h, turned by a, flipped by `turn` (1 face on, 0 edge on, below 0 its back). Face: black with a bone edge and a gold
// pip; back: bone with a black lattice.
function ilCard(g, x, y, a, turn, w = 13, h = 19, alpha = 1) {
  const sx = Math.max(0.06, Math.abs(turn));
  g.save();
  g.globalAlpha *= alpha;
  g.translate(x, y);
  g.rotate(a);
  g.scale(sx, 1);
  const r = 2;
  const rr = (o) => {
    g.beginPath();
    g.roundRect(-w / 2 - o, -h / 2 - o, w + o * 2, h + o * 2, r + o);
  };
  rr(1.1);
  g.fillStyle = INK;
  g.fill();
  rr(0);
  if (turn >= 0) {
    g.fillStyle = IL_CARD[0];
    g.fill();
    // The lower corner a shade darker, the face's only shading.
    g.save();
    g.clip();
    g.fillStyle = IL_CARD[1];
    g.beginPath();
    g.moveTo(w / 2, -h / 2);
    g.lineTo(w / 2, h / 2);
    g.lineTo(-w / 2, h / 2);
    g.closePath();
    g.fill();
    g.restore();
    g.strokeStyle = IL_BONE;
    g.lineWidth = 1.1;
    g.beginPath();
    g.roundRect(-w / 2 + 1.6, -h / 2 + 1.6, w - 3.2, h - 3.2, 1.2);
    g.stroke();
    g.fillStyle = IL_GOLD;
    g.beginPath();
    g.moveTo(0, -4);
    g.lineTo(2.6, 0);
    g.lineTo(0, 4);
    g.lineTo(-2.6, 0);
    g.closePath();
    g.fill();
  } else {
    g.fillStyle = IL_BONE;
    g.fill();
    g.save();
    rr(-1.4);
    g.clip();
    g.strokeStyle = 'rgba(20,18,24,.55)';
    g.lineWidth = 0.8;
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(i * 4 - 10, -h / 2);
      g.lineTo(i * 4 + 10, h / 2);
      g.moveTo(i * 4 + 10, -h / 2);
      g.lineTo(i * 4 - 10, h / 2);
      g.stroke();
    }
    g.restore();
  }
  // A sheen across it as it turns.
  const sh = clamp(1 - Math.abs(turn - 0.55) * 3, 0, 1);
  if (sh > 0) {
    rr(0);
    g.fillStyle = `rgba(255,248,226,${0.35 * sh})`;
    g.fill();
  }
  g.restore();
}

// Black smoke off his coat's tails: soft blobs that swell, rise, curl and thin. `hide` makes it thick enough to hide a body for its first
// part (the shuffle's cover); dense/light set how much.
// hide > 0: a column that covers a whole body from the first frame (held to that fraction of dur, then thinning), so no one sees who is
// standing in it.
function ilSmoke(x, y, n, dur, spread, hide = 0, rise = 18) {
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand(-0.4, 0.4);
    if (hide) {
      const h = n > 1 ? i / (n - 1) : 0.5;
      puffs.push({ dx: rand(-1, 1) * spread, dy: lerpN(-36, 22, h) + rand(-3, 3), r: rand(13, 17), up: rise * rand(0.6, 1.3), sw: rand(-1, 1), c: i % 3, d: 0, s0: 0.85 });
    } else puffs.push({ dx: Math.cos(a) * rand(0.2, 1) * spread, dy: Math.sin(a) * rand(0.3, 1) * spread * 1.3 - 4, r: rand(7, 12), up: rise * rand(0.6, 1.3), sw: rand(-1, 1), c: i % 3, d: rand(0, 0.08), s0: 0.6 });
  }
  effect(dur, (g, p) => {
    for (const q of puffs) {
      const u = clamp((p - q.d) / (1 - q.d), 0, 1);
      if (u <= 0) continue;
      const e = 1 - (1 - u) ** 3;
      const r = q.r * (q.s0 + e * (hide ? 0.5 : 0.9));
      const px = x + q.dx * (0.5 + e) + Math.sin(u * 5 + q.sw * 3) * 3 * q.sw;
      const py = y + (hide ? q.dy : q.dy * (0.5 + e * 0.7)) - q.up * e;
      const a = hide ? (u < hide ? 0.95 : 0.95 * (1 - (u - hide) / (1 - hide)) ** 1.5) : 0.7 * (1 - u) * Math.min(1, u * 10);
      if (a <= 0.01) continue;
      ilSoft(g, IL_PUFF(q.c), px, py, r, r, a);
    }
  });
}

// Warm-white light that blooms and goes (no disc, no ring), like the guard's glint but white with a cold edge.
function ilGlint(x, y, dur, r) {
  effect(dur, (g, p) => {
    const k = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
    const rr = r * (0.7 + p * 0.5);
    g.save();
    g.globalCompositeOperation = 'lighter';
    ilSoft(g, IL_GLOW(), x, y, rr, rr, k);
    g.restore();
  });
}

// The shuffle at one of its three spots (the same at all three, so nothing says which is him): a card dealt from where he stood flies
// there spinning, while black smoke hides the spot; it lands, stands, flares, and the smoke blows open on whoever is there. `from`: where
// he cast; n: which spot (0 plays the sound and the cast's flash where he stood).
const SHUFFLE_FLY = 230;
function ilShuffle(x, y, from, n, f, col) {
  const fy = y + PH / 2;
  ilSmoke(x, y, 11, 720, 7, 0.46, 10);
  if (n === 0) {
    play('cardshuffle');
    // Where he stood: a quick fan of three cards, the deal.
    ilGlint(from, y - 2, 160, 22);
    burst(from, y - 4, 6, 3, [IL_BONE, IL_GOLD], 1.6, 10, 0.02);
  }
  const lift = 26 + Math.abs(x - from) * 0.25;
  const spin = (n - 1 || 0.6) * 2.4;
  effect(SHUFFLE_FLY + 360, (g, p) => {
    const t = p * (SHUFFLE_FLY + 360);
    if (t < SHUFFLE_FLY) {
      // In flight: an arc from his hand, three turns over, trailing a thin smoke line.
      const u = t / SHUFFLE_FLY;
      const e = 1 - (1 - u) ** 2;
      const cx = lerpN(from, x, e);
      const cy = lerpN(y - 8, y - 6, e) - Math.sin(Math.PI * u) * lift;
      for (let k = 1; k <= 3; k++) {
        const v = Math.max(0, u - k * 0.06);
        const ve = 1 - (1 - v) ** 2;
        ilCard(g, lerpN(from, x, ve), lerpN(y - 8, y - 6, ve) - Math.sin(Math.PI * v) * lift, spin * v * 3, Math.cos(v * 18), 13, 19, 0.18 / k);
      }
      ilCard(g, cx, cy, spin * u * 3, Math.cos(u * 18));
      return;
    }
    // Landed: it stands, stretches to his height and opens like a door of light, then it's gone.
    const u = (t - SHUFFLE_FLY) / 360;
    const grow = easeD(u / 0.3);
    const open = clamp((u - 0.22) / 0.2, 0, 1);
    const fade = 1 - clamp((u - 0.45) / 0.55, 0, 1);
    if (open < 1) ilCard(g, x, lerpN(y - 6, y - 2, grow), 0, 1 - open * 1.02, lerpN(13, 22, grow), lerpN(19, 48, grow), (1 - open) ** 2);
    if (open > 0) {
      // A soft upright bloom where the card was, no edges: a tall oval glow, widest as it opens, with a brighter core.
      g.save();
      g.globalCompositeOperation = 'lighter';
      const w = 4 + 14 * Math.sin(Math.PI * Math.min(1, 0.25 + open * 0.9));
      ilSoft(g, IL_BLOOM(), x, y - 4, w, 30, fade);
      g.restore();
    }
  });
  setTimeout(() => {
    ilGlint(x, y - 4, 240, 30);
    burst(x, y - 6, 10, 4.2, [IL_BONE, IL_GOLD, '#ffffff'], 1.8, 14, 0.04);
    ilSmoke(x, y + 6, 7, 700, 14, 0, 22);
    // Grit along the floor both ways: a soft dark roll, not a ring.
    guardDust(x, fy, 5, 1.8, 0, 520);
  }, SHUFFLE_FLY);
}

// A copy struck down: the figure crazes with white cracks for a blink, then bursts into mirror glass. Big shards and small chips fly out,
// turning, each catching the light as it turns (so they flash on and off), fall, bounce once, lie glinting and fade. One of his cards
// flutters down out of it. col: the owner's colour, a thin reflection in a few shards.
const MIRROR_MS = 1500;
function mirrorShatter(x, y, f, col) {
  const floor = y + PH / 2;
  const parts = [];
  const shard = (cx, cy, size, small) => {
    const n = small ? 3 : 3 + (Math.random() < 0.5 ? 1 : 0);
    const pts = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rand(-0.5, 0.5);
      const r = size * rand(0.55, 1);
      pts.push([Math.cos(a) * r * rand(0.5, 1), Math.sin(a) * r]);
    }
    const out = (small ? rand(3.5, 7) : rand(2.4, 5)) * (0.7 + Math.hypot(cx, cy) / 30);
    const ang = Math.atan2(cy, cx);
    return {
      pts,
      x0: x + cx,
      y0: y + cy,
      vx: Math.cos(ang) * out + f * rand(0.4, 1.8),
      vy: Math.sin(ang) * out - rand(2.6, 4.8),
      a: rand(0, Math.PI * 2),
      spin: rand(-0.3, 0.3) * (small ? 1.6 : 1),
      ph: rand(0, Math.PI * 2),
      tint: !small && Math.random() < 0.35,
      small,
      th: small ? 0.6 : 1.1,
      glint: rand(0.15, 0.9),
    };
  };
  // Cut the body's outline into pieces: big shards where it stood, chips flung farther.
  for (let i = 0; i < 13; i++) parts.push(shard(rand(-9, 9), rand(-16, 16), rand(5, 8.5), false));
  for (let i = 0; i < 16; i++) parts.push(shard(rand(-10, 10), rand(-15, 15), rand(1.6, 3), true));
  const shape = (g, s, dx, dy) => {
    g.beginPath();
    s.pts.forEach(([qx, qy], i) => (i ? g.lineTo(qx + dx, qy + dy) : g.moveTo(qx + dx, qy + dy)));
    g.closePath();
  };
  // The craze: a star of cracks over where the body was, for its first 90 ms, under the flash.
  const cracks = [];
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + rand(-0.2, 0.2);
    const pts = [[0, 0]];
    let r = 0;
    for (let k = 0; k < 3; k++) {
      r += rand(5, 9);
      pts.push([Math.cos(a + rand(-0.25, 0.25)) * r * 0.75, Math.sin(a + rand(-0.25, 0.25)) * r]);
    }
    cracks.push(pts);
  }
  effect(130, (g, p) => {
    g.save();
    g.globalAlpha = 1 - p;
    g.lineCap = 'round';
    for (const [w, c] of [[2.6, INK], [1.1, '#ffffff']]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      for (const pts of cracks) pts.forEach(([qx, qy], i) => (i ? g.lineTo(x + qx, y - 2 + qy) : g.moveTo(x + qx, y - 2 + qy)));
      g.stroke();
    }
    g.restore();
  });
  effect(MIRROR_MS, (g, p) => {
    const steps = Math.round((p * MIRROR_MS) / 16.7);
    const fade = p < 0.68 ? 1 : 1 - (p - 0.68) / 0.32;
    const tt = p * MIRROR_MS;
    for (const s of parts) {
      let px = s.x0;
      let py = s.y0;
      let vx = s.vx;
      let vy = s.vy;
      let a = s.a;
      let spin = s.spin;
      let bounced = 0;
      let lie = 0;
      for (let k = 0; k < steps; k++) {
        vy += 0.4;
        vx *= 0.995;
        px += vx;
        py += vy;
        a += spin;
        if (py > floor) {
          py = floor;
          if (bounced++ < 1) {
            vy = -vy * 0.28;
            vx *= 0.55;
            spin *= 0.4;
          } else {
            vy = 0;
            vx *= 0.75;
            spin *= 0.6;
            lie = Math.min(1, lie + 0.14);
          }
        }
      }
      // How much light it throws back right now: a turning pane catches it, then goes dark.
      const light = 0.5 + 0.5 * Math.cos(a * 2 + s.ph);
      g.save();
      g.globalAlpha = fade;
      if (py >= floor - 0.5) {
        g.fillStyle = 'rgba(0,0,0,.25)';
        g.beginPath();
        g.ellipse(px, floor + 1, s.small ? 2 : 5.5, s.small ? 0.7 : 1.3, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.translate(px, py - lie);
      g.scale(1, 1 - lie * 0.55);
      g.rotate(a * (1 - lie * 0.7));
      // Its thickness: a dark green-grey edge of glass set back, so a turning piece shows it.
      shape(g, s, Math.cos(a + 0.9) * s.th, Math.sin(a + 0.9) * s.th + s.th * 0.4);
      g.fillStyle = '#4c5a58';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = s.small ? 0.7 : 1.1;
      g.lineJoin = 'round';
      g.stroke();
      shape(g, s, 0, 0);
      const L = Math.round(lerpN(120, 248, light));
      // Two facets: the face lit, its lower half in its own shade (flat fills, no gradient per frame).
      g.fillStyle = `rgb(${Math.round(L * 0.62)},${Math.round(L * 0.66)},${Math.round(L * 0.72)})`;
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = `rgb(${L},${Math.min(255, L + 4)},${Math.min(255, L + 10)})`;
      g.beginPath();
      g.moveTo(-12, -12);
      g.lineTo(12, -12);
      g.lineTo(-12, 9);
      g.closePath();
      g.fill();
      g.restore();
      shape(g, s, 0, 0);
      g.stroke();
      if (!s.small) {
        g.save();
        shape(g, s, 0, 0);
        g.clip();
        // A sliver of him still in the glass: his colour, or his black coat.
        if (s.tint) {
          g.globalAlpha = fade * 0.55;
          g.fillStyle = col;
          g.fillRect(-12, -1.5 + Math.sin(s.ph) * 3, 24, 3.2);
          g.globalAlpha = fade;
        }
        // A bright streak across the face where it catches the light.
        g.strokeStyle = `rgba(255,255,255,${0.25 + 0.6 * light})`;
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(-8, -4 + light * 3);
        g.lineTo(8, -7 + light * 3);
        g.stroke();
        g.restore();
      }
      g.restore();
      // Now and then one throws the light straight back: a four-point twinkle on it.
      const tw = Math.sin(tt / 90 + s.ph * 3) * light;
      if (!s.small && tw > 0.82 && fade > 0.2) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = fade * (tw - 0.82) / 0.18;
        star(g, px, py - lie, 6, '#ffffff');
        g.restore();
      }
    }
  });
  // One of his cards out of the burst, fluttering down side to side, turning over, and gone on the floor.
  const cx0 = x + rand(-4, 4);
  const side = Math.random() < 0.5 ? -1 : 1;
  effect(1700, (g, p) => {
    const t = p * 1.7;
    const fall = Math.min(floor - 8, y - 18 + t * t * 14 + t * 34);
    const cx = cx0 + side * Math.sin(t * 5.2) * 12 + side * t * 10;
    const a = Math.sin(t * 5.2 + 0.6) * 0.7;
    const alpha = p < 0.75 ? Math.min(1, p * 12) : 1 - (p - 0.75) / 0.25;
    ilCard(g, cx, fall, a, Math.cos(t * 6.5), 12, 17, alpha);
  });
}

// A copy's time runs out (or it falls away): it turns side on into one of his cards, which flips edge on and is gone in a curl of black
// smoke and a few bone motes. No dazzle, no glass.
function cloneFade(x, y, f) {
  play('clonefade');
  ilSmoke(x, y, 9, 760, 6, 0.2, 26);
  ilGlint(x, y - 6, 200, 24);
  effect(420, (g, p) => {
    const grow = easeD(p / 0.25);
    const turn = Math.cos(Math.min(1, Math.max(0, (p - 0.2) / 0.8)) * Math.PI * 0.5);
    ilCard(g, x, y - 4 - p * 10, f * p * 0.4, turn, lerpN(22, 13, grow), lerpN(48, 19, grow), 1 - smD((p - 0.75) / 0.25));
  });
  burst(x, y - 6, 6, 2, [IL_BONE, IL_GOLD], 1.4, 18, -0.03);
}

// The one dazzled: a white star flares on their eyes and twinkles twice as they stagger, following them (positionOf), sparkles falling
// off it.
function dazzleMark(id, x, y) {
  play('dazzle');
  effect(1200, (g, p) => {
    const at = positionOf(id);
    const hx = at ? at.x : x;
    const hy = (at ? at.y : y + PH / 2) - 30;
    const k = Math.max(0, Math.cos(p * Math.PI * 4.5)) * (1 - p) + (p < 0.12 ? 1 - p / 0.12 : 0) * 0.6;
    if (k <= 0.02) return;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = Math.min(1, k);
    const r = 9 + 6 * k;
    ilSoft(g, IL_STAR(), hx, hy, r * 1.6);
    g.translate(hx, hy);
    g.rotate(p * 1.4);
    star(g, 0, 0, r, '#ffffff');
    g.rotate(Math.PI / 4);
    star(g, 0, 0, r * 0.5, '#fff6d8');
    g.restore();
  });
  burst(x, y - 12, 8, 2.4, ['#ffffff', '#fff6d8', IL_GOLD], 1.5, 18, 0.08);
}

// Dazzled (what the dazzled player sees, Dec 14): a white glare over the whole screen, at once, held a moment, then clearing slowly from
// round you outward; a bright streak across it through your eyes and pale afterimage blots that drift and fade. left/total: steps.
let dazzleAt = 0;
let dazzleLayer = null;
let dazzleLeft = 0;
const DAZ_BLOTS = Array.from({ length: 6 }, (_, i) => ({ dx: hashD(i, 7) * 2 - 1, dy: hashD(i, 8) * 2 - 1, r: 40 + hashD(i, 9) * 70, warm: i % 2 }));
export function drawDazzle(g, x, y, left, total) {
  const now = performance.now();
  const spent = (total - left) * STEP_MS;
  if (left > dazzleLeft || Math.abs(now - dazzleAt - spent) > 120) dazzleAt = now - spent;
  dazzleLeft = left;
  const ms = now - dazzleAt;
  const all = total * STEP_MS;
  const u = ms / all;
  const k = Math.min(1, ms / 50) * (1 - smD((u - 0.22) / 0.78));
  if (k <= 0.005) return;
  const cx = x;
  const cy = y - 30;
  const L0 = view.l - 40;
  const T0 = view.t - 40;
  const W0 = view.w + 80;
  const H0 = view.h + 80;
  // The glare: whitest away from you, clearing round you first as it goes. Built on a quarter-size layer (like the ink's) with a soft
  // hole stamped out of it, then laid over the screen; no gradient made per frame.
  const clear = Math.max(0, (u - 0.2) / 0.8) * Math.hypot(W0, H0) * 0.55;
  const q = 0.25;
  const lw = Math.ceil(W0 * q);
  const lh = Math.ceil(H0 * q);
  if (!dazzleLayer) dazzleLayer = document.createElement('canvas');
  if (dazzleLayer.width !== lw || dazzleLayer.height !== lh) {
    dazzleLayer.width = lw;
    dazzleLayer.height = lh;
  }
  const e = dazzleLayer.getContext('2d');
  e.setTransform(1, 0, 0, 1, 0, 0);
  e.globalCompositeOperation = 'source-over';
  e.globalAlpha = 1;
  e.clearRect(0, 0, lw, lh);
  e.setTransform(q, 0, 0, q, -L0 * q, -T0 * q);
  e.fillStyle = 'rgb(255,252,242)';
  e.fillRect(L0, T0, W0, H0);
  e.globalCompositeOperation = 'destination-out';
  const R = clear + 260;
  ilSoft(e, IL_HOLE(), cx, cy, R, R, 0.4 + 0.6 * clamp((u - 0.2) / 0.8, 0, 1));
  g.save();
  g.globalAlpha = 0.9 * k;
  g.imageSmoothingEnabled = true;
  g.drawImage(dazzleLayer, L0, T0, W0, H0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  // The streak through your eyes, side to side: a soft flat flare that thins out both ways and goes first.
  const sk = k * k;
  if (sk > 0.01) {
    ilSoft(g, IL_FLARE(), cx, cy, 306, 34, sk);
  }
  g.restore();
  // Afterimages: soft blots, warm and cold, that drift and go last.
  g.save();
  g.globalCompositeOperation = 'multiply';
  for (const b of DAZ_BLOTS) {
    const bx = cx + b.dx * 220 + b.dx * ms * 0.02;
    const by = cy + b.dy * 120 - ms * 0.012;
    const a = 0.22 * Math.min(1, ms / 200) * (1 - smD((u - 0.35) / 0.65));
    if (a <= 0.01) continue;
    ilSoft(g, IL_BLOT(b.warm), bx, by, b.r, b.r, a);
  }
  g.restore();
}

// Scavenger (Dec 1): the next crate's spot, a gold ring on the floor and a chevron over it, pulsing. Look mine.
export function drawCrateMark(g, at, t) {
  const k = 0.5 + 0.5 * Math.sin(t * 0.008);
  g.globalAlpha = 0.55 + 0.35 * k;
  g.strokeStyle = GOLD;
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(at.x, at.y, 16 + 4 * k, 4 + k, 0, 0, Math.PI * 2);
  g.stroke();
  const y = at.y - 52 - 5 * k;
  outlined(g, GOLD, () => {
    g.moveTo(at.x - 8, y - 6);
    g.lineTo(at.x + 8, y - 6);
    g.lineTo(at.x, y + 4);
    g.closePath();
  }, 2);
  g.globalAlpha = 1;
}

export function drawRock(g, r) {
  for (let i = 1; i < 5; i++) {
    g.fillStyle = `rgba(255,${200 - i * 30},60,${0.6 - i * 0.12})`;
    g.beginPath();
    g.arc(r.x - r.vx * i * 1.4, r.y - r.vy * i * 1.1, 10 - i * 1.5, 0, Math.PI * 2);
    g.fill();
  }
  outlined(g, '#6a4f3b', () => g.arc(r.x, r.y, 10, 0, Math.PI * 2));
  g.fillStyle = '#ff9a2e';
  g.fillRect(r.x - 3, r.y - 2, 3, 3);
  g.fillRect(r.x + 3, r.y + 2, 2, 2);
}

// ---------- Seedea's Bubble Lift (Dec 13) ----------
// Adrian's pick: a pad set on a floor like Bourbon's wall; she rides its column up, and a foe who steps on it is sealed in a bubble that
// floats up helpless (sim.js `ride`, `bb`), "Ken's net but floating". Flat painted and ink-edged like the rest; the pad, the column's
// light, the bubble and the small bubbles are baked once and stamped. Every shape, colour and number here is mine.
const SEA = ['#0d3f4c', '#1c6f80', '#37aab8', '#8ee0e6', '#e6fbfb'];
const TAU2 = Math.PI * 2;

// A tide pool set flat in the floor's top, seen from a little above: a rim of pale shell plates round dark water, a lighter middle.
const padSprite = () =>
  sprite('liftpad', [-42, -14, 84, 26], (g) => {
    outlined(g, '#7f9497', () => g.ellipse(0, 0, 35, 9.5, 0, 0, TAU2), 1.6);
    // The plates: seams across the rim, a darker lower lip where the rim turns down toward you.
    g.strokeStyle = 'rgba(120,96,70,.55)';
    g.lineWidth = 0.9;
    g.beginPath();
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU2 + 0.2;
      g.moveTo(Math.cos(a) * 27.5, Math.sin(a) * 6.6);
      g.lineTo(Math.cos(a) * 34.5, Math.sin(a) * 9.2);
    }
    g.stroke();
    g.fillStyle = 'rgba(150,120,90,.35)';
    g.beginPath();
    g.ellipse(0, 1.4, 35, 8.4, 0, 0.15, Math.PI - 0.15);
    g.ellipse(0, 0.4, 28, 6.4, 0, Math.PI - 0.2, 0.2, true);
    g.fill();
    // The water: deep at the far rim, lighter toward the middle, a cream glint on the far side.
    outlined(g, SEA[1], () => g.ellipse(0, 0.2, 28, 6.6, 0, 0, TAU2), 1.4);
    g.fillStyle = SEA[0];
    g.beginPath();
    g.ellipse(0, -2.2, 26, 3.6, 0, Math.PI, TAU2);
    g.fill();
    g.fillStyle = SEA[2];
    g.beginPath();
    g.ellipse(2, 1.4, 17, 3.6, 0, 0, TAU2);
    g.fill();
    g.fillStyle = 'rgba(230,251,251,.8)';
    g.fillRect(-14, -3.4, 9, 1);
    g.fillRect(6, -4.2, 5, 0.9);
  });

// The column's light: a pale wash of water going up from the pad, strongest low, gone by its top, with brighter edges. Baked once.
const columnSprite = () =>
  sprite('liftcol', [-34, -150, 68, 152], (g) => {
    const up = g.createLinearGradient(0, 0, 0, -150);
    up.addColorStop(0, 'rgba(142,224,230,.14)');
    up.addColorStop(0.55, 'rgba(142,224,230,.05)');
    up.addColorStop(1, 'rgba(142,224,230,0)');
    g.fillStyle = up;
    g.beginPath();
    g.moveTo(-28, 0);
    g.quadraticCurveTo(-24, -80, -30, -150);
    g.lineTo(30, -150);
    g.quadraticCurveTo(24, -80, 28, 0);
    g.closePath();
    g.fill();
    const edge = g.createLinearGradient(0, 0, 0, -140);
    edge.addColorStop(0, 'rgba(230,251,251,.22)');
    edge.addColorStop(1, 'rgba(230,251,251,0)');
    g.strokeStyle = edge;
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-27, 0);
    g.quadraticCurveTo(-23, -80, -29, -150);
    g.moveTo(27, 0);
    g.quadraticCurveTo(23, -80, 29, -150);
    g.stroke();
  });

// One clear bubble, r 6: a thin ink ring, a faint fill, a pale rim low on the inside, a cream glint up to the left. Stamped scaled.
const bubbleSprite = () =>
  sprite('liftbub', [-8, -8, 16, 16], (g) => {
    g.fillStyle = 'rgba(200,244,250,.22)';
    g.beginPath();
    g.arc(0, 0, 6, 0, TAU2);
    g.fill();
    g.strokeStyle = 'rgba(60,120,140,.6)';
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = 'rgba(160,232,240,.9)';
    g.lineWidth = 1;
    g.beginPath();
    g.arc(0, 0, 4.6, 0.3, Math.PI - 0.3);
    g.stroke();
    g.fillStyle = '#fbfff6';
    g.beginPath();
    g.ellipse(-2.2, -2.4, 1.6, 1, -0.7, 0, TAU2);
    g.fill();
  });
// The lift where it stands: the pad, its light, chevrons and bubbles climbing it. Opens over its first 0.3 s, drains over its last 1.5.
// (top is the view's top, kept for the call's shape.)
export function drawFall(g, f, top, t) {
  const age = FALL_STEPS - f.t;
  const open = clamp(age / 9, 0, 1);
  const end = clamp(f.t / (STEPS_PER_SEC * 1.5), 0, 1);
  const x = f.x;
  const y = f.y ?? LAVA_Y;
  const e = 1 - (1 - open) ** 3;
  // A tell as it drains: the pad flickers in its last second.
  const flick = f.t < STEPS_PER_SEC && Math.floor(t / 90) % 2 ? 0.55 : 1;
  g.save();
  g.globalAlpha = end * flick;
  // The column grows up out of the pad.
  g.save();
  g.translate(x, y);
  g.scale(1, e);
  stamp(g, columnSprite());
  g.restore();
  g.save();
  g.translate(x, y);
  g.scale(0.4 + 0.6 * e, 0.4 + 0.6 * e);
  g.globalAlpha *= 0.75;
  stamp(g, padSprite());
  g.restore();
  // The pool's surface welling: two rings going out from its middle.
  for (let k = 0; k < 2; k++) {
    const p = (t * 0.0012 + k * 0.5) % 1;
    g.globalAlpha = end * flick * (1 - p) * 0.8;
    g.strokeStyle = '#d8fbfb';
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(x + 2, y + 0.8, 4 + p * 20, 1 + p * 4, 0, 0, TAU2);
    g.stroke();
  }
  // Bubbles climbing, faster as they go, swaying, growing a little, gone near the top.
  const bub = bubbleSprite();
  for (let i = 0; i < 8; i++) {
    const sp = 0.0007 + (i % 3) * 0.00022;
    const p = (t * sp + i * 0.137) % 1;
    const h = Math.pow(p, 1.25) * LIFT_H * e;
    const r = (0.35 + (i % 4) * 0.17) * (1 + p * 0.35);
    g.globalAlpha = end * flick * Math.min(1, p * 8, (1 - p) * 3) * 0.55;
    g.save();
    g.translate(x + Math.sin(i * 2.3 + p * 7) * (6 + (i % 5) * 3), y - 4 - h);
    g.scale(r, r);
    stamp(g, bub);
    g.restore();
  }
  g.restore();
  g.globalAlpha = 1;
}

// The bubble round someone sealed in: a big clear ball, a pale rim inside its lower half, a gold sheen down one side, a cream window glint
// up to the left; baked at r 36.
const trapSprite2 = () =>
  sprite('bubbletrap', [-42, -42, 84, 84], (g) => {
    const R = 36;
    g.fillStyle = 'rgba(196,240,248,.2)';
    g.beginPath();
    g.arc(0, 0, R, 0, TAU2);
    g.fill();
    // A soap film, not glass: a thin pale rim low inside, a teal and a gold sheen on its sides, a light ink edge.
    g.strokeStyle = 'rgba(190,240,246,.75)';
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(0, 0, R - 3, 0.45, Math.PI - 0.45);
    g.stroke();
    g.strokeStyle = 'rgba(110,210,220,.45)';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(0, 0, R - 2.5, Math.PI - 0.2, Math.PI + 0.6);
    g.stroke();
    g.strokeStyle = 'rgba(255,224,150,.45)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, 0, R - 2.5, -0.55, 0.3);
    g.stroke();
    g.strokeStyle = 'rgba(60,120,140,.55)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.arc(0, 0, R, 0, TAU2);
    g.stroke();
    // The window glint: a curved cream band and a dot.
    g.fillStyle = 'rgba(255,253,240,.92)';
    g.beginPath();
    g.arc(0, 0, R - 6, Math.PI * 1.08, Math.PI * 1.42);
    g.arc(0, 0, R - 10.5, Math.PI * 1.38, Math.PI * 1.12, true);
    g.closePath();
    g.fill();
    g.beginPath();
    g.arc(-9, -26, 2.2, 0, TAU2);
    g.fill();
  });

// Someone sealed in (client.js, while `bb`): the bubble over them, grown out of the pad in its first steps, wobbling as it floats,
// stretched along a hit's push, quivering and thinning before it pops. left: 1 at the seal to 0 at the pop. vx: their push.
export function drawBubbleTrap(g, x, y, left, vx, t) {
  const grow = clamp(((1 - left) * BUBBLE_STEPS) / 4, 0, 1);
  const e = 0.35 + 0.65 * (1 - (1 - grow) ** 2) + Math.sin(grow * Math.PI) * 0.08;
  const push = clamp(Math.abs(vx) * 0.014, 0, 0.14);
  const late = left < 0.22 ? (0.22 - left) / 0.22 : 0;
  const w = Math.sin(t * 0.011) * 0.045 + Math.sin(t * (0.05 + late * 0.06)) * 0.03 * late;
  g.save();
  g.translate(x, y - 26);
  g.scale(e * (1 + w + push), e * (1 - w - push * 0.6));
  g.globalAlpha = 0.6 - late * 0.25;
  stamp(g, trapSprite2());
  g.restore();
  g.globalAlpha = 1;
  // Little bubbles let go off its top now and then.
  if (Math.random() < 0.05) bit(x + rand(-14, 14), y - 58, rand(-0.3, 0.3), -rand(0.6, 1.4), '#d8fbfb', rand(2.4, 4.4), 34, -0.01, 'bubble');
}
// Sealed: a gulp of water off the pad, a ring, bubbles. Popped: the skin flies apart, drops and small bubbles out from where it was.
export function bubbleSeal(x, y) {
  play('bubbleseal');
  for (let i = 0; i < 4; i++) bit(x + rand(-18, 18), y - rand(0, 10), rand(-0.6, 0.6), -rand(1.5, 3.5), '#d8fbfb', rand(2.6, 5), 30, -0.02, 'bubble');
}
export function bubblePop(x, y) {
  play('bubblepop');
  const cy = y - 26;
  // A white flash where the skin was, gone in a blink.
  effect(90, (g, p) => {
    g.globalAlpha = (1 - p) * 0.25;
    g.fillStyle = '#f4feff';
    g.beginPath();
    g.arc(x, cy, 34 + p * 6, 0, TAU2);
    g.fill();
    g.globalAlpha = 1;
  });
  inkRing(x, cy, 30, 46, '#e6fbfb', 220);
  // The skin's shreds: short arcs flung out and falling.
  effect(260, (g, p) => {
    g.globalAlpha = 1 - p;
    g.lineCap = 'round';
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * TAU2 + 0.3;
      const r = 32 + p * 22;
      const cx = x + Math.cos(a) * r;
      const cyy = cy + Math.sin(a) * r + p * p * 14;
      for (const [c, lw] of [[INK, 2.4], ['#d8fbfb', 1.1]]) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.beginPath();
        g.arc(cx, cyy, 5, a + 1.2, a + 1.9);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  });
  for (let i = 0; i < 6; i++) {
    const a = rand(0, TAU2);
    bit(x + Math.cos(a) * 30, cy + Math.sin(a) * 30, Math.cos(a) * rand(1.5, 3.5), Math.sin(a) * rand(1.5, 3.5) - 1, '#b8eef4', rand(2, 3.4), rand(16, 26), 0.22, 'drop');
  }
  for (let i = 0; i < 2; i++) bit(x + rand(-20, 20), cy + rand(-20, 20), rand(-0.6, 0.6), -rand(0.4, 1.2), '#d8fbfb', rand(2.4, 4), 26, -0.01, 'bubble');
}

// ---------- Cassio's thrown bike ----------

const bikeSprite = () => sprite('bike2', [-52, -52, 104, 62], (g) => drawBike(g, 0.6, true));

// Flung sideways, turning over slowly and heavily (Dec 12: half the old spin, so it reads as a bike, not a wheel), sparks off the back.
export function drawThrownBike(g, n, x, y, t) {
  const dir = Math.sign(n.vx);
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.rotate(t * 0.009);
  g.translate(0, 20);
  stamp(g, bikeSprite());
  g.restore();
  if (Math.random() < 0.7) bit(x - dir * 34, y + rand(-14, 14), -dir * rand(1, 4), rand(-2, 2), Math.random() < 0.5 ? GOLD : '#ff7a33', rand(2, 4), 14, 0.15);
}

// A fall into still water (Mae's pond): a white crown jumps up and falls back, and flat rings spread out across the surface.
function waterSplash(x, big, top = LAVA_Y) {
  effect(700, (g, p) => {
    const up = Math.sin(Math.min(1, p * 1.3) * Math.PI);
    g.globalAlpha = 1 - p * 0.6;
    for (const dx of [-11, 0, 11]) {
      const h = (dx ? 34 : 56) * big * up;
      if (h < 1) continue;
      outlined(g, dx ? '#c8d2dc' : '#f4f0e0', () => g.ellipse(x + dx * (1 + p * 2), top - h / 2, (dx ? 4 : 6) * (1 - p * 0.5) + 1, h / 2, 0, 0, Math.PI * 2), 1.6);
    }
    g.globalAlpha = 1;
  });
  for (let i = 0; i < 3; i++) {
    effect(1300 + i * 250, (g, p) => {
      const u = Math.max(0, p - i * 0.12);
      if (u <= 0) return;
      g.globalAlpha = (1 - u) * 0.7;
      g.strokeStyle = '#e8e2c8';
      g.lineWidth = 1.6;
      g.beginPath();
      g.ellipse(x, top + 2, 12 + u * 110 * big, 3 + u * 9 * big, 0, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;
    });
  }
}

// ---------- Mae's umbrella and her spin ----------

// Open in the floor, so everyone can see where she may appear for the whole 7 s. Shut and turning while it flies.
export function drawUmbrella(g, u, x, y, color, t) {
  if (u.g) {
    if (u.r) reachRing(g, x, y, u.r);
    // Dec 12: it plants shut, then the canopy snaps open over 0.22 s with a little overshoot.
    const k = clamp(sinceSeen(`b${u.id}`, t) / 220, 0, 1);
    if (k >= 1) return stamp(g, brollySprite(color, true), x, y);
    if (k < 0.3) stamp(g, brollySprite(color, false), x, y);
    const e = Math.max(0, (k - 0.2) / 0.8);
    g.save();
    g.translate(x, y);
    g.scale(Math.max(0.05, e * (1 + Math.sin(e * Math.PI) * 0.12)), 0.7 + 0.3 * e);
    stamp(g, brollySprite(color, true));
    g.restore();
    return;
  }
  g.save();
  g.translate(x, y - 6);
  g.rotate(t * 0.018);
  stamp(g, brollySprite(color, false), 0, 23);
  g.restore();
}

// Two streaks circling her while she's stuck in the spin. left runs 1 to 0.
export function drawSpin(g, x, y, left) {
  const a = (1 - left) * Math.PI * 8;
  g.lineCap = 'round';
  for (let i = 0; i < 2; i++) {
    g.strokeStyle = i ? 'rgba(255,241,184,.85)' : 'rgba(196,58,58,.9)';
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(x, y - 18, 28, 9, 0, a + i * Math.PI, a + i * Math.PI + 2.2);
    g.stroke();
  }
  g.lineCap = 'butt';
}

// ---------- Dextar's knife and his mark ----------

const flyingKnifeSprite = () => sprite('flyingknife', [-62, -22, 124, 44], (g) => drawKnife(g, 2));
// The streak behind a thrown knife (Dec 12): a long blade of light that tapers to nothing, crimson at its edges, white down the middle.
// Baked once; its gradients are made in the bake, never per frame.
const knifeTrailSprite = () =>
  sprite('knifetrail', [-130, -8, 132, 16], (g) => {
    const edge = g.createLinearGradient(-130, 0, 0, 0);
    edge.addColorStop(0, 'rgba(255,60,90,0)');
    edge.addColorStop(0.7, 'rgba(255,60,90,.35)');
    edge.addColorStop(1, 'rgba(255,90,110,.6)');
    g.fillStyle = edge;
    g.beginPath();
    g.moveTo(-130, 0);
    g.quadraticCurveTo(-40, -6.4, 0, -5);
    g.lineTo(2, 0);
    g.lineTo(0, 5);
    g.quadraticCurveTo(-40, 6.4, -130, 0);
    g.fill();
    const core = g.createLinearGradient(-80, 0, 0, 0);
    core.addColorStop(0, 'rgba(255,245,245,0)');
    core.addColorStop(1, 'rgba(255,250,250,.9)');
    g.fillStyle = core;
    g.beginPath();
    g.moveTo(-80, 0);
    g.quadraticCurveTo(-24, -2.2, 0, -1.8);
    g.lineTo(1, 0);
    g.lineTo(0, 1.8);
    g.quadraticCurveTo(-24, 2.2, -80, 0);
    g.fill();
  });

export function drawFlyingKnife(g, n, x, y) {
  const dir = Math.sign(n.vx) || 1;
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  // The streak, so it can be seen coming from across the map.
  stamp(g, knifeTrailSprite(), -26, 0);
  const c = flyingKnifeSprite();
  // A hair of a wobble in flight.
  g.rotate(Math.sin(x * 0.09) * 0.04);
  stamp(g, c);
  g.restore();
}

// The mark's sigil (Dec 12): three knives pointing in at a crimson diamond, inside a thin ring. Baked once.
const markSprite = () =>
  sprite('mark2', [-34, -34, 68, 68], (g) => {
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 0, 13, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = '#ff3a50';
    g.lineWidth = 1.8;
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate((i * Math.PI * 2) / 3 - Math.PI / 2);
      g.translate(-24, 0);
      g.scale(0.46, 0.46);
      drawKnife(g, 1, true);
      g.restore();
    }
    outlined(g, '#ff3a50', () => {
      g.moveTo(0, -6);
      g.lineTo(4.4, 0);
      g.lineTo(0, 6);
      g.lineTo(-4.4, 0);
      g.closePath();
    }, 1.8);
    g.fillStyle = 'rgba(255,240,240,.85)';
    g.beginPath();
    g.moveTo(0, -4);
    g.lineTo(1.6, -0.6);
    g.lineTo(-1.2, -0.6);
    g.closePath();
    g.fill();
  });

// A turning, beating sigil over whoever Dextar has marked, and how long the mark has left as a red arc round it. Everyone can see it.
export function drawMark(g, x, y, t, left) {
  if (left < 30 && Math.floor(t / 110) % 2) return;
  g.save();
  g.translate(x, y - 84);
  const beat = 1 + 0.09 * Math.max(0, Math.sin(t * 0.012)) ** 4;
  g.scale(beat, beat);
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(11,10,10,.7)';
  g.lineWidth = 3.6;
  g.beginPath();
  g.arc(0, 0, 31, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, left / MARK_STEPS));
  g.stroke();
  g.strokeStyle = '#ff5a6e';
  g.lineWidth = 1.8;
  g.stroke();
  g.lineCap = 'butt';
  g.rotate(t * 0.0025);
  stamp(g, markSprite());
  g.restore();
}

// ---------- VI's grenade and vortex ----------

const grenadeSprite = () =>
  sprite('vigrenade', [-14, -14, 28, 28], (g) => {
    outlined(g, '#2a1248', () => g.arc(0, 0, 9, 0, Math.PI * 2), 2.5);
    g.strokeStyle = '#c79cff';
    g.lineWidth = 1.6;
    g.beginPath();
    g.ellipse(0, 0, 9, 3.4, 0.5, 0, Math.PI * 2);
    g.stroke();
    outlined(g, '#f3e6ff', () => g.arc(0, 0, 3.4, 0, Math.PI * 2), 1.4);
    outlined(g, GOLD, () => g.roundRect(-3, -12, 6, 4, 1.4), 1.4);
  });

const vortexSprite = (layer) =>
  sprite(`vortex${layer}`, [-VAC_RADIUS, -VAC_RADIUS, VAC_RADIUS * 2, VAC_RADIUS * 2], (g) => {
    if (layer === 0) {
      const soft = g.createRadialGradient(0, 0, 0, 0, 0, VAC_RADIUS);
      soft.addColorStop(0, 'rgba(18,4,40,.86)');
      soft.addColorStop(0.2, 'rgba(92,40,180,.5)');
      soft.addColorStop(0.72, 'rgba(120,60,220,.16)');
      soft.addColorStop(1, 'rgba(120,60,220,0)');
      g.fillStyle = soft;
      g.beginPath();
      g.arc(0, 0, VAC_RADIUS, 0, Math.PI * 2);
      g.fill();
      return;
    }
    // Arms of a spiral, thin at the rim and bright at the heart.
    g.lineCap = 'round';
    for (let arm = 0; arm < 5; arm++) {
      const start = (arm * Math.PI * 2) / 5;
      for (let i = 0; i < 26; i++) {
        const a = i / 26;
        const r0 = VAC_RADIUS * (1 - a);
        const r1 = VAC_RADIUS * (1 - (i + 1) / 26);
        const turn0 = start + a * 3.4;
        const turn1 = start + ((i + 1) / 26) * 3.4;
        g.strokeStyle = `rgba(${a > 0.6 ? '243,230,255' : '199,156,255'},${0.2 + a * 0.75})`;
        g.lineWidth = 1 + a * 3.6;
        g.beginPath();
        g.moveTo(Math.cos(turn0) * r0, Math.sin(turn0) * r0);
        g.lineTo(Math.cos(turn1) * r1, Math.sin(turn1) * r1);
        g.stroke();
      }
    }
    g.lineCap = 'butt';
  });

export function drawVac(g, v, x, y, t) {
  if (!v.open) {
    g.save();
    g.translate(x, y);
    g.rotate(t * 0.02);
    stamp(g, grenadeSprite());
    g.restore();
    // Its charge, pulsing round it.
    g.strokeStyle = `rgba(199,156,255,${0.45 + Math.sin(t * 0.02) * 0.25})`;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, 12 + Math.sin(t * 0.02) * 2, 0, Math.PI * 2);
    g.stroke();
    return;
  }
  const age = 1 - v.t / VAC_STEPS;
  // It snaps open at once and collapses only at the very end, so its reach is honest the whole time.
  const size = Math.min(1, age * 7) * Math.min(1, (v.t + 2) / 5);
  g.save();
  g.translate(x, y);
  g.globalAlpha = Math.min(1, size * 1.2);
  g.scale(size, size);
  stamp(g, vortexSprite(0));
  g.rotate(t * 0.009);
  stamp(g, vortexSprite(1));
  // The inner swirl, half the size, turning the other way and faster (Dec 12).
  g.rotate(-t * 0.031);
  g.scale(0.5, 0.5);
  stamp(g, vortexSprite(1));
  g.restore();
  // Small stones, like the ones round her, spiralling in to the heart.
  for (let k = 0; k < 6; k++) {
    const ph = (t * 0.0007 + k / 6) % 1;
    const rr = VAC_RADIUS * (1 - ph) * 0.92 * size;
    const a = k * 1.05 + ph * 5 + t * 0.002;
    const sx = x + Math.cos(a) * rr;
    const sy = y + Math.sin(a) * rr * 0.8;
    const s = 2 + 4.5 * (1 - ph);
    g.globalAlpha = Math.min(1, (1 - ph) * 4, ph * 6);
    outlined(g, '#4e4662', () => {
      g.moveTo(sx - s, sy + s * 0.3);
      g.lineTo(sx - s * 0.4, sy - s);
      g.lineTo(sx + s, sy - s * 0.3);
      g.lineTo(sx + s * 0.4, sy + s);
      g.closePath();
    }, 1);
    g.fillStyle = '#d6b8ff';
    g.fillRect(sx - s * 0.4, sy - s * 0.75, s * 0.8, 0.8);
  }
  g.globalAlpha = 1;
  g.globalAlpha = 1;
  // The rim of the reach, then a hard bright core.
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.beginPath();
  g.arc(x, y, VAC_RADIUS * size, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#c79cff';
  g.lineWidth = 2;
  g.stroke();
  outlined(g, '#12042a', () => g.arc(x, y, 12 * size + 2, 0, Math.PI * 2), 2.5);
  g.strokeStyle = '#f3e6ff';
  g.lineWidth = 2;
  g.beginPath();
  g.arc(x, y, 7 * size, 0, Math.PI * 2);
  g.stroke();
  // Grit dragged in from the edge.
  if (Math.random() < 0.8) {
    const a = rand(0, Math.PI * 2);
    const r = VAC_RADIUS * rand(0.7, 1);
    bit(x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.cos(a) * r * 0.06, -Math.sin(a) * r * 0.06, Math.random() < 0.5 ? '#c79cff' : '#f3e6ff', rand(2, 4), 16);
  }
}

// Slowed by the bike or the vortex: heavy arrows pressing down over the head.
const slowSprite = () =>
  sprite('softslow', [-16, -8, 32, 18], (g) => {
    for (const x of [-9, 9]) {
      outlined(g, '#c7cedb', () => {
        g.moveTo(x - 5, -4);
        g.lineTo(x + 5, -4);
        g.lineTo(x + 5, 1);
        g.lineTo(x + 8, 1);
        g.lineTo(x, 8);
        g.lineTo(x - 8, 1);
        g.lineTo(x - 5, 1);
        g.closePath();
      }, 1.6);
    }
  });
export const drawSoftSlow = (g, x, y) => stamp(g, slowSprite(), x, y + 12);

// A rush of speed: streaks behind whoever has a boost.
export function speedTrail(x, y, vx, color) {
  if (Math.abs(vx) > 4 && Math.random() < 0.7) bit(x - Math.sign(vx) * 12, y - rand(8, 34), -vx * 0.15, 0, color, rand(2, 4), 14);
}

// ---------- Mae's kit (Area 17). Mine, unconfirmed: the whole look. ----------
const FIRE = ['#ff9a2e', '#ffd35c', '#fff1c0'];
const PAPER = ['#c43a3a', '#f3e6cf', GOLD];

// One tongue of lantern fire, baked: an ink edge round the orange, then gold, then a cream heart. It flickers by being stamped taller and shorter.
const flameSprite = (i) =>
  sprite(`maeflame${i}`, [-10, -32, 20, 34], (g) => {
    const lean = (i - 1) * 2.4;
    const tongue = (w, h) => {
      g.moveTo(-w, 0);
      g.quadraticCurveTo(-w, -h * 0.55, lean, -h);
      g.quadraticCurveTo(w, -h * 0.55, w, 0);
      g.closePath();
    };
    outlined(g, FIRE[0], () => tongue(7, 28), 1.6);
    for (const [w, h, color] of [[4.6, 19, FIRE[1]], [2.4, 10, FIRE[2]]]) {
      g.fillStyle = color;
      g.beginPath();
      tongue(w, h);
      g.fill();
    }
  });

// Lantern fire on the boards: exactly FIRE_W wide, the area that throws you.
export function drawFire(g, f, now, mix) {
  const k = f.t - 1 + mix;
  const life = clamp(k / 6, 0, 1) * clamp((FIRE_LIFE - k) / 15, 0, 1);
  if (life <= 0) return;
  const half = FIRE_W / 2;
  g.globalAlpha = 0.8 * life;
  g.fillStyle = '#1a0d06';
  g.fillRect(f.x - half, f.y - 1, FIRE_W, 4);
  g.globalAlpha = life;
  for (let i = 0; i < 6; i++) {
    const x = f.x - half + 5 + (i * (FIRE_W - 10)) / 5;
    const flick = 0.62 + 0.38 * Math.abs(Math.sin(now * 0.011 + i * 1.7 + f.id));
    g.save();
    g.translate(x, f.y + 1);
    g.scale(1, (i % 2 ? 0.78 : 1.05) * flick * life);
    stamp(g, flameSprite(i % 3));
    g.restore();
  }
  g.globalAlpha = 1;
  if (Math.random() < 0.3 * life) bit(f.x + rand(-half, half), f.y - rand(6, 22), rand(-0.3, 0.3), rand(-1.6, -0.6), FIRE[Math.floor(rand(0, 3))], rand(1.4, 2.6), 22, -0.02);
}

// A lantern let down on its cord from above the arena, then cut and drifting down, swaying. The cream band on the floor is where it will burn.
export function drawLantern(g, l, now, mix) {
  const k = l.t - 1 + mix;
  const top = view.t - 4;
  const down = 1 - (1 - clamp(k / 12, 0, 1)) ** 3;
  // `hy`: one already hanging lower (Area 18's garden), cut where it hung.
  const hang = l.hy ?? LANTERN_HANG;
  const y = k <= l.at ? top - 30 + (hang - top + 30) * down : hang + (k - l.at) * LANTERN_FALL;
  const pulse = (Math.sin(now * 0.012 + l.id) + 1) / 2;
  const half = FIRE_W / 2;
  for (const [color, width] of [
    [INK, 4.5],
    [CREAM, 2],
  ]) {
    g.globalAlpha = 0.5 + pulse * 0.35;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(l.x - half, l.bot - 9);
    g.lineTo(l.x - half, l.bot - 2);
    g.lineTo(l.x + half, l.bot - 2);
    g.lineTo(l.x + half, l.bot - 9);
    g.stroke();
  }
  g.globalAlpha = 0.16 + pulse * 0.12;
  g.setLineDash([3, 6]);
  g.strokeStyle = CREAM;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(l.x, y + 16);
  g.lineTo(l.x, l.bot - 4);
  g.stroke();
  g.setLineDash([]);
  g.globalAlpha = 1;
  const hung = k <= l.at;
  g.strokeStyle = INK;
  g.lineWidth = 1.4;
  if (hung) {
    g.beginPath();
    g.moveTo(l.x, top - 40);
    g.lineTo(l.x, y - 14);
    g.stroke();
  }
  g.save();
  g.translate(l.x, y - 14);
  g.rotate(Math.sin(now * 0.003 + l.id * 1.3) * (hung ? 0.06 : 0.24));
  stampEavesLantern(g, { x: 0, y: 0, s: 7 });
  if (!hung) {
    // The cut end of its cord, trailing.
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(Math.sin(now * 0.012 + l.id) * 4, -6, Math.sin(now * 0.009 + l.id) * 2, -12);
    g.stroke();
  }
  g.restore();
}

// The Twirl: a dashed ring turning with her umbrella shows how far it pulls, a solid one how close is too close for the burst.
export function drawTwirl(g, tw, now, mix, at) {
  const k = tw.t - 1 + mix;
  const x = at?.x ?? tw.x;
  const y = (at?.y ?? tw.y) - PH / 2;
  const warm = clamp(k / TWIRL_WARN, 0, 1);
  const end = clamp((k - TWIRL_WARN) / TWIRL_PULL, 0, 1);
  g.setLineDash([10, 8]);
  g.lineDashOffset = -now * 0.05;
  for (const [color, width] of [
    [INK, 4],
    [CREAM, 1.8],
  ]) {
    g.globalAlpha = 0.25 + warm * 0.45;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(x, y, TWIRL_R, 0, Math.PI * 2);
    g.stroke();
  }
  g.setLineDash([]);
  g.lineDashOffset = 0;
  for (const [color, width] of [
    [INK, 5],
    [CREAM, 2.4],
  ]) {
    g.globalAlpha = 0.35 + warm * 0.3 + end * 0.35;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(x, y, TWIRL_BURST, 0, Math.PI * 2);
    g.stroke();
  }
  // While it pulls: streaks of air spiralling in from the ring to her.
  if (k > TWIRL_WARN) {
    g.strokeStyle = CREAM;
    g.lineWidth = 1.6;
    g.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const u = (now * 0.0011 + i / 14) % 1;
      const r = TWIRL_R - (TWIRL_R - TWIRL_BURST) * u;
      const a = i * 2.4 + now * 0.004 + u * 1.6;
      g.globalAlpha = Math.sin(u * Math.PI) * 0.6;
      g.beginPath();
      g.arc(x, y, r, a, a + 0.35);
      g.stroke();
    }
    g.lineCap = 'butt';
  }
  g.globalAlpha = 1;
}

// A row glide's lane: her body's height along the row to where she stops, with chevrons running her way. Exactly what she sweeps.
export function drawGlideLine(g, gd, now, mix, at) {
  const k = gd.t - 1 + mix;
  const going = k > GLIDE_WARN;
  const from = going ? (at?.x ?? gd.x) : gd.x;
  const lo = Math.min(from, gd.x1) - PW / 2;
  const hi = Math.max(from, gd.x1) + PW / 2;
  if (hi - lo < PW + 4) return;
  const y = gd.y - GLIDE_OVER;
  const warm = clamp(k / GLIDE_WARN, 0, 1);
  g.globalAlpha = going ? 0.08 : 0.06 + warm * 0.12;
  g.fillStyle = CREAM;
  g.fillRect(lo, y - PH, hi - lo, PH);
  g.setLineDash([6, 5]);
  for (const [color, width] of [
    [INK, 3.5],
    [CREAM, 1.5],
  ]) {
    g.globalAlpha = going ? 0.25 : 0.35 + warm * 0.4;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.strokeRect(lo, y - PH, hi - lo, PH);
  }
  g.setLineDash([]);
  const mid = y - PH / 2;
  const gap = 34;
  const span = hi - lo;
  const off = (now * 0.14) % gap;
  for (let d = 0; d < span; d += gap) {
    const px = gd.f > 0 ? lo + ((d + off) % span) : hi - ((d + off) % span);
    for (const [color, width] of [
      [INK, 4],
      [CREAM, 2],
    ]) {
      g.globalAlpha = going ? 0.3 : 0.4 + warm * 0.45;
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      g.moveTo(px - gd.f * 5, mid - 7);
      g.lineTo(px + gd.f * 3, mid);
      g.lineTo(px - gd.f * 5, mid + 7);
      g.stroke();
    }
  }
  g.globalAlpha = 1;
}

// One of her thrown war fans, open and spinning, a faint cream trail behind it.
export function drawFan(g, n, x, y, now) {
  const a = Math.atan2(n.vy, n.vx);
  g.strokeStyle = 'rgba(255,241,200,.3)';
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - Math.cos(a) * 6, y - Math.sin(a) * 6);
  g.lineTo(x - Math.cos(a) * 26, y - Math.sin(a) * 26);
  g.stroke();
  g.lineCap = 'butt';
  g.save();
  g.translate(x, y);
  g.rotate(now * 0.016 * (n.vx < 0 ? -1 : 1) + n.id);
  stamp(g, fanSprite());
  g.restore();
}

// Her umbrella blooming open over her head: a ring of cream as the canopy catches, and paper petals.
function canopyBloom(x, y, big) {
  play('canopy');
  ring(x, y, 10, big ? 70 : 50, CREAM, 320, big ? 5 : 4);
  burst(x, y, big ? 16 : 9, big ? 5 : 3.5, PAPER, 3, 26, 0.04);
  addShake(big ? 3 : 2);
}

// ---------- Animations ----------

let particles = [];
let effects = [];
let shake = 0;

function bit(x, y, vx, vy, color, size, life, gravity = 0, kind = 'spark') {
  if (particles.length < maxParticles) particles.push({ x, y, vx, vy, color, size, life, max: life, gravity, kind });
}

function burst(x, y, n, speed, colors, size, life, gravity = 0.08, dir = 0, kind = 'spark') {
  for (let i = 0; i < n; i++) {
    const a = dir ? (dir > 0 ? 0 : Math.PI) + rand(-0.7, 0.7) : rand(0, Math.PI * 2);
    const v = rand(speed * 0.3, speed);
    bit(x, y, Math.cos(a) * v, Math.sin(a) * v, colors[i % colors.length], rand(size * 0.5, size), rand(life * 0.6, life), gravity, kind);
  }
}

function smoke(x, y, n, spread = 1.6, colors = ['#b9bcc4', '#70737d']) {
  // Soft circles are the costliest particles, so there are fewer on phones.
  const count = maxParticles < 300 ? Math.ceil(n / 2) : n;
  for (let i = 0; i < count; i++) {
    bit(x + rand(-8, 8), y + rand(-8, 8), rand(-spread, spread), rand(-2.2, -0.4), colors[i % colors.length], rand(7, 15), rand(24, 44), -0.01, 'smoke');
  }
}

// Rods' Fishery (Dec 4): his shark comes up out of the water under the fall, mouth wide, and takes you down, at once (Dec 5, Adrian: no
// fin in the fight, the take instant).
function sharkTake(x, top) {
  play('jaws');
  effect(TAKE_MS, (g, p) => drawTake(g, x, top, p, performance.now()));
}
// Emman's Kill Pit (Dec 9): a croc comes up out of the wallow where you went in, jaws wide, snaps, and goes back down. He faces the
// arena's middle. Drawn at the trench's top (killpit.js TRENCH, the wallow's water), under the splash.
function crocTake(x) {
  play('jaws');
  const f = x < 480 ? 1 : -1;
  effect(CROC_TAKE_MS, (g, p) => drawCrocTake(g, x, 506, p, performance.now(), f));
}
// The Bronze Guard's pieces (Dec 14): the disc cut into wedges along jagged lines, rim pieces bronze and bowl pieces in its colour, thrown
// out from the face, down under gravity, one bounce on the floor (half a body below where it burst), a slide, then they fade. Revamp (Dec
// 14, later; mine, unseen): each piece is a solid plate now, its broken thickness showing as a dark edge as it turns, the rim's pieces
// keep a rivet, the bowl's their paint over bronze; a scatter of small chips and paint flakes with them; once down they lie flat on the
// floor on a soft shadow instead of standing on end.
const SHARD_MS = 1500;
function guardShatter(x, y, f, col) {
  const floor = y + PH / 2;
  const R = 23;
  const parts = [];
  const cuts = 7;
  const piece = (pts, cx, cy, vx, vy, rim, small) => ({
    pts: pts.map(([px, py]) => [px - cx, py - cy]),
    x0: x + cx,
    y0: y + cy,
    vx,
    vy,
    spin: rand(-0.24, 0.24) * (small ? 1.6 : 1),
    a: rand(-0.3, 0.3),
    fill: rim ? '#c88a40' : col,
    dark: rim ? '#5a3210' : darken(col),
    rim,
    small,
    th: small ? 0.8 : rim ? 2.2 : 1.6,
  });
  for (let i = 0; i < cuts; i++) {
    const a0 = (i / cuts) * Math.PI * 2 + rand(-0.12, 0.12);
    const a1 = ((i + 1) / cuts) * Math.PI * 2 + rand(-0.12, 0.12);
    const mid = (a0 + a1) / 2;
    // The rim's arc piece and the bowl's wedge inside it, each its own shard.
    for (const rim of [true, false]) {
      const r0 = rim ? R * 0.8 : R * rand(0.05, 0.2);
      const r1 = rim ? R : R * 0.8;
      const pts = [];
      const steps = rim ? 4 : 3;
      for (let k = 0; k <= steps; k++) {
        const a = a0 + ((a1 - a0) * k) / steps;
        pts.push([Math.cos(a) * r1, Math.sin(a) * r1]);
      }
      // The torn inner edge, jagged.
      for (let k = steps; k >= 0; k--) {
        const a = a0 + ((a1 - a0) * k) / steps;
        const rr = r0 + (k % 2 ? rand(-2, 2.5) : 0);
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      const cx = pts.reduce((m, q) => m + q[0], 0) / pts.length;
      const cy = pts.reduce((m, q) => m + q[1], 0) / pts.length;
      const out = rim ? rand(3.2, 5.2) : rand(1.8, 3.6);
      // Out from the middle, more to his side of the face (the hit came at it), up a little.
      parts.push(piece(pts, cx, cy, Math.cos(mid) * out + f * rand(0.6, 2), Math.sin(mid) * out - rand(2.5, 4.5), rim, false));
    }
  }
  // Small chips and flakes: bronze and paint, quicker and farther.
  for (let i = 0; i < 12; i++) {
    const a = rand(0, Math.PI * 2);
    const s = rand(1.4, 2.8);
    const pts = [0, 1, 2].map((k) => [Math.cos(k * 2.1 + rand(-0.4, 0.4)) * s, Math.sin(k * 2.1 + rand(-0.4, 0.4)) * s]);
    const d = rand(4, 18);
    const out = rand(3, 6.5);
    parts.push(piece(pts, 0, 0, Math.cos(a) * out + f * rand(0.5, 2.2), Math.sin(a) * out - rand(2, 4), i % 3 === 0, true));
    parts[parts.length - 1].x0 = x + Math.cos(a) * d;
    parts[parts.length - 1].y0 = y + Math.sin(a) * d;
  }
  const shape = (g, s, dx, dy) => {
    g.beginPath();
    s.pts.forEach(([qx, qy], i) => (i ? g.lineTo(qx + dx, qy + dy) : g.moveTo(qx + dx, qy + dy)));
    g.closePath();
  };
  effect(SHARD_MS, (g, p) => {
    const steps = Math.round((p * SHARD_MS) / 16.7);
    const fade = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
    for (const s of parts) {
      let px = s.x0;
      let py = s.y0;
      let vx = s.vx;
      let vy = s.vy;
      let a = s.a;
      let spin = s.spin;
      let bounced = 0;
      let lie = 0;
      for (let k = 0; k < steps; k++) {
        vy += 0.42;
        px += vx;
        py += vy;
        a += spin;
        if (py > floor) {
          py = floor;
          if (bounced++ < 1) {
            vy = -vy * 0.32;
            vx *= 0.6;
            spin *= 0.5;
          } else {
            vy = 0;
            vx *= 0.8;
            spin *= 0.7;
            lie = Math.min(1, lie + 0.12);
          }
        }
      }
      g.save();
      g.globalAlpha = fade;
      // Down on the floor: a soft shadow under it.
      if (py >= floor - 0.5) {
        g.fillStyle = 'rgba(0,0,0,.28)';
        g.beginPath();
        g.ellipse(px, floor + 1, s.small ? 2.4 : 7, s.small ? 0.8 : 1.6, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.translate(px, py - lie * 1.2);
      // Lying down it flattens (seen edge on, from the side) and its turn eases toward the floor's.
      g.scale(1, 1 - lie * 0.5);
      g.rotate(a * (1 - lie * 0.7));
      // Its broken thickness: the same shape, set back and dark, so a turning piece shows a solid edge.
      const tx = Math.cos(a + 0.9) * s.th;
      const ty = Math.sin(a + 0.9) * s.th + s.th * 0.4;
      shape(g, s, tx, ty);
      g.fillStyle = s.rim ? '#4a280c' : '#3a2410';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = s.small ? 0.8 : 1.3;
      g.lineJoin = 'round';
      g.stroke();
      shape(g, s, 0, 0);
      const gr = g.createLinearGradient(4, -6, -5, 6);
      gr.addColorStop(0, s.rim ? '#fff0b8' : s.fill);
      gr.addColorStop(0.45, s.fill);
      gr.addColorStop(1, s.dark);
      g.fillStyle = gr;
      g.fill();
      g.stroke();
      if (!s.small) {
        // The face's own light, soft, and (rim) a rivet; (bowl) bronze showing where the paint tore.
        g.save();
        shape(g, s, 0, 0);
        g.clip();
        const sh = g.createRadialGradient(2, -3, 0, 2, -3, 7);
        sh.addColorStop(0, 'rgba(255,250,230,.42)');
        sh.addColorStop(1, 'rgba(255,250,230,0)');
        g.fillStyle = sh;
        g.fillRect(-12, -12, 24, 24);
        if (!s.rim) {
          g.strokeStyle = 'rgba(200,140,70,.75)';
          g.lineWidth = 1.2;
          g.beginPath();
          s.pts.slice(Math.floor(s.pts.length / 2)).forEach(([qx, qy], i) => (i ? g.lineTo(qx, qy) : g.moveTo(qx, qy)));
          g.stroke();
        }
        g.restore();
        if (s.rim) {
          g.fillStyle = '#6a3c14';
          g.beginPath();
          g.arc(0, 0.3, 0.9, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = '#fff0c8';
          g.beginPath();
          g.arc(0.25, -0.05, 0.45, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.restore();
    }
  });
}
// A soft glow on bronze (Dec 14 revamp, mine): light, not a line; it blooms and is gone.
function guardGlint(x, y, dur, r, hot = '255,246,214') {
  effect(dur, (g, p) => {
    const k = p < 0.25 ? p / 0.25 : 1 - (p - 0.25) / 0.75;
    const rr = r * (0.7 + p * 0.5);
    g.save();
    g.globalCompositeOperation = 'lighter';
    // Painted once per colour (no gradient per frame, CLAUDE.md; Dec 15).
    ilSoft(g, ilSoftSprite(`glint${hot}`, [[0, hot, 0.75], [0.35, '255,190,96', 0.35], [1, '255,160,60', 0]]), x, y, rr, rr, k);
    g.restore();
  });
}
// Soft dust rolled out along the floor from a heavy blow (both ways, or mostly toward f), no ring: low soft clouds that drift, slow,
// swell and thin out, never a hard-edged disc.
function guardDust(x, y, n, reach, f = 0, dur = 620) {
  const puffs = [];
  for (let i = 0; i < n; i++) {
    const dir = f ? (i % 3 === 0 ? -f : f) : i % 2 ? 1 : -1;
    puffs.push({ x: x + dir * rand(0, 6), dir, v: rand(0.35, 1) * reach * 14, r: rand(4, 7.5), up: rand(1, 5), a: rand(0.32, 0.46) });
  }
  effect(dur, (g, p) => {
    const e = 1 - (1 - p) ** 3;
    for (const q of puffs) {
      const px = q.x + q.dir * q.v * e;
      const py = y - 2 - q.up * e - q.r * 0.3;
      const r = q.r * (1 + e * 1.4);
      const a = q.a * (1 - p) * Math.min(1, p * 8);
      // Painted once (no gradient per frame, CLAUDE.md; Dec 15).
      ilSoft(g, ilSoftSprite('dust', [[0, '150,136,116', 1], [0.6, '120,108,92', 0.6], [1, '110,100,86', 0]]), px, py, r, r * 0.7, a);
    }
  });
}
const darken = (hex) => (/^#[0-9a-f]{6}$/i.test(hex) ? '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.5).toString(16).padStart(2, '0')).join('') : hex);

function effect(dur, draw) {
  effects.push({ start: performance.now(), dur, draw });
}

// A cast's ring (Dec 12): thin, in its colour on an ink edge, fading; flat (squash < 1) when it runs along the floor.
function inkRing(x, y, from, to, color, dur, squash = 1) {
  effect(dur, (g, p) => {
    const e = 1 - (1 - p) ** 2;
    const r = from + (to - from) * e;
    g.globalAlpha = (1 - p) * 0.9;
    g.beginPath();
    g.ellipse(x, y, r, r * squash, 0, 0, Math.PI * 2);
    g.strokeStyle = INK;
    g.lineWidth = 3.2 * (1 - p) + 1;
    g.stroke();
    g.strokeStyle = color;
    g.lineWidth = 1.4 * (1 - p) + 0.4;
    g.stroke();
    g.globalAlpha = 1;
  });
}
// A barrel's smoke (Dec 14): one thin thread curling up off it and thinning out, never a cloud.
function wisp(x, y, f, dur = 620) {
  const s = rand(0, 6);
  effect(dur, (g, p) => {
    g.fillStyle = '#d5d2ca';
    g.globalAlpha = (1 - p) * 0.42;
    g.beginPath();
    for (let i = -14; i <= 14; i++) {
      const v = 1 - Math.abs(i) / 14;
      const w = Math.sin(v * Math.PI) * (1.1 + p * 1.4) * Math.sign(i);
      g.lineTo(x + f * (3 + v * 10 + p * 8) + Math.sin(v * 5 + s + p * 5) * (1 + v * 4) + w, y - v * 26 * Math.min(1, p * 2.4) - p * 12);
    }
    g.fill();
    g.globalAlpha = 1;
  });
}

function ring(x, y, from, to, color, dur, width = 4) {
  effect(dur, (g, p) => {
    g.globalAlpha = 1 - p;
    g.strokeStyle = color;
    g.lineWidth = width * (1 - p) + 0.5;
    g.beginPath();
    g.arc(x, y, from + (to - from) * p, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  });
}

// A round stopped on William's shield (Dec 9, Adrian: "an effect ... to know that he is immune"): a glassy ping, a white star where it
// struck, the round itself glancing off back and away as a short streak, sparks back the way it came, a flat ring on the glass, a
// small kick, and "BLOCKED" over it now and then so it reads at once. The dome's own flash and ripple are shield.js. k: 1, more for
// the rifle.
let blockedAt = 0;
export function shieldBlock(x, y, dir, k = 1) {
  play('shieldblock');
  if (Math.random() < 0.5) play('ricochet');
  addShake(1.5 * k);
  burst(x, y, Math.round(9 * k), 5 * k, ['#ffffff', '#fff0c0', GOLD, CREAM], 2.2, 14, 0.14, -dir);
  const up = rand(-1.1, -0.25);
  effect(260, (g, p) => {
    g.save();
    g.globalCompositeOperation = 'lighter';
    // The star: four points of light, the long pair upright along the lens.
    const r = (1 - p) * 13 * k;
    g.globalAlpha = 1 - p;
    g.fillStyle = '#fffaf0';
    g.beginPath();
    g.moveTo(x, y - r * 1.6);
    g.lineTo(x + r * 0.16, y);
    g.lineTo(x, y + r * 1.6);
    g.lineTo(x - r * 0.16, y);
    g.closePath();
    g.moveTo(x - r, y);
    g.lineTo(x, y - r * 0.16);
    g.lineTo(x + r, y);
    g.lineTo(x, y + r * 0.16);
    g.closePath();
    g.fill();
    glowAt(g, '255,236,190', x, y, 10 + 12 * k * (1 - p), 0.9 * (1 - p));
    // The glance: the round going off back the way it came, tilted away, quick.
    const e = Math.min(1, p * 1.6);
    const len = 70 * k;
    const ax = x - dir * len * e;
    const ay = y + up * len * e * 0.6;
    const bx = x - dir * len * Math.max(0, e - 0.35);
    const by = y + up * len * Math.max(0, e - 0.35) * 0.6;
    g.globalAlpha = 1 - p;
    g.strokeStyle = 'rgba(255,214,140,.5)';
    g.lineWidth = 4 * k;
    g.beginPath();
    g.moveTo(bx, by);
    g.lineTo(ax, ay);
    g.stroke();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 1.4 * k;
    g.stroke();
    g.restore();
  });
  // The ring on the glass: seen side on, so flat and tall.
  effect(280, (g, p) => {
    g.globalAlpha = 1 - p;
    g.strokeStyle = CREAM;
    g.lineWidth = 2.2 * (1 - p) + 0.4;
    g.beginPath();
    g.ellipse(x, y, 3 + 9 * p * k, 6 + 30 * p * k, 0, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
  });
  const now = performance.now();
  if (now - blockedAt > 2600) {
    blockedAt = now;
    shout('BLOCKED', x - dir * 10, y - 34, CREAM, 22);
  }
}

// Ink (Dec 10): the kit's display face with an ink edge and an ink drop under it; `tilt` turns it (KO! leans back).
function shout(text, x, y, color, size = 32, tilt = 0) {
  // Never over the Lobby: the home's fight (it sets noShake) shows no call-outs behind the menus (Dec 11).
  if (noShake) return;
  if (text !== 'KO!' && text === text.toUpperCase()) text = text[0] + text.slice(1).toLowerCase(); // sentence case, as the mockup's "Stunned"
  effect(800, (g, p) => {
    const pop = Math.min(1, p * 7);
    g.save();
    g.translate(clamp(x, view.l + 90, view.l + view.w - 90), clamp(y, view.t + 60, H - 40) - p * 26);
    g.rotate(tilt);
    g.scale(pop * (1.25 - Math.min(0.25, p * 1.5)), pop * (1.25 - Math.min(0.25, p * 1.5)));
    g.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
    g.textAlign = 'center';
    g.font = `italic 800 ${size}px Tourney, Sora, sans-serif`;
    g.lineJoin = 'round';
    g.lineWidth = Math.max(5, size * 0.12);
    g.strokeStyle = INK;
    g.fillStyle = INK;
    g.fillText(text, 0, size * 0.07);
    g.strokeText(text, 0, size * 0.07);
    g.strokeText(text, 0, 0);
    g.fillStyle = color;
    g.fillText(text, 0, 0);
    g.restore();
  });
}

// One plank off Area 10's barricade, flung toward you, turning as it falls into the water.
const BAR_TAG = 250;
const plankSprite = () =>
  sprite('flyplank', [-34, -8, 68, 16], (g) => {
    const wood = g.createLinearGradient(0, -6, 0, 6);
    wood.addColorStop(0, '#9a6e3e');
    wood.addColorStop(1, '#4e3216');
    outlined(g, wood, () => g.roundRect(-32, -6, 64, 12, 2), 2);
    g.fillStyle = '#c4ccd8';
    for (const px of [-24, 24]) g.fillRect(px - 1.5, -1.5, 3, 3);
  });
function plank(x, y, dir, i) {
  const vx = dir * rand(4, 9);
  const vy = rand(-9, -4);
  const spin = rand(-0.3, 0.3) + dir * 0.12;
  effect(1100 + i * 40, (g, p) => {
    const t = p * 34;
    g.save();
    g.translate(x + vx * t, y + vy * t + 0.8 * t * t);
    g.rotate(spin * t);
    g.globalAlpha = p > 0.8 ? (1 - p) / 0.2 : 1;
    stamp(g, plankSprite());
    g.restore();
  });
}

export const addShake = (n) => {
  if (!CALM && !noShake) shake = Math.max(shake, n);
};

let lastTracer = null;
const heroAt = new Map();

// Where each hero was last drawn, so an animation can follow them.
// lift: how far his barrel is over the line his rounds fly on (client.js `barrelLift`).
export const noteHero = (id, x, y, f, hero, lift = AIM_LIFT) => heroAt.set(id, { x, y, f, hero, lift });
export const positionOf = (id) => heroAt.get(id);
// A crate gun coming up out of its case into the hands (drops.js): the hands are empty till it's there.
const rising = new Map();
export const raiseGun = (id, ms) => rising.set(id, performance.now() + ms);
export const gunRising = (id) => rising.get(id) > performance.now();

// The Sprinter's arc gun (Dec 12): a jagged bolt of lightning, not a beam. Two shapes of it made once per shot and flicked between, a fork
// or two off it, gold glow round a white core, and sparks where it stops. Where it hits is the sim's; this is only its look.
function boltJag(x0, x1, y0, y1, amp) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 22));
  const pts = [[x0, y0]];
  for (let i = 1; i < n; i++) pts.push([x0 + ((x1 - x0) * i) / n + rand(-5, 5), y0 + ((y1 - y0) * i) / n + rand(-amp, amp)]);
  pts.push([x1, y1]);
  return pts;
}
function arcBolt(start, stop, y0, y) {
  const shapes = [boltJag(start, stop, y0, y, 8), boltJag(start, stop, y0, y, 8)];
  const forks = shapes.map((pts) =>
    pts.filter((_, i) => i > 0 && i < pts.length - 1 && Math.random() < 0.3).map(([x, yy]) => {
      const d = Math.sign(stop - start);
      return [[x, yy], [x + d * rand(8, 14), yy + rand(-12, 12)], [x + d * rand(16, 26), yy + rand(-18, 18)]];
    }),
  );
  const path = (g, pts) => {
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  };
  effect(260, (g, p) => {
    const fade = 1 - p;
    const k = Math.floor(p * 9) % 2;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const [color, width] of [
      [`rgba(255,190,50,${fade * 0.45})`, 9 * fade + 2],
      [INK, 3.2 * fade + 1.4],
      [`rgba(255,226,90,${fade})`, 2.2 * fade + 1],
      [`rgba(255,252,230,${fade})`, 0.9 * fade + 0.4],
    ]) {
      g.strokeStyle = color;
      g.lineWidth = width;
      path(g, shapes[k]);
      g.stroke();
      if (p < 0.6) for (const f of forks[k]) {
        g.lineWidth = width * 0.6;
        path(g, f);
        g.stroke();
      }
    }
    g.lineCap = 'butt';
  });
  burst(stop, y, 8, 5, ['#fff6c8', GOLD, '#ffd23a'], 2.4, 14, 0.06, Math.sign(start - stop));
}

// Who fired last, what and when, so everyone's gun flashes and kicks, not only yours (Adrian, Dec 14). A decoy's shot comes in its
// owner's name from somewhere else: not his.
const shotOf = new Map();
export function flashOf(id, now) {
  const s = shotOf.get(id);
  return s ? Math.max(0, (GUNS[s.gun].cool > 12 ? 5 : 3) - Math.max(0, now - s.at) / 33) : 0;
}
export const flashGunOf = (id) => shotOf.get(id)?.gun ?? PISTOL;
function shotEffect(f) {
  const { x, g: gun } = f;
  const at = heroAt.get(f.id);
  if (at && Math.abs(at.x - x) < 60) shotOf.set(f.id, { gun, at: performance.now() });
  // y: the barrel. lineY: a long shot's line at x, coming down to the rules' own.
  const lift = liftOf(f.id, gun);
  const y = f.y - lift;
  const lineY = (at) => f.y - gunLift(lift, Math.abs(at - x), LONG_RUN);
  if (gun === SNIPER_GUN) {
    // Sniper: a white-hot trace across the arena. It stops short if the bullet connects.
    play('snipe');
    const start = x + f.f * 44;
    const tracer = { end: start + f.f * 1100, start: x, y: f.y, lift };
    lastTracer = tracer;
    effect(380, (g, p) => {
      const fade = 1 - p;
      for (const [color, width] of [
        [`rgba(255,150,40,${fade * 0.45})`, 11 * fade + 1],
        [`rgba(255,241,184,${fade})`, 4 * fade + 0.5],
        [`rgba(255,255,255,${fade})`, 1.6],
      ]) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(start, lineY(start));
        g.lineTo(tracer.end, lineY(tracer.end));
        g.stroke();
      }
    });
    ring(start, y, 4, 34, CREAM, 220, 5);
    burst(start, y, 12, 7, [CREAM, GOLD], 3, 16, 0.08, f.f);
    addShake(6);
  } else if (gun === LASER || gun === ARC) {
    play('laser');
    const start = x + f.f * (gun === LASER ? 33 : 40);
    const stop = f.to ?? start + f.f * 2200;
    if (gun === ARC) {
      arcBolt(start, stop, y, lineY(stop));
      addShake(4);
      return;
    }
    // Dec 14 (Adrian: like a real laser, through everything): it snaps on full across the screen, light runs down it, then it thins to a
    // hot thread and goes; straight along the barrel (its hit band, sim.js GUN_BEAM_HALF, reaches the barrel's height). Mine.
    effect(360, (g, p) => {
      const on = Math.min(1, p / 0.06);
      const thin = p < 0.14 ? 1 : 1 - (p - 0.14) / 0.86;
      const end = start + (stop - start) * on;
      g.lineCap = 'round';
      for (const [color, width] of [
        [`rgba(70,200,255,${0.28 * thin})`, 26 * thin + 1],
        [`rgba(110,220,255,${0.85 * thin})`, 10 * thin + 0.8],
        [`rgba(240,252,255,${Math.min(1, thin * 1.5)})`, 3.4 * thin + 0.8],
      ]) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(start, y);
        g.lineTo(end, y);
        g.stroke();
      }
      if (p < 0.55) {
        g.fillStyle = `rgba(255,255,255,${1 - p / 0.55})`;
        for (let k = 0; k < 6; k++) {
          const u = (p * 2.2 + k / 6) % 1;
          g.fillRect(start + (end - start) * u - 5, y - 1.4 - 2 * thin, 10, 2.8 + 4 * thin);
        }
      }
      g.lineCap = 'butt';
    });
    ring(start, y, 3, 24, '#c9f6ff', 220, 3);
    // The barrel cooling: a thin wisp off it.
    wisp(start - f.f * 4, y - 2, f.f);
    addShake(5);
  } else if (FAMILY[gun] === 'pellet') {
    // Dec 14: the double breaks open, so it throws no hull; the pump's comes out red as it's worked. A grey breath off the muzzle.
    play(gun === SAWNOFF ? 'sawnoff' : gun === PUMP ? 'pump' : 'shotgun');
    const m = gun === SAWNOFF ? 22 : 34;
    burst(x + f.f * m, y, gun === SAWNOFF ? 14 : 10, gun === SAWNOFF ? 6 : 8, [CREAM, GOLD, '#ff9a2e'], 3, gun === SAWNOFF ? 9 : 12, 0.05, f.f, 'streak');
    wisp(x + f.f * (m + 2), y - 2, f.f);
    if (gun === PUMP) bit(x + f.f * 18, y - 2, -f.f * rand(0, 1.2), -rand(3.4, 5), '#d9412b', 4.6, 34, 0.3, 'case');
    addShake(gun === SHOTGUN ? 6 : 5);
  } else if (gun === CRESCENT) {
    play('crescent');
    burst(x + f.f * 16, y, 5, 3, [CREAM, '#c9d0da'], 2, 10, 0, f.f);
  } else if (gun === ROCKET) {
    play('rocketFire');
    // The tube's backblast: a short cone of fire out behind, sparks, a thread of smoke.
    effect(150, (g, p) => {
      g.globalAlpha = 1 - p;
      for (const [c, l, w] of [['#f0500f', 44, 9], ['#ffb321', 30, 6], [CREAM, 15, 3]]) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x - f.f * 11, y);
        g.quadraticCurveTo(x - f.f * (13 + l * 0.4), y - w * 1.4, x - f.f * (14 + l * (0.6 + p * 0.6)), y + rand(-2, 2));
        g.quadraticCurveTo(x - f.f * (13 + l * 0.4), y + w * 1.4, x - f.f * 11, y);
        g.fill();
      }
      g.globalAlpha = 1;
    });
    burst(x - f.f * 20, y, 8, 6, ['#ffb321', '#f0500f', CREAM], 2.4, 12, 0.05, -f.f, 'streak');
    wisp(x - f.f * 18, y - 3, -f.f);
    addShake(4);
  } else if (gun === FLAME) {
    play('flame');
  } else if (gun === SNUFF) {
    play('snuffbolt');
    smoke(x + f.f * 20, y, 5, 0.7, ['#6b6862', '#4a4844']);
  } else {
    play(SHOT_SOUND[gun] ?? 'shot');
    // The case, out of the gun's port, tumbling; the belt gun's links with it; the battle rifle's breath of smoke.
    bit(x + f.f * 19, y - 2, -f.f * rand(-0.4, 0.9), -rand(3, 4.4), GOLD, gun === BATTLE ? 4.4 : 3.4, 26, 0.34, 'case');
    if (gun === BELT && Math.random() < 0.5) bit(x + f.f * 8, y + 4, -f.f * rand(0.5, 1.5), rand(0, 1), '#3a3f48', 2.4, 20, 0.3);
    if (gun === BATTLE) {
      wisp(x + f.f * 42, y - 2, f.f);
      addShake(3);
    }
  }
}

const SHOT_SOUND = { [MINIGUN]: 'minigun', [RIFLE]: 'rifle', [CARBINE]: 'carbine', [BATTLE]: 'battle', [DRUM]: 'drumgun', [BELT]: 'beltgun' };
export function trigger(f) {
  const { x, y } = f;
  if (f.k.startsWith('vq')) return vesperTrigger(f);
  if (f.k === 'shot') {
    shotEffect(f);
  } else if (f.k === 'hit') {
    play('hit');
    if (f.g === LASER) {
      // The laser through someone (Dec 14): white-hot sparks and a scorch ring.
      play('lasersear');
      burst(x, y - AIM_LIFT, 14, 7, ['#ffffff', '#c9f6ff', '#58e1ff'], 2.6, 16, 0.08, f.f, 'streak');
      ring(x, y - AIM_LIFT, 4, 30, '#c9f6ff', 240, 4);
      addShake(4);
      return;
    }
    // Dec 14: hot streaks on the way it was going, a few back, a small four-point flash where it struck.
    burst(x, y, 9, 8, [CREAM, GOLD, '#ff9a2e'], 2.8, 13, 0.1, f.f, 'streak');
    burst(x, y, 4, 4, [CREAM, GOLD], 2.2, 10, 0.1, -f.f, 'streak');
    effect(110, (g, p) => star(g, x, y, 13 * (1 - p) + 2, CREAM));
    addShake(3);
  } else if (f.k === 'dropland') {
    dropLand(x, y, f.i);
  } else if (f.k === 'dropgone') {
    dropGone(x, y, f.i);
  } else if (f.k === 'ward') {
    // Dec 5: a shot glancing off a respawn ward, white sparks back the way it came; drawWard flashes the shell.
    play('ricochet');
    ring(x, y, 3, 26, '#ffffff', 200, 3);
    burst(x, y, 7, 5, ['#ffffff', CREAM], 2.4, 14, 0.1, -f.f);
  } else if (f.k === 'hide') {
    // Area 7's croc (Dec 8, later, Adrian: "bullet bounces on his skin"): the round glances off his scutes, up and back the way it came,
    // white-hot sparks, a few flakes of his dried mud.
    play('ricochet');
    burst(x, y, 9, 6, ['#fff6d8', CREAM, GOLD], 2.2, 12, 0.12, -f.f);
    burst(x, y, 5, 2.6, ['#5a5038', '#3a3424'], 2.2, 22, 0.3, -f.f);
    ring(x, y, 2, 16, '#fff6d8', 150, 2);
    const up = rand(0.35, 0.7);
    effect(170, (g, p) => {
      g.globalAlpha = 1 - p;
      g.strokeStyle = '#fff6d8';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x - f.f * 70 * p * Math.cos(up), y - 70 * p * Math.sin(up));
      g.lineTo(x - f.f * (70 * p + 22) * Math.cos(up), y - (70 * p + 22) * Math.sin(up));
      g.stroke();
      g.globalAlpha = 1;
    });
  } else if (f.k === 'glass') {
    // Area 1's tower (Nov 16): a man through a window. Shards fly his way and fall; factory.js keeps the pane broken.
    play('glass');
    play('crash');
    burst(x, y, 30, 9, ['#e8f2ff', '#bcd2ee', '#ffffff', '#8aa6c8'], 4, 30, 0.16, f.f);
    burst(x, y + 10, 14, 6, ['#6a5a48', '#3a2e24'], 3, 20, 0.2, f.f);
    addShake(5);
  } else if (f.k === 'letgo') {
    play('swoosh');
  } else if (f.k === 'swinggrab') {
    // A crane hook (mechhook.js: Mech William's bay and Area 13's Garage): your hands on it, off it, the creak at a big swing's top.
    play('clank');
    burst(x, y, 4, 3, ['#fff6d8', '#ffd35c', '#ff9a2e'], 1.4, 10, 0.2);
  } else if (f.k === 'swingoff') {
    play('clampcable');
  } else if (f.k === 'swingtop') {
    play('ropecreak');
  } else if (f.k === 'clear') {
    // The floor's clear: the rope runs on.
    play('line');
  } else if (f.k === 'hitbig') {
    play('hitbig');
    if (lastTracer) lastTracer.end = x;
    ring(x, y, 8, 86, GOLD, 360, 8);
    ring(x, y, 4, 54, CREAM, 260, 5);
    burst(x, y, 26, 11, [CREAM, GOLD, '#ff9a2e', '#ff5a2e'], 4.5, 26, 0.12, f.f);
    shout('BOOM', x, y - 54, GOLD, 26);
    addShake(11);
  } else if (f.k === 'equip') {
    // Long Shot (Dec 12 revamp: the big gold ring read as a sticker): a thin reticle closes on him as the rifle comes round, two
    // crossing ticks lock, and a glint runs down the scope.
    play('equip');
    effect(520, (g, p) => {
      const at = positionOf(f.id) || f;
      const k = Math.min(1, p / 0.45);
      const e = 1 - (1 - k) ** 3;
      const r = 48 - 28 * e;
      g.save();
      g.translate(at.x, at.y - 28);
      g.rotate((1 - e) * 0.8);
      g.globalAlpha = p > 0.6 ? (1 - p) / 0.4 : 0.9;
      for (const [c, w] of [[INK, 3], [CREAM, 1.2]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.arc(0, 0, r, 0, Math.PI * 2);
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          g.moveTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
          g.lineTo(Math.cos(a) * (r + 7), Math.sin(a) * (r + 7));
        }
        g.stroke();
      }
      g.restore();
      if (p > 0.4 && p < 0.75) star(g, at.x + at.f * (14 + (p - 0.4) * 50), at.y - 33, 9 * Math.sin(((p - 0.4) / 0.35) * Math.PI), CREAM);
    });
    shout('5 ROUNDS', x, y - 70, GOLD, 22);
  } else if (f.k === 'throw') {
    // Trapper: the rope whirls round in a circle before it lets go.
    play('netcast');
    effect(150, (g, p) => {
      const at = positionOf(f.id) || f;
      g.strokeStyle = `rgba(243,225,176,${1 - p})`;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(at.x, at.y - 44, 22 + p * 12, p * 7, p * 7 + 4.2);
      g.stroke();
    });
  } else if (f.k === 'snare') {
    // Trapper: the net slams shut and rope fibres fly off. Dec 15: his nets (the Snare Net, Ken's big net) clap shut with their weights; the
    // ground snare keeps its own snap.
    play(f.net ? 'netcatch' : 'snare');
    ring(x, y, 54, 16, '#f3e1b0', 200, 6);
    burst(x, y, 16, 6, ['#f3e1b0', '#cdb27a'], 3, 20, 0.2);
    shout('TRAPPED', x, y - 62, '#f3e1b0', 24);
    addShake(4);
  } else if (f.k === 'netdrop') {
    play('netmiss');
    effect(420, (g, p) => {
      g.save();
      g.globalAlpha = 1 - p;
      g.translate(x + f.f * 40 * p, y + 90 * p * p);
      g.scale(1, 0.6);
      netShape(g, 26 * (1 - p * 0.3), p * 3);
      g.restore();
    });
  } else if (f.k === 'decoy') {
    // Ninja: a smoke bomb goes off at the feet, and his shadow is left standing in the cloud.
    play('smokebomb');
    smoke(x, y + 14, 14);
    smoke(x, y + 6, 10, 1.2, SHADOW_SMOKE);
    ring(x, y + 16, 6, 54, '#d6d8de', 320, 5);
  } else if (f.k === 'fade') {
    play('fade');
    smoke(x, y, 14, 1);
    burst(x, y, 14, 4, ['#8a5a2b', '#c79a5e'], 4, 24, 0.22);
  } else if (f.k === 'teleport') {
    // Ninja: a burst of smoke where you were, the shadow tears into black smoke, and you stand where it stood.
    play('teleport');
    const { fromX, fromY } = f;
    effect(220, (g, p) => {
      const fade = 1 - p;
      for (let i = 0; i < 6; i++) {
        const off = -15 + i * 6;
        g.strokeStyle = `rgba(235,238,245,${fade * (i % 2 ? 0.8 : 0.45)})`;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(fromX + (x - fromX) * p * 0.6, fromY + off + (y - fromY) * p * 0.6);
        g.lineTo(x, y + off);
        g.stroke();
      }
    });
    smoke(fromX, fromY, 22);
    smoke(x, y, 16, 2.2, SHADOW_SMOKE);
    effect(300, (g, p) => {
      g.save();
      g.translate(fromX, fromY);
      g.rotate(p * 8);
      g.globalAlpha = 1 - p;
      star(g, 0, 0, 22 * (1 - p * 0.3), '#d6d8de');
      g.restore();
    });
    addShake(4);
  } else if (f.k === 'speed') {
    // Sprinter: a jolt of lightning and a ring blown outward.
    play('speed');
    inkRing(x, y, 12, 64, '#ffd92e', 320);
    // Dec 12 revamp: forks of lightning off the coil, ink-edged with a cream core, gone in a flicker.
    for (let i = 0; i < 3; i++) {
      const a = rand(0, Math.PI * 2);
      const kink = Array.from({ length: 4 }, () => [rand(-6, 6), rand(-6, 6)]);
      effect(200, (g, p) => {
        const n = Math.ceil((1 - (1 - Math.min(1, p * 3)) ** 2) * 4);
        g.globalAlpha = 1 - p;
        g.lineJoin = 'round';
        for (const [c, w] of [[INK, 3.4], ['#ffd92e', 2], ['#fff8d6', 0.8]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(x, y);
          for (let k = 0; k < n; k++) g.lineTo(x + Math.cos(a) * 14 * (k + 1) + kink[k][0], y + Math.sin(a) * 14 * (k + 1) + kink[k][1]);
          g.stroke();
        }
        g.globalAlpha = 1;
      });
    }
    shout('OVERDRIVE', x, y - 66, '#ffd92e', 22);
  } else if (f.k === 'shrink') {
    // Shifter (Dec 12): the flask goes down and he sheds jelly: beads thrown off him and a puddle left that sinks away. Anyone else
    // carrying Shrink gets the same burst.
    play('shrink');
    inkRing(x, y + 8, 34, 6, '#8df0d8', 220);
    for (let i = 0; i < 12; i++) {
      const a = -Math.PI / 2 + rand(-1.2, 1.2);
      const v = rand(2.2, 4.6);
      bit(x + rand(-12, 12), y + rand(-14, 4), Math.cos(a) * v, Math.sin(a) * v, i % 3 ? '#3fd4b6' : '#8df0d8', rand(2.2, 3.8), rand(22, 34), 0.28, 'drop');
    }
    const fx0 = x;
    const fy0 = y + 22;
    effect(900, (g, p) => {
      const w = 26 * (1 - p * 0.5);
      g.globalAlpha = 1 - p;
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(fx0, fy0, w + 1.4, 3.4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#3fd4b6';
      g.beginPath();
      g.ellipse(fx0, fy0 - 0.3, w, 2.2, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(235,255,250,.7)';
      g.beginPath();
      g.ellipse(fx0 - w * 0.3, fy0 - 0.9, w * 0.3, 0.6, 0, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = 1;
    });
  } else if (f.k === 'lob') {
    play('throw');
  } else if (f.k === 'nadepin') {
    // Big Juno's (Nov 29): the pin out, a glint off it.
    play('nadepin');
    burst(x - f.f * 10, y - 54, 4, 3, [GOLD, CREAM], 2, 14, 0.2);
  } else if (f.k === 'nadeboom') {
    // A frag going off on a floor: grit and scorched bits thrown up and falling back (the blast itself is `blast`). Nov 29, later: no
    // snow powder, it goes off in every area now.
    burst(x, y - 4, 26, 12, ['#2a2622', '#5a4a3a', '#8a7a66', '#1a1816'], 4.5, 36, 0.32);
  } else if (f.k === 'loadcut') {
    play('crack');
  } else if (f.k === 'keepspark') {
    // The Storm Keep (Dec 15, keepstorm.js): a mast starting to crackle, the warning before its bolt (the arcs are stormkeep.js's).
    play('crackle');
    play('zap');
  } else if (f.k === 'keepbolt') {
    // The bolt hits the mast: the crack, a hard shake, white and gold sparks off its tip.
    play('strike');
    addShake(f.f === 2 ? 12 : 8);
    burst(x, y - 4, 22, 9, ['#ffffff', '#fff2c8', '#e8c060', '#c9a24a'], 2.2, 22, 0.16);
  } else if (f.k === 'keepbreak') {
    // The crown going: its roof and storey breaking off and falling past the keep (drawn in stormkeep.js), tiles and splinters off it.
    play('cavein');
    play('crumble');
    addShake(14);
    burst(x, y + 6, 36, 10, ['#5a6374', '#3c4352', '#171b23', '#c9a24a', '#231a14'], 3.4, 46, 0.34);
  } else if (f.k === 'bridgego') {
    play('cavein');
    play('crumble');
    addShake(9);
    burst(x, y + 6, 30, 50, ['#ffffff', '#e6edf8', '#c8d4e8', '#3a4459'], 4, 40, 0.3);
  } else if (f.k === 'caught') {
    play('rumble');
  } else if (f.k === 'blast') {
    // A gift or rocket going off: flash, shockwave, fire and thrown debris. A gift throws wrapping paper too.
    play('blast');
    const r = f.r;
    if (f.gift) {
      // Santa's gift (Dec 12): a cream flash, a ring out to the shove's reach, the box's paper and ribbon flung out to flutter down, gold sparks.
      effect(150, (g, p) => glowAt(g, '255,246,222', x, y, r * (0.3 + p * 0.35), (1 - p) * 1.2));
      ring(x, y, r * 0.2, r, CREAM, 320, 7);
      ring(x, y, r * 0.1, r * 0.72, GOLD, 220, 3);
      const paper = ['#d8301f', '#e8452f', GOLD, '#2e8c42', '#fff6e6'];
      for (let i = 0; i < 34; i++) {
        const a = -Math.PI * rand(0.04, 0.96);
        const v = rand(4, 11);
        bit(x, y - 6, Math.cos(a) * v, Math.sin(a) * v, paper[i % 5], rand(5, 8), rand(45, 80), 0.14, 'paper');
      }
      // Its ribbon: a few long gold strips, slower to fall.
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * rand(0.15, 0.85);
        bit(x, y - 8, Math.cos(a) * rand(3, 7), Math.sin(a) * rand(5, 9), GOLD, rand(9, 12), rand(60, 90), 0.1, 'paper');
      }
      burst(x, y, 14, 9, [GOLD, CREAM], 3, 22, 0.2);
      addShake(10);
      return;
    }
    {
      // Every blast since Dec 14 (the rocket's old flat orange disc gone), no smoke cloud unless it's his. Big Juno's grenades (Nov 29, /rate: the flat disc read as a sticker): a soft white core, a gold-orange ball rising off it, smoke.
      // Nov 29, later (Adrian: bigger, faster): it pops at once to full size and is gone in a third of a second; a hard white flash,
      // the fireball, a fast shock ring out to the push's edge, shrapnel streaks, then the smoke hangs.
      effect(90, (g, p) => glowAt(g, '255,255,245', x, y, r * (0.55 + p * 0.3), (1 - p) * 1.4));
      effect(300, (g, p) => {
        const e = 1 - (1 - p) ** 3;
        glowAt(g, '255,236,190', x, y, r * (0.45 + e * 0.35), (1 - p) ** 2 * 1.2);
        glowAt(g, '255,150,40', x, y - e * 16, r * (0.6 + e * 0.45), (1 - p) * 0.95);
        glowAt(g, '90,46,24', x, y - 8 - e * 26, r * (0.35 + e * 0.5), p * (1 - p) * 1.4);
      });
      ring(x, y, r * 0.15, r, CREAM, 200, 5);
      ring(x, y, r * 0.1, r * 0.7, '#ff9a3a', 160, 3);
      // Shrapnel: quick bright streaks out flat and up, then hot specks.
      for (let i = 0; i < 18; i++) {
        const a = -Math.PI * rand(0.02, 0.98) + (i % 3 ? 0 : Math.PI * rand(-0.1, 0.1));
        const v = rand(9, 17);
        bit(x, y - 4, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? '#ffe9a8' : '#ffb04a', rand(2, 3.4), rand(10, 18), 0.35, 'streak');
      }
      burst(x, y, 30, 13, [CREAM, GOLD, '#ff7a1a', '#3a3a40'], 4.5, 26, 0.3, 0, 'streak');
      if (f.soft) smoke(x, y - 12, 16, 2.8, ['#55555c', '#34343a', '#24242a']);
      addShake(12);
    }
  } else if (f.k === 'wave') {
    // Dusk (Dec 14 revamp): the brush stroke she paints in the air, the wave rearing up out of it (drawWave), a little black ink
    // no ring or smoke (they hid her face). No cyan.
    play('wave');
    inkStroke(x, y + 18, f.f || 1);
  } else if (f.k === 'blinded') {
    // The slashed eye over their head says it now (heroes.js `blindIcon`, Dec 14: no BLINDED shout); here only a puff of black ink
    // where the wave struck them.
    play('blind');
    smoke(x, y - 10, 8, 1.4, ['#0b0b0d', '#18181b']);
    burst(x, y - 14, 8, 3, [DINK], 2.2, 18, 0.25);
  } else if (f.k === 'dash') {
    // Anyone's dash: wind rings along the path and a burst of air at the start.
    play('dash');
    for (let i = 0; i < 4; i++) {
      const gx = x + f.f * i * 28;
      setTimeout(() => ring(gx, y, 8, 30, '#c9fbff', 180, 4), i * 28);
    }
    effect(260, (g, p) => {
      const fade = 1 - p;
      for (let i = 0; i < 7; i++) {
        const off = -24 + i * 8;
        g.strokeStyle = `rgba(210,250,255,${fade * 0.75})`;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - f.f * (24 + (i % 3) * 18), y + off);
        g.lineTo(x + f.f * 110 * p, y + off);
        g.stroke();
      }
    });
    addShake(3);
  } else if (f.k === 'block' && f.gd) {
    // On the Bronze Guard (Dec 12): bronze chips off the shield's face, no bubble, no shout. Dec 14 revamp: a bloom of light on the bronze
    // where it struck, no ring.
    play('bronze');
    const sx = x - f.f * 26;
    burst(sx, y, 9, 5, ['#e0a85a', '#ffe1a0', CREAM], 2.2, 14, 0.12, -f.f);
    guardGlint(sx, y, 160, 16);
  } else if (f.k === 'guardcrack') {
    // The guard gives (Dec 14): a dull split in the bronze, flakes of its paint and chips off its face, a puff of grit, a small kick.
    // Revamp (later): light where it split instead of a ring; heavier at 2 left.
    play('guardcrack');
    const col = f.c || '#a8242a';
    const big = f.st > 1;
    burst(x, y, big ? 14 : 9, 4.5, [col, '#c48a46', '#5a3210', col], 2.6, 22, 0.18, -f.f);
    burst(x, y, 5, 3, ['#ffe1a0', CREAM], 1.6, 10, 0.05);
    guardGlint(x, y, 200, big ? 26 : 18);
    addShake(big ? 3 : 2);
  } else if (f.k === 'guardbreak') {
    // It goes (Dec 14, "on 0 it will disappear"): a flash of light on its face, then it bursts into its pieces, rim bronze and painted
    // bowl, tumbling out and down, bouncing once on the floor and lying a moment before they fade; sparks, a little dust, a kick. Revamp
    // (later): the flash is light, not a flat disc; no ring.
    play('guardbreak');
    guardShatter(x, y, f.f, f.c || '#a8242a');
    burst(x, y, 16, 7, ['#ffe1a0', '#ff9a2e', CREAM], 2.4, 16, 0.1);
    guardGlint(x, y, 220, 44);
    guardDust(x, y + PH / 2, 6, 2.4);
    addShake(6);
  } else if (f.k === 'guardoff') {
    // Its time runs out whole (Dec 14 revamp, mine): swung back round onto his back, a glint on the rim and the strap's creak.
    play('guardoff');
    guardGlint(x, y, 180, 14);
  } else if (f.k === 'glance') {
    // A round glancing back off the bronze: a hot spark spray thrown back the way it came. Dec 14 revamp: a white-hot bloom where it hit,
    // no ring.
    play('ricochet');
    burst(x, y, 12, 7, ['#ffe1a0', '#ff9a2e', CREAM], 2.2, 12, 0.1, f.f);
    guardGlint(x, y, 120, 12, '255,255,240');
  } else if (f.k === 'block') {
    play('block');
    ring(x, y, 20, 62, '#8ad0ff', 300, 7);
    burst(x, y, 14, 6, ['#8ad0ff', '#e3f4ff'], 3, 20, 0.05);
    shout('BLOCK', x, y - 60, '#8ad0ff', 22);
  } else if (f.k === 'jump') {
    play('hop');
    dust(x, y + 18, 3, 1.4);
    kickBack(x, y + 18, f.f, 3);
  } else if (f.k === 'jump2') {
    play('hop2');
    airKick(x, y + 18);
  } else if (f.k === 'land') {
    landBurst(x, y + 18, f.v ?? 14);
  } else if (f.k === 'hang') {
    // A landing on the Five Eaves' hanging platform (Dec 17): its ropes take the weight.
    play('ropecreak');
  } else if (f.k === 'storm') {
    // Rime: a cold breath (Dec 15: her own rush of wind, not Dusk's wave), a small ring and a puff of snow; the squall starts to roll.
    play('blizzard');
    inkRing(x, y, 8, 44, '#e6f8ff', 300);
    burst(x, y, 14, 4.5, ['#ffffff', '#d4eef6'], 2.6, 22, 0.04, 0, 'snow');
  } else if (f.k === 'chill') {
    // Caught in it (Dec 15): the hit, a powdery thump and snow thrown off them the way they go; a thin ring, not a thick one.
    play('hit');
    play('snowpuff');
    inkRing(x, y, 10, 38, '#e6f8ff', 220);
    burst(x, y, 12, 5, ['#ffffff', '#d4eef6'], 2.4, 18, 0.06, f.f, 'snow');
    addShake(3);
  } else if (f.k === 'zip') {
    play('throw');
    burst(x, y, 8, 4, ['#f2ece0', CREAM], 2.5, 12, 0.1);
  } else if (f.k === 'zipped') {
    play('snare');
    ring(x, y, 40, 10, '#f2ece0', 180, 5);
    burst(x, y, 12, 5, ['#f2ece0', '#ffffff'], 3, 16, 0.2);
    // The silk winding in round them: three strands spiralling in to the legs (Dec 12; the net's mesh was the trapper's look).
    effect(360, (g, p) => {
      g.save();
      g.translate(x, y);
      g.globalAlpha = 1 - p * p;
      g.strokeStyle = '#efe9da';
      g.lineWidth = 1.4;
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i <= 12; i++) {
          const u = i / 12;
          const r = (1 - p) * 34 * (1 - u) + 10;
          const a = k * 2.1 + u * 5 + p * 4;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r * 0.5 + 8 + u * 6;
          if (i) g.lineTo(px, py);
          else g.moveTo(px, py);
        }
      }
      g.stroke();
      g.restore();
      g.globalAlpha = 1;
    });
    shout('WEBBED', x, y - 60, '#f2ece0', 20);
    addShake(4);
  } else if (f.k === 'vanish' && f.town) {
    // Lantern Row (Dec 12, mine; the grey smoke balls read as cotton over the moon): a short dark flick, a ring, and a swirl of maple
    // leaves and dark cloth scraps thrown round where he stood, falling.
    play('vanish');
    leafVanish(x, y, f.petal);
  } else if (f.k === 'bell') {
    // The fire tower's bell, rung by a shot (Lantern Row, Dec 12): it rings out and swings.
    play('bell');
    ring(x, y + 4, 8, 70, '#f2dca0', 520, 3);
    ring(x, y + 4, 4, 40, '#f2dca0', 360, 2);
    burst(x, y, 6, 3, ['#f2dca0', GOLD], 2.4, 14, 0.12);
  } else if (f.k === 'vanish') {
    // Shade: the smoke goes off and stays where she stood (Dec 9: her own breath in, not the masked men's bomb).
    play(positionOf(f.id)?.hero === SHADE ? 'shadegone' : 'smokebomb');
    smokeCloud(x, y);
  } else if (f.k === 'fallup') {
    // Seedea's Bubble Lift (Dec 13): the pool opens in the floor with a ring and a gush of bubbles up its column.
    play('liftup');
    for (let i = 0; i < 6; i++) bit(x + rand(-22, 22), y - rand(0, 8), rand(-0.5, 0.5), -rand(2, 5.5), '#d8fbfb', rand(2.4, 5.6), rand(22, 40), -0.03, 'bubble');
  } else if (f.k === 'falldown') {
    // It drains: the last bubbles pop off the pad.
    play('splash');
    for (let i = 0; i < 10; i++) bit(x + rand(-24, 24), y - rand(0, 6), rand(-0.8, 0.8), -rand(0.5, 2), '#d8fbff', rand(2, 3.4), rand(12, 20), 0.12, 'drop');
  } else if (f.k === 'splash') {
    play('splash');
    burst(x, y, 8, 4, ['#d8fbff', '#8fe6f4'], 3, 14, 0.2, -f.f);
  } else if (f.k === 'launch') {
    // Thrown out of the top of the water.
    play('splash');
    ring(x, y, 12, 62, '#d8fbff', 280, 6);
    burst(x, y, 18, 9, ['#d8fbff', '#8fe6f4', '#ffffff'], 3.6, 22, 0.18);
    // The ride's bubble pops: its skin goes in drops all round (Dec 12).
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      bit(x + Math.cos(a) * 30, y + Math.sin(a) * 32, Math.cos(a) * rand(2, 4), Math.sin(a) * rand(2, 4) - 1, i % 2 ? '#ffffff' : '#d8fbff', rand(1.6, 2.8), rand(14, 22), 0.22);
    }
  } else if (f.k === 'mount') {
    // Cassio: a kick of exhaust, and the bike is under him.
    play('engine');
    smoke(x, y + 14, 12, 1.8, ['#6d6f78', '#3a3c44']);
    inkRing(x, y + 16, 8, 54, '#ff9a5a', 260, 0.24);
    burst(x, y + 12, 12, 7, [GOLD, '#ff7a33'], 3, 16, 0.2);
    shout('RIDE', x, y - 66, '#ff7a33', 24);
    addShake(5);
  } else if (f.k === 'bikethrow') {
    play('throw');
    play('engine');
    addShake(4);
  } else if (f.k === 'crash') {
    play('crash');
    ring(x, y, 10, 92, '#ff7a33', 340, 8);
    ring(x, y, 6, 58, CREAM, 240, 5);
    burst(x, y, 30, 12, [CREAM, GOLD, '#ff7a33', '#26282e', '#c6ccd6'], 5, 28, 0.3);
    smoke(x, y, 12, 2.4, ['#6d6f78', '#3a3c44']);
    shout('CRASH', x, y - 60, '#ff7a33', 28);
    addShake(12);
  } else if (f.k === 'clank') {
    play('clank');
    burst(x, y, 10, 6, [CREAM, '#c9d0da'], 2.6, 14, 0.25, -f.f);
  } else if (f.k === 'knife') {
    play('knife');
    inkRing(x, y, 6, 28, '#ff8a96', 180);
    burst(x, y, 6, 5, ['#fff1f1', '#ff5a6e'], 2.2, 10, 0.1, f.f);
  } else if (f.k === 'marked') {
    play('marked');
    ring(x, y, 46, 12, '#ff3a50', 260, 6);
    burst(x, y, 12, 6, ['#ff3a50', '#fff1f1'], 3, 16, 0.08, f.f);
    shout('MARKED', x, y - 62, '#ff5a6e', 24);
    addShake(3);
  } else if (f.k === 'blink') {
    // Dextar (Dec 12): red smoke where he was, a thin red line where he went, and a duelist's slash cut in the air behind you as he lands.
    play('blink');
    const { fromX, fromY } = f;
    const d = Math.sign(x - fromX) || 1;
    smoke(fromX, fromY, 12, 1.4, ['#a81a30', '#3a0a14']);
    smoke(x, y, 8, 1.2, ['#a81a30', '#3a0a14']);
    effect(220, (g, p) => {
      g.strokeStyle = `rgba(255,70,96,${(1 - p) * 0.7})`;
      g.lineWidth = 2.4 * (1 - p);
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(fromX + (x - fromX) * p, fromY - 18 + (y - fromY) * p);
      g.lineTo(x, y - 18);
      g.stroke();
      g.lineCap = 'butt';
    });
    effect(380, (g, p) => {
      // A crescent cut from high behind to low in front, swept on over the first third, then thinning and fading.
      const on = Math.min(1, p * 3);
      const fade = p < 0.34 ? 1 : 1 - (p - 0.34) / 0.66;
      g.save();
      g.translate(x + d * 4, y - 20);
      g.scale(d, 1);
      g.rotate(0.75);
      g.globalAlpha *= fade;
      const a0 = -2.5;
      const a1 = a0 + 2.6 * on;
      for (const [c, k] of [[INK, 1], ['#ff3a50', 0.66], ['#fff4f4', 0.28]]) {
        const th = 7 * k * (0.4 + 0.6 * fade);
        g.fillStyle = c;
        g.beginPath();
        g.arc(0, 0, 30 + th / 2, a0, a1);
        g.quadraticCurveTo(Math.cos(a1) * 31, Math.sin(a1) * 31, Math.cos(a1) * (30 - th / 2), Math.sin(a1) * (30 - th / 2));
        g.arc(0, th * 0.4, 30 - th / 2, a1, a0, true);
        g.closePath();
        g.fill();
      }
      g.restore();
    });
    burst(x, y - 20, 8, 5, ['#ff3a50', '#fff1f1'], 2.4, 12, 0.1, -d);
    addShake(5);
  } else if (f.k === 'stunned') {
    play('hitbig');
    ring(x, y, 44, 10, CREAM, 220, 6);
    burst(x, y, 14, 7, [CREAM, '#ff3a50'], 3, 18, 0.1);
    shout('Stunned', x, y - 62, CREAM, 24);
    addShake(7);
  } else if (f.k === 'vacopen') {
    // VI: the grenade hits the floor and the air folds in on it.
    play('vortex');
    ring(x, y, VAC_RADIUS, 20, '#f3e6ff', 300, 7);
    burst(x, y, 14, 6, ['#c79cff', '#f3e6ff'], 3, 18, 0.05);
    addShake(7);
  } else if (f.k === 'pulled') {
    shout('PULLED', x, y - 60, '#c79cff', 20);
  } else if (f.k === 'paperhit') {
    play('paper');
    burst(x, y, 6, 3, ['#f7ecd2', '#d9c49a'], 3, 16, 0.15, -f.f);
  } else if (f.k === 'papertear') {
    play('tear');
    for (let i = 0; i < 18; i++) bit(x + rand(-8, 8), y + rand(-28, 28), rand(-3, 3), rand(-3, 1), i % 2 ? '#f7ecd2' : '#d9c49a', rand(3, 5), rand(22, 40), 0.14);
  } else if (f.k === 'paperup') {
    play('snap');
  } else if (f.k === 'door') {
    // Through a sliding door: a puff at both ends.
    play('door');
    smoke(f.fromX, f.fromY, 8, 1.2, ['#b9a98f', '#6e5f4a']);
    smoke(x, y, 8, 1.2, ['#b9a98f', '#6e5f4a']);
  } else if (f.k === 'guard') {
    // The Bronze Guard (Dec 12): the shield slams down in front of him, dust thrown both ways along the floor, a jolt. Dec 14 revamp: its
    // rim flashes as it lands, grit kicks up off the floor under it, the dust rolls out mostly forward; no ring.
    play('shieldslam');
    const sx = x + f.f * 26;
    const fy = y + PH / 2;
    guardGlint(sx, y - 6, 220, 26);
    guardDust(sx, fy, 9, 3.4, f.f);
    for (let i = 0; i < 9; i++) bit(sx + rand(-6, 6), fy - 2, f.f * rand(0.4, 2.6) + rand(-1, 1), -rand(2, 4), i % 3 ? '#5b4d3c' : '#8a7a66', rand(1.2, 2), rand(10, 16), 0.32);
    burst(sx, fy - 4, 8, 4, ['#e0a85a', CREAM], 2, 14, 0.2);
    addShake(3);
    shout('GUARD', x, y - 66, '#e0a85a', 22);
  } else if (f.k === 'clones') {
    // Illusionist (Dec 14 revamp): the shuffle, the same at each of the three spots (ilShuffle), with no shout, so nothing says who is real.
    ilShuffle(x, y, f.from ?? x, f.n ?? 0, f.f, f.c || CREAM);
  } else if (f.k === 'shatter') {
    // A copy struck down (Dec 14): mirror glass and one of his cards; a flash that dazzles whoever is close (sim.js popClone).
    play('mirrorshatter');
    mirrorShatter(x, y, f.f || 1, f.c || CREAM);
    ilGlint(x, y - 2, 260, 52);
    burst(x, y, 12, 6.5, ['#ffffff', '#dfe8ec', IL_GOLD], 1.8, 14, 0.1);
    addShake(4);
  } else if (f.k === 'clonefade') {
    cloneFade(x, y, f.f || 1);
  } else if (f.k === 'dazzled') {
    dazzleMark(f.id, x, y);
  } else if (f.k === 'trapback') {
    // Emman picks his own trap back up off a road (Area 5).
    play('clank');
    burst(x, y, 8, 4, ['#8a8f96', CREAM], 3, 14, 0.2);
  } else if (f.k === 'plate') {
    play('plate');
    burst(x, y, 6, 3, ['#a69a8a', CREAM], 2, 10, 0.3);
  } else if (f.k === 'gateup') {
    play('gateup');
  } else if (f.k === 'gateshut') {
    play('gateshut');
    smoke(x, y, 10, 1.2, ['#8a7a66', '#5c4c3a']);
    addShake(3);
  } else if (f.k === 'liftgo') {
    play('creak');
  } else if (f.k === 'poof') {
    play('fade');
    smoke(x, y, 12, 1.4, ['#6a6e78', '#3a3d44']);
    burst(x, y, 10, 4, ['#c8ccd4', CREAM], 3, 18, 0.05);
  } else if (f.k === 'brollyset') {
    // Mae's umbrella digs in and snaps open.
    play('snap');
    ring(x, y - 4, 6, 44, '#f3e6cf', 260, 4);
    burst(x, y, 8, 4, ['#8a5a2b', '#c79a5e'], 3, 16, 0.2);
  } else if (f.k === 'brollyport') {
    // Red paper petals where she was and where she lands.
    play('teleport');
    smoke(f.fromX, f.fromY, 12, 1.2, ['#c43a3a', '#4f0e16']);
    smoke(x, y, 10, 1.2, ['#c43a3a', '#4f0e16']);
    burst(x, y, 12, 5, ['#c43a3a', CREAM], 3.5, 22, 0.1);
  } else if (f.k === 'trapset') {
    play('snap');
    burst(x, y, 6, 3, ['#9aa3ae', CREAM], 2.4, 12, 0.2);
  } else if (f.k === 'held') {
    // Area 7, Rootwater: one of Emman's traps (or a snare, f 2) has you for 2 s.
    play('snare');
    ring(x, y - 8, 40, 10, '#dfe6ee', 200, 6);
    burst(x, y - 6, 14, 6, ['#9aa3ae', '#dfe6ee', '#8f6a41'], 3, 18, 0.25);
    shout('HELD', x, y - 74, '#dfe6ee', 24);
    addShake(5);
  } else if (f.k === 'rwhit') {
    // Area 7: a shot into an animal: fur and dust.
    play('hit');
    burst(x, y, 10, 5, ['#8f6a41', '#5a4030', CREAM], 3, 16, 0.12, f.f);
    addShake(2);
  } else if (f.k === 'trapped') {
    // Poacher: the jaws slam shut.
    play('snare');
    ring(x, y - 8, 44, 10, '#dfe6ee', 200, 6);
    burst(x, y - 8, 14, 6, ['#9aa3ae', '#dfe6ee'], 3, 18, 0.25);
    shout(f.h ? 'HELD' : 'SLOWED', x, y - 74, '#dfe6ee', 24);
    addShake(4);
  } else if (f.k === 'cast') {
    play('throw');
  } else if (f.k === 'hooked') {
    // Angler: caught, and on the way back.
    play('snare');
    ring(x, y, 42, 8, '#dfe6ee', 180, 6);
    burst(x, y, 12, 6, [CREAM, '#dfe6ee'], 3, 16, 0.1, -f.f);
    shout('HOOKED', x, y - 60, CREAM, 24);
    addShake(5);
  } else if (f.k === 'snag') {
    // Area 10: the hook bites into a ring, a crate or the raft.
    play('clank');
    play('line');
    ring(x, y, 30, 6, CREAM, 160, 4);
    burst(x, y, 8, 4, [CREAM, '#c9d4e2'], 2.6, 14, 0.15, -f.f);
  } else if (f.k === 'clang') {
    // Swung up and hanging from the ring.
    play('grab');
    burst(x, y + 6, 6, 3, ['#c9d4e2', '#8a8f96'], 2, 12, 0.2);
  } else if (f.k === 'kegspin') {
    // Area 14 (Nov 29): Rods' keg swung round him on the line, twice, faster each turn.
    play('swingwind');
  } else if (f.k === 'keglet') {
    play('whoosh');
  } else if (f.k === 'kegboom') {
    // It meets the planks: a white flash, the fireball rolling up the arch, the planks blown out past you, splinters, embers, smoke.
    play('barrelboom');
    play('tear');
    const cy = y - 100;
    FLASHES.push({ x, y: cy, at: performance.now() });
    effect(110, (g, p) => glowAt(g, '255,255,240', x, cy, 150 + p * 60, (1 - p) * 1.4));
    effect(700, (g, p) => {
      const e = 1 - (1 - p) ** 3;
      glowAt(g, '255,236,190', x, cy + 20, 60 + e * 40, (1 - p) ** 2 * 1.3);
      glowAt(g, '255,150,40', x, cy - e * 40, 80 + e * 60, (1 - p) * 1.1);
      glowAt(g, '120,50,20', x, cy - 40 - e * 70, 50 + e * 70, p * (1 - p) * 1.6);
    });
    ring(x, cy + 40, 20, 190, CREAM, 260, 6);
    ring(x, cy + 40, 10, 130, '#ff9a3a', 200, 3);
    // Blown in, away from you, through the arch.
    for (let i = 0; i < 9; i++) plank(x, y - 24 - i * 22, f.f, i);
    burst(x, cy, 36, 14, ['#ffd28a', '#ff8a2a', '#8f6438', '#e2c68f'], 4, 34, 0.32);
    burst(x, cy + 50, 22, 8, ['#5e4024', '#8f6438', '#3a2a1a'], 3.6, 40, 0.4, -f.f);
    smoke(x, cy - 20, 26, 2.6, ['#3e3632', '#22201e', '#5a504a']);
    addShake(16);
  } else if (f.k === 'keghole') {
    // Dec 18, Area 14's fight (volley.js): the keg clean through the planks, and nothing goes off.
    play('crash');
    play('tear');
    for (let i = 0; i < 6; i++) plank(x - 10, y - 10 + i * 12, -1, i);
    burst(x - 8, y, 26, 8, ['#8f6438', '#e2c68f', '#5e4024'], 3.6, 26, 0.3, -1);
    addShake(8);
  } else if (f.k === 'kegback') {
    // She sends it.
    play('kick');
    play('swingwind');
    ring(x, y, 12, 60, '#ffd28a', 200, 5);
    burst(x, y, 14, 7, ['#ffd28a', '#ff8a2a', CREAM], 2.8, 16, 0.2, f.f);
    addShake(5);
  } else if (f.k === 'kegcatch') {
    play('clank');
    play('line');
    ring(x, y, 40, 8, CREAM, 170, 5);
    burst(x, y, 10, 5, [CREAM, '#ffd28a'], 2.6, 14, 0.15, -f.f);
    addShake(3);
  } else if (f.k === 'kegdark') {
    // It went into the hole and nobody sent it back.
    play('fade');
  } else if (f.k === 'shadein') {
    play('shadebehind');
    play('step');
    smoke(x, y - 20, 9, 1, ['#15181d', '#2a3038']);
  } else if (f.k === 'kegpop') {
    // The fuse has run out, in the open: a flash, a fireball, staves and hoops.
    play('barrelboom');
    FLASHES.push({ x, y, at: performance.now() });
    effect(120, (g, p) => glowAt(g, '255,255,240', x, y, 190 + p * 80, (1 - p) * 1.5));
    effect(620, (g, p) => {
      const e = 1 - (1 - p) ** 3;
      glowAt(g, '255,236,190', x, y, 50 + e * 50, (1 - p) ** 2 * 1.4);
      glowAt(g, '255,150,40', x, y - e * 26, 70 + e * 70, (1 - p) * 1.1);
      glowAt(g, '120,50,20', x, y - 20 - e * 44, 46 + e * 70, p * (1 - p) * 1.5);
    });
    ring(x, y, 16, 210, CREAM, 280, 7);
    ring(x, y, 10, 140, '#ff9a3a', 220, 3);
    for (let i = 0; i < 6; i++) plank(x, y + 10 - i * 8, i % 2 ? 1 : -1, i);
    burst(x, y, 40, 15, ['#ffd28a', '#ff8a2a', '#8f6438', '#e2c68f'], 4, 34, 0.32);
    addShake(18);
  } else if (f.k === 'floorgo') {
    play('cavein');
    play('stonesplit');
    burst(x, 345, 34, 9, ['#6a4a2e', '#3c3a30', '#76795e', '#5a8038'], 4, 34, 0.4);
    addShake(12);
  } else if (f.k === 'rip') {
    // The barricade comes away in one go: planks flung at you, splinters, dust.
    play('crash');
    play('tear');
    for (let i = 0; i < 7; i++) plank(x, y - 30 - i * 30, f.f, i);
    smoke(x, y - 60, 16, 1.6, ['#6e5f4a', '#3e3428']);
    burst(x, y - 90, 24, 9, ['#8f6438', '#e2c68f', '#5e4024'], 4, 26, 0.3, f.f);
    shout('RIPPED', x, y - BAR_TAG, CREAM, 26);
    addShake(9);
  } else if (f.k === 'dooropen') {
    // Area 9: the steel door at the end of William's room unbolts and swings open.
    play('clank');
    play('creak');
    smoke(x, y - 40, 6, 0.8, ['#6e7a76', '#3e4846']);
  } else if (f.k === 'snuff') {
    // Shade's stretch: a lantern ahead goes out as you reach it.
    play('fade');
    smoke(x, y, 5, 0.6, ['#8a9096', '#4a5056']);
  } else if (f.k === 'crateland') {
    play('heavyland');
    smoke(x, y - 2, 6, 0.8, ['#7a6a56', '#4a4036']);
    burst(x, y - 2, 6, 3, ['#8f6438', '#cfa86a'], 2, 12, 0.3);
  } else if (f.k === 'soak') {
    play('water');
    burst(x, LAVA_Y, 16, 7, ['#bfe6dc', '#7cbcb0', CREAM], 4, 24, 0.35);
    ring(x, LAVA_Y, 8, 46, '#bfe6dc', 320, 4);
  } else if (f.k === 'dogcall') {
    play('gregcall');
    burst(x, y + 12, 8, 4, ['#4a2a15', '#b8945a'], 3, 16, 0.2);
  } else if (f.k === 'bite') {
    play('gregbite');
    burst(x, y, 12, 6, [CREAM, '#d8261c'], 3, 18, 0.1, f.f);
    addShake(3);
  } else if (f.k === 'dogout') {
    play('gregout');
    smoke(x, y, 12, 1.4);
    burst(x, y, 10, 4, ['#4a2a15', '#f6efe2'], 3, 20, 0.2);
  } else if (f.k === 'turretthrow') {
    play('turrettoss');
  } else if (f.k === 'turretset') {
    // It lands and unfolds with a run of clicks.
    play('turretdeploy');
    burst(x, y - 4, 10, 4, [CREAM, GOLD, '#c9a24a'], 2.4, 14, 0.2);
    smoke(x, y - 2, 6, 0.8, ['#7a6a56', '#4a4036']);
    addShake(2);
  } else if (f.k === 'turretshot') {
    play('turretfire');
    for (let i = 0; i < 6; i++) bit(x, y, Math.cos(f.a) * rand(2, 5) + rand(-1, 1), Math.sin(f.a) * rand(2, 5) + rand(-1, 1), i % 2 ? CREAM : GOLD, 2.4, 8);
  } else if (f.k === 'guardset') {
    // William's shield planting (Dec 9): the sounds escape.js's landing uses.
    play('clank');
    play('hum');
  } else if (f.k === 'guardhit') {
    if (f.g === SNIPER_GUN && lastTracer) lastTracer.end = x;
    shieldBlock(x, y, f.f, f.g === SNIPER_GUN ? 1.4 : 1);
  } else if (f.k === 'turrethit') {
    if (f.g === SNIPER_GUN && lastTracer) lastTracer.end = x;
    play('turretding');
    burst(x, y, 8, 5, ['#7d8186', '#c9a24a', CREAM], 3, 14, 0.25, -f.f);
  } else if (f.k === 'turretout') {
    play('turretdie');
    smoke(x, y, 12, 1.6, ['#6a5a46', '#3a3026']);
    burst(x, y, 18, 7, ['#7d8186', '#c9a24a', '#4a4d50', CREAM], 4, 24, 0.35);
    addShake(4);
  } else if (f.k === 'remote') {
    play('wremote');
    burst(x, y, 5, 2, ['#ffd66b', CREAM], 2, 10, 0);
  } else if (f.k === 'laserwarn') {
    play('lasercharge');
  } else if (f.k === 'laserfire') {
    play('laserbeam');
    for (const ex of [12, W - 12]) burst(ex, y, 10, 5, [CREAM, '#ffd66b', '#ffb32e'], 3, 16, 0);
    addShake(5);
  } else if (f.k === 'spraywarn') {
    // The Boss's Typewriter (Area 2): the drum racked.
    play('drum');
  } else if (f.k === 'sprayfire') {
    play('typewriter');
    addShake(4);
    burst(x + f.f * 22, y, 8, 5, [CREAM, '#ffd66b', '#ffb32e'], 2, 10, 0, f.f);
  } else if (f.k === 'sprayhit') {
    play('hitbig');
    burst(x, y, 20, 8, [CREAM, '#ffd66b', '#ffb32e'], 3, 20, 0.15, f.f);
    ring(x, y, 8, 70, GOLD, 300, 5);
    addShake(8);
  } else if (f.k === 'liftbuzz') {
    // He thumbs the bell push: the lift's dial swings down.
    play('buzz');
    liftAt.call = performance.now();
  } else if (f.k === 'liftout') {
    // His door opens on two of his men (the speakeasy's; the vault's lift once).
    if (performance.now() - liftAt.open > 600) {
      play('door');
      liftAt.open = performance.now();
    }
    smoke(x, y - 20, 4, 1, ['#2a2620', '#1a1612']);
  } else if (f.k === 'laserhit') {
    play('hitbig');
    play('lasersear');
    burst(x, y, 22, 9, [CREAM, '#ffd66b', '#ffb32e'], 4, 22, 0.15, f.f);
    ring(x, y, 8, 90, GOLD, 360, 6);
    addShake(9);
  } else if (f.k === 'ropeyank') {
    // Ken hauls on a rope running up off the top of the screen, and it parts: the lower half drops slack, the upper whips away.
    play('line');
    play('snap');
    const tx = f.tx;
    effect(520, (g, p) => {
      const ty = view.t - 20;
      const strand = (x0, y0, x1, y1, bend) => {
        for (const [color, width] of [
          [INK, 3.5],
          [CREAM, 1.5],
        ]) {
          g.strokeStyle = color;
          g.lineWidth = width;
          g.beginPath();
          g.moveTo(x0, y0);
          g.quadraticCurveTo((x0 + x1) / 2 + bend, (y0 + y1) / 2, x1, y1);
          g.stroke();
        }
      };
      g.globalAlpha = p < 0.7 ? 1 : (1 - p) / 0.3;
      if (p < 0.3) strand(x, y, tx, ty, Math.sin(p * 90) * 4);
      else {
        const q = (p - 0.3) / 0.7;
        const mx = x + (tx - x) * 0.45;
        const my = y + (ty - y) * 0.45;
        strand(x, y, mx + (x - mx) * q * 0.5, my + 60 * q, -30 * q * f.f);
        strand(tx, ty, mx + (tx - mx) * q, my - 120 * q, 40 * q);
      }
      g.globalAlpha = 1;
    });
  } else if (f.k === 'slidewarn') {
    play('rockfall');
    addShake(3);
    // Dec 6: where the map has cliffs (Ken's Rise), the stones and dust come off the lip the rocks will break from.
    if (f.lx !== undefined) (chips(f.lx, f.ly + 4, 10, 2.2, 3, 0), smoke(f.lx, f.ly + 6, 4, 1.4, DUST));
    else chips(x, view.t + 4, 10, 2.2, 3, 0);
  } else if (f.k === 'quake') {
    addShake(2.5);
    if (f.lx !== undefined) chips(f.lx + rand(-10, 10), f.ly + 4, 3, 1.5, 2.6, 0);
    else chips(x + rand(-18, 18), view.t + 4, 3, 1.5, 2.6, 0);
    smoke(x + rand(-14, 14), y - 4, 1, 0.8, DUST);
  } else if (f.k === 'boulderland') {
    // Dec 15: the first time each one hits the ledge: a heavy crack, chips of its own grey, dust rolling out low along the floor.
    play('rockland');
    addShake(7);
    smoke(x, y - 4, 8, 2.4, DUST);
    dust(x, y, 10, 3.2);
    chips(x, y - 4, 12, 5, 3.4, 0);
    effect(380, (g, p) => {
      g.globalAlpha = (1 - p) * 0.45;
      g.strokeStyle = DUST[0];
      g.lineWidth = 2.4 * (1 - p) + 0.5;
      g.beginPath();
      g.ellipse(x, y, 18 + p * 60, 3 + p * 6, 0, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;
    });
  } else if (f.k === 'boulderbump') {
    play('rockbump');
    addShake(1 + f.r / 12);
    chips(x, y - 2, 3, 2.5, 2.4, -f.f);
    dust(x, y, 2, 1.6);
  } else if (f.k === 'boulderhit') {
    play('hitbig');
    play('rockhit');
    addShake(9);
    chips(x, y, 12, 7, 3.6, f.f);
    burst(x, y, 6, 6, [CREAM], 2.4, 14, 0.2, f.f);
    ring(x, y, 10, 70, CREAM, 300, 4);
  } else if (f.k === 'rockchip') {
    // Dec 15: a shot into one of Ken's rocks: a pale spark where it struck, grit flying back the way the shot came, a puff of stone dust;
    // the rock jolts away from it and its face cracks further (the sprite's state). A heavier sound as it gets worse.
    play(f.st === 0 ? 'rockchip' : 'rockcrack');
    addShake(f.st ? 1.6 : 0.8);
    rockKick.set(f.s ?? -1, { at: performance.now(), f: f.f });
    chips(x, y, 4 + f.st * 3, 3.4, 2.6, -f.f);
    for (let i = 0; i < 2 + f.st; i++) bit(x - f.f * rand(2, 8), y + rand(-4, 4), -f.f * rand(0.3, 1.1), -rand(0.1, 0.5), DUST[i % 2], rand(2.6, 4.2), rand(14, 22), -0.01, 'dust');
    effect(110, (g, p) => {
      g.globalAlpha = 1 - p;
      g.fillStyle = '#fff6dc';
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        const d = (i % 2 ? 2 : 7 + f.st * 2) * (1 - p * 0.4);
        g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      g.closePath();
      g.fill();
      g.globalAlpha = 1;
    });
    // A flake comes off as it cracks: one bigger chip dropping off the face.
    if (f.st) bit(x - f.f * 2, y + 2, -f.f * rand(1, 2.2), -rand(1.5, 3), ROCK_TONES[0][3], 4.2, 34, 0.3, 'chip');
  } else if (f.k === 'rocksmash') {
    // Dec 15: the third shot splits it: its own outline broken into wedges that fly apart and tumble down onto the floor, a burst of grit
    // and a low cloud of its dust.
    play('rocksmash');
    addShake(5);
    rockSplit(f);
    chips(x, y - f.r, 14, 5.4, 3.2, 0);
    for (let i = 0; i < 8; i++) bit(x + rand(-f.r, f.r), y - rand(4, f.r * 1.6), rand(-1.4, 1.4), -rand(0.2, 0.8), DUST[i % 2], rand(4, 7), rand(20, 30), -0.005, 'dust');
    dust(x, y, 8, 2.8);
  } else if (f.k === 'bigwhirl') {
    play('bigwhirl');
  } else if (f.k === 'bigthrow') {
    play('bigheave');
    burst(x, y - 40, 8, 3, ['#f3e1b0', '#cdb27a'], 2.4, 18, 0.1);
  } else if (f.k === 'bignetland') {
    // Down it comes: the floor takes the weights, dust blows out along its hem.
    play('bignetland');
    addShake(6);
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 2; j++) bit(x + (i * BIG_R) / 3 + rand(-6, 6), y - rand(1, 5), Math.sign(i || rand(-1, 1)) * rand(0.6, 2), -rand(0.05, 0.4), DUST[j], rand(3, 5.5), rand(18, 28), -0.005, 'dust');
    burst(x, y - 10, 14, 5, ['#f3e1b0', '#cdb27a'], 3, 22, 0.2);
  } else if (f.k === 'whistle') {
    // Emman's kit (Area 4): two fingers, one sharp call to the canopy, and the cage starts down.
    play('whistle');
    burst(x, y, 4, 1.6, [CREAM], 2, 12, -0.02, f.f);
  } else if (f.k === 'cagedown') {
    // Adrian, Dec 6: the creak + growl buzzed; only leaves now.
    play('rustle');
    burst(x, view.t + 4, 10, 1.5, LEAVES, 3, 60, 0.12);
  } else if (f.k === 'hatchet') {
    // His hatchet, thrown end over end up at the rope.
    play('throw');
    const { tx, ty } = f;
    effect(300, (g, p) => {
      g.save();
      g.translate(lerp(x, tx, p), lerp(y, ty, p) - Math.sin(p * Math.PI) * 30);
      g.rotate(p * 14 * f.f);
      stamp(g, hatchetSprite());
      g.restore();
    });
  } else if (f.k === 'cagecut') {
    play('chop');
    play('snap');
    addShake(2);
    burst(x, y, 10, 4, ['#d9c48f', ...WOOD], 2.4, 22, 0.2);
  } else if (f.k === 'cageland') {
    // Timber and iron on stone: planks and bars flung out, a dust ring, and the bear stands up out of what's left.
    play('crash');
    play('boulder');
    addShake(7);
    smoke(x, y - 4, 12, 2.6, DUST);
    burst(x, y - 20, 14, 7, [...WOOD, IRON], 3.6, 28, 0.32);
    burst(x, y - 10, 12, 4, ['#c9a24a', '#e0c27a', '#7d602c'], 2.2, 34, 0.18);
    // Planks, bars, straw and his padlock thrown out; each bounces on the floor it comes down on (off an edge it falls on), skids and lies
    // flat. shortcut: floors are PLATFORMS only, a bit that lands on a road's wall top falls through it.
    const kinds = ['bar', 'plank', 'straw', 'plank', 'bar', 'lock', 'plank', 'straw', 'plank', 'bar', 'plank', 'straw'];
    const bits = kinds.map((kind, i) => ({ kind, x: x + rand(-14, 14), y: y - 24, vx: rand(-270, 270), vy: rand(-540, -240), a: rand(0, 3), w: rand(-21, 21), len: kind === 'straw' ? rand(6, 10) : rand(14, 26), c: WOOD[i % 3], hops: 0 }));
    const floorUnder = (bx, from) => {
      let best = Infinity;
      for (const pl of PLATFORMS) if (bx >= pl.x && bx <= pl.x + pl.w && pl.y >= from - 1 && pl.y < best) best = pl.y;
      return best;
    };
    let last = 0;
    effect(1700, (g, p) => {
      const now = p * 1.7;
      const dt = clamp(now - last, 0, 0.05);
      last = Math.max(last, now);
      for (const b of bits) {
        const n = Math.ceil(dt / (1 / 120));
        for (let i = 0; i < n; i++) {
          const h = dt / n;
          const fl = floorUnder(b.x, b.y);
          b.vy += 1260 * h;
          b.x += b.vx * h;
          b.y += b.vy * h;
          b.a += b.w * h;
          if (b.y >= fl - 2 && b.vy > 0) {
            b.y = fl - 2;
            if (b.vy < 90 || b.hops > 2) {
              b.vy = 0;
              b.vx *= Math.exp(-h * 9);
              b.w = 0;
              // Lies flat: the nearest flat side down.
              b.a = lerp(b.a, Math.round(b.a / Math.PI) * Math.PI, 1 - Math.exp(-h * 22));
            } else {
              b.vy *= -0.35;
              b.vx *= 0.6;
              b.a = lerp(b.a, Math.round(b.a / Math.PI) * Math.PI, 0.5);
              b.w = -b.w * 0.5 + rand(-4, 4);
              b.hops++;
            }
          }
        }
      }
      g.globalAlpha = p > 0.78 ? (1 - p) / 0.22 : 1;
      g.lineCap = 'round';
      for (const b of bits) {
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.a);
        if (b.kind === 'bar') {
          for (const [c, w] of [
            [INK, 4.2],
            ['#6d7277', 2.2],
          ]) {
            g.strokeStyle = c;
            g.lineWidth = w;
            g.beginPath();
            g.moveTo(-b.len / 2, 0);
            g.quadraticCurveTo(0, b.len * 0.08, b.len / 2, 0);
            g.stroke();
          }
          g.strokeStyle = 'rgba(138,84,52,.85)';
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(b.len / 2 - 4, 0);
          g.lineTo(b.len / 2, 0);
          g.stroke();
        } else if (b.kind === 'plank') {
          outlined(g, b.c, () => g.roundRect(-b.len / 2, -3, b.len, 6, 1), 1.6);
          g.strokeStyle = 'rgba(40,24,12,.45)';
          g.lineWidth = 0.9;
          g.beginPath();
          g.moveTo(-b.len / 2 + 2, -0.6);
          g.lineTo(b.len / 2 - 3, 0.4);
          g.stroke();
          g.fillStyle = INK;
          g.fillRect(b.len / 2 - 3.5, -1, 1.6, 1.6);
        } else if (b.kind === 'lock') {
          outlined(g, '#9a7a3a', () => g.roundRect(-3.5, -3, 7, 6, 1.4), 1.3);
          g.strokeStyle = INK;
          g.lineWidth = 3;
          g.beginPath();
          g.arc(0, -3, 2.6, Math.PI, 0);
          g.stroke();
          g.strokeStyle = '#8f9499';
          g.lineWidth = 1.4;
          g.stroke();
        } else {
          g.strokeStyle = '#c9a24a';
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(-b.len / 2, 0);
          g.lineTo(b.len / 2, 0.8);
          g.stroke();
        }
        g.restore();
      }
      g.lineCap = 'butt';
      g.globalAlpha = 1;
    });
    effect(420, (g, p) => {
      g.globalAlpha = (1 - p) * 0.7;
      g.strokeStyle = CREAM;
      g.lineWidth = 3 * (1 - p) + 0.5;
      g.beginPath();
      g.ellipse(x, y, 24 + p * 80, 4 + p * 9, 0, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;
    });
  } else if (f.k === 'cagecrush') {
    play('hitbig');
    addShake(9);
    burst(x, y, 18, 7, [CREAM, ...WOOD], 4, 22, 0.25, f.f);
    ring(x, y, 10, 70, CREAM, 320, 6);
  } else if (f.k === 'bearroar') {
    // Up on his hind legs: the roar rolls out over the hollow and shakes the needles down.
    play('roar');
    addShake(4);
    effect(760, (g, p) => {
      g.strokeStyle = CREAM;
      for (const d of [0, 0.22, 0.44]) {
        const q = (p - d) / (1 - d);
        if (q <= 0) continue;
        g.globalAlpha = (1 - q) * 0.55;
        g.lineWidth = 3 * (1 - q) + 0.5;
        g.beginPath();
        g.arc(x, y, 14 + q * 130, f.f > 0 ? -1 : Math.PI - 1, f.f > 0 ? 1 : Math.PI + 1);
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    for (let i = 0; i < 5; i++) burst(x + rand(-160, 160), view.t + 4, 3, 1.4, LEAVES, 3, 70, 0.1);
    smoke(x, y + BEAR_H - 4, 6, 2, DUST);
  } else if (f.k === 'bearhit') {
    play('hitbig');
    play('maul');
    addShake(9);
    burst(x, y, 20, 8, [CREAM, '#8f6a41', '#6b4a2b'], 4, 24, 0.25, f.f);
    ring(x, y, 10, 80, CREAM, 340, 6);
    // Three claw rakes across where you were.
    effect(280, (g, p) => {
      const q = Math.min(1, p * 2.5);
      g.globalAlpha = 1 - p;
      g.lineCap = 'round';
      for (const [c, w] of [
        [INK, 5],
        [CREAM, 2.4],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        for (let i = -1; i <= 1; i++) {
          const x0 = x - f.f * 18 + i * 8;
          const y0 = y - 20 + i * 2;
          g.moveTo(x0, y0);
          g.quadraticCurveTo(x0 + f.f * 20 * q, y0 + 6 * q, x0 + f.f * 30 * q, y0 + 32 * q);
        }
        g.stroke();
      }
      g.lineCap = 'butt';
      g.globalAlpha = 1;
    });
  } else if (f.k === 'bearskid') {
    play('skid');
    burst(x + f.f * 30, y - 3, 8, 3.5, ['#6b4a2b', '#8f6a41', ...DUST], 2.8, 18, 0.25, f.f);
  } else if (f.k === 'bearleap') {
    play('thud');
    smoke(x, y - 3, 3, 1.2, DUST);
  } else if (f.k === 'bearland') {
    play('thud');
    addShake(3);
    smoke(x, y - 3, 5, 1.8, DUST);
  } else if (f.k === 'bearhurt' || f.k === 'bearleave') {
    play(f.k === 'bearhurt' ? 'yelp' : 'growl');
    if (f.k === 'bearhurt') burst(x, y, 10, 4, [CREAM, '#8f6a41'], 3, 18, 0.2);
  } else if (f.k === 'snarethrow') {
    // Three coils flung out of his hand, each landing as a loop on its floor.
    play('line');
    const spots = f.to ?? [];
    effect(420, (g, p) => {
      for (const [i, s] of spots.entries()) {
        const q = clamp((p - i * 0.12) / 0.64, 0, 1);
        if (q <= 0 || q >= 1) continue;
        const px = lerp(x, s.x, q);
        const py = lerp(y, s.y, q) - Math.sin(q * Math.PI) * 70;
        rope(g, x, y, px, py, 0);
        outlined(g, '#d9c48f', () => g.ellipse(px, py, 7 - q * 2, 4, q * 6, 0, Math.PI * 2), 1.6);
      }
    });
    for (const s of spots) burst(s.x, s.y - 4, 5, 1.6, LEAVES, 2.6, 20, 0.1);
  } else if (f.k === 'snarespring') {
    play('whip');
    addShake(3);
    burst(x, y - 4, 10, 4, LEAVES, 3, 24, 0.1);
    burst(x + f.f * 30, view.t + 30, 10, 3, LEAVES, 3, 50, 0.12);
  } else if (f.k === 'snarecut') {
    play('snap');
    burst(x, y, 10, 4, ['#d9c48f', CREAM], 2.2, 18, 0.15);
  } else if (f.k === 'horn') {
    // The horn: two long notes, and the wood goes quiet a moment before the beaters start.
    play('horn');
    const at = positionOf(f.id);
    if (at) burst(at.x, at.y - 46, 6, 1.5, [CREAM], 2, 16, -0.02);
  } else if (f.k === 'drive') {
    play('flock');
    play('rustle');
    play('gust');
    addShake(2);
    const edge = f.f > 0 ? view.l + 10 : view.l + view.w - 10;
    for (let i = 0; i < 6; i++) burst(edge, view.t + 80 + i * 60, 5, 4, LEAVES, 3, 40, 0.05, f.f);
  } else if (f.k === 'sinkcall') {
    // Sinking Slab: a stamp, a crack into the slab, its grit starting to fall (mosshall.js marks it and shakes it).
    playAt('sinkcall', x / W * 2 - 1);
    addShake(2);
    smoke(x, y - 3, 4, 1.4, GROVE_DUST);
    burst(x, y + 16, 10, 1.6, GROVE_STONE, 2.4, f.w ?? 80, 0.3);
  } else if (f.k === 'sinkgo') {
    // It tears loose and drops: a crack, chips off its edges, dust left hanging where it stood.
    playAt('sinkgo', x / W * 2 - 1);
    addShake(6);
    smoke(x, y - 2, 8, 2.4, GROVE_DUST);
    burst(x, y + 4, 16, 4, [...GROVE_STONE, ...MOSS], 3, f.w ?? 80, 0.35);
  } else if (f.k === 'sinkrise') {
    playAt('sinkrise', x / W * 2 - 1);
    addShake(3);
    burst(x, y + 30, 12, 2, GROVE_STONE, 3, f.w ?? 80, 0.3);
  } else if (f.k === 'undercall' || f.k === 'undergo') {
    // Seedea's Undertow (Dec 13): the sea draws back off the causeway, spray off both ends; the pull itself is tidesteps.js drawUndertow.
    play(f.k);
    addShake(f.k === 'undergo' ? 4 : 2);
    for (const side of [-1, 1]) burst(W / 2 + side * 250, y - 6, f.k === 'undergo' ? 16 : 8, 3, TIDE_SPRAY, 2.6, 22, 0.2, side);
  } else if (f.k === 'blowcall') {
    // Blowholes: she strikes the stone with the Tidecaller's butt.
    play('blowmark');
    addShake(3);
    burst(x, y - 2, 10, 2.6, ['#8f8a80', '#5f5a52', ...TIDE_SPRAY], 2.6, 18, 0.25);
  } else if (f.k === 'blowmark') {
    play('blowmark');
    ring(x, y - 2, 6, 34, CREAM, 360, 3);
    burst(x, y - 4, 6, 1.6, TIDE_SPRAY, 2.2, 16, 0.15);
  } else if (f.k === 'blowgo') {
    playAt('blowgo', x / W * 2 - 1);
    addShake(6);
    burst(x, y - 10, 26, 7, TIDE_SPRAY, 3.4, 30, 0.22);
    ring(x, y - 4, 10, 50, '#ffffff', 300, 4);
  } else if (f.k === 'blowhit') {
    play('hitbig');
    addShake(7);
    burst(x, y - 12, 18, 6, TIDE_SPRAY, 3, 22, 0.2);
  } else if (f.k === 'breakcall') {
    // Breaker: the sea stands up off the causeway's far end.
    playAt('breakcall', f.f > 0 ? -0.8 : 0.8);
    addShake(2);
    burst(x, y - 10, 12, 3, TIDE_SPRAY, 2.8, 24, 0.2, f.f);
  } else if (f.k === 'breakgo') {
    playAt('breakgo', f.f > 0 ? -0.8 : 0.8);
    addShake(5);
    burst(x, y - 16, 24, 5.5, TIDE_SPRAY, 3.2, 26, 0.22, f.f);
  } else if (f.k === 'breakhit') {
    play('hitbig');
    addShake(8);
    burst(x, y, 18, 6, TIDE_SPRAY, 3.2, 22, 0.25, f.f);
    ring(x, y, 8, 56, CREAM, 300, 5);
  } else if (f.k === 'springcall') {
    // Spring Tide: the Tide Shell's long call; she goes up to the throne in a column of spray.
    play('springcall');
    addShake(6);
    burst(x, y - 10, 28, 5, TIDE_SPRAY, 3.2, 34, -0.04);
  } else if (f.k === 'springline' || f.k === 'springwave') {
    play(f.k);
    addShake(f.k === 'springwave' ? 9 : 3);
  } else if (f.k === 'springrumble') {
    addShake(3);
  } else if (f.k === 'springend') {
    // The shell slips from her lips; the sea goes back out.
    play('springend');
    addShake(4);
    ring(x, y - 30, 10, 80, CREAM, 420, 4);
    burst(x, y - 26, 20, 4, TIDE_SPRAY, 2.8, 30, 0.12);
  } else if (f.k === 'lashcall') {
    // Root Lash: the wall splits at your row with a creak, soil spilling out of it.
    playAt('lashcall', f.f > 0 ? -0.9 : 0.9);
    addShake(2);
    burst(f.f > 0 ? view.l + 6 : view.l + view.w - 6, y - 12, 12, 2.4, ['#5a4632', '#3a2c20', ...GROVE_STONE], 3, 18, 0.3, f.f);
  } else if (f.k === 'lashgo') {
    playAt('lashgo', f.f > 0 ? -0.8 : 0.8);
    addShake(4);
    burst(f.f > 0 ? view.l + 10 : view.l + view.w - 10, y - 12, 18, 5, ['#5a4632', '#3a2c20', ...MOSS], 3.4, 20, 0.3, f.f);
  } else if (f.k === 'lashhit') {
    play('hitbig');
    play('lashhit');
    addShake(8);
    burst(x, y, 16, 6, ['#6b4d34', CREAM, ...MOSS], 3.4, 20, 0.3, f.f);
    ring(x, y, 8, 60, CREAM, 300, 5);
  } else if (f.k === 'lastcall') {
    // The Last Stone: the hall groans awake; he goes up in a column of grit.
    play('laststone');
    addShake(6);
    smoke(x, y - 4, 14, 3, GROVE_DUST);
    burst(x, y - 10, 24, 5, [...GROVE_STONE, ...MOSS], 3.4, 30, -0.05);
    for (let i = 0; i < 8; i++) burst(rand(view.l + 30, view.l + view.w - 30), view.t + 4, 3, 1.6, GROVE_STONE, 3.4, 60, 0.12);
  } else if (f.k === 'lastwall') {
    // His walls up out of the top slab at its two ends, one slam each.
    play('lastwall');
    addShake(8);
    smoke(x, y - 4, 10, 2.6, GROVE_DUST);
    burst(x, y - 8, 18, 6, [...GROVE_STONE, ...MOSS], 3.6, 22, 0.35, f.f);
    ring(x, y, 8, 50, CREAM, 360, 4);
  } else if (f.k === 'lastend') {
    // A shot landed: a deep crack through the hall, the walls go (their own dust), the slabs start back up.
    play('lastend');
    addShake(9);
    burst(x, y - 30, 26, 7, [CREAM, ...GROVE_STONE], 4, 30, 0.25);
    ring(x, y - 30, 12, 120, CREAM, 520, 6);
  } else if (f.k === 'quake') {
    // The Last Stone: the hall shaking low and steady, grit off the roof (no dust clouds on the floors, it runs too long for them).
    addShake(1.6);
    for (let i = 0; i < 2; i++) burst(rand(view.l + 40, view.l + view.w - 40), view.t + 4, 2, 1.4, GROVE_STONE, 3, 70, 0.1);
  } else if (f.k === 'tremor') {
    addShake(2.5);
    const pl = PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)];
    if (pl) smoke(pl.x + rand(10, pl.w - 10), pl.y - 3, 1, 0.8, GROVE_DUST);
    // Under a roof (Bourbon's Hall) grit comes down, not leaves.
    burst(rand(view.l + 40, view.l + view.w - 40), view.t + 4, 2, 1.4, look.dark ? GROVE_STONE : LEAVES, 3, 70, 0.1);
  } else if (f.k === 'swellslam') {
    // He comes down on it: a boom, the floor jumps under him, a dust ring, and every lifted pebble drops.
    play('slam');
    addShake(7);
    smoke(x, y - 4, 12, 2.8, GROVE_DUST);
    burst(x, y - 6, 22, 7, [...GROVE_STONE, ...MOSS], 3.6, 28, 0.35);
    for (const pl of PLATFORMS) burst(pl.x + pl.w / 2, pl.y - 8, 4, 2.4, GROVE_STONE, 2.2, 16, 0.4);
    for (const [d, grow] of [
      [0, 110],
      [90, 70],
    ]) {
      effect(460 + d, (g, p) => {
        const q = clamp((p * (460 + d) - d) / 460, 0, 1);
        if (q <= 0) return;
        g.globalAlpha = (1 - q) * 0.75;
        g.strokeStyle = CREAM;
        g.lineWidth = 3.5 * (1 - q) + 0.5;
        g.beginPath();
        g.ellipse(x, y, 22 + q * grow, 4 + q * 10, 0, 0, Math.PI * 2);
        g.stroke();
        g.globalAlpha = 1;
      });
    }
  } else if (f.k === 'swellhit') {
    play('hitbig');
    play('boulder');
    addShake(9);
    burst(x, y - 14, 20, 8, [CREAM, ...GROVE_STONE], 4, 24, 0.25, f.f);
    burst(x, y - 4, 10, 5, GROVE_STONE, 3, 22, 0.4);
    ring(x, y - PH / 2, 10, 80, CREAM, 340, 6);
  } else if (f.k === 'shiftcall') {
    // The Shifting Grove: a deep hum, his marks chiming, the whole grove starting to grind (its own sound since Dec 6, audio.js shiftcall).
    play('shiftcall');
    addShake(3);
    burst(x, y - 4, 10, 1.8, [...GROVE_STONE, ...MOSS], 2.4, 30, -0.02);
  } else if (f.k === 'shiftgo') {
    // They tear loose: dust off every slab that moves, the pool bursting where new ones come up.
    play('shiftgo');
    addShake(6);
    for (let i = 0; i < GROVE_FORMS[0].length; i++) {
      const from = GROVE_FORMS[f.a][i];
      const to = GROVE_FORMS[f.b][i];
      if (from && (!to || to.x !== from.x || to.y !== from.y)) {
        smoke(from.x + from.w / 2, from.y - 2, 6, 2.2, GROVE_DUST);
        burst(from.x + from.w / 2, from.y + 4, 8, 3, [...GROVE_STONE, ...MOSS], 3, 26, 0.3);
      }
      // Bourbon's Hall (Nov 26) has no pool: a new slab comes up out of the dark shedding grit.
      if (to && !from) look.dark ? burst(to.x + to.w / 2, to.y + 20, 10, 2, GROVE_STONE, 3, 30, 0.3) : waterSplash(to.x + to.w / 2, 1);
    }
  } else if (f.k === 'shiftsink') {
    if (look.dark) {
      burst(x, y - 10, 12, 2.4, [...GROVE_STONE, ...MOSS], 3, 30, 0.3);
      play('crumble');
    } else {
      waterSplash(x, 1.3);
      play('bigsplash');
    }
  } else if (f.k === 'shiftlock') {
    // Every slab locks in place: one heavy boom, a dust ring under each that moved, moss shaken loose.
    play('shiftlock');
    addShake(8);
    for (let i = 0; i < GROVE_FORMS[0].length; i++) {
      const from = GROVE_FORMS[f.a][i];
      const to = GROVE_FORMS[f.b][i];
      if (!to || (from && from.x === to.x && from.y === to.y)) continue;
      const cx = to.x + to.w / 2;
      smoke(cx, to.y - 3, 8, 2.4, GROVE_DUST);
      burst(cx, to.y + 8, 10, 3, [...GROVE_STONE, ...MOSS], 3, 24, 0.35);
      ring(cx, to.y, 8, to.w * 0.7, CREAM, 360, 3);
    }
  } else if (f.k === 'canopy') {
    // The little ones: a call up into the trees (cream arcs off his head), the canopy rustling over each spot, his little ones peeping in it.
    play('rustle');
    play('peep');
    addShake(3);
    for (const s of f.to ?? []) burst(s.x, view.t + 24, 8, 2, [...LEAVES, ...MOSS], 3, 60, 0.1);
    const at = positionOf(f.id);
    if (at) {
      effect(700, (g, p) => {
        g.strokeStyle = CREAM;
        for (const d of [0, 0.25, 0.5]) {
          const q = (p - d) / (1 - d);
          if (q <= 0) continue;
          g.globalAlpha = (1 - q) * 0.6;
          g.lineWidth = 2.6 * (1 - q) + 0.5;
          g.beginPath();
          g.arc(at.x, at.y - 60 - q * 30, 8 + q * 40, Math.PI + 0.7, -0.7);
          g.stroke();
        }
        g.globalAlpha = 1;
      });
    }
  } else if (f.k === 'littledrop') {
    play('peep');
    burst(x, view.t + 24, 6, 2, [...MOSS, ...LEAVES], 3, 50, 0.1);
  } else if (f.k === 'littleland') {
    play('thud');
    addShake(3);
    smoke(x, y - 3, 4, 1.4, GROVE_DUST);
    burst(x, y - 6, 8, 3, MOSS, 2.6, 18, 0.3);
    effect(300, (g, p) => {
      g.globalAlpha = (1 - p) * 0.6;
      g.strokeStyle = CREAM;
      g.lineWidth = 2.5 * (1 - p) + 0.5;
      g.beginPath();
      g.ellipse(x, y, 12 + p * 34, 3 + p * 5, 0, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha = 1;
    });
  } else if (f.k === 'littlebump') {
    play('bonk');
    addShake(4);
    burst(x, y, 10, 4, [CREAM, ...MOSS], 3, 16, 0.2, f.f);
    ring(x, y, 6, 40, CREAM, 240, 4);
  } else if (f.k === 'littleshot') {
    play('squeak');
    burst(x, y, 10, 4, [CREAM, ...MOSS], 3, 18, 0.25, f.f);
  } else if (f.k === 'littlegone') {
    // Back into the moss: a green puff, and it's gone.
    play('rustle');
    smoke(x, y - 6, 5, 1.2, ['#4f8a3a', '#2f6b2a']);
    burst(x, y - 8, 10, 2.6, MOSS, 2.6, 22, 0.15);
  } else if (f.k === 'wallup') {
    // Bourbon (Dec 12): a crack runs along the floor from the fist to the spot, the floor heaves, then the wall shoves up through it over
    // 0.4 s (kenrise.js), clods thrown off both sides and earth sliding off its face.
    play('rumble');
    const from = positionOf(f.id)?.x ?? x;
    const pts = [];
    const n = Math.max(3, Math.round(Math.abs(x - from) / 12));
    for (let i = 0; i <= n; i++) pts.push([from + ((x - from) * i) / n, y + rand(-1.2, 1.2)]);
    effect(700, (g, p) => {
      const run = Math.min(1, p / 0.18);
      const m = Math.max(1, Math.round(n * run));
      g.globalAlpha = p < 0.6 ? 1 : (1 - p) / 0.4;
      for (const [c, w] of [['rgba(255,226,170,.35)', 3.2], ['#1a120a', 1.6]]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        for (let i = 0; i <= m; i++) (i ? g.lineTo : g.moveTo).call(g, pts[i][0], pts[i][1] - (c === '#1a120a' ? 0 : 0.8));
        g.stroke();
      }
      g.globalAlpha = 1;
    });
    setTimeout(() => {
      smoke(x, y - 4, 12, 2.2, ['#8a6a44', '#5c4429']);
      burst(x, y - 6, 18, 7, ['#6b4a2b', '#4f8a3a', '#8f6a41'], 4, 26, 0.35);
      for (let i = 0; i < 10; i++) bit(x + rand(-12, 12), y - rand(20, 70), rand(-0.6, 0.6), rand(0, 1.2), i % 2 ? '#6b4a2b' : '#8f6a41', rand(2, 3.6), rand(14, 22), 0.3);
      addShake(6);
    }, 120);
  } else if (f.k === 'wallhit') {
    // A round that goes on through (the campaign's rifle, Nov 30) keeps its tracer.
    if (f.g === SNIPER_GUN && lastTracer && !f.thru) lastTracer.end = x;
    play('block');
    burst(x, y, 8, 5, ['#8f6a41', '#6b4a2b', CREAM], 3, 14, 0.25, -f.f);
  } else if (f.k === 'icehit') {
    // The Way Down's ice (Nov 30): a white puff and chips flying on with the round.
    play('glass');
    burst(x, y, 12, 6, ['#eef6ff', '#bcd8f0', '#ffffff'], 2.6, 18, 0.2, f.f);
  } else if (f.k === 'icedown') {
    // The whole fall comes down in shards and powder.
    play('glass');
    play('rumble');
    smoke(x, y + 10, 14, 2.2, ['#f2f6fa', '#c8d6e4']);
    burst(x, y, 34, 7, ['#eef6ff', '#bcd8f0', '#9cc0e0', '#ffffff'], 4, 34, 0.32);
    addShake(3);
  } else if (f.k === 'walldown') {
    play('rumble');
    smoke(x, y, 16, 2, ['#8a6a44', '#5c4429']);
    burst(x, y, 24, 8, ['#6b4a2b', '#4f8a3a', '#8f6a41'], 5, 28, 0.35);
    addShake(5);
  } else if (f.k === 'pickup') {
    pickupFx(f);
  } else if (f.k === 'floodcall') {
    // Rods' kit. The Flood Tide: he stamps; deep in the culvert its gate clunks open and the walls' mouths start to pour (fishery.js
    // drawStreams). Dec 6 (Adrian: revamp it): the old grotto's rock plug and its jet out of the side wall gone; the Fishery has neither.
    play('floodclunk');
    play('rumble');
    play('pour');
    addShake(3);
    const at = positionOf(f.id);
    if (at) {
      burst(at.x, at.y - 3, 10, 3, GRIT, 2.6, 22, 0.3);
      smoke(at.x, at.y - 4, 4, 1, GRIT);
    }
  } else if (f.k === 'floodrumble') {
    addShake(2);
    burst(rand(view.l + 40, view.l + view.w - 40), view.t + 4, 2, 1.2, GRIT, 2.4, 60, 0.14);
    if (Math.random() < 0.4) play('drip');
  } else if (f.k === 'floodrise') {
    // The water comes up over the bottom row: a roar, the floors swallowed in spray.
    play('flood');
    play('floodrush');
    addShake(6);
    for (const pl of PLATFORMS) {
      if (pl.y <= y) continue;
      burst(pl.x + pl.w / 2, pl.y - 4, 16, 6, [POOL_RIM, CREAM, POOL[0]], 3.2, 30, 0.32);
      burst(pl.x + 4, pl.y - 2, 6, 4, [POOL_RIM, CREAM], 2.6, 22, 0.32, -1);
      burst(pl.x + pl.w - 4, pl.y - 2, 6, 4, [POOL_RIM, CREAM], 2.6, 22, 0.32, 1);
    }
  } else if (f.k === 'flooddrain') {
    play('drain');
    addShake(2);
  } else if (f.k === 'swingcast') {
    // The Swing: his line whips up into the roof.
    play('whip');
    play('line');
    burst(x + f.f * 8, y, 6, 2.4, [CREAM, '#dfe6ee'], 2, 14, 0, f.f);
  } else if (f.k === 'swingbite') {
    // The hook bites the rock over you: a crack, grit raining down on you, the line creaking as it takes him.
    play('hookbite');
    play('creak');
    addShake(2);
    burst(x, y + 6, 12, 2, [...GRIT, CREAM], 2.6, 50, 0.2);
    ring(x, y + 4, 4, 30, CREAM, 300, 3);
  } else if (f.k === 'swinggo') {
    play('swoosh');
    play('twang');
    addShake(3);
    burst(x, y, 8, 3, [CREAM, '#dfe6ee'], 2.4, 16, 0.1, f.f);
  } else if (f.k === 'subseal') {
    // Kalpe's Substitution: two fingers up, a breath, and the smoke.
    play('whip');
    burst(x + f.f * 8, y - 6, 5, 1.6, [CREAM], 2, 12, -0.02, f.f);
  } else if (f.k === 'sublog') {
    // Substitution: each shadow stands up out of black smoke.
    smoke(x, y - 20, 8, 1.4, SHADOW_SMOKE);
  } else if (f.k === 'subpop') {
    // A fake (or the rest, when he's out): it tears apart into black smoke.
    play('vanish');
    smoke(x, y - 24, 12, 2, SHADOW_SMOKE);
  } else if (f.k === 'subcut') {
    play('whip');
    play('smokebomb');
    addShake(5);
    smoke(x, y, 10, 2.4, SHADOW_SMOKE);
    burst(x, y, 10, 5, [CREAM, '#dfe6ee'], 3, 18, 0.2);
    ring(x, y, 10, 64, CREAM, 320, 4);
  } else if (f.k === 'subspot') {
    play('vanish');
    addShake(3);
    smoke(x, y + 16, 12, 2, SHADOW_SMOKE);
    shout('SPOTTED', x, y - 20, CREAM, 22);
  } else if (f.k === 'sinkdown') {
    // Shadow Step: he drops into a crouch and his shadow spreads under him.
    play('fade');
    smoke(x, y - 4, 6, 1, SHADOW_SMOKE);
  } else if (f.k === 'sinkgo') {
    // Gone into it.
    play('vanish');
    smoke(x, y - 10, 14, 1.6, SHADOW_SMOKE);
  } else if (f.k === 'sinkstop') {
    // It stops under you and begins to swell.
    play('rumble');
    addShake(1);
  } else if (f.k === 'sinkrise') {
    // He bursts up out of it, blade first.
    play('whip');
    play('smokebomb');
    addShake(5);
    smoke(x, y - 10, 18, 2.6, SHADOW_SMOKE);
    burst(x, y - 30, 8, 5, [CREAM, '#dfe6ee'], 2.6, 16, 0.15);
    ring(x, y - 4, 8, 60, CREAM, 300, 4);
  } else if (f.k === 'logcut') {
    // Swing Log: a cut up at the tie, and the rope creaks as the log takes its weight.
    play('whip');
    play('creak');
    burst(x, y, 6, 2.4, [CREAM, '#a08a66'], 2, 14, 0.1, f.f);
  } else if (f.k === 'logdrop') {
    // Its rope goes and it drops away into the mist.
    play('snap');
    const at = { x, y };
    effect(900, (g, p) => {
      g.globalAlpha = 1 - p;
      trainingLog(g, at.x + f.f * p * 40, at.y + p * p * 420, f.f * p * 2);
      g.globalAlpha = 1;
    });
  } else if (f.k === 'hawkland') {
    // Falling Hawk: blade first into the ring. Splinters and dust along the boards.
    play('crash');
    play('whip');
    addShake(7);
    for (let i = -3; i <= 3; i++) smoke(x + (i * HAWK_R) / 3, y - 4, 2, 1.6, DUST);
    burst(x, y - 10, 16, 5, ['#c79a5e', CREAM], 3, 22, 0.2);
    ring(x, y - 6, 10, HAWK_R + 10, CREAM, 360, 5);
  } else if (f.k === 'swinghit') {
    // Boots first: the biggest kick of his kit.
    play('hitbig');
    play('crash');
    addShake(9);
    burst(x, y, 24, 9, [CREAM, POOL_RIM, '#dfe6ee'], 4, 26, 0.25, f.f);
    ring(x, y, 10, 90, CREAM, 360, 7);
  } else if (f.k === 'swingdrop') {
    // His grip broken: the line snaps and whips back up into the roof.
    play('snap');
    play('twang');
    addShake(4);
    burst(x, y, 10, 4, [CREAM, '#dfe6ee'], 2.6, 16, 0.2);
    shout('SNAPPED', x, y - 40, CREAM, 22);
    const from = { x, y };
    effect(420, (g, p) => {
      g.globalAlpha = 1 - p;
      g.strokeStyle = '#dfe6ee';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(from.x, from.y - p * (from.y - view.t));
      g.lineTo(from.x + Math.sin(p * 20) * 8 * (1 - p), view.t - 10);
      g.stroke();
      g.globalAlpha = 1;
    });
  } else if (f.k === 'swingletgo') {
    // He lets go at the top; the empty line swings back and hangs there a moment.
    play('twang');
    const at = { x, y };
    effect(900, (g, p) => {
      const swing = Math.cos(p * 9) * (1 - p) * 40 * f.f;
      g.globalAlpha = (1 - p) * 0.9;
      for (const [color, width] of [
        [INK, 3],
        ['#dfe6ee', 1.3],
      ]) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(at.x - f.f * 60 * p, view.t - 10);
        g.lineTo(at.x - f.f * 60 * p + swing, at.y - 30 * p);
        g.stroke();
      }
      g.globalAlpha = 1;
    });
  } else if (f.k === 'gillthrow') {
    // Gill Net: he whirls it and casts.
    play('whirl');
    play('throw');
    burst(x, y, 6, 2.4, [HEMP, CREAM], 2.2, 16, 0.1, f.f);
  } else if (f.k === 'gillopen') {
    // It drops open across the gap: the weights knock, water shakes off the mesh.
    play('unfold');
    play('weights');
    addShake(2);
    burst(x, y + 4, 10, 2.4, [POOL_RIM, HEMP, CREAM], 2.2, 30, 0.25);
  } else if (f.k === 'gillcatch') {
    play('mesh');
    play('snare');
    addShake(6);
    ring(x, y, 40, 10, HEMP, 200, 6);
    burst(x, y, 14, 5, [HEMP, POOL_RIM, CREAM], 3, 20, 0.2);
    shout('NETTED', x, y - 62, HEMP, 24);
  } else if (f.k === 'gillreel') {
    // He reels: the net tears off its lines and flings you at him.
    play('whip');
    play('tear');
    play('hitbig');
    addShake(7);
    burst(x, y, 20, 7, [HEMP, CREAM, '#c8964e'], 3.4, 24, 0.25, f.f);
    ring(x, y, 10, 70, CREAM, 320, 6);
  } else if (f.k === 'gilltear') {
    play('tear');
    addShake(4);
    burst(x, y, 16, 6, [HEMP, CREAM, '#c8964e'], 3, 22, 0.3);
  } else if (f.k === 'gillcut') {
    // A shot through the float line: corks fly and the net drops away.
    play('snap');
    play('weights');
    addShake(3);
    burst(x, y, 14, 5, ['#c8964e', HEMP, CREAM], 3, 22, 0.3, f.f);
    effect(600, (g, p) => {
      g.globalAlpha = 1 - p;
      g.strokeStyle = HEMP;
      g.lineWidth = 1.4;
      const dy = p * p * 120;
      g.beginPath();
      for (let i = 0; i < 4; i++) {
        g.moveTo(x - 12 + i * 8, y + dy);
        g.lineTo(x - 14 + i * 8 + Math.sin(p * 8 + i) * 4, y + dy + 70);
      }
      g.stroke();
      g.globalAlpha = 1;
    });
  } else if (f.k === 'gillgone') {
    play('weights');
  } else if (f.k === 'lurkmark') {
    // Behind You: her curl shows up at your back with a breath of cold, and the sting as her eyes open there (Nov 30, shroud.js draws them).
    play('shadebehind');
    addShake(2);
    burst(x, y - 4, 8, 1.6, [PALE, '#8d9592'], 2.2, 30, -0.03);
  } else if (f.k === 'lurkout') {
    play('shadelunge');
    addShake(6);
    smoke(x, y, 10, 2, [PALE, '#8d9592']);
    ring(x, y + PH / 2, 6, 60, PALE, 320, 5);
  } else if (f.k === 'lurkhit') {
    play('hitbig');
    addShake(9);
    burst(x, y, 22, 8, [PALE, CREAM, '#8d9592'], 3.6, 24, 0.2, f.f);
    ring(x, y, 10, 80, CREAM, 340, 6);
  } else if (f.k === 'lurkbreak') {
    // Shot while half out of hiding: the curl blows away and she's caught standing there.
    play('shadecaught');
    smoke(x, y - 6, 6, 1.4, [PALE, '#8d9592']);
    const by = positionOf(f.id);
    shout('SEEN', by ? by.x : x, (by ? by.y : y) - 64, CREAM, 24);
  } else if (f.k === 'proccall') {
    // The Procession (Nov 30): every shroud in the hall drops off its rod at once and stands up.
    play('procrise');
    play('shroudfall');
    play('whisper');
    addShake(4);
  } else if (f.k === 'proctear') {
    // A shot tears a false figure down: rags and dust.
    play('tear');
    play('cloth');
    burst(x, y, 16, 3.2, [VEIL_CLOTH, PALE, '#6f7672'], 2.6, 30, 0.14, f.f);
    smoke(x, y + 10, 6, 1.6, [PALE, '#8d9592']);
  } else if (f.k === 'procdust') {
    // A false one reaches you: nothing in it but dust.
    play('cloth');
    smoke(x, y, 12, 2.2, [PALE, '#8d9592', '#5f6663']);
  } else if (f.k === 'procfall') {
    smoke(x, y - 10, 5, 1.2, [PALE, '#8d9592']);
    burst(x, y - 4, 6, 1.4, [VEIL_CLOTH, '#6f7672'], 2, 26, 0.2);
  } else if (f.k === 'procout') {
    // She steps out of hers.
    play('shadeout');
    smoke(x, y, 10, 2, [PALE, '#8d9592']);
    ring(x, y + PH / 2, 6, 60, PALE, 320, 5);
  } else if (f.k === 'prochit') {
    play('hitbig');
    addShake(10);
    burst(x, y, 22, 8, [PALE, CREAM, '#8d9592'], 3.6, 24, 0.2, f.f);
    ring(x, y, 10, 80, CREAM, 340, 6);
  } else if (f.k === 'veilcut') {
    // The Veils: she cuts them down.
    play('veilcut');
    burst(x, y, 6, 2.2, [VEIL_CLOTH, PALE], 2, 16, 0.1, f.f);
  } else if (f.k === 'veildrop') {
    play('veilfall');
    addShake(3);
    burst(x, y - 2, 10, 2.4, [VEIL_CLOTH, PALE, '#8d9592'], 2.2, 30, 0.2);
  } else if (f.k === 'veilhit') {
    // A minigun mustn't thump fifteen times a second.
    const now = performance.now();
    if (now - lastCloth > 90) play('cloth');
    lastCloth = now;
    burst(x, y, 5, 1.8, [VEIL_CLOTH, PALE], 2, 14, 0.05, -f.f);
  } else if (f.k === 'veilgone') {
    burst(x, y - 30, 8, 1.4, [VEIL_CLOTH, '#8d9592'], 2.4, 40, 0.15);
  } else if (f.k === 'snuffcall') {
    // Snuff: the drone runs on through the dark.
    play('snuffcall');
    addShake(2);
  } else if (f.k === 'snuffout') {
    play('darkfall');
    play('heartbeat');
    addShake(3);
  } else if (f.k === 'snufflight') {
    play('relight');
  } else if (f.k === 'lanterncall') {
    // Lantern Fall: she flicks her umbrella at the sky, and the lanterns come down into sight on their cords.
    play('whip');
    play('chime');
    ring(x, y - 30, 4, 30, CREAM, 240, 3);
    burst(x, y - 30, 6, 3, PAPER, 2.4, 16, 0.05);
    addShake(2);
  } else if (f.k === 'galleryhit') {
    // Lantern Row's gallery (Dec 16): a paper target torn off its string; a gold one rings.
    play('paper');
    play(f.f ? 'bell' : 'target');
    burst(x, y, f.f ? 16 : 9, 3.4, f.f ? [GOLD, CREAM, '#f6d878'] : PAPER, 2.2, 20, 0.14);
  } else if (f.k === 'galleryend') {
    play('clack');
  } else if (f.k === 'lanterncut') {
    play('snap');
    burst(x, y - 18, 4, 2, [INK, CREAM], 1.6, 12, 0.15);
  } else if (f.k === 'lanternpop') {
    // Shot in the air: paper and sparks, and it's gone.
    play('paper');
    play('pop');
    burst(x, y, 14, 4.5, [...PAPER, FIRE[1]], 3, 24, 0.12);
    smoke(x, y, 4, 1, ['#6a5a4a', '#3a302a']);
    addShake(3);
  } else if (f.k === 'lanternburst') {
    play('flare');
    play('hitbig');
    burst(x, y, 20, 6, FIRE, 3.4, 22, 0.1, f.f);
    smoke(x, y, 6, 1.4, ['#5a4a3a', '#2a221c']);
    addShake(8);
  } else if (f.k === 'lanternland') {
    // It bursts on the boards and the fire catches.
    play('flare');
    play('paper');
    burst(x, y - 6, 18, 5, FIRE, 3.2, 24, -0.04);
    burst(x, y - 4, 8, 3, PAPER, 2.6, 22, 0.15);
    smoke(x, y - 10, 5, 1.2, ['#5a4a3a', '#2a221c']);
    ring(x, y - 4, 6, FIRE_W / 2 + 10, FIRE[1], 260, 4);
    addShake(5);
  } else if (f.k === 'fireburn') {
    play('sizzle');
    play('hit');
    burst(x, y - 8, 16, 5, FIRE, 3, 20, -0.05, f.f);
    addShake(8);
  } else if (f.k === 'fireout') {
    smoke(x, y - 8, 5, 1, ['#5a4a3a', '#2a221c']);
  } else if (f.k === 'twirlwarn') {
    // The Twirl: the umbrella opens over her head and starts to turn; the air turns with it.
    canopyBloom(x, y - 90, false);
    play('whirl');
    play('gust');
  } else if (f.k === 'twirlburst') {
    // She snaps it shut: the air she gathered goes out all at once.
    play('snap');
    play('swoosh');
    ring(x, y, 12, TWIRL_BURST + 24, CREAM, 300, 6);
    ring(x, y, 6, TWIRL_BURST, GOLD, 220, 4);
    burst(x, y, 22, 7, PAPER, 3, 26, 0.05);
    addShake(7);
  } else if (f.k === 'twirlhit' || f.k === 'glidehit') {
    play('hitbig');
    burst(x, y, 18, 7, [CREAM, GOLD, '#c43a3a'], 3.4, 22, 0.15, f.f);
    ring(x, y, 8, 60, CREAM, 300, 5);
    addShake(9);
  } else if (f.k === 'twirlbreak' || f.k === 'glidebreak') {
    // Caught mid-move: the umbrella folds and she drops out of it.
    play('cloth');
    play('snap');
    burst(x, y, 10, 4, PAPER, 2.6, 20, 0.2);
    shout('DOWN', x, y - 30, CREAM, 22);
    addShake(4);
  } else if (f.k === 'glidewarn') {
    // Umbrella Glide: she crouches and opens it, and the wind runs down the row ahead of her.
    canopyBloom(x, y - 80, false);
    play('gust');
    burst(x + f.f * 30, y - 18, 8, 4, PAPER, 2.4, 26, 0.02, f.f);
  } else if (f.k === 'glideend' || f.k === 'soarclose') {
    play('unfold');
    burst(x, y - (f.k === 'soarclose' ? 20 : 0), 8, 3, PAPER, 2.4, 22, 0.1);
  } else if (f.k === 'soarlook') {
    // The Long Glide: down on the crane's top, she turns to face the whole arena and draws the umbrella off her back.
    play('unfold');
    addShake(2);
  } else if (f.k === 'soarhop') {
    play('hop2');
    burst(x, y, 10, 3, ['#8a5a2b', '#c79a5e'], 2.6, 16, 0.2);
  } else if (f.k === 'soaropen') {
    canopyBloom(x, y, true);
    play('gust');
  } else if (f.k === 'maethrow') {
    // A flick of the wrist and the fan leaves her hand open, already spinning.
    play('fanflick');
    burst(x, y, f.n > 1 ? 7 : 4, 2.6, [CREAM, GOLD], 1.8, 12, 0.02, f.f);
  } else if (f.k === 'fanhit') {
    play('hit');
    play('paper');
    burst(x, y, 12, 5, [CREAM, GOLD, '#b02c36'], 2.8, 18, 0.12, f.f);
    addShake(4);
  } else if (f.k === 'rally') {
    // Her last heart: her three guards step out of the smoke on their spots, in formation, fans out.
    if (f.id === 2) {
      play('unfold');
      play('whip');
    }
    smoke(x, y - 20, 6, 1.2, ['#c43a3a', '#4f0e16']);
    burst(x, y - 24, 10, 4, PAPER, 2.6, 22, 0.08);
    addShake(3);
  } else if (f.k === 'soarland') {
    // Down through the old tree onto the rock: leaves, and she's in reach again.
    play('stomp');
    burst(x, y - 60, 14, 3.5, ['#3d5a34', '#6f8a4e', '#c43a3a'], 2.6, 30, 0.12);
    burst(x, y, 10, 3, ['#6a6e72', '#24272c'], 2.6, 16, 0.2);
    addShake(5);
  } else if (f.k === 'ko') {
    play('ko');
    // Drowned in Rods' flood: the splash is on the flood's surface, not the pool's.
    const inLava = y >= H - 2 || f.sea;
    const surface = f.sea ? y : LAVA_Y;
    const kx = clamp(x, view.l + 20, view.l + view.w - 20);
    burst(kx, inLava ? surface + 6 : y, 34, 14, look.splash, 6, 42, look.mist ? 0.02 : 0.42);
    if (look.rig) rigToll();
    if (f.sea) {
      play('bigsplash');
      waterSplash(kx, 1, surface);
    } else if (inLava && look.water) waterSplash(kx, 1);
    if (inLava && look.shark && !onRoad) sharkTake(kx, surface);
    else if (inLava && look.croc && x < 1060) crocTake(kx);
    else if (inLava && look.mist) smoke(kx, LAVA_Y - 4, 16, 2.4, MIST);
    else if (inLava && look.earth) smoke(kx, LAVA_Y - 4, 14, 2, ['#8a7254', '#4e3c2a']);
    else if (inLava && look.grind);
    else if (inLava) {
      for (const dx of [-16, 16]) {
        effect(500, (g, p) => {
          g.globalAlpha = 1 - p;
          outlined(g, look.splash[2], () => g.ellipse(kx + dx * p * 3, LAVA_Y - 34 * Math.sin(p * Math.PI), 8 * (1 - p) + 2, 22 * (1 - p) + 2, 0, 0, Math.PI * 2), 2);
          g.globalAlpha = 1;
        });
      }
    }
    ring(kx, inLava ? surface : y, 10, 110, GOLD, 420, 8);
    shout('KO!', kx, inLava ? surface - 70 : y - 30, '#ffd35c', 56, -0.1);
    addShake(14);
  } else if (f.k === 'fell' && f.quiet) {
    // Area 7's croc pool: its take draws its own water and blood (cliffs.js `takeFx`).
    addShake(8);
  } else if (f.k === 'fell' && (f.dark || look.dark)) {
    // Area 1's mine: down into the dark under the floors, no splash.
    play('fall');
    addShake(3);
  } else if (f.k === 'fell') {
    // Area 14's road says when the fall is into its night cloud sea.
    const at = f.mist ? NIGHT_FALL : look;
    // Larchfall's river (Nov 23) has its own surface (`sy`).
    const sy = f.sy ?? LAVA_Y;
    play(at.mist ? 'fall' : 'splash');
    burst(clamp(x, view.l + 20, view.l + view.w - 20), sy + 6, 20, 10, at.splash, 5, 30, at.mist ? 0.02 : 0.42);
    if (at.water || f.sy != null) waterSplash(clamp(x, view.l + 20, view.l + view.w - 20), 0.7, sy);
    if (at.shark && !onRoad && f.sy == null) sharkTake(clamp(x, view.l + 20, view.l + view.w - 20), sy);
    if (at.croc && f.sy == null && x < 1060) crocTake(clamp(x, view.l + 20, view.l + view.w - 20));
    if (at.mist) smoke(clamp(x, view.l + 20, view.l + view.w - 20), LAVA_Y - 4, 10, 2, at.smoke ?? MIST);
    if (at.rig) rigToll();
    addShake(6);
  } else if (f.k === 'gsmash') {
    // Area 13's Garage (Dec 9): the forklift through a crate or a stack of boxes; garage.js draws the boards flying.
    play('splinter');
    play('crash');
    burst(x, y, 22, 9, ['#a47a48', '#6c4a28', '#d8b47a', '#3a2a18'], 4, 30, 0.3, 1);
    dust(x, y + 20, 10, 3);
    addShake(6);
  } else if (f.k === 'gkill') {
    // A man the forklift goes through: a heavy hit, the body thrown.
    play('hitbig');
    burst(x, y, 10, 6, ['#3e4a58', '#28303a', CREAM], 3, 20, 0.3, 1);
    addShake(5);
  } else if (f.k === 'gthrow') {
    play('throw');
  } else if (f.k === 'gland') {
    // Area 13's Garage (Dec 10): the forklift off the dock's lip, down nose first on its forks: sparks off the slab, a heavy hit.
    play('crash');
    play('clank');
    play('grind');
    burst(x, y - 4, 30, 10, ['#ffd27a', '#ffb24a', '#fff1c8', '#ffffff'], 6, 26, 0.35, 1);
    dust(x, y, 14, 3);
    addShake(10);
  } else if (f.k === 'gpost') {
    // A rack's post knocked out under the stacks.
    play('clank');
    play('crash');
    burst(x, y, 12, 6, ['#ffd27a', '#2e3a44', CREAM], 3, 18, 0.3, 1);
    addShake(4);
  } else if (f.k === 'gdeck') {
    // A deck down on the forklift: boards, stock, dust.
    play('crash');
    play('splinter');
    burst(x, y, 26, 12, ['#8a6a44', '#5e4428', '#b08a58', '#b8862a'], 5, 30, 0.3);
    dust(x, y + 20, 22, 4);
    addShake(9);
  } else if (f.k === 'gscoop') {
    // Area 13's Garage (Dec 10, later): a guard scooped up onto the forks, a heavy hit, his rifle clattering.
    play('hitbig');
    play('clank');
    burst(x, y, 10, 6, ['#2a2e34', '#4a4e54', CREAM], 3, 18, 0.3, 1);
    addShake(6);
  } else if (f.k === 'gknock') {
    // A man thrown on ahead of the forks.
    play('hitbig');
    play('whoosh');
    burst(x, y, 10, 6, ['#3e4a58', '#28303a', CREAM], 3, 20, 0.3, 1);
    addShake(5);
  } else if (f.k === 'gcrush') {
    // Under its front wheel: a crunch, a short spray of red, the machine riding up over him (garagelive.js lays the pool).
    play('gore');
    play('thud');
    burst(x, y - 4, 14, 6, ['#c81e26', '#a0121a', '#6e0a10'], 3.2, 16, 0.35, 1);
    addShake(7);
  } else if (f.k === 'gpinned') {
    // Caught: the forks under you, the machine on its brakes.
    play('hitbig');
    play('crash');
    burst(x, y, 12, 6, ['#3a3632', CREAM, '#8a847a'], 3, 18, 0.3);
    addShake(10);
  } else if (f.k === 'gfling') {
    // Thrown off its forks: a whip of air and a little red.
    play('whoosh');
    burst(x, y, 8, 5, ['#c81e26', '#a0121a'], 2.6, 14, 0.35, 1);
  } else if (f.k === 'gthud') {
    // Down on the slab, hard.
    play('thud');
    dust(x, y, 10, 3);
    burst(x, y - 2, 6, 4, ['#c81e26', '#6e0a10'], 2, 10, 0.35, 1);
    addShake(6);
  } else if (f.k === 'gchest') {
    // The reward room's strongbox (Dec 10, later): its lock, the lid, your things.
    play('clank');
    play('become');
    ring(x, y - 40, 6, 60, '#ffd27a', 360, 4);
  } else if (f.k === 'ggrate') {
    // The grate in its floor lifted off and dropped aside.
    play('scrape');
    play('clank');
    dust(x, y, 8, 2);
  } else if (f.k === 'gpanel') {
    // The wrench into the door's panel: sparks, the motor starting.
    play('zap');
    play('clank');
    burst(x, y, 18, 7, ['#fff1b8', '#ffc04a', '#ff7a33'], 2.4, 18, 0.25);
    ring(x, y, 4, 34, '#ffd27a', 220, 3);
  } else if (f.k === 'gshutter') {
    play('motor');
  } else if (f.k === 'gdive') {
    play('dash');
  } else if (f.k === 'snap') {
    play('snare');
    burst(x, y - 8, 16, 7, [CREAM, '#8f6a41', '#3a2210'], 3.5, 22, 0.3);
    addShake(6);
  } else if (f.k === 'stomp') {
    // Landing on one of Bourbon's little ones: a puff of moss and a pop.
    play('stomp');
    burst(x, y - 6, 14, 5, ['#8ccf4c', '#4f9a36', '#a59278', CREAM], 3, 18, 0.3);
    dust(x, y, 6, 2.4);
    shout('POP', x, y - 44, '#dcf79c', 18);
    addShake(3);
  } else if (f.k === 'brutecrouch') {
    // Area 1's brute (Nov 26): his tell before the Leap, a grunt and snow kicked up from his boots.
    play('heave');
    dust(x, y, 8, 2.6);
  } else if (f.k === 'bruteleap') {
    play('whoosh');
    play('heave');
    burst(x, y - 2, 18, 5, ['#eef3fb', '#c8d4e8', '#8ea0c0'], 3.5, 26, 0.25);
    addShake(3);
  } else if (f.k === 'bruteland') {
    play('slamboom');
    play('snowland');
    burst(x, y - 2, 34, 9, ['#ffffff', '#dbe5f3', '#a9b8d4', '#3a4459'], 5, 34, 0.3);
    for (const d of [-1, 1]) burst(x + d * 20, y - 4, 10, 6, ['#ffffff', '#cfdcef'], 4, 30, 0.2, d);
    ring(x, y - 4, 10, 120, '#eef3fb', 380, 6);
    addShake(16);
  } else if (f.k === 'rocketfire') {
    // Area 1's run (Nov 30): the Boss's man fires from the hut roof far back on the left, then it screams in (snow.js draws it).
    playAt('rocketFire', -0.9, 0.45);
    play('whoosh');
  } else if (f.k === 'rockethit') {
    play('blast');
    play('cavein');
    addShake(14);
  } else if (f.k === 'tipcreak') {
    // Area 1's overhangs (Nov 27; Nov 28): the whumpf of snow settling under you, then the crack at its root.
    play('snowland');
    play('crack');
    burst(x, y + 4, 10, 3, ['#eef3fb', '#a9b8d4', '#3a4459'], 2.6, 18, 0.25);
    addShake(3);
  } else if (f.k === 'tipcut') {
    // Each chunk after the first breaking off (Nov 27): a crack and snow off the break.
    play('crack');
    burst(x, y + 4, 10, 4, ['#ffffff', '#eef3fb', '#a9b8d4', '#3a4459'], 3, 24, 0.3);
    addShake(2);
  } else if (f.k === 'mastland') {
    // Area 1's crossing mast lands across the gap (Nov 27): a boom, snow thrown up where its top comes down.
    play('slamboom');
    play('drum');
    burst(x, y - 4, 26, 6, ['#ffffff', '#eef3fb', '#a9b8d4', '#4a3a2c'], 4, 30, 0.3);
    addShake(8);
  } else if (f.k === 'mastgo') {
    play('cranegroan');
    play('crumble');
    addShake(4);
  } else if (f.k === 'tipgo') {
    // It goes at its root, snow off the break, a drum on each break (Nov 27, Adrian's pick). No wires on snow since Nov 28.
    play('drum');
    play('crumble');
    burst(x, y + 6, 22, 5, ['#ffffff', '#eef3fb', '#a9b8d4', '#3a4459'], 4, 30, 0.3);
    addShake(6);
  } else if (f.k === 'crack') {
    // Rods' cave: a cracked slab starts to go under your feet.
    play('crack');
    burst(x, y + 4, 8, 2.4, ['#5d6b66', '#2a3533', '#9aa8a0'], 2.4, 16, 0.25);
    addShake(1.5);
  } else if (f.k === 'crumble') {
    play('crumble');
    burst(x, y + 6, 22, 4, ['#5d6b66', '#2a3533', '#9aa8a0', '#1a2120'], 4, 30, 0.35);
    dust(x, y, 10, 3.4);
    addShake(5);
  } else if (f.k === 'cavein') {
    // The end of Area 7: the floor caves in under you and you drop into the grotto.
    play('cavein');
    burst(x, y + 6, 40, 5, ['#7a5240', '#3a2a22', '#a8937a', '#1a1310', '#c9b48a'], 5, 40, 0.4);
    // No map dust here (it read as green bubbles on the drains' brick): the road raises its own plume (sunkart.js).
    addShake(10);
  } else if (f.k === 'flag') {
    play('flag');
    ring(x, y - 60, 8, 60, GOLD, 360, 4);
    burst(x, y - 92, 12, 4, [GOLD, CREAM], 3, 20, -0.02);
    shout('CHECKPOINT', x, y - 86, CREAM, 18);
  } else if (f.k === 'launch') {
    play('launch');
  } else if (f.k === 'thud') {
    play('hitbig');
    burst(x, y - 4, 22, 7, [look.dust, CREAM, GOLD], 4, 26, 0.2);
    ring(x, y - 6, 10, 90, CREAM, 340, 5);
    addShake(10);
  } else if (f.k === 'become') {
    play('become');
    if (!CALM) {
      effect(420, (g, p) => {
        g.globalAlpha = (1 - p) * 0.85;
        g.fillStyle = '#fff6d6';
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
        g.globalAlpha = 1;
      });
    }
    ring(x, y - 22, 12, 210, GOLD, 620, 9);
    ring(x, y - 22, 6, 130, CREAM, 460, 6);
    burst(x, y - 22, 46, 11, [GOLD, CREAM, '#ffffff'], 6, 40, 0.1);
    addShake(16);
  } else if (f.k === 'mauled') {
    // A dog got you (Area 13; Dec 11 its own name: under 'caught' it never got past the collapse's rumble above).
    play('snarl');
    play('bite');
    burst(x, y - 18, 16, 6, ['#4a2a15', '#1e1d22', CREAM], 3, 20, 0.25);
    ring(x, y - 18, 6, 60, '#ff6a4a', 300, 5);
    shout('CAUGHT', x, y - 60, '#ff8a5a', 26);
    addShake(8);
  } else if (f.k === 'close') {
    // Area 13: a dog's jaws missing you by a hair.
    play('heartbeat');
  } else if (f.k === 'kennel') {
    play('growl');
    dust(x, y, 6, 2.6);
  } else if (f.k === 'trip') {
    // Area 13 (Nov 29): a rope giving (Ken's net).
    play('twang');
  } else if (f.k === 'rat') {
    play('squeak');
    dust(x, y, 4, 1.6);
  } else if (f.k === 'yip') {
    play('peep');
  } else if (f.k === 'feed') {
    // The bucket over the edge: feed showering down.
    play('cratefall');
    burst(x, y, 30, 4, ['#c9a466', '#8a6a3c', '#e2c88a'], 2.6, 50, 0.4);
    addShake(3);
  } else if (f.k === 'lever') {
    play('clank');
    play('wave');
    addShake(9);
  } else if (f.k === 'tip') {
    play('timbersplit');
    dust(x - 120, y, 14, 3);
    addShake(6);
  } else if (f.k === 'cart') {
    play('clank');
    play('engine');
  } else if (f.k === 'buffer') {
    play('crash');
    dust(x, y + 30, 12, 3);
    addShake(9);
  } else if (f.k === 'lightsout') {
    play('snuff');
    play('drone');
    addShake(4);
  } else if (f.k === 'trick') {
    // Area 13's warehouse (clockrun.js): J, and something of theirs comes down on the dogs.
    play('clank');
    dust(x, y, 8, 2.4);
    addShake(3);
  } else if (f.k === 'shelfgive') {
    // Area 13's lamp racks (Dec 3): a bracket tearing out of the brick, grit off the wall.
    play('creak');
    play('clank');
    burst(x, y + 8, 8, 4, ['#8a7a66', '#5a4a3a', CREAM], 2, 16, 0.25);
    addShake(2);
  } else if (f.k === 'lampsmash') {
    // A lamp off the rack: glass and a lens's colour, a puff of soot.
    play('glass');
    burst(x, y - 4, 16, 6, ['#e8f2ff', '#d8d2b8', '#c99a3a', '#ffffff'], 3, 20, 0.2);
    burst(x, y - 4, 6, 4, ['#2c2c30', '#4a3a30'], 2, 14, 0.25);
    addShake(2);
  } else if (f.k === 'wreck') {
    play('crash');
    dust(x - 60, y, 16, 3);
    addShake(8);
  } else if (f.k === 'splashbig') {
    play('bigsplash');
    burst(x - 40, y - 20, 30, 8, ['#bfe6dc', '#7cbcb0', CREAM], 5, 30, 0.35);
    addShake(6);
  } else if (f.k === 'boom') {
    play('explode');
    ring(x, y - 30, 14, 170, '#ffb65a', 420, 9);
    burst(x, y - 30, 40, 9, ['#ffd27a', '#ff8a3a', '#3a2a1e', '#8a7a66'], 6, 40, 0.22);
    dust(x, y, 24, 4);
    addShake(16);
  } else if (f.k === 'siren') {
    play('alarm');
    play('bell');
    addShake(3);
  } else if (f.k === 'halt') {
    // A soldier stepping out in your way.
    play('whistle');
    dust(x, y, 6, 2);
  } else if (f.k === 'cleave') {
    // Area 13's cook, a cleaver through the hatch at you.
    play('swoosh');
  } else if (f.k === 'swish') {
    // Area 13's guards: a katana's cut starting (Dec 7).
    play('swoosh');
  } else if (f.k === 'farbark') {
    play('farbark');
  } else if (f.k === 'gateclose') {
    play('gateup');
    play('alarm');
  } else if (f.k === 'bark') {
    // A guard dog finding you (stealth roads, campaign.js): Greg's bark, twice (Dec 9).
    play('dogbark');
  } else if (f.k === 'stackblow') {
    // Area 14's machines (campaign.js moveWeather): the blast itself is drawn by art.js from the clock; these are its sounds.
    play('vent');
  } else if (f.k === 'ventblow') {
    play('vent');
    play('hiss');
  } else if (f.k === 'tinbend') {
    // Area 14's rusted tin (campaign.js `crumble` floors with `tin`): it buckles under you, then lets go.
    play('creak');
    burst(x, y + 3, 6, 2, ['#8a5a3a', '#5a3a26', '#b8b0a2'], 2, 14, 0.25);
    addShake(1.5);
  } else if (f.k === 'tindrop') {
    play('clank');
    play('crumble');
    burst(x, y + 6, 18, 4, ['#8a5a3a', '#5a3a26', '#b8b0a2', '#2a1d17'], 3, 28, 0.35);
    dust(x, y, 8, 3);
    addShake(4);
  } else if (f.k === 'plankcrack') {
    play('creak');
    burst(x, y + 3, 5, 2, ['#8a6a44', '#5a4026'], 2, 14, 0.25);
  } else if (f.k === 'plankdrop') {
    play('snap');
    burst(x, y + 6, 14, 3.4, ['#8a6a44', '#5a4026', '#3a2a18'], 3, 26, 0.35);
    addShake(3);
  } else if (f.k === 'glasscrack') {
    // The foundry's skylight, at the end of Area 14's road: you land on it hard, and it goes.
    play('crack');
    play('tick');
    burst(x, y + 2, 8, 2.4, ['#dfe8f0', '#9fb0c8'], 2, 16, 0.25);
    addShake(3);
  } else if (f.k === 'glassbreak') {
    play('glass');
    burst(x, y + 4, 36, 5, ['#dfe8f0', '#9fb0c8', '#3a4a66', '#ffcf6a'], 3, 40, 0.4);
    addShake(8);
  } else if (f.k === 'chuteblow') {
    play('sizzle');
  } else if (f.k === 'logdip') {
    // Area 18 (blades.js): a piece of the wreck starts going under.
    play('creak');
    burst(x, y + 4, 6, 2, ['#8a6240', '#33200f', '#9fb0c8'], 2, 14, 0.25);
  } else if (f.k === 'logunder') {
    play('splash');
    waterSplash(x, 0.6);
    addShake(2);
  } else if (f.k === 'fanthrow') {
    // Her girls' curving war fans: the throw, and one cut down by a shot.
    play('fanflick');
  } else if (f.k === 'fancut') {
    play('ricochet');
    burst(x, y, 10, 3, [CREAM, GOLD, '#d8553a'], 2.4, 18, 0.25);
  } else if (f.k === 'smokebomb' || f.k === 'smokeout') {
    // His men in and out of their smoke. The cloud itself is crossing.js's.
    play(f.k === 'smokebomb' ? 'smokebomb' : 'vanish');
    burst(x, y + 8, 12, 2.6, ['#9a9ca6', '#6e7080', '#c8cad2'], 3, 30, 0.35);
  } else if (f.k === 'swaplog') {
    // A swap man: your shot lands on a log, and he's behind you.
    play('thunk');
    play('smokebomb');
    burst(x, y, 14, 3, ['#8a6240', '#33200f', '#9a9ca6'], 3, 24, 0.3);
  } else if (f.k === 'toll') {
    // Kalpe's bell, far off on his rig: a walk is about to be cut.
    play('toll');
  } else if (f.k === 'ropesnap') {
    play('chainsnap');
    play('twang');
    burst(x, y - 30, 8, 3, ['#a08a66', CREAM], 2, 16, 0.25);
    addShake(2);
  } else if (f.k === 'walkdrop') {
    // A cut walk tearing off its post and dropping into the clouds.
    play('timbersplit');
    play('cranegroan');
    burst(x, y, 18, 4, ['#8a6a44', '#5a4026', '#3a2a18'], 3, 26, 0.35);
    addShake(7);
  } else if (f.k === 'flareblow') {
    play('flare');
  } else if (f.k === 'gust') {
    play('wind');
  } else if (f.k === 'steam') {
    // A vent hisses: the warning that a dog is about to come out of it.
    play('steam');
    smoke(x, y - 6, 14, 1.4, ['#e8eef0', '#b9c4c8', '#ffffff']);
  } else if (f.k === 'pounce') {
    play('snarl');
    smoke(x, y - 10, 10, 2.4, ['#e8eef0', '#b9c4c8']);
    burst(x, y - 10, 10, 6, ['#c9cdd2', '#8a9096'], 3, 16, 0.3, -1);
  } else if (f.k === 'yelp') {
    play('yelp');
    play('splash');
    burst(clamp(x, view.l + 20, view.l + view.w - 20), LAVA_Y + 6, 12, 8, look.splash, 4, 24, 0.42);
  } else if (f.k === 'crate') {
    play('cratefall');
    burst(x, y - 20, 22, 7, ['#8a5a2e', '#c9a070', '#3a2210', CREAM], 4, 26, 0.35);
    dust(x, y, 12, 3.6);
    addShake(9);
  } else if (f.k === 'press') {
    play('press');
    burst(x, y - 6, 18, 8, [GOLD, CREAM, '#ff9a2e'], 2.6, 18, 0.25);
    dust(x, y, 10, 3.2);
    addShake(10);
  } else if (f.k === 'hatch') {
    play('hatch');
    dust(x, y, 14, 3.4);
    addShake(5);
  } else if (f.k === 'hatchup') {
    play('clank');
  } else if (f.k === 'dogrun') {
    // Area 13's station (Dec 1): the dog run's shutter rattling, the pack throwing itself at it.
    play('door');
    addShake(1);
  } else if (f.k === 'dogrunopen') {
    play('crash');
    play('bark');
    dust(x, y, 18, 4);
    addShake(6);
  } else if (f.k === 'doorslam') {
    play('gateslam');
    dust(x, y, 10, 2.5);
    addShake(7);
  } else if (f.k === 'claw') {
    play('door');
  } else if (f.k === 'trainchuff') {
    play('chuff');
  } else if (f.k === 'trainhorn') {
    play('trainhorn');
  } else if (f.k === 'coupling') {
    // Area 13's train (Dec 9): the gunner's round takes the coupling; the loose cars bang apart and fall back.
    play('coupling');
    dust(x, y, 18, 4);
    addShake(9);
  } else if (f.k === 'oncoming') {
    play('oncoming');
  } else if (f.k === 'oncomingby') {
    addShake(7);
  } else if (f.k === 'trainland') {
    play('clank');
    dust(x, y, 16, 3);
    addShake(6);
  } else if (f.k === 'swept') {
    play('crash');
    play('hitbig');
    addShake(12);
  } else if (f.k === 'trainstop') {
    play('creak');
    play('chuff');
    addShake(4);
  } else if (f.k === 'wallblow') {
    play('cavein');
    dust(x, y, 30, 5);
    addShake(10);
  } else if (f.k === 'packfall') {
    // The whole pack drops through the trapdoors.
    play('yelp');
    setTimeout(() => play('yelp'), 120);
    setTimeout(() => play('splash'), 260);
    burst(x, LAVA_Y + 6, 30, 10, look.splash, 5, 30, 0.42);
    addShake(6);
  } else if (f.k === 'gate') {
    play('gateslam');
    smoke(x, y, 22, 2.6, ['#8a7a66', '#5c4c3a', '#3a3026']);
    burst(x, y - 10, 24, 9, [GOLD, CREAM, '#8a8f96'], 3, 22, 0.3);
    addShake(16);
  } else if (f.k === 'packcrash') {
    play('crash');
    setTimeout(() => play('yelp'), 90);
    burst(x, y - 20, 18, 6, ['#4a2a15', '#1e1d22', '#70757c', CREAM], 3, 22, 0.3, -1);
  } else if (f.k === 'trophy') {
    // William's chest flying open (x is the road's trophy spot; the chest stands 80 right of it).
    play('door');
    play('rare');
    burst(x + 80, y - 76, 30, 8, [GOLD, CREAM, '#fff0c0'], 2.6, 30, 0.3, -1);
  } else if (f.k === 'heard') {
    shout('!', x, y - 64, '#ff6a4a', 30);
    play('glint');
  } else if (f.k === 'eye') {
    // Area 16 (Nov 30): a camera starts to make you out; you have a moment to get under something.
    shout('?', x, y - 34, '#ff5a3a', 24);
    play('camfocus');
  } else if (f.k === 'spotted') {
    // Area 12: whatever saw you flashes, and the house's alarm goes.
    play('alarm');
    ring(x, y, 4, 46, '#ff5a3a', 260, 4);
    burst(x, y, 10, 5, ['#ff5a3a', CREAM], 2, 14, 0.1);
  } else if (f.k === 'seen') {
    shout('SEEN', x, y - 70, '#ff8a5a', 26);
    addShake(6);
  } else if (f.k === 'pit') {
    // Area 12: down into William's dry canyon. No splash, only a long fall and the thud far below.
    play('fall');
    setTimeout(() => play('heavyland'), 380);
  } else if (f.k === 'gone') {
    // Back to the flag in a puff of her own smoke.
    play('vanish');
    smoke(x, y - 20, 18, 2, ['#2a2f33', '#4a5257', '#151819']);
  } else if (f.k === 'vault') {
    play('vaultopen');
    burst(x, y - 110, 26, 7, [GOLD, CREAM, '#8a8f96'], 2.4, 24, 0.25);
    dust(x, y, 14, 3.4);
    addShake(9);
  }
}

// ---------- The campaign: a beaten boss's body, and its power crossing to you ----------

const lerp = (a, b, p) => a + (b - a) * p;

// brute: Big Juno (Dec 6, Adrian: his body came out white, a plain grey mafia man): his own body, his size, his own skin, only dimmed.
export const fallenSprite = (hero, brute = false) =>
  sprite(`fallen${hero}${brute ? 'b' : ''}`, [-56, -46, 112, 62], (g) => {
    if (g.filter !== undefined) g.filter = brute ? 'brightness(.8)' : 'grayscale(.6) brightness(.72)';
    g.translate(-33, -15);
    g.rotate(Math.PI / 2);
    if (!brute) return drawHero(g, { hero, color: '#8f8a7c', x: 0, y: 0, f: 1, vx: 0, ground: true, t: 0, scale: 1, preview: true, noGun: true });
    g.scale(BRUTE_K, BRUTE_K);
    const P = stand(0);
    P.face = 'ko';
    bruteBody(g, { pose: P, t: 0 }, 0, 0, false, { color: '#8f8a7c', warm: false }, null, null, null);
  });

// The hero as pure light, for the power leaving the body.
const soulSprite = (hero) =>
  sprite(`soul${hero}`, [-50, -78, 100, 86], (g) => {
    drawHero(g, { hero, color: GOLD, x: 0, y: 0, f: 1, vx: 0, ground: true, t: 0, scale: 1, preview: true, noGun: true });
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffe9a6';
    g.fillRect(-50, -78, 100, 86);
  });

const claimSprite = () =>
  sprite('absorb', [-72, -62, 144, 62], (g) => {
    g.font = 'italic 900 24px Tourney, Sora, sans-serif';
    g.textAlign = 'center';
    g.lineJoin = 'round';
    g.lineWidth = 6;
    g.strokeStyle = INK;
    g.strokeText('ABSORB', 0, -32);
    g.fillStyle = GOLD;
    g.fillText('ABSORB', 0, -32);
    outlined(g, GOLD, () => {
      g.moveTo(-13, -24);
      g.lineTo(13, -24);
      g.lineTo(0, -6);
      g.closePath();
    });
  });

// c is what the room says; t is its step count, smoothed between snapshots. to is where you are.
export function drawBody(g, c, t, to, now) {
  if (c.ph === 'death') {
    const p = Math.min(1, t / c.deathSteps);
    const x = lerp(clamp(c.fx, view.l + 40, view.l + view.w - 40), c.x, p);
    const y = lerp(LAVA_Y, c.y, p) - Math.sin(p * Math.PI) * 250;
    g.save();
    g.translate(x, y);
    g.rotate((1 - p) * Math.PI * 3);
    stamp(g, fallenSprite(c.h, !!c.br));
    g.restore();
    bit(x + rand(-14, 14), y + rand(-14, 14), rand(-1, 1), rand(-1, 1), Math.random() < 0.5 ? GOLD : look.splash[1], rand(2, 5), 18, 0.05);
    return;
  }
  // While the hit list is up, the body just lies there.
  if (c.ph === 'list') return stamp(g, fallenSprite(c.h, !!c.br), c.x, c.y);
  if (c.ph === 'claim') {
    stamp(g, fallenSprite(c.h, !!c.br), c.x, c.y);
    // A slow gleam over it, so the prize is the first thing you look for.
    for (let i = 0; i < 7; i++) {
      const q = (now / 1300 + i / 7) % 1;
      g.globalAlpha = Math.sin(q * Math.PI);
      g.fillStyle = i % 2 ? GOLD : CREAM;
      g.fillRect(c.x - 40 + ((i * 37) % 80), c.y - 6 - q * 46, 3.2, 3.2);
    }
    g.globalAlpha = 1;
    stamp(g, claimSprite(), c.x, c.y - 38 + Math.sin(now / 240) * 5);
    return;
  }
  if (c.ph !== 'absorb' || !to) return;
  const p = Math.min(1, t / c.swapAt);
  if (p < 1) {
    g.globalAlpha = 1 - p;
    stamp(g, fallenSprite(c.h, !!c.br), c.x, c.y);
    // The stream of power, always heading for you.
    for (let i = 0; i < 26; i++) {
      const q = (now / 620 + i / 26) % 1;
      const eased = q * q;
      g.globalAlpha = Math.min(1, p * 4) * (1 - q * 0.4);
      g.fillStyle = i % 3 ? GOLD : CREAM;
      const size = 5 - q * 2.5;
      g.fillRect(lerp(c.x, to.x, eased) + Math.sin(i * 2.1 + q * 7) * 34 * (1 - q) - size / 2, lerp(c.y - 16, to.y - 22, eased) - Math.sin(q * Math.PI) * (46 + (i % 5) * 9) - size / 2, size, size);
    }
    // The body's own shape rises, crosses over and shrinks into you.
    const q = clamp((p - 0.08) / 0.8, 0, 1);
    const eased = q * q * (3 - 2 * q);
    g.save();
    g.translate(lerp(c.x, to.x, eased), lerp(c.y - 6, to.y - 4, eased) - Math.sin(q * Math.PI) * 74);
    const size = 1.15 - eased * 0.75;
    g.scale(size, size);
    g.globalAlpha = 0.85 * Math.min(1, q * 6) * (1 - Math.max(0, q - 0.86) / 0.14);
    stamp(g, soulSprite(c.h));
    g.restore();
    // Rings closing in on you.
    g.strokeStyle = GOLD;
    g.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const close = (now / 520 + i / 3) % 1;
      g.globalAlpha = close * p;
      g.beginPath();
      g.arc(to.x, to.y - 22, 14 + (1 - close) * 84, 0, Math.PI * 2);
      g.stroke();
    }
    g.globalAlpha = 1;
  }
}

// The net tears apart when its 1.5 s are up.
export function snapNet(x, y) {
  play('snap');
  burst(x, y - 24, 22, 7, ['#f3e1b0', '#cdb27a', GOLD], 3.2, 24, 0.22);
  ring(x, y - 24, 16, 58, '#f3e1b0', 240, 4);
}

export function clearEffects() {
  particles = [];
  effects = [];
  shake = 0;
  lastTracer = null;
}

export function drawEffects(g, now) {
  let kept = 0;
  for (let i = 0; i < effects.length; i++) {
    const e = effects[i];
    const p = (now - e.start) / e.dur;
    if (p >= 1) continue;
    if (p >= 0) e.draw(g, p);
    effects[kept++] = e;
  }
  effects.length = kept;
  kept = 0;
  for (let i = 0; i < particles.length; i++) {
    const b = particles[i];
    if (--b.life <= 0) continue;
    b.x += b.vx;
    b.y += b.vy;
    b.vy += b.gravity;
    const left = b.life / b.max;
    g.globalAlpha = b.kind === 'smoke' ? left * 0.75 : Math.min(1, left * 1.6);
    g.fillStyle = b.color;
    if (b.kind === 'smoke') {
      g.beginPath();
      g.arc(b.x, b.y, b.size * (1.5 - left * 0.5), 0, Math.PI * 2);
      g.fill();
    } else if (b.kind === 'dust') {
      // Dust off the floor (Dec 14: flat rolling tufts, not round discs): wide and low, thinning as it spreads.
      g.globalAlpha = left * 0.5;
      const w = b.size * (2 - left);
      g.beginPath();
      g.ellipse(b.x, b.y, w, w * 0.42, 0, 0, Math.PI * 2);
      g.ellipse(b.x - Math.sign(b.vx) * w * 0.7, b.y - w * 0.22, w * 0.55, w * 0.36, 0, 0, Math.PI * 2);
      g.fill();
    } else if (b.kind === 'drop') {
      // A bead of Shifter's jelly (Dec 12): an ink edge, stretched a little along its fall.
      const st = Math.min(1.6, Math.abs(b.vy) * 0.25);
      g.fillStyle = INK;
      g.beginPath();
      g.ellipse(b.x, b.y, b.size / 2 + 0.9, b.size / 2 + 0.9 + st, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = b.color;
      g.beginPath();
      g.ellipse(b.x, b.y, b.size / 2, b.size / 2 + st, 0, 0, Math.PI * 2);
      g.fill();
    } else if (b.kind === 'bubble') {
      // A clear bubble rising (Dec 13): sways, an ink ring, a glint.
      b.x += Math.sin(b.life * 0.3 + b.size) * 0.35;
      g.strokeStyle = INK;
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(b.x, b.y, b.size / 2, 0, Math.PI * 2);
      g.stroke();
      g.globalAlpha *= 0.3;
      g.fill();
      g.globalAlpha /= 0.3;
      g.fillStyle = '#fbfff6';
      g.fillRect(b.x - b.size * 0.28, b.y - b.size * 0.3, 1.2, 1.2);
    } else if (b.kind === 'ice') {
      // A shard of Rime's ice (Dec 13): a tumbling sliver, ink-edged.
      const a = b.life * 0.35 + b.size;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      const s1 = b.size;
      g.beginPath();
      g.moveTo(b.x + c * s1, b.y + sn * s1);
      g.lineTo(b.x - sn * s1 * 0.45, b.y + c * s1 * 0.45);
      g.lineTo(b.x - c * s1 * 0.8, b.y - sn * s1 * 0.8);
      g.closePath();
      g.strokeStyle = INK;
      g.lineWidth = 1.1;
      g.stroke();
      g.fill();
    } else if (b.kind === 'streak') {
      // A hot spark (Dec 14): a short line drawn out along its flight, shorter as it slows.
      g.strokeStyle = b.color;
      g.lineWidth = b.size * 0.6;
      g.beginPath();
      g.moveTo(b.x - b.vx * 1.7, b.y - b.vy * 1.7);
      g.lineTo(b.x + 0.5, b.y);
      g.stroke();
    } else if (b.kind === 'chip') {
      // A chip of stone (Dec 15, Ken's rocks): a small broken wedge tumbling, ink-edged; it skids out on the floor it lands on.
      const a = b.life * 0.45 + b.size * 3;
      const s1 = b.size;
      const c = Math.cos(a);
      const sn = Math.sin(a);
      g.beginPath();
      g.moveTo(b.x + c * s1, b.y + sn * s1);
      g.lineTo(b.x - sn * s1 * 0.7, b.y + c * s1 * 0.7);
      g.lineTo(b.x - c * s1 * 0.8, b.y - sn * s1 * 0.5);
      g.closePath();
      g.lineWidth = 1.4;
      g.strokeStyle = INK;
      g.stroke();
      g.fill();
    } else if (b.kind === 'case') {
      // A spent case (Dec 14): a brass sliver tumbling end over end, ink-edged.
      const w = b.size * Math.abs(Math.cos(b.life * 0.6)) + 0.8;
      const hh = b.size * 0.42;
      g.fillStyle = INK;
      g.fillRect(b.x - w / 2 - 0.6, b.y - hh / 2 - 0.6, w + 1.2, hh + 1.2);
      g.fillStyle = b.color;
      g.fillRect(b.x - w / 2, b.y - hh / 2, w, hh);
    } else if (b.kind === 'snow') {
      // A fleck of Rime's snow (Dec 15): round, slowing and swaying as it falls, never a square.
      b.vx *= 0.95;
      if (b.vy > 1.1) b.vy = 1.1;
      b.x += Math.sin(b.life * 0.25 + b.size * 3) * 0.3;
      g.beginPath();
      g.arc(b.x, b.y, b.size / 2, 0, Math.PI * 2);
      g.fill();
    } else if (b.kind === 'paper') {
      b.vx *= 0.93;
      if (b.vy > 1.3) b.vy = 1.3;
      b.x += Math.sin(b.life * 0.22) * 0.9;
      const w = b.size * Math.abs(Math.cos(b.life * 0.18)) + 0.6;
      g.fillRect(b.x - w / 2, b.y - b.size * 0.35, w, b.size * 0.7);
    } else {
      g.fillRect(b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
    }
    particles[kept++] = b;
  }
  particles.length = kept;
  g.globalAlpha = 1;
}

// Returns the camera shake for this frame, and lets it die down.
export function takeShake() {
  shake *= 0.86;
  if (shake < 0.3) shake = 0;
  return shake ? [rand(-shake, shake), rand(-shake, shake)] : [0, 0];
}


// For Mech William's effects (mech.js): the same particles, timed drawings and rings, under the same particle cap.
export { bit as fxBit, burst as fxBurst, smoke as fxSmoke, effect as fxEffect, ring as fxRing, shout as fxShout, dust as fxDust };

// ---------- Kalpe's kit (Area 19; sim.js moveKalpe). Marks in cream with an ink edge, the true hit area. Mine, unconfirmed: all the art. ----------

// A cream line with an ink edge, dashed and crawling the way the thing will go.
function markLine(g, pts, f, t, a) {
  g.setLineDash([10, 7]);
  g.lineDashOffset = -f * t * 0.05;
  for (const [color, width] of [
    [INK, 4.5],
    [CREAM, 2],
  ]) {
    g.globalAlpha = a;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
  }
  g.setLineDash([]);
  g.lineDashOffset = 0;
  g.globalAlpha = 1;
}
// His grapple (Dec 10): a laid hemp rope, its twist dashed along it, and a three-pronged iron hook on a ring at its end. Mine.
function grapple(g, x0, y0, x1, y1) {
  for (const [color, width] of [
    [INK, 3.4],
    ['#b59a6a', 1.7],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }
  g.setLineDash([1.4, 2]);
  g.strokeStyle = 'rgba(60,40,18,.7)';
  g.lineWidth = 1.1;
  g.stroke();
  g.setLineDash([]);
  g.save();
  g.translate(x1, y1);
  g.rotate(Math.atan2(y1 - y0, x1 - x0));
  g.lineCap = 'round';
  for (const [color, width] of [
    [INK, 3],
    ['#c4ccd6', 1.3],
  ]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(7, 0);
    // Two prongs curling back either side, the third toward you, short.
    g.moveTo(7, 0);
    g.quadraticCurveTo(9.5, -5, 4, -5.6);
    g.moveTo(7, 0);
    g.quadraticCurveTo(9.5, 5, 4, 5.6);
    g.moveTo(7, 0);
    g.lineTo(5.6, 1.4);
    g.stroke();
  }
  g.strokeStyle = INK;
  g.lineWidth = 2.2;
  g.beginPath();
  g.arc(-0.6, 0, 1.8, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#8e97a4';
  g.lineWidth = 0.9;
  g.stroke();
  g.restore();
}
// The training log: a round timber with two rope lashings, lying across its rope. Dec 10: painted once and stamped (bark lit on top and
// shaded under, grain running its length, two knots, a sawn end with its rings and a check, the lashings' laid turns). Mine.
let LOG_C = null;
function logSprite() {
  if (LOG_C) return LOG_C;
  const K = 3;
  const w = TLOG_W + 8;
  const h = TLOG_H + 8;
  LOG_C = document.createElement('canvas');
  LOG_C.width = w * K;
  LOG_C.height = h * K;
  const g = LOG_C.getContext('2d');
  g.scale(K, K);
  g.translate(w / 2, h / 2);
  const W2 = TLOG_W / 2;
  const H2 = TLOG_H / 2;
  const body = () => g.roundRect(-W2, -H2, TLOG_W, TLOG_H, H2);
  const f = g.createLinearGradient(0, -H2, 0, H2);
  f.addColorStop(0, '#9a6634');
  f.addColorStop(0.45, '#7a4c24');
  f.addColorStop(1, '#4a2c12');
  outlined(g, f, body, 2);
  g.save();
  g.beginPath();
  body();
  g.clip();
  // Grain: long uneven strokes down the length, darker under the light.
  g.lineCap = 'round';
  for (const [y, x0, x1, c] of [[-6.5, -26, 8, 'rgba(255,220,170,.2)'], [-2.5, -14, 22, 'rgba(40,20,6,.45)'], [1.5, -28, -4, 'rgba(40,20,6,.4)'], [4.5, 2, 26, 'rgba(40,20,6,.45)'], [7.5, -22, 12, 'rgba(30,14,4,.5)']]) {
    g.strokeStyle = c;
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x0, y);
    g.quadraticCurveTo((x0 + x1) / 2, y + (y > 0 ? 1 : -0.8), x1, y + 0.4);
    g.stroke();
  }
  // Two knots, each a dark eye with the grain swept round it.
  for (const [x, y, r] of [[-8, -3, 2], [14, 3.5, 1.6]]) {
    g.fillStyle = '#3a2210';
    g.beginPath();
    g.ellipse(x, y, r * 1.4, r, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(40,20,6,.45)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.ellipse(x, y, r * 2.4, r * 1.7, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  // The sawn end: pale wood, its rings, a check from the heart.
  outlined(g, '#d2a86c', () => g.ellipse(W2 - 4, 0, 4, H2 - 1, 0, 0, Math.PI * 2), 1.4);
  g.strokeStyle = 'rgba(120,70,30,.6)';
  g.lineWidth = 0.6;
  for (const k of [0.35, 0.65]) {
    g.beginPath();
    g.ellipse(W2 - 4, 0, 4 * k, (H2 - 1) * k, 0, 0, Math.PI * 2);
    g.stroke();
  }
  g.strokeStyle = 'rgba(60,30,10,.8)';
  g.beginPath();
  g.moveTo(W2 - 4, 0);
  g.lineTo(W2 - 2.6, -H2 + 3);
  g.stroke();
  // The lashings: three laid turns each, a dark twist across every turn.
  for (const dx of [-16, 16]) {
    outlined(g, '#cdb88a', () => g.rect(dx - 3.4, -H2 - 1, 6.8, TLOG_H + 2), 1);
    g.strokeStyle = 'rgba(80,58,28,.7)';
    g.lineWidth = 0.7;
    for (let i = 0; i < 6; i++) {
      const y = -H2 + 1 + i * ((TLOG_H - 1) / 6);
      g.beginPath();
      g.moveTo(dx - 3, y + 2.6);
      g.lineTo(dx + 3, y);
      g.stroke();
    }
    g.strokeStyle = INK;
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(dx - 3.4, 0);
    g.lineTo(dx + 3.4, 0);
    g.stroke();
  }
  return LOG_C;
}
function trainingLog(g, x, y, a) {
  const c = logSprite();
  const w = TLOG_W + 8;
  const h = TLOG_H + 8;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.drawImage(c, -w / 2, -h / 2, w, h);
  g.restore();
}

export function drawKalpe(g, m, t, mix, by, color) {
  const k = m.t - 1 + mix;
  const pulse = (Math.sin(t * 0.02) + 1) / 2;
  if (m.kind === 'sub') {
    if (k < SUB_SEAL) return;
    const end = SUB_SEAL + SUB_WAIT;
    const left = Math.max(0, end - k);
    m.logs.forEach((l, i) => {
      if (l.gone) return;
      // Only the real one twitches, once, SUB_TWITCH before he comes out of it.
      const twitch = i === m.real && left < SUB_TWITCH && left > SUB_TWITCH - 8 ? Math.sin(k * 2.4) * 3 : 0;
      drawDecoy(g, { x: l.x + twitch, y: l.y, st: left, full: SUB_WAIT, hero: NINJA, f: l.f ?? 1, seed: i * 1.7 + 0.4 }, t);
    });
    return;
  }
  if (m.kind === 'sink') {
    // Shadow Step: his shadow pools at his feet as he sinks, then slides along your floor after you, stops, swells, and he rises out of it.
    if (k < SINK_DOWN) {
      if (by) shadowPool(g, by.x, by.y, 10 + 24 * clamp(k / SINK_DOWN, 0, 1), 0.8);
      return;
    }
    const x = m.px + (m.x - m.px) * mix;
    const u = m.stop ? clamp((k - m.stop) / SINK_RISE, 0, 1) : 0;
    const dir = Math.sign(m.x - m.px);
    if (!m.stop && dir) for (let i = 1; i <= 4; i++) shadowPool(g, x - dir * i * 12, m.y, 22 - i * 3, 0.28 - i * 0.05);
    shadowPool(g, x, m.y, 24 + (SINK_R - 24) * u, 0.85);
    if (m.stop) {
      g.save();
      g.translate(x, m.y);
      g.scale(1, 0.28);
      g.globalAlpha = 0.5 + 0.4 * u;
      for (const [c, w] of [
        [INK, 6],
        [CREAM, 3],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.arc(0, 0, SINK_R, 0, Math.PI * 2);
        g.stroke();
      }
      g.restore();
    }
    // The last of the swell: his head and shoulders already coming up out of it.
    if (u > 0.55) {
      g.save();
      g.beginPath();
      g.rect(x - 40, m.y - 90, 80, 90);
      g.clip();
      stamp(g, silhouetteSprite(NINJA, 1, SHADOW), x, m.y + (1 - (u - 0.55) / 0.45) * PH * 1.1);
      g.restore();
    }
    if (Math.random() < (m.stop ? 0.5 : 0.3)) smoke(x + rand(-16, 16), m.y - 4, 1, 0.6, SHADOW_SMOKE);
    return;
  }
  if (m.kind === 'log') {
    const a = logAngle(m, k);
    const at = logAt(m, a);
    // Its path, until it's gone past you on the way back.
    const show = k < TLOG_WARN ? clamp(k / 8, 0, 1) : clamp(1 - (k - TLOG_WARN) / (2 * TLOG_PASS), 0, 1);
    if (show > 0) {
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const p = logAt(m, -TLOG_A + (2 * TLOG_A * i) / 16);
        pts.push([p.x, p.y]);
      }
      g.globalAlpha = (0.08 + 0.06 * pulse) * show;
      g.strokeStyle = CREAM;
      g.lineWidth = TLOG_H;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      markLine(g, pts, m.f, t, (0.5 + 0.35 * pulse) * show);
    }
    // The rope from high in the rig, and the tie on his side that held it until he cut it.
    for (const [c, w] of [
      [INK, 3.4],
      ['#a08a66', 1.8],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(m.cx, Math.max(m.cy, view.t - 20));
      g.lineTo(at.x, at.y);
      g.stroke();
    }
    // Its twist, as on his grapple.
    g.setLineDash([1.4, 2]);
    g.strokeStyle = 'rgba(60,40,18,.7)';
    g.lineWidth = 1.1;
    g.stroke();
    g.setLineDash([]);
    trainingLog(g, at.x, at.y, a);
    return;
  }
  if (m.kind === 'ride') {
    const hand = by ? { x: by.x + m.f * 6, y: by.y - RIDE_HAND } : { x: m.x0, y: m.y0 - RIDE_HAND };
    const post = { x: m.x1, y: m.y1 - RIDE_HAND };
    const u = clamp(k / RIDE_AIM, 0, 1);
    if (k < RIDE_WARN + 2) {
      // His feet's whole path, broad and faint, with the dashed line along it.
      const show = clamp((k - RIDE_AIM * 0.5) / 6, 0, 1);
      g.globalAlpha = (0.08 + 0.06 * pulse) * show;
      g.strokeStyle = CREAM;
      g.lineWidth = PH;
      g.beginPath();
      g.moveTo(m.x0, m.y0 - PH / 2);
      g.lineTo(m.x1, m.y1 - PH / 2);
      g.stroke();
      markLine(g, [[m.x0, m.y0 - PH / 2], [m.x1, m.y1 - PH / 2]], m.f, t, (0.5 + 0.35 * pulse) * show);
    }
    grapple(g, hand.x, hand.y, hand.x + (post.x - hand.x) * u, hand.y + (post.y - hand.y) * u);
    return;
  }
  // Falling Hawk: his line up into the rig while he's hauled, then the ring on your floor.
  if (k <= HAWK_UP) {
    if (by) grapple(g, by.x + 6, by.y - RIDE_HAND, m.x0 + 20, view.t - 10);
    return;
  }
  const locked = k >= HAWK_UP + HAWK_FOLLOW;
  const near = clamp((k - HAWK_UP - HAWK_FOLLOW) / HAWK_DROP, 0, 1);
  g.save();
  g.translate(m.x, m.y);
  g.scale(1, 0.28);
  g.globalAlpha = 0.12 + 0.2 * near;
  g.fillStyle = INK;
  g.beginPath();
  g.arc(0, 0, HAWK_R * (0.35 + 0.65 * near), 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = locked ? 0.9 : 0.55 + 0.3 * pulse;
  for (const [c, w] of [
    [INK, 6],
    [CREAM, 3],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.arc(0, 0, HAWK_R, 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  // Locked: a thin line from the top of the sky down to the ring.
  if (locked) {
    g.globalAlpha = 0.3 + 0.5 * near;
    g.strokeStyle = CREAM;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(m.x, view.t);
    g.lineTo(m.x, m.y - 8);
    g.stroke();
    g.globalAlpha = 1;
  }
}

// ---------- Vesper, the Moth Queen (Dec 14; vesper.js, rosewindow.js) ----------
// Her light is cream and gold (no coloured glows), her dust ash. Every effect of her fight, and its sound.
const VQ_LIGHT = ['#fffaec', '#f3dfa2', '#e9dcc0'];
const VQ_ASH = ['#d6ccb4', '#8d8577', '#5d5850'];
function vesperTrigger(f) {
  const { x, y } = f;
  switch (f.k) {
    case 'vqshot':
      // Her dart of light.
      play('glint');
      burst(x, y, 5, 2.5, VQ_LIGHT, 1.8, 12, 0, f.f);
      break;
    case 'vqhurt':
      // Your shot on her: with a lantern lit it glances off her light (the shield, a quarter's damage); with all three out, it bites.
      if (f.sh) {
        play('ricochet');
        ring(x, y + 30, 6, 30, '#f3dfa2', 180, 2);
        burst(x, y + 30, 5, 3, VQ_LIGHT, 1.6, 10, 0.05, -f.f);
      } else {
        play('hit');
        burst(x, y + 30, 12, 5, [...VQ_ASH, '#e9dcc0'], 2.6, 22, 0.12, f.f);
        addShake(2);
      }
      break;
    case 'vqcrack':
      if (f.spoke) {
        // A spoke of the candle wheel burning out.
        play('crackle');
        burst(x, y, 8, 3, VQ_LIGHT, 2, 16, 0.1);
      } else {
        // A lantern takes a shot: its glass cracks.
        play('crack');
        burst(x, y, 6, 3.5, ['#fffaec', '#cfd6da'], 1.8, 14, 0.18, f.f);
      }
      break;
    case 'vqbreak':
      // A lantern out: the glass goes, the flame gutters.
      play('glass');
      burst(x, y, 16, 5.5, ['#fffaec', '#cfd6da', '#8d9498'], 2.4, 24, 0.22, f.f);
      burst(x, y - 6, 8, 1.5, VQ_ASH, 3, 40, -0.04);
      ring(x, y, 4, 40, '#f3dfa2', 260, 2);
      break;
    case 'vqrelight':
      play('relight');
      ring(x, y, 2, 34, '#f3dfa2', 320, 2);
      burst(x, y, 10, 2.5, VQ_LIGHT, 2, 22, -0.03);
      break;
    case 'vqfade':
      // A light bridge going out.
      play('fade');
      burst(x, y, 12, 2, VQ_LIGHT, 1.8, 26, -0.02);
      break;
    case 'vqgusthit':
      play('gust');
      burst(x, y, 14, 6, VQ_ASH, 2.4, 22, 0.05, f.f);
      addShake(3);
      break;
    case 'vqswarm':
      play('flock');
      burst(x, y, 10, 3, VQ_LIGHT, 1.6, 18, 0);
      break;
    case 'vqmoth':
    case 'vqmothpop':
      // A moth shot down, or bursting on you.
      play(f.k === 'vqmoth' ? 'flap' : 'hit');
      burst(x, y, 10, 3.5, ['#e9dcc0', '#d6ccb4', '#f3dfa2'], 2, 18, 0.12);
      if (f.k === 'vqmothpop') addShake(2);
      break;
    case 'vqcolumn':
      // Candle fall: the column of light over the drop, a toll.
      play('toll');
      play('warn');
      break;
    case 'vqburst':
      play('farboom');
      addShake(f.hit ? 9 : 6);
      burst(x, y, 40, 9, VQ_LIGHT, 3, 34, 0.04);
      break;
    case 'vqlife':
      // A life of hers gone: the bell, a ring of light, her ash.
      play('bell');
      ring(x, y, 10, 120, '#f3dfa2', 600, 3);
      burst(x, y, 30, 6, [...VQ_LIGHT, ...VQ_ASH], 2.6, 40, 0.05);
      addShake(4);
      break;
    case 'vqfall':
      // All three lanterns out: she drops.
      play('fade');
      burst(x, y, 16, 4, VQ_ASH, 2.4, 30, 0.15);
      break;
    case 'vqland':
      play('thud');
      burst(x, y, 14, 4, ['#a8a294', '#8d8577'], 2.2, 20, 0.2);
      addShake(3);
      break;
  }
}
