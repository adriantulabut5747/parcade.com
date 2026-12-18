// Game rules. One file on purpose: the room server runs them for real and the browser
// runs the same movePlayer to predict your own moves, so the two can't disagree.
// All speeds are pixels per step; one step = 1/30 s.

export const STEPS_PER_SEC = 30;
const secs = (n) => n * STEPS_PER_SEC;
export const W = 960;
export const H = 540;
export const MAX_PLAYERS = 4;
export const LIVES = 5;
export const PW = 24;
export const PH = 36;
// SKILL is slot 1 (K, your hero's own gear), SKILL2 slot 2 (L, the gear you added).
export const KEY = { LEFT: 1, RIGHT: 2, JUMP: 4, DOWN: 8, SHOOT: 16, SKILL: 32, DASH: 64, SKILL2: 128 };
export const ALL_KEYS = 255;

export const SNIPER = 0;
export const TRAPPER = 1;
export const NINJA = 2;
export const SPRINTER = 3;
export const SHIFTER = 4;
export const SANTA = 5;
export const DUSK = 6;
export const AQUILLES = 7;
export const ILLUSIONIST = 8;
export const POACHER = 9;
export const ANGLER = 10;
export const HANDLER = 11;
export const BOURBON = 12;
export const RIME = 13;
export const TETHER = 14;
export const SHADE = 15;
export const SEEDEA = 16;
export const CASSIO = 17;
export const DEXTAR = 18;
export const VI = 19;
export const MAE = 20;
export const HERO_COUNT = 21;
// Second skills (Dec 16, below with castSecond): kind S2 + hero is that hero's second skill.
export const S2 = 40;
export const secondOf = (hero) => S2 + hero;
export const isSecond = (k) => Number.isInteger(k) && k >= S2 && k < S2 + HERO_COUNT;
// The hero a second skill belongs to.
export const ownerOf = (k) => (isSecond(k) ? k - S2 : k);

// The timers a second skill puts on someone (in TIMERS): sd sliding, ik in the ink, pd a crate, rw wrapped (no shooting), mf left and right
// swapped, sg walking to the song (toward sgx), cq slowed by caltrops, nd no dash, ns no skills, py the parry, tl the safety line out
// (anchored at tax, tay), dn down on the floor (dk: 1 tripped, 2 slipped, 3 speared) for the picture, ic on black ice.
export const SECOND_TIMERS = ['sd', 'ik', 'pd', 'rw', 'mf', 'sg', 'cq', 'nd', 'ns', 'py', 'tl', 'dn', 'ic'];
// Not a pickable hero: the people guarding a campaign road. Past HERO_COUNT, so a room can never choose it.
export const LOOKOUT = 21;
export const KEN_BOY = 22;
// Emman's men on Area 5 (Adrian, Nov 6): dressed like him, without the pelt on his back.
export const EMMAN_BOY = 23;
// The masked men on Area 15's rooftops (Adrian, Nov 7): eyes only, a pistol, one jump and a dash.
export const MASKED = 24;
// Mae's three fan guards in her fight (Adrian, Nov 8): one life each, a war fan in hand, still a pistol, and `light` (pushed LIGHT_KNOCK as far).
export const FAN_GUARD = 25;
// The Boss's men on Area 18's road (Adrian, Nov 9: his soldiers fighting Kalpe's): suit, hat, pistol, eyes only. Their own `crew`.
export const MAFIA = 26;
export const LIGHT_KNOCK = 1.5;
export const SKILL_CD = [25, 15, 20, 25, 20, 15, 25, 20, 20, 15, 20, 25, 15, 25, 20, 25, 20, 25, 20, 20, 20].map(secs);
// Trapper's net holds 1.5 s for everyone: PvP, Practice, you, and Ken as a boss on any difficulty (Adrian, Nov 6; it was 1 s, and 2 s for a tough boss).
export const NET_STEPS = secs(1.5);
export const DECOY_STEPS = secs(7);
export const SPEED_STEPS = secs(6);
export const SHRINK_STEPS = secs(5);
export const BLIND_STEPS = secs(3);
export const DASH_CD = secs(7);
export const GUARD_STEPS = secs(4);
export const CLONE_STEPS = secs(5);
// Held still for the first 0.8 s, then slowed for 1 s more.
export const TRAP_HOLD = secs(0.8);
export const TRAP_STEPS = secs(1.8);
export const TRAP_LIFE = secs(70);
export const HOOK_STUN = secs(0.8);
export const VANISH_STEPS = secs(6);
export const DOG_STEPS = secs(15);
export const DOG_HP = 5;
export const WALL_STEPS = secs(10);
export const WALL_HP = 10;
export const WALL_W = 30;
export const WALL_H = 76;
// A wall's own height: The Last Stone's are shorter.
export const wallH = (w) => w.h ?? WALL_H;
// Campaign bosses on Medium and Hard (Adrian's numbers). `tough` is only ever set by createFight, so PvP, Practice and your own absorbed heroes never get these.
const TOUGH_WALL_CD = secs(10);
const TOUGH_WALL_STEPS = secs(15);
const TOUGH_TRAP_HOLD = secs(1);
// Counts from the moment it catches you, so 1 second held and then 2 more slowed (Adrian cut the hold back from 2 s on Nov 5).
const TOUGH_TRAP_SLOW = secs(3);
const LIGHT_SLOW = 0.8;
export const PICK_STEPS = secs(20);
export const SCOPE_STEPS = secs(13);
export const GHOST_STEPS = secs(3);
export const FREEZE_STEPS = secs(1.5);
export const FALL_STEPS = secs(7);
export const FALL_W = 56;
// How far past the water's edge you're still carried: going near it counts, not only going in.
export const FALL_NEAR = 10;
export const BIKE_STEPS = secs(8);
export const BIKE_STUN = secs(1.5);
export const BIKE_SLOW = secs(1);
export const MARK_STEPS = secs(5);
export const BLINK_STUN = secs(1.5);
export const VAC_STEPS = secs(1.2);
export const VAC_RADIUS = 230;
export const VAC_SLOW = secs(2);
// Mae (Adrian, Nov 6): the umbrella stands 7 s, the teleport costs a 0.8 s spin, then 2 s of speed.
export const BROLLY_STEPS = secs(7);
export const SPIN_STEPS = secs(0.8);
export const RUSH_STEPS = secs(2);
export const SCREEN_HP = 3;
export const SCREEN_W = 16;
export const SCREEN_H = 62;
export const SCREEN_BACK = secs(10);
export const DOOR_LOCK = secs(1.5);
export const LAUNCH_LOCK = 15;
// William's boss fight, Area 13 (Adrian, Nov 7). Only his fight room calls throwTurret and fireLasers, so PvP never meets them.
// The turret: thrown at his feet, unfolds, 3 s before its first shot, then one shot every 1.5 s at where you are. 6 shots break it; 15 s and it breaks itself.
export const TURRET_HP = 6;
export const TURRET_WARM = secs(3);
export const TURRET_LIFE = secs(15);
export const TURRET_FIRE = secs(1.5);
export const TURRET_W = 30;
export const TURRET_H = 30;
const TURRET_SHOT_LIFE = 60;
// His shield (Dec 9, Adrian): the puck from Areas 2 and 4 (shield.js), thrown just in front of him. It stops every round coming at
// its face; his own go through, and from behind nothing stops. Up (rounds stop) from GUARD_OPEN, folds at GUARD_LIFE. Timings mine.
// Dec 9 revamp (Adrian: "so tiny"): 80 tall (was 70), a full dome GUARD_BULGE out from the mast (was a 15 px sliver); a round crossing
// anywhere between the mast and the lens stops, so standing inside the dome doesn't shoot through it.
export const GUARD_H = 80;
export const GUARD_BULGE = 30;
// The dome's outline, 0-1 out from the mast at height t (0 floor, 1 top): full width most of the way up, rounded at both ends, the
// front a touch fuller in the middle. shield.js draws it; the rounds stop on it.
export const domeX = (t) => {
  const u = Math.min(1, Math.max(0, t));
  return (1 - Math.abs(2 * u - 1) ** 3) ** (1 / 3) * (0.9 + 0.1 * Math.sin(Math.PI * u));
};
export const GUARD_OPEN = secs(1.1);
export const GUARD_LIFE = secs(1.4 + 6);
export const GUARD_FOLD = secs(0.4);
// Mech William's hand shield (Dec 9, Adrian): the same lens held up his whole front; campaign.js mechKit raises it when you hurt him
// (`s.mech.hs`: steps since, -1 down). Every round at his front stops on it.
export const HAND_OPEN = secs(1.1);
export const HAND_UP = secs(1.4 + 3);
export const HAND_FOLD = secs(0.4);
const handUp = (s, p, dir) => p.mech && s.mech?.hs >= HAND_OPEN && s.mech.hs < HAND_UP && dir === -p.f;
// His laser: each beam warns 1.5 s, then is deadly for 3 steps. A dash's 8 safe steps (`i`) timed on the flash get through. The light lingers a moment after.
export const LASER_WARN = secs(1.5);
export const LASER_LIVE = 3;
export const LASER_FADE = 9;
export const LASER_EACH = LASER_WARN + LASER_LIVE + LASER_FADE;
const LASER_HALF = 5;
// A beam runs chest high over one of the map's rows.
export const LASER_OVER = 18;
export const laserRows = (platforms) => [...new Set(platforms.map((pl) => pl.y))].sort((a, b) => a - b);
// "A huge huge push" (Adrian): toward the nearer side of the arena, about 1.3x a rocket's.
const LASER_KNOCK = 72;
const LASER_LIFT = -12;
// The Boss's Typewriter (Area 2's vault, Adrian picked it Nov 16): he pulls a drum-fed gun from the desk and sweeps one row with fire.
// SPRAY_WARN of cream chevrons and the drum's rattle, then the stream runs along the row from his side to the far side in SPRAY_SWEEP.
// Anyone it passes with feet within SPRAY_REACH of that row is thrown along it; jump over it, go to another row, or dash through.
// It never touches him. Numbers mine, unconfirmed.
export const SPRAY_WARN = secs(1.5);
export const SPRAY_SWEEP = secs(1.1);
export const SPRAY_FADE = secs(0.4);
const SPRAY_REACH = 30;
const SPRAY_KNOCK = 40;
const SPRAY_LIFT = -9;
// row: the floor's y; dir: which way the stream runs; gx/gy: his gun, where the tracers come from (he stands still for all of it).
export function startSpray(s, owner, row, dir) {
  const o = s.players.find((p) => p.id === owner);
  s.sprays.push({ id: s.nextId++, o: owner, y: row, dir, t: 0, hit: [], gx: Math.round(o?.x ?? W / 2), gy: Math.round((o?.y ?? row) - 22) });
  s.fx.push({ k: 'spraywarn', id: owner, x: W / 2, y: row, f: dir });
}
// Where the stream is along its row at step t (only while it runs).
export const sprayX = (m, t = m.t) => {
  const u = Math.min(1, Math.max(0, (t - SPRAY_WARN) / SPRAY_SWEEP));
  return m.dir > 0 ? -20 + u * (W + 40) : W + 20 - u * (W + 40);
};
function moveSprays(s, playing) {
  s.sprays = s.sprays.filter((m) => {
    const was = sprayX(m);
    m.t++;
    if (m.t === SPRAY_WARN) s.fx.push({ k: 'sprayfire', id: m.o, x: m.gx, y: m.gy, f: m.dir });
    if (m.t > SPRAY_WARN && m.t <= SPRAY_WARN + SPRAY_SWEEP) {
      const now = sprayX(m);
      const [lo, hi] = was < now ? [was, now] : [now, was];
      for (const p of playing) {
        if (spared(s, p, m.o) || m.hit.includes(p.id)) continue;
        if (p.x < lo - PW / 2 || p.x > hi + PW / 2 || p.y < m.y - SPRAY_REACH || p.y > m.y + 4) continue;
        m.hit.push(p.id);
        if (push(s, p, m.dir * SPRAY_KNOCK, SPRAY_LIFT, m.o)) s.fx.push({ k: 'sprayhit', id: p.id, x: p.x, y: p.y - PH / 2, f: m.dir });
      }
    }
    return m.t < SPRAY_WARN + SPRAY_SWEEP + SPRAY_FADE;
  });
}

// How long a skill with nothing else to time it shows on its hero's picture.
const SKIN_STEPS = secs(3);

// Gear levels 1-5 (Adrian, Nov 13): one list per number, level 1 first. Level 1 is the old number, except the new limits (Kalpe's and
// Mae's teleport reach, Rods' hook range), which start short (Adrian: level 1 may be weaker). Mine, unconfirmed: every level 2-5 number,
// the reaches, Shade's bolt. Seconds, px or counts. The PARCORE panel (levels.js) overwrites these in that browser only; a player's level
// is `lv` ({ hero: 1-5 }), set only on you in Practice and the Campaign, so PvP, bots and bosses are level 1.
export const TUNE = {
  [SNIPER]: { cd: [25, 23, 21, 19, 17], knock: [34, 37, 40, 44, 48], ammo: [5, 6, 6, 7, 8] },
  [TRAPPER]: { cd: [15, 14, 13, 12, 10], range: [900, 1000, 1100, 1250, 1400], hold: [1.5, 1.7, 1.9, 2.1, 2.4] },
  [NINJA]: { cd: [20, 19, 18, 17, 15], log: [7, 8, 9, 10, 12], reach: [250, 325, 400, 500, 650] },
  [POACHER]: { cd: [15, 14, 13, 12, 10], reach: [55, 65, 75, 85, 100], max: [3, 3, 4, 4, 5] },
  [BOURBON]: { cd: [15, 14, 13, 12, 10], hp: [10, 12, 14, 17, 20], life: [10, 11, 12, 13.5, 15] },
  [ANGLER]: { cd: [20, 19, 18, 16, 14], hit: [22, 25, 28, 32, 36], range: [600, 700, 800, 925, 1050] },
  [SHADE]: { cd: [25, 24, 22, 20, 18], knock: [40, 43, 46, 50, 54], bolts: [1, 2, 2, 3, 3] },
  [HANDLER]: { cd: [25, 24, 22, 20, 18], hp: [5, 6, 7, 8, 10], speed: [7, 7.5, 8, 8.5, 9.5] },
  [MAE]: { cd: [20, 19, 18, 17, 15], life: [7, 8, 9, 10, 12], reach: [250, 325, 400, 500, 650] },
  // Dec 12 (Adrian: every gear five levels): the other thirteen. Level 1 is each one's old number, so PvP is unchanged. Numbers mine.
  [MAFIA]: { cd: [12, 11, 10, 9, 8], radius: [165, 180, 195, 215, 235] },
  [SPRINTER]: { cd: [25, 24, 22, 20, 18], time: [6, 6.5, 7, 8, 9], shots: [5, 5, 6, 6, 7] },
  [SHIFTER]: { cd: [20, 19, 18, 17, 15], time: [5, 5.5, 6, 7, 8] },
  [SANTA]: { cd: [15, 14, 13, 12, 10], radius: [200, 215, 230, 250, 270] },
  [DUSK]: { cd: [25, 24, 22, 20, 18], blind: [3, 3.3, 3.6, 4, 4.5] },
  [AQUILLES]: { cd: [20, 19, 18, 17, 15], time: [4, 4.5, 5, 5.5, 6] },
  [ILLUSIONIST]: { cd: [20, 19, 18, 17, 15], time: [5, 5.5, 6, 7, 8] },
  [RIME]: { cd: [25, 24, 22, 20, 18], time: [4, 4.5, 5, 5.5, 6] },
  [TETHER]: { cd: [20, 19, 18, 17, 15], slow: [1, 1.2, 1.4, 1.6, 2] },
  [SEEDEA]: { cd: [20, 19, 18, 17, 15], hold: [1.4, 1.5, 1.7, 1.9, 2.2] },
  [CASSIO]: { cd: [25, 24, 22, 20, 18], time: [8, 9, 10, 11, 12] },
  [DEXTAR]: { cd: [20, 19, 18, 17, 15], time: [5, 5.5, 6, 7, 8] },
  [VI]: { cd: [20, 19, 18, 17, 15], slow: [2, 2.2, 2.5, 2.8, 3.2] },
};
// Dec 16: the second skills' cooldowns (PvP is level 1). Mine, from the preview.
for (const [h, cd] of [[SNIPER, 15], [TRAPPER, 20], [NINJA, 16], [SPRINTER, 12], [SHIFTER, 20], [SANTA, 18], [DUSK, 15], [AQUILLES, 20], [ILLUSIONIST, 18], [POACHER, 25], [ANGLER, 16], [HANDLER, 25], [BOURBON, 16], [RIME, 18], [TETHER, 25], [SHADE, 25], [SEEDEA, 20], [CASSIO, 22], [DEXTAR, 15], [VI, 22], [MAE, 16]]) {
  TUNE[S2 + h] = { cd: [cd, cd - 1, cd - 2, cd - 3, cd - 5] };
}
// A levelled time in steps.
export const tuneSteps = (p, kind, key) => Math.round(secs(tune(p, kind, key)));
// Everyone but you takes the room's level from the difficulty (Adrian, Nov 13), Campaign and Practice alike. `s.lv` sets it; PvP never does.
// Dec 8: five levels; each old one moved up a name and keeps its gear level, the new Easy shares the old Easy's 1.
export const FOE_LEVEL = { easy: 1, medium: 1, hard: 2, veryhard: 3, extreme: 5 };
// `lv` is your { hero: level } from the panel, or one number for every gear.
export const levelOf = (p, kind) => Math.min(5, Math.max(1, (typeof p?.lv === 'number' ? p.lv : p?.lv?.[kind]) | 0 || 1));
export const tune = (p, kind, key) => TUNE[kind][key][levelOf(p, kind) - 1];
// Big Juno's grenades on L (Nov 29, Adrian: your first gear, campaign only): MAFIA's slot, 12 s. Mine.
export const NADE_CD = secs(12);
export const skillCd = (p, kind) => (TUNE[kind] ? Math.round(secs(tune(p, kind, 'cd'))) : kind === MAFIA ? NADE_CD : SKILL_CD[kind]);
// Shade's bolts (Adrian, Nov 13): each one but the last shows her this long, then she fades back.
const FLICKER = secs(0.3);

// Guns. Ammo 0 means unlimited, so only the pistol has it. When a gun runs dry you're back on the pistol.
// The pistol has a magazine instead (Adrian, Nov 22): `mag` rounds, then a `reload` (steps) that starts by itself when it's empty.
// dmg = how much of a "shot" one bullet is against a wall or dog (default 1), so the flamethrower's 30 bullets a second can't melt them.
// hit = how far past the body a bullet still connects, for the ones made to be easy to land.
export const PISTOL = 0;
export const SNIPER_GUN = 1;
export const RIFLE = 2;
export const SHOTGUN = 3;
export const ROCKET = 4;
export const MINIGUN = 5;
export const FLAME = 6;
export const LASER = 7;
export const ARC = 8;
export const SHURIKEN = 9;
export const SNUFF = 10;
// Dec 14 (Adrian: "more rifle looks, add 2 shotguns, the current one is the strongest... same with the machine gun"; Crescent his). Every number mine.
export const CARBINE = 11;
export const BATTLE = 12;
export const SAWNOFF = 13;
export const PUMP = 14;
export const DRUM = 15;
export const BELT = 16;
export const CRESCENT = 17;
export const GUNS = [
  { name: 'Pistol', cool: 8, recoil: 1.5, speed: 18, life: 40, knock: 21, ammo: 0, mag: 12, reload: secs(0.8) },
  // Nearly instant, at the same range as before (Adrian's call, PvP too). Only the speed changed, not the knockback.
  { name: 'Sniper', cool: 18, recoil: 8, speed: 180, life: 6, knock: 34, ammo: 5 },
  { name: 'Rifle', cool: 5, recoil: 1.2, speed: 24, life: 36, knock: 16, ammo: 30 },
  { name: 'Shotgun', cool: 16, recoil: 6, speed: 20, life: 11, knock: 14, ammo: 10, pellets: [-3, -1.5, 0, 1.5, 3], dmg: 0.4 },
  // Buffed Nov 6 (Adrian): 5 rockets, faster, a far bigger blast (`ROCKET_RADIUS`) that throws harder.
  { name: 'Rocket launcher', cool: 24, recoil: 5, speed: 24, life: 40, knock: 56, ammo: 5 },
  { name: 'Minigun', cool: 2, recoil: 0.9, speed: 22, life: 30, knock: 7.5, ammo: 40, dmg: 0.5 },
  // Buffed Nov 6 (Adrian: "useless"): reaches about 240 px, up from 126, and each lick shoves 1.8x as hard.
  { name: 'Flamethrower', cool: 1, recoil: 0.15, speed: 12, life: 20, knock: 9, ammo: 150, dmg: 0.1 },
  { name: 'Laser', cool: 20, recoil: 4, speed: 0, life: 0, knock: 30, ammo: 6, beam: true },
  { name: 'Arc gun', cool: 14, recoil: 2, speed: 0, life: 0, knock: 25, ammo: 5, beam: true },
  { name: 'Shuriken', cool: 10, recoil: 1, speed: 20, life: 34, knock: 28, ammo: 3, hit: 26 },
  // Shade's candle-snuff bolt (Adrian picked it, Nov 13): only fired from hiding, never held. Slow and easy to see, hits harder than the sniper.
  { name: 'Snuff bolt', cool: 8, recoil: 1.5, speed: 11, life: 70, knock: 40, ammo: 0, hit: 8 },
  // The rifle's two: a light quick one that shoves less, a slow heavy one that reaches far and shoves hard.
  { name: 'Carbine', cool: 4, recoil: 0.9, speed: 24, life: 30, knock: 12, ammo: 36 },
  { name: 'Battle rifle', cool: 9, recoil: 2.2, speed: 28, life: 42, knock: 24, ammo: 18 },
  // The shotgun's two, both under it: short and wide, or three tight pellets that carry further.
  { name: 'Sawn-off', cool: 12, recoil: 5, speed: 20, life: 7, knock: 11, ammo: 8, pellets: [-4.5, -2.2, 0, 2.2, 4.5], dmg: 0.4 },
  { name: 'Pump gun', cool: 13, recoil: 4.5, speed: 21, life: 14, knock: 12, ammo: 12, pellets: [-1.4, 0, 1.4], dmg: 0.4 },
  // The minigun's two: a drum-fed gun, quicker to shove, fewer rounds; a belt-fed one, slower, heavier, more rounds.
  { name: 'Drum gun', cool: 3, recoil: 1, speed: 22, life: 28, knock: 9, ammo: 32, dmg: 0.6 },
  { name: 'Belt gun', cool: 4, recoil: 1.4, speed: 24, life: 36, knock: 11, ammo: 45, dmg: 0.7 },
  // A thrown blade that slows, turns and comes back (CRESCENT_PULL), through everyone, once each way.
  { name: 'Crescent', cool: 22, recoil: 1, speed: 15, life: 90, knock: 24, ammo: 4, hit: 10 },
];
export const CRESCENT_PULL = 0.42;
// The laser (Dec 14, Adrian: "like the sniper rifle, penetrates all, like a real laser, its aoe"): through every wall and screen, and
// anyone whose body is within GUN_BEAM_HALF of its line.
export const GUN_BEAM_HALF = 14;

// What falls from the sky. Bigger weight = more common.
// Dec 14: a family's weight shared by its kinds; the three cooldown cuts and the refresh one item (Adrian: "ok"), not rare any more.
export const ITEMS = [
  { id: 'rifle', name: 'Rifle', w: 4, gun: RIFLE },
  { id: 'carbine', name: 'Carbine', w: 3, gun: CARBINE },
  { id: 'battle', name: 'Battle rifle', w: 3, gun: BATTLE },
  { id: 'shotgun', name: 'Shotgun', w: 4, gun: SHOTGUN },
  { id: 'sawnoff', name: 'Sawn-off', w: 3, gun: SAWNOFF },
  { id: 'pump', name: 'Pump gun', w: 3, gun: PUMP },
  { id: 'rocket', name: 'Rocket launcher', w: 6, gun: ROCKET },
  { id: 'minigun', name: 'Minigun', w: 3, gun: MINIGUN },
  { id: 'drum', name: 'Drum gun', w: 2, gun: DRUM },
  { id: 'belt', name: 'Belt gun', w: 2, gun: BELT },
  { id: 'flame', name: 'Flamethrower', w: 7, gun: FLAME },
  { id: 'laser', name: 'Laser', w: 6, gun: LASER },
  { id: 'crescent', name: 'Crescent', w: 5, gun: CRESCENT },
  { id: 'refresh', name: 'Skills refreshed', w: 6 },
  // Dec 14, Adrian's: a random gear over your L until you use it (BORROW_STEPS, or it's gone); your L's own wait runs on under it.
  { id: 'borrow', name: 'Borrowed gear', w: 6 },
  // Dec 14, Adrian's: no wait on the dash for ADREN_STEPS.
  { id: 'adren', name: 'Adrenaline', w: 6 },
  { id: 'shield', name: 'Shield', w: 8 },
  { id: 'heavy', name: 'Heavy boots', w: 6 },
  { id: 'life', name: 'Extra life', w: 1.5, rare: true },
  { id: 'boots', name: 'Rocket boots', w: 7 },
  { id: 'golden', name: 'Golden bullets', w: 6 },
  { id: 'giant', name: 'Giant', w: 5 },
  { id: 'lowg', name: 'Low gravity', w: 5 },
  { id: 'meteor', name: 'Meteor shower', w: 1.5, rare: true, endgame: true },
];
const SHIELD_HITS = 2;
const SHIELD_STEPS = secs(10);
const HEAVY_STEPS = secs(10);
const BOOTS_STEPS = secs(15);
const GOLDEN_STEPS = secs(10);
const GIANT_STEPS = secs(8);
const LOWG_STEPS = secs(8);
const METEOR_STEPS = secs(6);
export const BORROW_STEPS = secs(20);
export const ADREN_STEPS = secs(6);
// Meteors stay an endgame surprise: a long round, with someone down to their last life.
const ENDGAME_AFTER = secs(60);

const FIRST_DROP = secs(8);
export const DROP_MIN = secs(15);
// 15 to 20 s apart (Adrian, Dec 14).
const DROP_SPREAD = secs(5);
const MAX_CRATES = 2;
const CRATE_FALL = 1.4;
export const CRATE_STAY = secs(8);

// What movePlayer did this step, as bits, so the server can spawn things and announce them.
// The gun that fired sits above GUN_SHIFT.
export const DID = { SHOT: 1, EQUIP: 2, NET: 4, DECOY: 8, TELEPORT: 16, FADE: 32, SPEED: 64, SHRINK: 128, GIFT: 256, WAVE: 512, DASH: 1024, GUARD: 2048, CLONES: 4096, TRAP: 8192, HOOK: 16384, DOG: 32768, WALL: 65536, STORM: 1 << 17, ZIP: 1 << 18, VANISH: 1 << 19, JUMP: 1 << 20, JUMP2: 1 << 21, LAND: 1 << 22, CAST: 1 << 23 };
export const GUN_SHIFT = 24;

// Joystick position (-1 to 1 each way) to keys. Jump and drop need a firmer push, so running doesn't trigger them.
export function stickKeys(dx, dy) {
  return (dx < -0.3 ? KEY.LEFT : 0) | (dx > 0.3 ? KEY.RIGHT : 0) | (dy < -0.6 ? KEY.JUMP : 0) | (dy > 0.7 ? KEY.DOWN : 0);
}

// The 4-way pad: a thumb between two arrows presses both, so a running jump needs only one thumb.
export function padKeys(dx, dy) {
  const across = Math.abs(dx);
  const along = Math.abs(dy);
  let keys = 0;
  if (across > 0.18 && across >= along * 0.75) keys |= dx < 0 ? KEY.LEFT : KEY.RIGHT;
  if (along > 0.18 && along >= across * 0.75) keys |= dy < 0 ? KEY.JUMP : KEY.DOWN;
  return keys;
}

// One-way platforms: you land on top and jump up through them.
// The maps. Rows sit 70-75 apart, so one jump (about 88 high) always reaches the row above.
// The bridge's height (Nov 28, Adrian: raised from the fire's floor, 420, so a shot man can't land on it). Mine: 50, a hit lifts ~16.
export const BRIDGE_Y = 370;
// Ken's Rise squeezed toward x 480 (Dec 6, later). kenrise.js draws its art with the same number.
export const RISE_SQ = 0.92;
const riseSq = (x) => 480 + (x - 480) * RISE_SQ;
export const MAPS = [
  {
    name: 'The Forge',
    spawn: [240, 720, 420, 540],
    platforms: [
      { x: 270, y: 410, w: 420 },
      { x: 40, y: 270, w: 120 },
      { x: 800, y: 270, w: 120 },
      { x: 400, y: 270, w: 160 },
      { x: 150, y: 340, w: 120 },
      { x: 690, y: 340, w: 120 },
      { x: 190, y: 200, w: 120 },
      { x: 650, y: 200, w: 120 },
      { x: 410, y: 130, w: 140 },
    ],
  },
  {
    name: 'Greenwood',
    spawn: [170, 790, 420, 540],
    platforms: [
      { x: 130, y: 420, w: 250 },
      { x: 580, y: 420, w: 250 },
      { x: 40, y: 345, w: 200 },
      { x: 720, y: 345, w: 200 },
      { x: 90, y: 270, w: 240 },
      { x: 630, y: 270, w: 240 },
      // free: a fresh press of Down drops through even with nothing below. Adrian wants the choice here.
      { x: 220, y: 195, w: 520, free: true },
      { x: 310, y: 120, w: 340 },
    ],
  },
  {
    name: 'Sun Steps',
    spawn: [200, 760, 420, 540],
    platforms: [
      { x: 60, y: 420, w: 840 },
      { x: 140, y: 345, w: 680 },
      { x: 220, y: 270, w: 520 },
      { x: 300, y: 195, w: 360 },
      { x: 380, y: 120, w: 200 },
    ],
  },
  {
    // A ring of floating islands around one in the middle, with nothing at all between them.
    name: 'The Drift',
    spawn: [105, 855, 255, 705],
    platforms: [
      { x: 360, y: 420, w: 240 },
      { x: 180, y: 345, w: 150 },
      { x: 630, y: 345, w: 150 },
      { x: 40, y: 270, w: 130 },
      { x: 790, y: 270, w: 130 },
      { x: 400, y: 270, w: 160 },
      { x: 180, y: 195, w: 150 },
      { x: 630, y: 195, w: 150 },
      { x: 360, y: 120, w: 240 },
    ],
  },
  {
    // Two low wings, a long hall through the middle, two high wings. The doors link low left to high right.
    name: 'Hidden Dojo',
    spawn: [190, 770, 340, 620],
    platforms: [
      { x: 50, y: 420, w: 280 },
      { x: 630, y: 420, w: 280 },
      { x: 410, y: 420, w: 140 },
      { x: 130, y: 345, w: 130 },
      { x: 700, y: 345, w: 130 },
      { x: 240, y: 270, w: 480 },
      { x: 110, y: 195, w: 170 },
      { x: 680, y: 195, w: 170 },
      { x: 370, y: 120, w: 220 },
    ],
    // shortcut: every door has one partner, so a map holds one pair; a second pair needs an id on each door.
    doors: [
      { x: 72, y: 420 },
      { x: 828, y: 195 },
    ],
    screens: [
      { x: 350, y: 270 },
      { x: 610, y: 270 },
      { x: 250, y: 420 },
      { x: 710, y: 420 },
    ],
  },
  {
    // Campaign only, the hunters' ground: hide walkways over a bog. Its long middle floor is where a beaten boss's body lands.
    name: 'Hunter’s Hollow',
    spawn: [235, 725, 420, 540],
    // Nov 6 (Adrian): every ledge narrower and pulled in toward the middle, for more open air at the sides, and the top middle shelf gone.
    platforms: [
      { x: 300, y: 420, w: 360 },
      { x: 120, y: 420, w: 110 },
      { x: 730, y: 420, w: 110 },
      { x: 215, y: 345, w: 90 },
      { x: 655, y: 345, w: 90 },
      { x: 130, y: 270, w: 100 },
      { x: 410, y: 270, w: 140 },
      { x: 730, y: 270, w: 100 },
      { x: 250, y: 195, w: 110 },
      { x: 600, y: 195, w: 110 },
    ],
  },
  {
    // Campaign only, Bourbon's land: overgrown stone slabs from some old ruin, in deep jungle over black water.
    name: 'Bourbon’s Grove',
    spawn: [140, 820, 385, 575],
    platforms: [
      // Only the middle slab on the bottom row (Adrian, Nov 5): the two side ones are gone.
      // The middle row's far slabs are half as wide, inner halves kept (Adrian, Nov 6: too wide to knock anyone off).
      { x: 350, y: 420, w: 260 },
      { x: 190, y: 345, w: 110 },
      { x: 660, y: 345, w: 110 },
      { x: 100, y: 270, w: 80 },
      { x: 320, y: 270, w: 130 },
      { x: 510, y: 270, w: 130 },
      { x: 780, y: 270, w: 80 },
      { x: 230, y: 195, w: 130 },
      { x: 600, y: 195, w: 130 },
      { x: 400, y: 120, w: 160 },
    ],
  },
  {
    // Campaign only, the first boss's ground: stone towers standing in a sea of clouds. No top row and a wide middle, because a beginner fights here.
    name: 'The Broken Ridge',
    spawn: [340, 620, 115, 845],
    // The bottom row's far left and right ledges are gone (Adrian, Nov 6), so Ken's exit stones stand on the middle-right ledge now.
    // Then (Adrian, Nov 6) the main floor grew from 400 to 600 wide, and the two steps above it moved out 75 each.
    platforms: [
      { x: 180, y: 420, w: 600 },
      { x: 120, y: 345, w: 110 },
      { x: 730, y: 345, w: 110 },
      { x: 60, y: 270, w: 150 },
      { x: 400, y: 270, w: 160 },
      { x: 750, y: 270, w: 150 },
      { x: 250, y: 195, w: 130 },
      { x: 580, y: 195, w: 130 },
    ],
  },
  {
    // Campaign only, Rods the Angler's home. Nov 28, Adrian: rebuilt as "The Fishery" (his pick of three): a brick drain basin under Area 11,
    // drained, and what stands in it is his: the two boats (you land on one in the film) settled on the bed, his jetty on brick piles,
    // trap cages, a net rack, the hoist. `boat`: rides his flood up (`boatFloors`). Kept its name, so every lookup by name still finds it.
    // Mine, unseen: every number (the pitch's sketch, the shed's roof dropped to 270 so the bots can climb it). fishery.js draws it.
    name: 'Harry’s Grotto',
    // Dec 10 (Adrian: "too big, it's hard to kill someone"): squeezed in toward the middle, open water wider either side, and the two
    // high corner floors (the lamp gantry, the wall jib) gone. Every number mine. fishery.js keeps their lamps on the walls.
    // Dec 15: the third and fourth came in on the same spot (480); now on the top shelf, apart, as the other maps do (mine).
    spawn: [240, 720, 420, 540],
    platforms: [
      // The boats: yours on the left, his on the right.
      { x: 145, y: 420, w: 190, boat: true },
      { x: 625, y: 420, w: 190, boat: true },
      // His jetty on brick piles, the bait shed's roof on it.
      { x: 365, y: 345, w: 230 },
      { x: 420, y: 270, w: 120 },
      // Stacked fish-trap cages (left), the net-drying rack (right).
      { x: 220, y: 270, w: 100 },
      { x: 640, y: 270, w: 100 },
      // The hoist's beam over the shed.
      { x: 400, y: 195, w: 160 },
    ],
  },
  {
    // Campaign only, Shade's lair (Nov 7, Adrian's layout from a reference picture): two long floors stacked low, a short ledge hard left and hard right
    // in the middle, and one shelf very high in the middle on a stone pillar. Five in all. She waits up top; you come in on the left ledge.
    name: 'The Hush',
    spawn: [280, 680, 330, 630],
    platforms: [
      { x: 130, y: 420, w: 700 },
      { x: 230, y: 345, w: 500 },
      { x: 25, y: 270, w: 115 },
      { x: 820, y: 270, w: 115 },
      // 145 over the floor under it: a double jump (about 156) just makes it.
      { x: 415, y: 200, w: 130 },
    ],
  },
  {
    // Campaign only, William's workshop (Area 13, Adrian picked "The Workbench", Nov 7). The first lopsided map: his long bench low on the left,
    // crates stepping up to the crane walkway on the right. Four rows, so his three laser beams never share one. Mine: every number.
    name: 'The Workbench',
    // Adrian, Dec 5: the far-right flask stack gone, the walkway cut short, the two high floors hung on chains, all of it moved 95 right
    // so the open drop is the same either side (125). Area 18's road keeps the old layout (campaign.js `WORKBENCH_OLD`).
    spawn: [345, 775, 515, 760],
    platforms: [
      { x: 185, y: 420, w: 470 },
      { x: 255, y: 345, w: 110 },
      { x: 725, y: 345, w: 100 },
      { x: 125, y: 270, w: 120 },
      { x: 455, y: 270, w: 150 },
      { x: 295, y: 195, w: 110 },
      { x: 675, y: 195, w: 160 },
    ],
  },
  {
    // Campaign only, William's mech bay. Dec 7 (Adrian): the bay he had, made long (no taller), the mech 3x you, the camera following you
    // (client.js `bayCam`); every piece something of his (longbay.js), some permanent, some broken by his heavy moves (`brk`, campaign.js
    // `bayFloors`). `big`: the only floor the mech stands on. `hot`: iron, what Furnace Floor burns. `w`: the bay's width (out of bounds).
    // Index 0 the bay floor, 2 the right rack (the old order: Area 20's start copied it, now campaign.js `BAY_OLD`). Layout mine.
    name: 'The Mech Bay',
    // Dec 7, later (Adrian: you never died, more and bigger holes, the bay narrower): 1,760 wide, the bay floor in four pieces with
    // holes 90-115 between them (a fall is a lost life). He jets over them (campaign.js mechKit `jet`, Adrian Dec 7: no walking on air); stage 3 can knock him in. Layout mine.
    w: 1760,
    spawn: [1400, 700, 250, 1500],
    platforms: [
      { x: 150, y: 420, w: 320, hot: true, big: true, k: 'floor' },
      { x: 20, y: 345, w: 90, k: 'rack' },
      { x: 1650, y: 345, w: 90, k: 'rack' },
      { x: 20, y: 270, w: 90, k: 'rack' },
      { x: 1655, y: 270, w: 80, k: 'rack' },
      { x: 570, y: 420, w: 290, hot: true, big: true, k: 'floor' },
      { x: 975, y: 420, w: 205, hot: true, big: true, k: 'floor' },
      { x: 1270, y: 420, w: 340, hot: true, big: true, k: 'floor' },
      { x: 160, y: 195, w: 120, brk: 'wood', k: 'plank' },
      { x: 300, y: 345, w: 90, hot: true, brk: 'chain', k: 'foot' },
      { x: 420, y: 270, w: 220, hot: true, k: 'scaffold' },
      { x: 478, y: 345, w: 84, brk: 'wood', k: 'plank' },
      { x: 700, y: 345, w: 80, hot: true, brk: 'chain', k: 'boiler' },
      { x: 690, y: 270, w: 160, brk: 'wood', k: 'plank' },
      { x: 880, y: 195, w: 130, hot: true, k: 'cab' },
      // Dec 10 (Adrian): the freight cage from his entrance (hoistfilm.js "Freight") lands here and stays, its roof a floor; it took the
      // crates' place (1010 at 345 and 1030 at 270). Its spot and height mine: 168 wide (1.5x, Dec 10), crushed from 145 to 75 by the fall.
      { x: 984, y: 345, w: 168, hot: true, k: 'cage' },
      { x: 1130, y: 195, w: 130, brk: 'wood', k: 'plank' },
      { x: 1240, y: 270, w: 240, hot: true, k: 'loft' },
      { x: 1300, y: 345, w: 70, hot: true, brk: 'gas', k: 'bottles' },
      { x: 1420, y: 345, w: 100, hot: true, k: 'hand' },
      { x: 1540, y: 195, w: 100, brk: 'wood', k: 'plank' },
    ],
  },
  {
    // Campaign only, Mae and Kalpe's home (Area 17, Adrian picked "The Five Eaves", Nov 7). Their bridge stands in the middle of a pond of dark
    // water, a rock under an old tree on the left, a crane on the right with decks narrowing up to where she waits (layout Adrian's, Nov 8).
    // Mine: every number.
    name: 'The Five Eaves',
    spawn: [300, 830, 560, 870],
    platforms: [
      // Rebuilt Nov 8 (Adrian): the bridge in the middle, open water both sides of it, the stones and stone lantern gone, the tree scenery.
      // A small rock by the tree on the left, then the bridge deck and the beam across the top of its gate.
      { x: 50, y: 420, w: 70 },
      { x: 250, y: 420, w: 380 },
      // The gate's roof (Dec 15, Adrian): "if im outside and jump, i can stand on that roofted platform", but under it "my head wont get
      // pass thru and get bumped". `roof`: a floor from above, a ceiling from below.
      { x: 380, y: 345, w: 120, roof: true },
      // Past a gap of water, a timber crane (Adrian, Nov 8: the pagoda became a crane): four decks up its tower, each one narrower.
      // The great hall behind it is scenery.
      { x: 730, y: 420, w: 200 },
      { x: 752, y: 345, w: 156 },
      { x: 772, y: 270, w: 116 },
      { x: 792, y: 195, w: 76 },
      // The platform the crane's arm holds over the gate (Adrian): 140 over the gate's beam, so only a double jump from that beam reaches it.
      // `hang`: it hangs from the arm on its ropes, so it dips and swings (`moveHang`).
      { x: 395, y: 205, w: 90, hang: true },
    ],
  },
  {
    // Campaign only, Kalpe's training rig over a misty gorge (Area 17, Adrian picked the layout, Nov 7). Lopsided: two towers high on the left,
    // a rope bridge sagging away to the right and back up, a bell frame and a beam hung from one great line. rig.js reads this order.
    // You land on the short tower, his slot is the bell frame; 3 and 4 are the high beam and the far ledge. Mine: every number.
    name: 'The Gorge Rig',
    spawn: [220, 585, 385, 905],
    platforms: [
      { x: 440, y: 420, w: 260 },
      { x: 860, y: 420, w: 90 },
      { x: 280, y: 345, w: 170 },
      { x: 730, y: 345, w: 110 },
      { x: 170, y: 270, w: 100 },
      { x: 520, y: 270, w: 130 },
      { x: 30, y: 195, w: 100 },
      { x: 330, y: 195, w: 110 },
    ],
  },
  {
    // Campaign only, Area 20 (Adrian, Nov 14: "The Vow", their shrine burning, a cliff fight with a big cherry in the middle). The mountain
    // shrine where Mae and Kalpe married, on a peak over the cloud sea: you come up the stone stair onto its head on the left, under the
    // hall's stage; the cherry's limbs are the middle; the torii stands on the brink on the right, facing the dawn. vow.js reads this order.
    // Mine: every number.
    name: 'The Vow',
    spawn: [115, 470, 835, 610],
    platforms: [
      // The court round the cherry's foot: the middle of it is where they fall.
      { x: 250, y: 420, w: 420 },
      // The stair head, and the hall on its stage above it: the veranda, then the ridge of its roof.
      { x: 40, y: 420, w: 150 },
      { x: 80, y: 345, w: 150 },
      { x: 60, y: 195, w: 170 },
      // The brink, the torii's tie beam, its top beam.
      { x: 760, y: 420, w: 150 },
      { x: 790, y: 345, w: 90 },
      { x: 755, y: 270, w: 160 },
      // The cherry: left limb, low right limb, high right limb. (The crown above them is gone, Adrian, Nov 15: a smoother trunk.)
      { x: 300, y: 270, w: 140 },
      { x: 560, y: 345, w: 110 },
      { x: 545, y: 195, w: 130 },
    ],
  },
  {
    // Campaign only, Area 2's end (Adrian, Nov 16: The Grand Hotel's vault, The Boss there, a real fight). Under the hotel: the lift's
    // landing on the left (his men come out of it), his counting floor in the middle under one lamp, the great round door open on the
    // right; stacks of gold as ledges, steel catwalks up high; the gaps between are the gold chutes, down into the dark (no lava).
    // hotel.js `bakeVault` reads this order. Mine: every number.
    name: 'The Vault',
    spawn: [70, 640, 300, 890],
    platforms: [
      // The counting floor, the lift's landing, the vault door's sill.
      { x: 190, y: 420, w: 580 },
      { x: 20, y: 420, w: 110 },
      { x: 830, y: 420, w: 110 },
      // Pallets of bars on the floor, his desk's gallery between them.
      { x: 280, y: 345, w: 110 },
      { x: 570, y: 345, w: 110 },
      { x: 405, y: 270, w: 150 },
      // Cash cages on the walls, the catwalks under the vault's ribs.
      { x: 40, y: 270, w: 120 },
      { x: 800, y: 270, w: 120 },
      { x: 190, y: 195, w: 100 },
      { x: 670, y: 195, w: 100 },
    ],
  },
  {
    // Campaign only, Area 3's end (Adrian, Nov 17, his sketch: "Last Call", docs/hotel.md): The Boss's speakeasy past the winery's wall.
    // Left to right: the breach you came through, his men's door, the cistern with its short catwalk bridge (a gap at each end), the long
    // table, the smugglers' door he runs out of, the drain, a landing; over them the gallery, the cask beam over the table and the bottle
    // shelf. Two layers (Adrian). speakeasy.js `SP` draws it from the same numbers. Mine: every number.
    // Nov 17 (Adrian): one floor in the middle with the table and the chandelier's beam on it, all centred under THE CROWN; the cistern
    // and the drain either side, nothing else to stand on. Nov 17, later (Adrian: his door hung off the floor's end): the floor runs
    // 50 further each way, 240-790, still centred under THE CROWN, so the door stands on it. speakeasy.js SP.gap1/gap2 match.
    name: 'The Speakeasy',
    spawn: [340, 690, 420, 610],
    platforms: [
      { x: 240, y: 420, w: 550 },
      { x: 420, y: 385, w: 190 },
      { x: 460, y: 310, w: 110 },
    ],
  },
  {
    // Campaign only, Area 6, Ken's fight (Nov 21, Adrian: keep my platforms, just not floating, retextured like the village): The Broken
    // Ridge's floors exactly, drawn as the top of Ken's Rise over Larchfall (kenrise.js): the ledges grow out of two crags, the middle
    // one is a boulder on a stem, the top two are timber decks. Its own map so Area 7's road, which opens in the old arena, keeps its look.
    name: 'Ken’s Rise',
    // Dec 6, later (Adrian: the battlefield a little thinner, more gap to the cliffs): the Broken Ridge's floors squeezed toward the
    // middle by RISE_SQ (kenrise.js draws its art squeezed the same).
    spawn: [340, 620, 115, 845].map(riseSq),
    // Dec 6 (Adrian): the two mountain cliffs either side are where his rockslides come from: each rock breaks off the lip on the side it
    // rolls from [x, y] (left, right) and comes down onto the row's end (kenrise.js `CLIFF_L`/`CLIFF_R`, scenery only).
    // Left: Larchfall's last island's end (larchmap.js LAST_ISLE, LF_END); right: kenrise.js CLIFF_R's lip.
    slideFrom: [[-24, 192], [972, 120]],
    platforms: [
      { x: 180, y: 420, w: 600 },
      { x: 120, y: 345, w: 110 },
      { x: 730, y: 345, w: 110 },
      { x: 60, y: 270, w: 150 },
      { x: 400, y: 270, w: 160 },
      { x: 750, y: 270, w: 150 },
      { x: 250, y: 195, w: 130 },
      { x: 580, y: 195, w: 130 },
    ].map((p) => ({ ...p, x: riseSq(p.x), w: p.w * RISE_SQ })),
  },
  {
    // Campaign only, Area 8, Emman's fight (Nov 24, Adrian: Area 7's background, nothing floating; he picked "The Kill Pit"): Hunter's
    // Hollow's floors exactly, drawn as a game pit he dug in the jungle past Rootwater (killpit.js): earth banks shored with log cribs,
    // crib towers, root-bound pillars and a felled kapok's stump, his two hunting stands on stilts, stakes in the trench under them.
    name: 'The Kill Pit',
    spawn: [235, 725, 420, 540],
    platforms: [
      { x: 300, y: 420, w: 360 },
      { x: 120, y: 420, w: 110 },
      { x: 730, y: 420, w: 110 },
      { x: 215, y: 345, w: 90 },
      { x: 655, y: 345, w: 90 },
      { x: 130, y: 270, w: 100 },
      { x: 410, y: 270, w: 140 },
      { x: 730, y: 270, w: 100 },
      { x: 250, y: 195, w: 110 },
      { x: 600, y: 195, w: 110 },
    ],
  },
  {
    // Campaign only, Area 10, Bourbon's fight (Nov 26, Adrian: the same background as Area 9's last hall, every floor floating, the
    // Grove's numbers): the Grove's floors exactly (its three layouts still shift), drawn as the turf of the hall's floor torn up and held
    // in the air over a dark drop (mosshall.js). The hall starts at x 11120 on Area 9's road (`HALL_DX`).
    name: 'Bourbon’s Hall',
    spawn: [140, 820, 385, 575],
    platforms: [
      { x: 350, y: 420, w: 260 },
      { x: 190, y: 345, w: 110 },
      { x: 660, y: 345, w: 110 },
      { x: 100, y: 270, w: 80 },
      { x: 320, y: 270, w: 130 },
      { x: 510, y: 270, w: 130 },
      { x: 780, y: 270, w: 80 },
      { x: 230, y: 195, w: 130 },
      { x: 600, y: 195, w: 130 },
      { x: 400, y: 120, w: 160 },
    ],
  },
  {
    // Campaign only, Area 1's brute (Nov 26, Adrian: two floors the same size, a hole in the middle and nothing past either end, so he
    // can fall): the snow bridge past the fire once his landing has broken its middle out. Drawn as Area 1's road itself (snow.js), the
    // arena's x 0 at the road's `BRUTE_DX` (campaign.js). Numbers mine.
    // Nov 27 (Adrian's sketch): two floors at the bottom, one in the middle a row up over the hole; mine: the power line's service deck
    // round its tower (snow.js), the row and the overhang.
    // Nov 28 (Adrian: raised a bit, so a man shot off the fire's floor falls into the gap instead of landing on it): BRIDGE_Y, the deck
    // a row over it.
    name: 'The Broken Bridge',
    spawn: [290, 670, 230, 730],
    platforms: [
      { x: 150, y: BRIDGE_Y, w: 280 },
      { x: 530, y: BRIDGE_Y, w: 280 },
      { x: 330, y: BRIDGE_Y - 75, w: 300 },
    ],
  },
  {
    // PvP, Tether's (Dec 14, Adrian: Greenwood's layout on purpose, his call over "a new map can't reuse an old layout"; Tether, The
    // Bell Loft, 2.5D, nothing floating). A burnt bell tower: the belfry deck split by the fire below, stub-wall sills, the beams on
    // their posts, his web across the shaft (the `free` row: a fresh Down drops through the silk), the headstock the bell hangs from.
    // Appended, not slotted in at 5: art.js keys arena art by index. Random picks from PVP_LIST. Art in belloft.js.
    name: 'The Bell Loft',
    spawn: [170, 790, 420, 540],
    platforms: [
      { x: 130, y: 420, w: 250 },
      { x: 580, y: 420, w: 250 },
      { x: 40, y: 345, w: 200 },
      { x: 720, y: 345, w: 200 },
      { x: 90, y: 270, w: 240 },
      { x: 630, y: 270, w: 240 },
      { x: 220, y: 195, w: 520, free: true },
      { x: 310, y: 120, w: 340 },
    ],
  },
  {
    // Campaign only, Seedea's fight (Dec 12, Adrian: a new arena, not floating, unique; wide open sides where you fall, thinner floors, like
    // William's, Emman's and Ken's; the arch feet were too much floor, so they went). Dec 15 (Adrian: the floors looked random, make it one
    // clean building): her sea palace at sunset as one building. A causeway between two sea stacks; two stone terraces on it, each carrying
    // a maiden's tower; the dais between them under the throne bridge's arch; a stone terrace on each stack; the throne bridge across the
    // top, carried by the towers, with the coral gate standing on it. 125 open each side, like the Workbench. Drawn in tidesteps.js. The
    // layout and numbers are mine (the design doc).
    name: 'The Tide Steps',
    spawn: [340, 620, 260, 700],
    platforms: [
      { x: 220, y: 420, w: 520 },
      // Dec 15 (Adrian: "floors looks random", make it cleaner): the two terraces stand clear of the rock ledges' ends and the dais is
      // wider, so each reads as one part of one building (the dais is where the throne bridge's arch springs over; the towers stand on
      // the terraces and carry the bridge). Mine.
      { x: 245, y: 345, w: 90 },
      { x: 400, y: 345, w: 160 },
      { x: 625, y: 345, w: 90 },
      { x: 125, y: 270, w: 110 },
      { x: 725, y: 270, w: 110 },
      // Dec 13: the bridge reaches out to 85 short of each ledge, so the top is a jump away for players and bots (bot.js navFor); at 188 wide
      // it was 151 off the ledges and 150 over the stack, out of reach.
      { x: 320, y: 195, w: 320 },
    ],
  },
  {
    // The event below the shop (Dec 14): Vesper, the Moth Queen, on a cathedral roof over a sleeping city at dusk (rosewindow.js, vesper.js).
    // The user's pick "Rose Window", tuned for one player: Ken's Rise's 94 side gaps and 772 span, 7 thin ledges on 4 floors, a 140-wide
    // drop in the middle of the eaves (a dash of about 160 always clears it). Her light bridges are on their own list (vesper.js BRIDGES),
    // never in here. `event`: kept off the PvP map picker. Numbers from the approved design.
    name: 'The Rose Window',
    event: true,
    spawn: [200, 760, 300, 660],
    platforms: [
      { x: 94, y: 420, w: 316 },
      { x: 550, y: 420, w: 316 },
      { x: 150, y: 345, w: 100 },
      { x: 710, y: 345, w: 100 },
      { x: 290, y: 270, w: 100 },
      { x: 570, y: 270, w: 100 },
      { x: 430, y: 195, w: 100 },
    ],
  },
  {
    // Area 20 rebuilt (Dec 15, the user: Kalpe and Mae's cherry map out, "epic", their pick "Storm Keep", "a japanese one ... with tons of
    // foliages, bamboos maybe", "it would rain ... it didnt rain here yet"; still the fight where they both die, floors that break, in
    // PvP once 2.5D). Their clan's castle keep on its stone base in the first storm of the game (stormkeep.js paints it, keepstorm.js
    // runs its lightning and the top tier's fall). Ken's Rise's side air (96 each side), rows 75 apart. In order: the terrace on the
    // stone base where they fall; the two turret walks (the west one is where the walk in lands); the keep's first gallery; the turret
    // roofs and the keep's second roof; the crown at the top, which breaks off halfway through their fight (`STORM_CROWN`). Mine: every
    // number.
    name: 'The Storm Keep',
    // Dec 15, second pass (the user: "theres no gap, where could they possible fall? ... its okay if its unsymetric"): open air to fall
    // into everywhere a floor ends, as on the favourites (about 100 a side), and a breach in the outer wall left of middle to drop
    // through. The keep stands right of middle on its own base; the west turret stands back from its walk; the east gate tower is
    // smaller and lower. Mine: every number.
    spawn: [285, 650, 165, 818],
    platforms: [
      // The terrace: the top of the keep's stone base.
      { x: 430, y: 420, w: 330 },
      // The west turret's walk (the walk in lands here), out over the drop on brackets.
      { x: 100, y: 345, w: 130 },
      // The keep's gallery.
      { x: 470, y: 345, w: 250 },
      // The east gate tower's walk.
      { x: 782, y: 345, w: 80 },
      // The west turret's roof, the keep's roof, the gate tower's roof.
      { x: 118, y: 270, w: 110 },
      { x: 520, y: 270, w: 150 },
      { x: 752, y: 270, w: 96 },
      // West of the breach: what's left of the outer wall's top, and the builders' bamboo scaffold over the breach.
      { x: 210, y: 420, w: 150 },
      { x: 282, y: 345, w: 104 },
      // The crown (keep's top storey): last, it breaks (STORM_CROWN).
      { x: 548, y: 195, w: 94 },
    ],
  },
];
export const ROSE_WINDOW = MAPS.findIndex((m) => m.name === 'The Rose Window');
export const KEN_RISE = MAPS.findIndex((m) => m.name === 'Ken’s Rise');
export const BRUTE_MAP = MAPS.findIndex((m) => m.name === 'The Broken Bridge');
export const KILL_PIT = MAPS.findIndex((m) => m.name === 'The Kill Pit');
export const MOSS_HALL = MAPS.findIndex((m) => m.name === 'Bourbon’s Hall');
export const TIDE_STEPS = MAPS.findIndex((m) => m.name === 'The Tide Steps');
export const STORM_KEEP = MAPS.findIndex((m) => m.name === 'The Storm Keep');
// The Storm Keep's crown (its last floor): it breaks off once Mae and Kalpe have lost half their hearts between them (keepstorm.js).
export const STORM_CROWN = MAPS[STORM_KEEP].platforms.length - 1;
// Area 20's way in (Adrian, Nov 14): it opens on Kalpe's rig as Area 19 left it, and you walk on to the right, off his far ledge and
// along the mountain at the same height, until a last leap onto the stair head (Adrian: no stair, horizontal, a little longer; since
// Dec 15, The Storm Keep's west turret walk). One world, in the arena's numbers: the rig sits `dx` to the left of it. Mine: every number.
export const VOW_CLIMB = (() => {
  const dx = -1900;
  const dy = 0;
  const rig = MAPS.find((m) => m.name === 'The Gorge Rig').platforms.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
  // A ledge, the path, a boulder to hop up on and down off, the last ledge, then a gap that takes a double jump.
  const flights = [
    { x: -890, y: 420, w: 220 },
    { x: -600, y: 420, w: 160 },
    { x: -380, y: 360, w: 110 },
    { x: -150, y: 420, w: 110 },
  ];
  // You stand where the rig's fight leaves you: the middle of its long bridge. Of the arena's floors only the stair head is there on
  // the walk (Adrian, Nov 15): a jump can't land you on the hall's veranda or the court, so you always arrive on the stone where the
  // entrance puts you. The rest come with the fight (`useMap`). Dec 15: the arena is The Storm Keep now, and the last leap lands on
  // its west turret walk, a row up from where the stair head was (the same ledges lead there; stormkeep.js paints them in the rain).
  const head = MAPS.find((m) => m.name === 'The Storm Keep').platforms[1];
  return { dx, dy, start: { x: 480 + dx, y: 420 + dy }, fall: dy + H + 40, flights, head, platforms: [...rig, ...flights, head] };
})();
// The first five maps, the original flat PvP maps. Out of PvP since Dec 15 (below); the campaign's maps start past them.
export const PVP_MAPS = 5;
export const BELL_LOFT = MAPS.findIndex((m) => m.name === 'The Bell Loft');
// The PvP maps, for Random, the map lists and what a host may pick. Dec 15 (Adrian: "remove them all, and update the pvp maps, it should
// cover all the maps, everything, except williams and those 5 flat ones, remove all flat ones"): every arena drawn in 2.5D, by name so a
// new map can't shift them. Out: the first five (flat); Hunter's Hollow, Bourbon's Grove and The Broken Ridge (flat, and their floors are
// in PvP anyway as The Kill Pit, Bourbon's Hall and Ken's Rise); The Vow (flat); The Broken Bridge (outside its road it draws as The
// Forge); William's two (The Workbench, The Mech Bay); an event's arena (The Rose Window, Vesper's alone). Which are 2.5D is mine.
// Dec 15, later (Adrian: "remove the pvp map ... this map is for campaign only"): The Speakeasy out, The Boss's billiard room.
// Dec 15 (the user: Area 20's new keep "joins PvP once 2.5D"): The Storm Keep, its floors as they stand, the crown whole (no break,
// no strikes: those are Mae and Kalpe's fight; in PvP the storm is only weather).
export const PVP_NAMES = ['Harry’s Grotto', 'The Hush', 'The Five Eaves', 'The Gorge Rig', 'The Vault', 'Ken’s Rise', 'The Kill Pit', 'Bourbon’s Hall', 'The Bell Loft', 'The Tide Steps', 'The Storm Keep'];
export const PVP_LIST = PVP_NAMES.map((name) => MAPS.findIndex((m) => m.name === name));

// One-way platforms: you land on top and jump up through them.
// Rooms can share a server process, so whatever moves things calls useMap first, in the same breath.
export let PLATFORMS = MAPS[0].platforms;
let SPAWN_X = MAPS[0].spawn;
let DOORS = [];
// How wide the world is, where a second skill's line on the floor stops.
let MAP_W = W;
export function useMap(i) {
  PLATFORMS = MAPS[i].platforms;
  SPAWN_X = MAPS[i].spawn;
  DOORS = MAPS[i].doors ?? [];
  MAP_W = MAPS[i].w ?? W;
}
// A campaign road isn't a map: it has floors far past the arena's width, and no room ever runs on it.
export function usePlatforms(list) {
  PLATFORMS = list;
  DOORS = [];
  MAP_W = Infinity;
}

const GRAVITY = 1.6;
const LOW_GRAVITY = 0.7;
const MAX_FALL = 24;
export const MAX_RUN = 6.5;
const ACCEL_GROUND = 1.8;
const ACCEL_AIR = 1;
const GRIP_GROUND = 0.75;
const GRIP_AIR = 0.96;
const GRIP_LOW = 0.985;
const JUMP_1 = -16;
const JUMP_2 = -14;
export const KNOCK_UP = -6;
// Every push is this much stronger. One number, so it's easy to tune after playing.
const KNOCK_MORE = 1.2;
const SPEED_BOOST = 1.5;
const BLIND_SLOW = 0.75;
const GHOST_RUSH = 1.7;
const SHRINK_RUSH = 1.2;
const FREEZE_SLOW = 0.2;
const BIKE_RUSH = 1.9;
const SOFT_SLOW = 0.45;
// Area 18's trolley (Dec 7): holding it (`ct`, set by the road room) you walk it along at this pace, facing it, and can't jump, dash, cast
// or shoot. Campaign only; nothing sets `ct` in PvP. Mine.
export const CART_PACE = 0.55;
const FALL_GAP = 72;
const LIFT_PUSH = 3.2;
const LIFT_TOP = 11;
// Seedea's Bubble Lift (Dec 13): its column, from the pad up; she's let go this far below its top, with a small hop toward where she faces.
export const LIFT_H = 150;
const LIFT_END = 26;
const LAUNCH_UP = -9;
const LAUNCH_OUT = 4;
// A foe on the pad: sealed in a bubble for BUBBLE_STEPS, rising at up to BUBBLE_RISE a step and slowing, a hit's push dying off by
// BUBBLE_DRAG a step (two pistol rounds carry one off a floor), then BUBBLE_IMMUNE before the pad can take them again. All mine.
export const BUBBLE_STEPS = secs(1.4);
const BUBBLE_RISE = 2.4;
const BUBBLE_DRAG = 0.88;
const BUBBLE_IMMUNE = secs(2);
const BIKE_SPEED = 26;
const BIKE_LIFE = 26;
export const BIKE_HIT = 24;
const KNIFE_SPEED = 30;
const KNIFE_LIFE = 34;
export const KNIFE_HIT = 24;
const BLINK_GAP = 30;
const VAC_X = 10;
const VAC_Y = -12;
const VAC_PULL = 8;
export const BROLLY_TOUCH = 30;
const DOOR_REACH = 13;
// Nov 27 (Adrian): longer and farther, so shots and skills are easier to dodge: 8 steps (0.27 s, 176 px), was 5 (0.17 s, 110 px).
export const DASH_STEPS = 8;
export const DASH_SPEED = 22;
// Runes (Dec 1, Adrian's picks; campaign only, one slot): `rn` on a player, set only by campaign.js. Every number mine.
// Quickdraw: a dash refills the pistol. Heavy Round: a magazine's last round knocks this much harder. Glass: you push harder and are
// pushed further, both by this. Final Stand: on your last life the dash cools this much faster. Breaker: a dash through a foe shoves
// him this hard. Scavenger: you see where the next crate lands SCAV_WARN early, and what's in it lasts SCAV_MORE as long.
export const HEAVY_ROUND = 2;
export const GLASS = 1.4;
export const STAND_DASH = 2;
export const BREAKER_KNOCK = 22;
export const SCAV_WARN = secs(3);
export const SCAV_MORE = 1.5;
const NET_SPEED = 32;
const NET_LIFT = -1.1;
const NET_GRAVITY = 0.08;
const NET_LIFE = 28;
export const NET_RADIUS = 20;
const LOB_X = 5.5;
const LOB_Y = -8;
const LOB_GRAVITY = 0.9;
const GIFT_FUSE = 33;
export const GIFT_RADIUS = 200;
const GIFT_FORCE = 46;
const GIFT_LIFT = -2;
// Big Juno's grenades (Nov 29, Adrian: Santa's burst "but more more less"; the flashbang dropped the same day). They ride `s.gifts` with `nd`; a shot one goes off where it is, on anyone near. Numbers mine.
// Nov 29, later (Adrian): bigger, faster, harder, and yours throws you too. Numbers mine.
const NADE_FUSE = { frag: 34 };
export const NADE_RADIUS = 165;
const NADE_FORCE = 44;
const NADE_HIT_Y = 18;
const GUARD_KNOCK = 17;
export const GUARD_TOUCH = 30;
const GUARD_AGAIN = 15;
// The Bronze Guard's feel (Dec 12, Adrian's picks): the shield slams down and throws back anyone GUARD_SLAM in front; a round into its face
// glances back along its line, GLANCE_K as hard, and can hit whoever fired it; braced behind it nothing shoves him and he walks at
// GUARD_PACE. Numbers mine.
export const GUARD_SLAM = 60;
export const GLANCE_K = 0.6;
export const GUARD_PACE = 0.7;
// Dec 14 nerf (Adrian: "make it 6, six shots, 4 is damaged, 2 is broken, and 0 is gone"; "his shield is only works where he is facing,
// not all around, casting skills in front of him still immunes it"): the guard covers his front only, and GUARD_SHOTS rounds into its
// face break it. `gk` counts the shots it has taken since it went up, weighted like the mech's armour (a pistol round 1, a pellet 0.4, a
// flame lick 0.1, a beam 1). At GUARD_CRACKED left it shows damaged, at GUARD_BROKEN left broken, at none it shatters and drops. Mine,
// unseen: the timer still ends it as before, skills cast into its face are stopped and cost it nothing, and a broken shield stays off
// his back until the skill is ready again.
export const GUARD_SHOTS = 6;
export const GUARD_CRACKED = 4;
export const GUARD_BROKEN = 2;
export const guardLeft = (p) => Math.max(0, GUARD_SHOTS - (p.gk || 0));
// 0 whole, 1 damaged, 2 about to go.
export const guardStage = (p) => (guardLeft(p) <= GUARD_BROKEN + 1e-9 ? 2 : guardLeft(p) <= GUARD_CRACKED + 1e-9 ? 1 : 0);
// Whether something coming in moving along dir (its own direction of travel) meets the guard's face.
export const guardFaces = (p, dir) => p.gd > 0 && dir === -p.f;
// A round into its face wears it: a crack when it gets worse, and at none left it shatters.
function wearGuard(s, p, n) {
  if (!(p.gd > 0)) return;
  const was = guardStage(p);
  p.gk = Math.min(GUARD_SHOTS, (p.gk || 0) + n);
  const at = { id: p.id, x: p.x + p.f * 26, y: p.y - bodySize(p).h / 2, f: p.f };
  if (guardLeft(p) <= 1e-9) {
    p.gk = GUARD_SHOTS;
    p.gd = 0;
    s.fx.push({ k: 'guardbreak', ...at });
  } else if (guardStage(p) !== was) s.fx.push({ k: 'guardcrack', ...at, st: guardStage(p) });
}
const BLOCK_FX_GAP = 6;
const CLONE_THINK = 12;
const CLONE_FIRE = 18;
const CLONE_KNOCK = 0.25;
// The Illusionist's revamp (Dec 14, Adrian's picks 1 to 3 of my pitch: "1 to 3, build branch, upgrade sfx and visual effects"):
// the cast shuffles him and both copies up to SHUFFLE_GAP either side along his floor, so nobody can tell which one is real (`shf`
// tells the client not to slide him there); a copy takes CLONE_HP shots' worth, weighted like the guard's (a pistol round 1, a pellet
// 0.4), and the first is shoved like a real hit; shot or struck down it bursts in mirror shards that dazzle any enemy within
// SHARD_REACH for DAZZLE_STEPS (`dz`: a white glare on their screen; a dazzled bot holds its fire). Bots chase one of the three at
// random (bot.js). Numbers mine, unseen.
export const SHUFFLE_GAP = 90;
export const CLONE_HP = 2;
export const SHARD_REACH = 80;
export const DAZZLE_STEPS = secs(1.2);
export const SHUFFLE_SW = 3;
// A copy's knock eases off like a body's on the ground.
const CLONE_KB_DRAG = 0.8;
const TRAP_SLOW = 0.35;
const TRAP_JUMP = 0.75;
export const TRAP_REACH = 55;
const HOOK_SPEED = 48;
const HOOK_LIFE = 22;
export const HOOK_HIT = 22;
export const HOOK_PULL = 8;
const HOOK_BEHIND = 34;
const DOG_SPEED = 7;
const DOG_W = 34;
const DOG_H = 24;
export const DOG_REACH = 26;
const DOG_BITE_GAP = secs(1.5);
const DOG_KNOCK = 17;
const WALL_GAP = 44;
const STORM_SPEED = 4;
export const STORM_LIFE = secs(4);
export const STORM_RADIUS = 70;
const STORM_KNOCK = 14;
const STORM_AGAIN = 20;
const ZIP_SPEED = 44;
const ZIP_GAP = 28;
const ZIP_LIMIT = 30;
const ZIP_SLOW = secs(1);
const LAST_HIT = secs(5);
const LAND_DUST = 8;
// How fast the last landing came down, for its event (act runs right after movePlayer).
let landFall = 0;
const SLIDE_STEPS = 14;
const GRIP_SLIDE = 0.93;
export const ROCKET_RADIUS = 230;
const WAVE_SPEED = 13;
export const WAVE_LIFE = 60;
export const WAVE_HEIGHT = 220;
export const METEOR_RADIUS = 11;
const METEOR_KNOCK = 22;
export const RESPAWN_SAFE = 45;
// Out of reach after a respawn (not a dash, Mae's glide or a hidden foe's 1e9): the client draws the ward, shots off it ping.
export const warded = (p) => p.i > 2 && p.i <= RESPAWN_SAFE && !(p.ds > 0) && !p.gl;
export const END_HOLD = secs(7);
export const OUT_MARGIN = 160;

// Everything that counts down on its own. n and st have their own rules below.
const TIMERS = ['bi', 'cd', 'cd2', 'bgc', 'bgt', 'adr', 'sp', 'sm', 'bl', 'shT', 'hv', 'rb', 'gb', 'gi', 'lg', 'i', 'c', 'sl', 'dc', 'gd', 'tr', 'hk', 'ck', 'iv', 'lt', 'zp', 'sk', 'sc', 'gh', 'fz', 'jw', 'bk', 'mr', 'ss', 'ls', 'lu', 'dr', 'ub', 'fk', 'vr', 'dz', 'shf', ...SECOND_TIMERS];

// The body walls and floors see, and everything that touches you that isn't gunfire.
export function bodySize(p) {
  if (p.mech) return { w: PW * MECH_K, h: PH * MECH_K };
  // Vesper (the event): twice a hero, a 48 by 72 box.
  if (p.vq) return { w: PW * VESPER_K, h: PH * VESPER_K };
  if (p.br) return { w: PW * BRUTE_K, h: PH * BRUTE_K };
  if (p.sm > 0) return { w: 14, h: 16 };
  if (p.gi > 0) return { w: PW * 2, h: PH * 2 };
  return { w: PW, h: PH };
}

export const muzzleY = (p) => p.y - (p.mech ? MECH_GUN_Y : p.gi > 0 ? 30 : p.br ? 25 : p.sm > 0 ? 8 : 18);
const overlaps = (p, x, y, r) => {
  const { w, h } = bodySize(p);
  return Math.abs(x - p.x) < w / 2 + r && y > p.y - h - r && y < p.y + r;
};
// Gunfire hits the body as drawn, head and hat (about 56 tall), not the short box. The Mech has its own art, and shrunk stays under same-floor fire.
const HIT_H = 56;
export const hitH = (p) => bodySize(p).h * (p.mech || p.vq || p.sm > 0 ? 1 : HIT_H / PH);
const inLine = (p, y) => y > p.y - hitH(p) && y < p.y;
// Kalpe out of sight in his kit (`hid`) is out of play.
const hittable = (s) => s.players.filter((p) => p.hero !== null && p.lives > 0 && !p.hid);
const wallAt = (s, x, y, r = 0) => s.walls.find((w) => !w.foe && !w.you && Math.abs(x - w.x) < WALL_W / 2 + r && y > w.y - wallH(w) - r && y < w.y + r);
const cloneAt = (s, owner, x, y, r) => s.clones.find((c) => c.o !== owner && Math.abs(x - c.x) < PW / 2 + r && y > c.y - PH - r && y < c.y + r);
const screenAt = (s, x, y, r = 0) => s.screens.find((c) => c.hp > 0 && Math.abs(x - c.x) < SCREEN_W / 2 + r && y > c.y - SCREEN_H - r && y < c.y + r);
export const inFall = (falls, x, half = PW / 2) => falls.some((f) => Math.abs(x - f.x) < FALL_W / 2 + half + FALL_NEAR);

// Anything flying in a line stops at a wall, a waterfall or a paper screen. A screen loses one shot's worth doing it.
function stopAt(s, x, y, r = 6) {
  if (wallAt(s, x, y, r)) return true;
  const screen = screenAt(s, x, y, r);
  if (screen) screen.hp--;
  return !!screen;
}

// Two gear slots (Adrian, Nov 8): your hero's own skill on K (`hero`, `cd`), one other hero's gear on L (`h2`, `cd2`).
// A skill sits in one slot at most, so its state (st, bk, mr, ub...) still belongs to just one press.
// `h1`: the campaign lets K hold other gear too (Adrian, Nov 8) while you still look like the Sniper. Unset, K is your hero's own.
export const gearOf = (p, slot) => (slot ? p.h2 : (p.h1 ?? p.hero));
export const hasGear = (p, kind) => gearOf(p, 0) === kind || p.h2 === kind;
const coolOf = (p, kind) => (gearOf(p, 0) !== kind && p.h2 === kind ? 'cd2' : 'cd');
// Borrowed gear (Dec 14): `bgw` 1 held, 2 used; `bgo` your own L, `bgc` its wait running on underneath, `bgt` time left to use it.
export function borrowGear(p, kind = null) {
  if (!p.bgw) Object.assign(p, { bgo: p.h2 ?? null, bgc: p.cd2 ?? 0 });
  const own = gearOf(p, 0);
  const pool = [...Array(HERO_COUNT).keys()].filter((k) => k !== own && k !== p.bgo && k !== p.h2);
  const pick = kind ?? pool[Math.floor(Math.random() * pool.length)];
  Object.assign(p, { h2: pick, cd2: 0, bgw: 1, bgt: BORROW_STEPS });
}
// The borrowed gears with a second press: the log, the bike, the mark, the umbrella. Yours comes back once that's over.
const SECOND = { [NINJA]: 'st', [CASSIO]: 'bk', [DEXTAR]: 'mr', [MAE]: 'ub' };
export function giveBack(p) {
  Object.assign(p, { h2: p.bgo, cd2: p.bgc ?? 0, bgw: 0, bgt: 0, bgo: null, bgc: 0 });
}
// Dec 16 (Adrian): in PvP, L is your hero's own second skill, whatever was asked for (`secondOf`). The campaign sets its own L.
export const randomGear = (hero) => secondOf(hero);

// Everyone respawns this high and falls in.
export const SPAWN_Y = 100;
export function spawn(p) {
  // Losing a decoy with a life still starts its cooldown.
  if (p.st > 0) p[coolOf(p, NINJA)] = skillCd(p, NINJA);
  if (p.bgw) giveBack(p);
  Object.assign(p, {
    x: SPAWN_X[p.id],
    y: SPAWN_Y,
    vx: 0,
    vy: 0,
    g: false,
    j: 1,
    c: 0,
    i: RESPAWN_SAFE,
    gun: PISTOL,
    ammo: 0,
    pm: GUNS[PISTOL].mag,
    pr: 0,
    n: 0,
    st: 0,
    sp: 0,
    sm: 0,
    ds: 0,
    dc: 0,
    gd: 0,
    gk: 0,
    tr: 0,
    hk: 0,
    ck: 0,
    lb: -99,
    iv: 0,
    eb: 0,
    vb: 0,
    vr: 0,
    fk: 0,
    zp: 0,
    lh: null,
    lt: 0,
    bl: 0,
    sh: 0,
    shT: 0,
    hv: 0,
    rb: 0,
    gb: 0,
    gi: 0,
    sl: 0,
    sk: 0,
    sc: 0,
    gh: 0,
    fz: 0,
    bb: 0,
    bi: 0,
    jw: 0,
    bk: 0,
    mk: -1,
    mr: 0,
    ss: 0,
    ls: 0,
    lu: 0,
    dr: 0,
    ub: 0,
    sw: 0,
    thru: 0,
    ...SECOND_CLEAR,
  });
}

export function clearWorld(s) {
  Object.assign(s, { bullets: [], nets: [], gifts: [], waves: [], crates: [], rocks: [], clones: [], traps: [], hooks: [], dogs: [], walls: [], storms: [], zips: [], falls: [], bikes: [], knives: [], vacs: [], brollies: [], turrets: [], lasers: [], slides: [], boulders: [], bignets: [], bears: [], snares: [], drives: [], sinks: [], lashes: [], littles: [], floods: [], guards: [], boats: null, hang: null, swings: [], gills: [], lurks: [], veils: [], snuffs: [], procs: [], lanterns: [], fires: [], twirls: [], glides: [], soars: [], fans: [], kalpe: [], sprays: [], unders: [], blows: [], breaks: [], tosses: [], parasols: [], lines: [], darks: [], yanks: [], tide: null, screens: (MAPS[s.map].screens ?? []).map((c) => ({ ...c, hp: SCREEN_HP, t: 0 })), meteors: 0 });
}

export function newGame() {
  const s = { tick: 0, players: [], fx: [], nextId: 0, over: 0, win: null, pick: PICK_STEPS, round: 0, drop: FIRST_DROP, map: 0, choice: null, host: null };
  clearWorld(s);
  return s;
}

export function startPick(s) {
  Object.assign(s, { pick: PICK_STEPS, over: 0, win: null });
  clearWorld(s);
  for (const p of s.players) {
    p.ready = false;
    if (p.bgw) giveBack(p);
  }
}

export function startRound(s) {
  // Random unless the host picked a map.
  const map = s.choice ?? PVP_LIST[Math.floor(Math.random() * PVP_LIST.length)];
  Object.assign(s, { pick: 0, over: 0, win: null, round: 0, drop: FIRST_DROP, map });
  useMap(map);
  clearWorld(s);
  for (const p of s.players) {
    Object.assign(p, { kos: 0, hits: 0, falls: 0 });
    // Whoever ran out the clock without ever picking gets a hero anyway, so one player can't stall a room.
    if (p.hero === null) {
      p.hero = (s.tick + p.id) % HERO_COUNT;
      p.h2 = randomGear(p.hero);
    }
    // `s.lives`: a same-screen match's own count (Dec 13, local.js); rooms and practice leave it unset.
    p.lives = s.lives ?? LIVES;
    p.ready = false;
    p.st = 0;
    p.lg = 0;
    spawn(p);
    p.cd = p.cd2 = 0;
  }
}

export function addPlayer(s, id) {
  useMap(s.map);
  s.host ??= id;
  const p = { id, f: id % 2 ? -1 : 1, b: 0, lives: s.lives ?? LIVES, wins: 0, hero: null, h2: null, ready: false, cd: 0, cd2: 0, st: 0, sx: 0, sy: 0, lg: 0, kos: 0, hits: 0, falls: 0 };
  spawn(p);
  s.players.push(p);
  // A second player arriving turns solo practice into a real round.
  if (s.players.length === 2) startPick(s);
  return p;
}

function clearMarks(s, id) {
  for (const o of s.players) {
    if (o.mk === id) Object.assign(o, { mk: -1, mr: 0 });
  }
}

export function removePlayer(s, id) {
  useMap(s.map);
  s.players = s.players.filter((p) => p.id !== id);
  clearMarks(s, id);
  // The host's power passes on when they leave.
  if (s.host === id) s.host = s.players.length ? Math.min(...s.players.map((p) => p.id)) : null;
  if (s.players.length === 1 && s.pick === 0) {
    if (s.players[0].hero === null) startPick(s);
    else startRound(s);
  }
}

// Heroes change only on the pick screen, except that practising alone may switch any time
// and someone who joined mid-round picks once to enter it.
// `h2` (Dec 16): ignored. L is always the hero's own second skill now.
export function setHero(s, id, hero) {
  useMap(s.map);
  const p = s.players.find((pl) => pl.id === id);
  if (!p || !Number.isInteger(hero) || hero < 0 || hero >= HERO_COUNT) return;
  const gear = secondOf(hero);
  if (p.bgw) giveBack(p);
  if (s.pick > 0) {
    p.hero = hero;
    p.h2 = gear;
    p.ready = true;
  } else if (s.players.length < 2 || p.hero === null) {
    p.hero = hero;
    p.h2 = gear;
    p.st = 0;
    spawn(p);
    p.cd = p.cd2 = 0;
  }
}

// Where a wall (or Seedea's pad) would stand: in front of you on your own floor, or failing that the first floor below. None: nowhere.
// Dec 16 fix: on the ground it stood at your height whatever was under it, so off a ledge it stood over open air (1456 of 6820 test
// casts on Bourbon's wall, 2710 on Seedea's pad, on all 11 PvP maps).
function wallSpot(p, gap = WALL_GAP) {
  const x = p.x + p.f * gap;
  if (p.g && floorAt(x, p.y)) return { x, y: p.y };
  const floors = PLATFORMS.filter((pl) => x > pl.x && x < pl.x + pl.w && yOn(pl, x) > p.y + (p.g ? 0.5 : 0));
  return floors.length ? { x, y: Math.min(...floors.map((pl) => yOn(pl, x))) } : null;
}

// Only the host chooses, and null means random. Alone in a room, it takes effect straight away.
export function chooseMap(s, id, map) {
  // Dec 15: only a PvP map (Nov 29 to Dec 14 it was any map but an event's). Practice's ?map=N sets `choice` itself, so it still reaches any.
  if (id !== s.host || !(map === null || PVP_LIST.includes(map))) return;
  s.choice = map;
  if (map !== null && s.pick > 0) s.map = map;
  if (s.players.length === 1 && s.pick === 0 && s.players[0].hero !== null) startRound(s);
}

// `slot` 0 is K (your hero's own gear), 1 is L. `kind` is whose skill that slot holds.
function useSkill(p, slot, walls = []) {
  const kind = gearOf(p, slot);
  const cd = slot ? 'cd2' : 'cd';
  if (kind === null || kind === undefined) return 0;
  // Cassio's roar: no skills at all for a moment.
  if (p.ns > 0) return 0;
  // Which skill a CAST was, since several share the bit.
  p.cs = kind;
  if (kind === NINJA && p.st > 0) {
    // Only from inside the log's reach (Adrian, Nov 13, same as Mae's umbrella). Out of it, the press does nothing.
    if (Math.hypot(p.x - p.sx, p.y - p.sy) > tune(p, NINJA, 'reach')) return 0;
    // Swapping places with the decoy also breaks a net, and leaves 3 shurikens in hand.
    Object.assign(p, { x: p.sx, y: p.sy, vx: 0, vy: 0, n: 0, jw: 0, st: 0, [cd]: skillCd(p, NINJA), gun: SHURIKEN, ammo: GUNS[SHURIKEN].ammo, c: 0 });
    return DID.TELEPORT;
  }
  // A second press while the bike or the mark is live doesn't wait for the cooldown.
  if (kind === CASSIO && p.bk > 0) {
    p.bk = 0;
    return DID.CAST;
  }
  if (kind === DEXTAR && p.mr > 0) {
    p.mr = 0;
    return DID.CAST;
  }
  if (kind === MAE && p.ub > 0) return DID.CAST;
  if (p[cd] > 0) return 0;
  if (kind === NINJA) {
    Object.assign(p, { sx: p.x, sy: p.y, st: Math.round(secs(tune(p, NINJA, 'log'))) });
    return DID.DECOY;
  }
  // No floor to stand it on means no wall, and the cooldown isn't spent. Seedea's pad the same (Dec 16 fix: it spent it, and no pad).
  const spot = (kind === BOURBON && wallSpot(p)) || (kind === SEEDEA && wallSpot(p, FALL_GAP));
  if ((kind === BOURBON || kind === SEEDEA) && !spot) return 0;
  if (kind === SEEDEA) [p.lx, p.ly] = [spot.x, spot.y];
  if (isSecond(kind)) {
    if (!secondReady(p, kind, walls)) return 0;
    p[cd] = skillCd(p, kind);
    return DID.CAST;
  }
  p[cd] = p.tough && kind === BOURBON ? TOUGH_WALL_CD : skillCd(p, kind);
  // Only your own hero's skill changes your picture.
  if (kind === p.hero) p.sk = kind === RIME ? tuneSteps(p, RIME, 'time') : SKIN_STEPS;
  if (kind === SNIPER) {
    p.sc = SCOPE_STEPS;
    // A refill, not an extra clip: unfired bullets don't stack. It replaces any gun you were holding.
    p.gun = SNIPER_GUN;
    p.ammo = tune(p, SNIPER, 'ammo');
    return DID.EQUIP;
  }
  if (kind === TRAPPER) return DID.NET;
  if (kind === SEEDEA || kind === VI || kind === MAE || kind === MAFIA) return DID.CAST;
  if (kind === CASSIO) {
    p.bk = tuneSteps(p, CASSIO, 'time');
    return DID.CAST;
  }
  if (kind === DEXTAR) {
    p.mk = -1;
    return DID.CAST;
  }
  if (kind === SPRINTER) {
    p.sp = tuneSteps(p, SPRINTER, 'time');
    // A short-lived sidearm too. Like the sniper's rifle, it replaces whatever you were holding.
    p.gun = ARC;
    p.ammo = tune(p, SPRINTER, 'shots');
    p.c = 0;
    return DID.SPEED;
  }
  if (kind === SHIFTER) {
    p.sm = tuneSteps(p, SHIFTER, 'time');
    return DID.SHRINK;
  }
  if (kind === SANTA) return DID.GIFT;
  if (kind === DUSK) return DID.WAVE;
  if (kind === AQUILLES) {
    p.gd = tuneSteps(p, AQUILLES, 'time');
    p.gk = 0;
    return DID.GUARD;
  }
  if (kind === ILLUSIONIST) return DID.CLONES;
  if (kind === POACHER) return DID.TRAP;
  if (kind === ANGLER) return DID.HOOK;
  if (kind === HANDLER) return DID.DOG;
  if (kind === RIME) return DID.STORM;
  if (kind === TETHER) {
    p.zp = ZIP_LIMIT;
    return DID.ZIP;
  }
  if (kind === SHADE) {
    Object.assign(p, { iv: VANISH_STEPS, vb: tune(p, SHADE, 'bolts'), vr: 0, fk: 0 });
    return DID.VANISH;
  }
  p.wx = spot.x;
  p.wy = spot.y;
  return DID.WALL;
}

// Seedea's Bubble Lift (Dec 13, Adrian: a bubble elevator set on a floor like Bourbon's wall; "basically Ken's net but floating"). The
// lifts ride `falls` (the old Rising Tide's list), so movePlayer, the snapshot and prediction carry them as before. Its owner rides the
// column up LIFT_H and is let go near its top; anyone else whose feet touch the pad is sealed in a bubble (`bb`, movePlayer floats it).
// Goes after gravity and before the body moves.
function ride(b, half, falls) {
  if (!falls.length || b.bb > 0) return;
  const f = falls.find((f) => Math.abs(b.x - f.x) < FALL_W / 2 + half && b.y <= f.y + 1 && b.y > f.y - LIFT_H);
  if (!f) return;
  if (b.id !== f.o) {
    // Only feet on the pad, nobody passing through (a dash, respawn safety), and not again straight after a pop.
    if (b.bi > 0 || b.i > 0 || b.y < f.y - 6) return;
    Object.assign(b, { bb: f.bh ?? BUBBLE_STEPS, x: f.x, vx: 0, vy: -BUBBLE_RISE, g: false, ds: 0, n: 0 });
    return;
  }
  if (b.lu > 0) return;
  if (b.y < f.y - LIFT_H + LIFT_END) {
    b.vy = LAUNCH_UP;
    b.vx = b.f * LAUNCH_OUT;
    b.lu = LAUNCH_LOCK;
    // A jump to steer with on the way down.
    b.j = Math.max(b.j ?? 0, 1);
  } else if (b.vy > -LIFT_TOP) {
    b.vy = Math.max(b.vy - LIFT_PUSH, -LIFT_TOP);
  }
}

// One step for anything with feet. Walls are the arena's only solid thing: blocked from the sides and below, walkable on top.
// Ramps (Area 5, Larchfall, Nov 21, Adrian: walk up the banks, don't jump them): a floor with `ramp` set runs from `y` at its left end to
// `y + ramp` at its right. You keep to it walking up or down (within RAMP_SNAP a step), land on it from above, and step off its ends
// onto the floors it meets. Only floors marked `ramp` do any of this, so every other map moves as it always did.
const RAMP_SNAP = 14;
const ROOF_T = 8;
export const rampY = (pl, x) => pl.y + pl.ramp * Math.max(0, Math.min(1, (x - pl.x) / pl.w));
function moveBody(b, half, h, walls, dropping, freeDrop = false) {
  const oldX = b.x;
  const oldY = b.y;
  const ground = b.g;
  const onRamp = b.rp;
  b.rp = false;
  const reach = half + WALL_W / 2;
  b.x += b.vx;
  for (const w of walls) {
    // A door that only opens outward (Area 1's train, Nov 28): `out` is the way it lets you through; it stops only the other way.
    if (w.out && Math.sign(b.x - oldX) === w.out) continue;
    // A `foe` wall stops only the campaign's men (`kind`): Area 1's train, so a man shot off the crates can't land on the next roof (Adrian, Nov 28).
    if (w.foe && !b.kind) continue;
    // A `you` wall stops only you, never his men or shots (Area 1's room front doors, Dec 15).
    if (w.you && b.kind) continue;
    // An `on` wall stands on a floor at that height: it never stops anyone whose feet are below it (Area 1's drain, Dec 12).
    if (w.on && oldY > w.on) continue;
    // The whole path counts, so a huge hit can't throw someone through a wall.
    if (oldY > w.y - wallH(w) && oldY - h < w.y && Math.min(oldX, b.x) < w.x + reach && Math.max(oldX, b.x) > w.x - reach) {
      b.x = w.x + (oldX < w.x ? -reach : reach);
      b.vx = 0;
    }
  }
  b.y += b.vy;
  b.g = false;
  // A `roof` floor (Area 17's gate, Dec 15, Adrian) stops a head coming up from under it, ROOF_T under its top (the roof's thickness).
  // Only with your middle under it, so a jump from beside its edge still carries you up past it and onto it.
  if (b.vy < 0) {
    for (const pl of PLATFORMS) {
      if (!pl.roof || b.x <= pl.x || b.x >= pl.x + pl.w) continue;
      const under = pl.y + ROOF_T;
      if (oldY - h >= under && b.y - h < under) {
        b.y = under + h;
        b.vy = 0;
      }
    }
  }
  // `thru`: a man shot off for good falls past every floor (Area 7's swingman, Adrian, Nov 30: no landing on the ground under him).
  if (b.vy >= 0 && !b.thru) {
    for (const pl of PLATFORMS) {
      if (pl.ramp) continue;
      if (oldY <= pl.y && b.y >= pl.y && b.x + half > pl.x && b.x - half < pl.x + pl.w) {
        // The mech stands only on the bay floor (`big`, Dec 7): everything over it is yours.
        if (b.mech && !pl.big) continue;
        // An `ease` floor (Lantern Row's street, Dec 17: walk its stairs and bridges, no hop) hands you to a ramp under your middle that's
        // higher than it, or that you've walked onto past its end, so a slope meets it with no pop either way.
        if (pl.ease && PLATFORMS.some((o) => o.ramp && b.x >= o.x && b.x <= o.x + o.w && (rampY(o, b.x) < pl.y || b.x < pl.x || b.x > pl.x + pl.w))) continue;
        // Down drops through a platform only if there's another one under it, never into the lava. A free platform also takes a fresh press while standing on it, so holding Down from higher up still stops here.
        // A ramp counts as under you only once you're over it, so you land on it (Larchfall's switchback landing).
        const under = (o) => (o.ramp ? b.x >= o.x && b.x <= o.x + o.w && rampY(o, b.x) > pl.y : o.y > pl.y && b.x + half > o.x && b.x - half < o.x + o.w);
        // A `solid` floor never lets you through (Area 1's tower roof: the hoist is the way down).
        if (dropping && !pl.solid && (PLATFORMS.some(under) || (freeDrop && pl.free && oldY === pl.y))) continue;
        b.y = pl.y;
        b.vy = 0;
        b.g = true;
        break;
      }
    }
    if (!b.g) {
      // Where two ramps meet (Larchfall's switchback, Nov 23), walking keeps to the upper one and Down takes the lower.
      let best = null;
      for (const pl of PLATFORMS) {
        if (!pl.ramp || b.x < pl.x || b.x > pl.x + pl.w) continue;
        const sy = rampY(pl, b.x);
        // A dash keeps you level at 3x a run, so uphill it puts you well inside the slope (Larchfall's tavern floor, Nov 23: you fell
        // through it). The reach grows with the slope across your half-width (a flat floor holds you till you're past its edge) and this step.
        const reach = RAMP_SNAP + (half + Math.abs(b.x - oldX)) * Math.abs(pl.ramp / pl.w);
        if ((oldY <= rampY(pl, oldX) + 0.5 && b.y >= sy) || (ground && Math.abs(b.y - sy) <= reach)) {
          if (best == null || (dropping ? sy > best : sy < best)) best = sy;
        }
      }
      if (best != null) Object.assign(b, { y: best, vy: 0, g: true, rp: true });
    }
    // Off a ramp's end onto the floor it meets.
    if (!b.g && onRamp) {
      for (const pl of PLATFORMS) {
        // A dash off a ramp's top end can leave you that step's run under the floor (no ramp here is steeper than 1 in 1).
        if (pl.ramp || b.x + half <= pl.x || b.x - half >= pl.x + pl.w || Math.abs(b.y - pl.y) > RAMP_SNAP + Math.abs(b.x - oldX)) continue;
        Object.assign(b, { y: pl.y, vy: 0, g: true });
        break;
      }
    }
  }
  for (const w of walls) {
    // A one-way door has no top to land on and nothing to bump your head on.
    // Nor does a `foe` wall or a roof `rail` (Area 1's train): nothing stands on them.
    if (w.out || w.foe || w.rail || (w.on && oldY > w.on) || Math.abs(b.x - w.x) >= reach) continue;
    const top = w.y - wallH(w);
    if (b.vy >= 0 && oldY <= top && b.y >= top) {
      b.y = top;
      b.vy = 0;
      b.g = true;
    } else if (b.vy < 0 && oldY - h >= w.y && b.y - h < w.y) {
      b.y = w.y + h;
      b.vy = 0;
    }
  }
}

// Moves one player one step. Returns the DID bits for what they did. The browser passes the walls and waterfalls from its latest snapshot.
export function movePlayer(p, keys, walls = [], falls = []) {
  let did = 0;
  for (const k of TIMERS) if (p[k] > 0) p[k]--;
  // The pistol's reload: `pr` steps left, then a full magazine (`pm`).
  if (p.pr > 0 && --p.pr === 0) p.pm = GUNS[PISTOL].mag;
  // Seedea's bubble pops: a moment before her pad can take you again.
  if (p.bb > 0 && --p.bb === 0) p.bi = BUBBLE_IMMUNE;
  // Mid-zip the server flies you along the line, and nothing else happens.
  if (p.zp > 0) {
    p.vx = p.vy = 0;
    p.b = keys;
    return did;
  }
  if (p.sh > 0 && !p.shT) p.sh = 0;
  // A flicker is over: Shade fades back for whatever hiding time is left.
  if (p.vr > 0 && p.fk === 0) {
    p.iv = p.vr;
    p.vr = 0;
  }
  if (p.st > 0 && --p.st === 0) {
    p[coolOf(p, NINJA)] = skillCd(p, NINJA);
    did |= DID.FADE;
  }
  // Mae's speed only starts once the spin is over, so she gets all of it.
  if (p.sw > 0 && --p.sw === 0) p.sp = RUSH_STEPS;
  // Borrowed gear: unused when its time is up, or used and its second press (log, bike, mark, umbrella) over: your own L back.
  if (p.bgw && !(p.bgw === 2 ? p[SECOND[p.h2]] > 0 : p.bgt > 0)) giveBack(p);

  // Vi's Mind Flip swaps your left and right; Seedea's song walks you to her (a dash breaks it, below).
  const pressed = ((keys & KEY.RIGHT ? 1 : 0) - (keys & KEY.LEFT ? 1 : 0)) * (p.mf > 0 ? -1 : 1);
  const wanted = p.sg > 0 && Math.abs(p.sgx - p.x) > 10 ? Math.sign(p.sgx - p.x) : p.sg > 0 ? 0 : pressed;
  const towing = p.ct > 0;
  // Off the floor, a slide is a fall like any other, and the ink lets her go.
  if (!p.g) p.sd = p.ik = 0;
  // In a net you can still turn to aim, but your feet don't work. On the trolley you keep facing it, pulling it walking backwards.
  if (wanted && !towing) p.f = wanted;
  // Area 1's rope (Nov 16): the road room hangs you on it and moves you. You can turn and shoot, nothing else.
  if (p.ro) {
    p.vx = p.vy = 0;
    p.g = false;
    return did | trigger(p, keys, false);
  }
  // Hooked, Mae mid-spin or in Seedea's bubble: you can't do anything at all until it ends, but hits still land.
  const stunned = p.hk > 0 || p.sw > 0 || p.bb > 0;
  // A second skill that holds you (Dec 16): a crate, the ink, the slide, the parry. No steering, jumping, dashing or other skills.
  const held = p.pd > 0 || p.ik > 0 || p.sd > 0 || p.py > 0;
  // The mech's skill is Greg in the basket, and its fight room drops his turrets itself.
  if (!stunned && !held && !p.mech && !towing) {
    if (keys & KEY.SKILL && !(p.b & KEY.SKILL)) did |= useSkill(p, 0, walls);
    // Two casts can't share one step (one `cs`), so an L press on the very step K cast is dropped.
    if (keys & KEY.SKILL2 && !(p.b & KEY.SKILL2) && !(did & DID.CAST)) {
      const used = useSkill(p, 1, walls);
      if (used && p.bgw === 1) p.bgw = 2;
      did |= used;
    }
  }

  const netted = p.n > 0 || p.jw > 0 || stunned || held;
  if (p.n > 0) p.n--;
  const dir = netted ? 0 : wanted;
  const pace = (p.cq > 0 ? CALTROP_PACE : 1) * (p.sp > 0 ? SPEED_BOOST : 1) * (p.gh > 0 ? GHOST_RUSH : 1) * (p.sm > 0 ? SHRINK_RUSH : 1) * (p.bl > 0 ? BLIND_SLOW : 1) * (p.tr > 0 ? TRAP_SLOW : 1) * (p.fz > 0 ? FREEZE_SLOW : 1) * (p.bk > 0 ? BIKE_RUSH : 1) * (p.ss > 0 ? SOFT_SLOW : 1) * (p.ls > 0 ? LIGHT_SLOW : 1) * (p.mech ? MECH_PACE : 1) * (towing ? CART_PACE : 1) * (p.gd > 0 ? GUARD_PACE : 1);
  const top = MAX_RUN * pace;
  // Everyone's dash. It wipes out any knockback you're carrying, but it can't break a net.
  // While it lasts, everything passes through you: shots, nets, hooks, traps, blasts (Adrian, Nov 6). Respawn safety (`i`) already does exactly that.
  if (!netted && !p.mech && !towing && keys & KEY.DASH && !(p.b & KEY.DASH) && p.dc === 0 && !(p.nd > 0)) {
    p.sg = 0;
    p.ds = DASH_STEPS;
    p.i = Math.max(p.i, DASH_STEPS);
    p.dc = p.adr > 0 ? DASH_STEPS + 1 : p.rn === 'stand' && p.lives === 1 ? Math.round(DASH_CD / STAND_DASH) : DASH_CD;
    if (p.rn === 'quickdraw') {
      p.pm = GUNS[PISTOL].mag;
      p.pr = 0;
    }
    // Breaker: who this dash has already shoved.
    if (p.rn === 'breaker') p.bh = [];
    did |= DID.DASH;
  }
  if (p.ds > 0) {
    p.ds--;
    p.vx = p.f * DASH_SPEED;
    p.vy = 0;
    if (p.ds === 0) p.vx = p.f * MAX_RUN;
  } else if (p.sd > 0) {
    // Sprinter's slide: straight on along the floor, slowing.
    p.vx = p.f * SLIDE2_V * (0.45 + (0.55 * p.sd) / SLIDE2_STEPS);
    p.vy = Math.min(p.vy + GRAVITY, MAX_FALL);
  } else if (p.ik > 0) {
    // Dusk's ink: down for INK_SINK, sliding, up for the last INK_SINK. It stops at the floor's end rather than go off it.
    const going = p.ik > INK_SINK && p.ik <= INK2_STEPS - INK_SINK;
    p.vx = going ? p.f * INK2_V : 0;
    if (going && !floorAt(p.x + p.f * (INK2_V + PW / 2), p.y)) p.vx = 0;
    p.vy = Math.min(p.vy + GRAVITY, MAX_FALL);
  } else if (p.bb > 0) {
    // In the bubble: no gravity, it drifts up and slows as it nears its pop, and a hit's push carries it, dying off.
    p.vx *= BUBBLE_DRAG;
    p.vy += (-BUBBLE_RISE * (0.2 + 0.8 * Math.min(1, p.bb / BUBBLE_STEPS)) - p.vy) * 0.25;
  } else {
    // Under top speed you steer freely; above it (knockback) only friction slows you, so hits carry.
    if (dir && p.vx * dir < top) p.vx = Math.min(p.vx * dir + (p.g ? ACCEL_GROUND * (p.ic > 0 ? ICE_GRIP : 1) : ACCEL_AIR) * pace, top) * dir;
    if (!dir || Math.abs(p.vx) > top) p.vx *= p.g ? (p.sl > 0 ? GRIP_SLIDE : GRIP_GROUND) : p.lg > 0 ? GRIP_LOW : GRIP_AIR;
    p.vy = Math.min(p.vy + (p.lg > 0 ? LOW_GRAVITY : GRAVITY), MAX_FALL);
  }

  // The mech has one hop, and it's also the Ground Slam.
  // `oj`: Area 15's masked men get one jump too (Adrian: they can't double jump).
  const jumps = p.mech || p.oj ? 1 : p.rb > 0 ? 3 : 2;
  if (p.j > jumps) p.j = jumps;
  if (!netted && !towing && keys & KEY.JUMP && !(p.b & KEY.JUMP) && p.j > 0) {
    did |= p.j === jumps ? DID.JUMP : DID.JUMP2;
    p.vy = (p.j === jumps ? JUMP_1 : JUMP_2) * (p.tr > 0 || p.fz > 0 || p.ss > 0 ? TRAP_JUMP : 1);
    p.j--;
    p.g = false;
  }

  const dropping = !netted && keys & KEY.DOWN;
  const size = bodySize(p);
  ride(p, size.w / 2, falls);
  const falling = p.vy;
  moveBody(p, size.w / 2, size.h, walls, dropping, !(p.b & KEY.DOWN));
  // Only walking in goes through a door, so standing in one or being shoved into it doesn't. Walking in from the side you came out of is what the lock is for.
  if (dir && p.g && !p.dr && DOORS.length) {
    const at = DOORS.findIndex((d) => d.y === p.y && Math.abs(d.x - p.x) < DOOR_REACH);
    if (at >= 0) Object.assign(p, { x: DOORS[1 - at].x, y: DOORS[1 - at].y, dr: DOOR_LOCK });
  }
  if (p.g) p.j = jumps;
  if (p.g && falling > LAND_DUST) {
    did |= DID.LAND;
    landFall = falling;
  }
  // Walking off a ledge spends the ground jump. A one-jump man keeps his: it's the one that saves him after a shove.
  if (!p.g && p.j === jumps && !p.oj) p.j = jumps - 1;
  // Wrapped in ribbon, a crate, in the ink or sliding: no shooting.
  return did | trigger(p, keys, stunned || towing || held || p.rw > 0);
}

// The trigger: a shot whenever the gun is ready and J is held. Remembers the keys for next step's presses.
function trigger(p, keys, stunned) {
  let did = 0;
  p.b = keys;
  if (!stunned && keys & KEY.SHOOT && p.c === 0) {
    const gun = p.gun;
    const snuff = p.iv > 0 || p.vr > 0;
    // The pistol's magazine: empty, the trigger does nothing until the reload is done. A snuff bolt isn't a pistol round.
    // `pm` missing (a body made without spawn) counts as full.
    const pistol = gun === PISTOL && !snuff;
    if (pistol && !((p.pm ?? GUNS[PISTOL].mag) > 0)) {
      if (!(p.pr > 0)) p.pr = GUNS[PISTOL].reload;
      return did;
    }
    // A shot from hiding is a snuff bolt (`eb`). Each bolt but the last shows Shade for a moment (Adrian, Nov 13); the last gives her away.
    if (snuff) {
      p.eb = 1;
      if (p.vb > 1) Object.assign(p, { vb: p.vb - 1, vr: p.iv || p.vr, iv: 0, fk: FLICKER });
      else Object.assign(p, { vb: 0, vr: 0, iv: 0, fk: 0 });
    }
    p.c = GUNS[gun].cool;
    p.vx -= p.f * GUNS[gun].recoil;
    if (gun !== PISTOL && --p.ammo <= 0) {
      p.gun = PISTOL;
      p.ammo = 0;
    }
    if (pistol && (p.pm = (p.pm ?? GUNS[PISTOL].mag) - 1) <= 0) p.pr = GUNS[PISTOL].reload;
    did |= DID.SHOT | (gun << GUN_SHIFT);
  }
  return did;
}

// A raised guard (only what comes at its face, Dec 14) or a crate shield stops whatever was coming. dir: the way it travels, 0 for
// nowhere in particular (it never meets the guard's face). Returns true if one did.
function blocked(s, p, dir) {
  // gd: on the Bronze Guard's bronze, not a crate's bubble (fx.js draws them apart).
  const say = (gd) => s.fx.push({ k: 'block', id: p.id, x: p.x, y: p.y - bodySize(p).h / 2, f: dir || 1, ...(gd && { gd: 1 }) });
  // Dextar's parry turns anything aside; Shifter's crate takes CRATE2_HITS, then breaks (Dec 16).
  if (p.py > 0) {
    if (s.tick - p.lb > BLOCK_FX_GAP) {
      p.lb = s.tick;
      s.fx.push({ k: 's2deflect', id: p.id, x: p.x + p.f * 14, y: p.y - PH / 2, f: p.f });
    }
    return true;
  }
  if (p.pd > 0) {
    if (++p.pdh >= CRATE2_HITS) p.pd = 0;
    s.fx.push({ k: p.pd ? 's2cratehit' : 's2cratebreak', id: p.id, x: p.x, y: p.y - 14, f: dir || 1 });
    return true;
  }
  if (guardFaces(p, dir)) {
    // A minigun mustn't turn the guard into 15 shouts a second.
    if (s.tick - p.lb > BLOCK_FX_GAP) {
      p.lb = s.tick;
      say(1);
    }
    return true;
  }
  if (p.sh > 0) {
    p.sh--;
    say();
    return true;
  }
  return false;
}

// Whoever last touched you gets the KO, and the hit on the results screen.
function credit(s, p, by) {
  if (by === undefined || by === p.id) return;
  p.lh = by;
  p.lt = LAST_HIT;
  const shooter = s.players.find((o) => o.id === by);
  if (shooter) shooter.hits++;
}

// Every push goes through here, so shields and heavy boots always count.
// full (Dec 9, the barrels): in stage 3 the mech takes this one in full, not halved.
export function push(s, p, vx, vy, by, dmg = MECH_HIT, full = false) {
  // Vesper hangs in the air on her own (vesper.js places her every step): a hit hurts her, nothing moves her.
  if (p.vq) return vesperHurt(s, p, vx, vy, by);
  if (blocked(s, p, Math.sign(vx))) return false;
  // `cover` (Dec 11, Area 1's Old Drain: the smuggler behind his trolley): from further off than this, a hit glances off what he's
  // behind and doesn't move him; up close it does. Campaign only (no PvP player has it).
  if (p.cover) {
    const shooter = s.players.find((o) => o.id === by);
    if (shooter && Math.abs(shooter.x - p.x) > p.cover) {
      s.fx.push({ k: 'glance', id: p.id, x: p.x + Math.sign(shooter.x - p.x) * 30, y: p.y - PH * 0.6, f: Math.sign(vx) || 1 });
      return false;
    }
  }
  // Mech William on the hoist or in Meltdown (Dec 9, `ms`): his shield takes it, nothing gets through.
  if (p.ms) {
    if (s.tick - (p.lb ?? -99) > BLOCK_FX_GAP) {
      p.lb = s.tick;
      s.fx.push({ k: 'mechward', id: p.id, x: p.x - Math.sign(vx) * PW, y: p.y - PH * 2, f: Math.sign(vx) || 1 });
    }
    return false;
  }
  credit(s, p, by);
  // Mech William: every hit wears his armour, and the stage he was in when it landed decides how far it moves him.
  const stage = mechStage(p);
  if (stage) {
    // Counted for his hand shield (campaign.js mechKit raises it when you hurt him).
    if (s.mech) s.mech.hurt = (s.mech.hurt ?? 0) + 1;
    // Overheated (Dec 9, `oh`): hits wear him three times over, and in stage 3 he takes them in full.
    wearArmour(s, p, dmg * (p.oh ? MECH_HOT_WEAR : 1));
    const k = (p.oh || full) && stage === 3 ? 1 : MECH_KNOCK[stage];
    if (!k) return true;
    vx *= k;
    vy *= k;
  }
  // `light` 1 is LIGHT_KNOCK; more is lighter still (Area 1's brute's men, Nov 27: one shot and they fly).
  const glass = (p.rn === 'glass' ? GLASS : 1) * (by !== p.id && s.players.find((o) => o.id === by)?.rn === 'glass' ? GLASS : 1);
  const weight = (p.hv > 0 ? 0.5 : 1) * KNOCK_MORE * (p.light ? LIGHT_KNOCK * p.light : 1) * (p.gl === GL_TWIRL ? TWIRL_HOLD : 1) * glass;
  p.vx += vx * weight;
  p.vy = Math.min(p.vy, vy * weight);
  p.g = false;
  return true;
}

// A flat blast shoves sideways with barely any lift, and lets the target slide along the floor.
// Struck down (`shatter`, the default): mirror shards, and a dazzle for any enemy of its owner close by; run out or fallen: it folds away.
function popClone(s, c, shatter = true) {
  s.clones = s.clones.filter((o) => o !== c);
  const cy = c.y - PH / 2;
  if (!shatter) {
    s.fx.push({ k: 'clonefade', id: c.o, x: c.x, y: cy, f: c.f });
    return;
  }
  s.fx.push({ k: 'shatter', id: c.o, x: c.x, y: cy, f: c.f });
  const owner = s.players.find((o) => o.id === c.o);
  for (const p of hittable(s)) {
    if (p.id === c.o || p.i > 0 || (owner?.crew && p.crew === owner.crew)) continue;
    const dx = p.x - c.x;
    if (Math.hypot(dx, p.y - PH / 2 - cy) > SHARD_REACH) continue;
    // The bronze turned to it, or a crate's bubble, keeps the glare out.
    if (guardFaces(p, Math.sign(dx) || 1) || p.sh > 0) continue;
    p.dz = DAZZLE_STEPS;
    s.fx.push({ k: 'dazzled', id: p.id, x: p.x, y: p.y - PH / 2, f: Math.sign(dx) || 1 });
  }
}

// A shot's worth into a copy: the first is shoved like anyone hit (same flash, same sound), the last shatters it.
function hitClone(s, c, n, dir, k, g) {
  c.hp = (c.hp ?? CLONE_HP) - n;
  if (c.hp <= 1e-9) return popClone(s, c);
  c.kb = (c.kb || 0) + dir * k * KNOCK_MORE;
  c.vy = Math.min(c.vy, KNOCK_UP * KNOCK_MORE);
  c.g = false;
  if (g !== FLAME) s.fx.push({ k: g === SNIPER_GUN || g === SHURIKEN || g === SNUFF ? 'hitbig' : 'hit', id: c.o, x: c.x, y: c.y - PH / 2, f: dir });
}

// Where the cast's three can stand: his own spot and up to SHUFFLE_GAP either side, on his floor if he's on one, never through a wall.
function shuffleSpots(s, p) {
  const fits = (x) => {
    for (const w of s.walls) {
      if (w.foe || w.you) continue;
      const reach = PW / 2 + WALL_W / 2;
      if (p.y > w.y - wallH(w) && p.y - PH < w.y && Math.min(p.x, x) < w.x + reach && Math.max(p.x, x) > w.x - reach) return false;
    }
    if (!p.g) return true;
    return PLATFORMS.some((pl) => !pl.ramp && Math.abs(pl.y - p.y) < 0.5 && x - PW / 2 > pl.x && x + PW / 2 < pl.x + pl.w) || s.walls.some((w) => Math.abs(w.y - wallH(w) - p.y) < 0.5 && Math.abs(x - w.x) < WALL_W / 2);
  };
  const side = (d) => {
    for (const k of [1, 0.65, 0.35]) if (fits(p.x + d * SHUFFLE_GAP * k)) return p.x + d * SHUFFLE_GAP * k;
    return p.x;
  };
  return [side(-1), p.x, side(1)];
}

// Blasts go through walls: the wall takes one shot's worth, and whoever is behind it still gets shoved.
function blast(s, x, y, radius, force, spare, flat = false, by = spare) {
  s.fx.push({ k: 'blast', id: spare ?? -1, x, y, r: radius, f: 1, gift: flat });
  for (const w of s.walls) if (w.o !== spare && !w.ice && Math.hypot(w.x - x, w.y - wallH(w) / 2 - y) < radius) w.hp--;
  for (const c of s.screens) if (c.hp > 0 && Math.hypot(c.x - x, c.y - SCREEN_H / 2 - y) < radius) c.hp = 0;
  for (const d of s.dogs) if (d.o !== spare && Math.hypot(d.x - x, d.y - DOG_H / 2 - y) < radius) d.hp--;
  for (const u of s.turrets) if (u.o !== spare && Math.hypot(u.x - x, u.y - TURRET_H / 2 - y) < radius) u.hp--;
  for (const c of [...s.clones]) if (c.o !== spare && Math.hypot(c.x - x, c.y - PH / 2 - y) < radius) popClone(s, c);
  for (const p of hittable(s)) {
    if (p.id === spare || p.i > 0) continue;
    const dx = p.x - x;
    const dy = p.y - PH / 2 - y;
    const far = Math.hypot(dx, dy);
    if (far > radius) continue;
    const power = force * (1 - (far / radius) * 0.5);
    if (flat) {
      if (push(s, p, (Math.sign(dx) || 1) * power, GIFT_LIFT, by)) p.sl = SLIDE_STEPS;
    } else {
      push(s, p, far ? (dx / far) * power : power, far ? Math.min(KNOCK_UP, (dy / far) * power) : KNOCK_UP, by);
    }
  }
}

function fireGun(s, p, fired) {
  const gun = p.eb ? SNUFF : fired;
  p.eb = 0;
  const g = GUNS[gun];
  const y = muzzleY(p);
  const base = gun === SNUFF ? tune(p, SHADE, 'knock') : gun === SNIPER_GUN ? tune(p, SNIPER, 'knock') : g.knock;
  // Heavy Round: the round that just emptied the magazine.
  const last = p.rn === 'heavy' && gun === PISTOL && p.pm === 0;
  const knock = base * (p.gb > 0 ? 2 : 1) * (p.gi > 0 ? 1.5 : 1) * (last ? HEAVY_ROUND : 1);
  if (gun === LASER) {
    // Through everything (Dec 14): every wall and screen in line takes a shot's worth, and anyone within GUN_BEAM_HALF of the line is thrown.
    const ahead = (x) => (x - p.x) * p.f;
    for (const w of s.walls) if (w.hp !== undefined && w.o !== p.id && ahead(w.x) > 0 && y > w.y - wallH(w) - GUN_BEAM_HALF && y < w.y + GUN_BEAM_HALF) w.hp--;
    for (const c of s.screens) if (c.hp > 0 && ahead(c.x) > 0 && y > c.y - SCREEN_H - GUN_BEAM_HALF && y < c.y + GUN_BEAM_HALF) c.hp--;
    s.fx.push({ k: 'shot', id: p.id, x: p.x, y, f: p.f, g: gun });
    for (const o of hittable(s)) {
      if (o.id === p.id || o.i > 0 || ducked(o) || ahead(o.x) <= 0 || !(y + GUN_BEAM_HALF > o.y - hitH(o) && y - GUN_BEAM_HALF < o.y)) continue;
      const face = guardFaces(o, p.f);
      if (push(s, o, p.f * knock, KNOCK_UP, p.id)) s.fx.push({ k: 'hit', id: o.id, x: o.x, y, f: p.f, g: gun });
      if (face) wearGuard(s, o, 1);
    }
    for (const c of [...s.clones]) if (c.o !== p.id && ahead(c.x) > 0 && y + GUN_BEAM_HALF > c.y - HIT_H && y - GUN_BEAM_HALF < c.y) popClone(s, c);
    for (const d of s.dogs) if (d.o !== p.id && ahead(d.x) > 0 && y + GUN_BEAM_HALF > d.y - DOG_H && y - GUN_BEAM_HALF < d.y) d.hp--;
    for (const u of s.turrets) if (u.o !== p.id && ahead(u.x) > 0 && y + GUN_BEAM_HALF > u.y - TURRET_H && y - GUN_BEAM_HALF < u.y) u.hp--;
    return;
  }
  if (g.beam) {
    // The arc stops dead at the first wall or screen in line.
    const ahead = (x) => (x - p.x) * p.f;
    const stop = [...s.walls.filter((w) => y > w.y - wallH(w) && y < w.y), ...s.screens.filter((c) => c.hp > 0 && y > c.y - SCREEN_H && y < c.y)].filter((w) => ahead(w.x) > 0).sort((m, n) => ahead(m.x) - ahead(n.x))[0];
    const reach = stop ? ahead(stop.x) : Infinity;
    const inBeam = (x) => ahead(x) > 0 && ahead(x) < reach;
    if (stop && stop.hp !== undefined && stop.o !== p.id) stop.hp--;
    s.fx.push({ k: 'shot', id: p.id, x: p.x, y, f: p.f, g: gun, to: stop?.x });
    for (const o of hittable(s)) {
      if (o.id === p.id || o.i > 0 || ducked(o) || !inBeam(o.x) || !inLine(o, y)) continue;
      const face = guardFaces(o, p.f);
      if (push(s, o, p.f * knock, KNOCK_UP, p.id)) s.fx.push({ k: 'hit', id: o.id, x: o.x, y, f: p.f });
      if (face) wearGuard(s, o, 1);
    }
    for (const c of [...s.clones]) if (c.o !== p.id && inBeam(c.x) && y > c.y - HIT_H && y < c.y) popClone(s, c);
    for (const d of s.dogs) if (d.o !== p.id && inBeam(d.x) && y > d.y - DOG_H && y < d.y) d.hp--;
    for (const u of s.turrets) if (u.o !== p.id && inBeam(u.x) && y > u.y - TURRET_H && y < u.y) u.hp--;
    return;
  }
  s.fx.push({ k: 'shot', id: p.id, x: p.x, y, f: p.f, g: gun });
  for (const vy of g.pellets || [0]) {
    s.bullets.push({ id: s.nextId++, x: p.x + p.f * PW, y, vx: p.f * g.speed, vy, o: p.id, t: g.life * (s.pierce && gun === SNIPER_GUN ? PIERCE_LIFE : 1), k: knock, g: gun, ...(p.mech && { red: 1 }) });
  }
}

// The closest enemy that can be seen and touched, clones included.
function nearestFoe(s, owner, from) {
  let best = null;
  let far = Infinity;
  for (const o of s.players) {
    if (o.id === owner || o.hero === null || o.lives <= 0 || o.i > 0 || o.iv > 0) continue;
    const gap = Math.hypot(o.x - from.x, o.y - from.y);
    if (gap < far) {
      far = gap;
      best = o;
    }
  }
  for (const c of s.clones) {
    if (c.o === owner) continue;
    const gap = Math.hypot(c.x - from.x, c.y - from.y);
    if (gap < far) {
      far = gap;
      best = c;
    }
  }
  return best;
}

// Dextar's second press: he lands behind whoever he marked, and they're stunned unless something blocks it.
function blink(s, p) {
  const foe = s.players.find((o) => o.id === p.mk && o.lives > 0);
  p.mk = -1;
  if (!foe) return;
  const fromX = p.x;
  const fromY = p.y - PH / 2;
  // A jump to spare, because the mark may be over the lava.
  Object.assign(p, { x: foe.x - foe.f * BLINK_GAP, y: foe.y, vx: 0, vy: 0, f: foe.f, n: 0, jw: 0, ds: 0, j: Math.max(p.j, 1) });
  s.fx.push({ k: 'blink', id: p.id, x: p.x, y: p.y - PH / 2, f: p.f, fromX, fromY });
  if (blocked(s, foe, foe.f)) return;
  Object.assign(foe, { hk: BLINK_STUN, ds: 0 });
  credit(s, foe, p.id);
  s.fx.push({ k: 'stunned', id: foe.id, x: foe.x, y: foe.y - PH / 2, f: foe.f });
}

// Mae's second press: she lands on her umbrella, takes it back, and spins in place. A flying umbrella can't be reached yet.
function toBrolly(s, p) {
  const u = s.brollies.find((b) => b.o === p.id && b.g);
  // Only from inside its reach (Adrian, Nov 13). Out of it, the press does nothing and the window stays open.
  if (!u || Math.hypot(u.x - p.x, u.y - p.y) > (u.r ?? Infinity)) return;
  const fromX = p.x;
  const fromY = p.y - PH / 2;
  s.brollies = s.brollies.filter((b) => b !== u);
  Object.assign(p, { x: u.x, y: u.y, vx: 0, vy: 0, g: true, n: 0, jw: 0, ds: 0, ub: 0, sw: SPIN_STEPS });
  s.fx.push({ k: 'brollyport', id: p.id, x: p.x, y: p.y - PH / 2, f: p.f, fromX, fromY });
}

// The skills that came after the bits ran out. Each one's state says which press this was.
function cast(s, p, say, y) {
  if (isSecond(p.cs)) return castSecond(s, p, say, y);
  if (p.cs === SEEDEA) {
    // On the floor ahead, as Bourbon's wall finds one. One pad each.
    // Found at the press (useSkill), so the cooldown is only spent on a pad.
    const spot = p.lx === undefined ? wallSpot({ x: p.x, y: p.y, f: p.f, g: p.g }, FALL_GAP) : { x: p.lx, y: p.ly };
    delete p.lx;
    if (!spot) return;
    s.falls = s.falls.filter((f) => f.o !== p.id);
    s.falls.push({ id: s.nextId++, o: p.id, x: spot.x, y: spot.y, t: FALL_STEPS, bh: tuneSteps(p, SEEDEA, 'hold') });
    say('fallup', { x: spot.x, y: spot.y });
  } else if (p.cs === CASSIO) {
    if (p.bk > 0) return say('mount');
    s.bikes.push({ id: s.nextId++, o: p.id, x: p.x + p.f * PW, y, vx: p.f * BIKE_SPEED, t: BIKE_LIFE });
    say('bikethrow');
  } else if (p.cs === DEXTAR) {
    if (p.mk >= 0) return blink(s, p);
    s.knives.push({ id: s.nextId++, o: p.id, x: p.x + p.f * PW, y, vx: p.f * KNIFE_SPEED, t: KNIFE_LIFE });
    say('knife');
  } else if (p.cs === MAE) {
    if (p.ub > 0) return toBrolly(s, p);
    s.brollies = s.brollies.filter((b) => b.o !== p.id);
    s.brollies.push({ id: s.nextId++, o: p.id, x: p.x + p.f * 14, y: y - 8, vx: p.f * LOB_X, vy: LOB_Y, g: false, r: tune(p, MAE, 'reach') });
    p.ub = Math.round(secs(tune(p, MAE, 'life')));
    say('lob');
  } else if (p.cs === VI) {
    s.vacs.push({ id: s.nextId++, o: p.id, x: p.x + p.f * 14, y: y - 8, vx: p.f * VAC_X, vy: VAC_Y, t: 0, open: false, hit: [], sl: tuneSteps(p, VI, 'slow') });
    say('lob');
  } else if (p.cs === MAFIA) throwNade(s, p, 'frag').all = true; // yours spares no one, you too (Adrian, Nov 29); Juno's spare him
}

// A grenade from p's hand: a plain lob in front, or (Juno's kit) aimed to come down at tx.
export function throwNade(s, p, nd, tx = null) {
  const y = p.y - PH / 2 - 8;
  let vx = p.f * LOB_X;
  let vy = LOB_Y;
  if (tx !== null) {
    vy = -9;
    const steps = (-vy + Math.sqrt(vy * vy + 2 * LOB_GRAVITY * (PH / 2 + 8))) / LOB_GRAVITY;
    p.f = Math.sign(tx - p.x) || p.f;
    vx = Math.max(-12, Math.min(12, (tx - p.x - p.f * 14) / steps));
  }
  const n = { id: s.nextId++, x: p.x + p.f * 14, y, vx, vy, o: p.id, t: NADE_FUSE[nd], nd };
  s.gifts.push(n);
  s.fx.push({ k: 'lob', id: p.id, x: p.x, y, f: p.f });
  return n;
}
// A blast on anyone near that counts as a grenade's (Area 1's crate of shells, Nov 29).
export function boomAt(s, x, y, r, force, by) {
  const i = s.fx.length;
  blast(s, x, y, r, force, null, false, by);
  s.fx[i].soft = 1;
  s.fx.push({ k: 'nadeboom', id: by, x, y, f: 1, r });
}
// Going off. Its thrower is spared, unless it was shot (`spare` null): then it's anyone near (Adrian).
function burstNade(s, n, spare = n.o, by = n.o) {
  const i = s.fx.length;
  const owner = s.players.find((o) => o.id === n.o);
  const r = owner ? tune(owner, MAFIA, 'radius') : NADE_RADIUS;
  // kf: a softer one (Juno's, campaign.js BRUTE_FIGHT nadeMoves.knock).
  blast(s, n.x, n.y - 6, r, NADE_FORCE * (n.kf ?? 1), spare, false, by);
  // A grenade's fireball is soft, not the rocket's flat disc (fx.js).
  s.fx[i].soft = 1;
  s.fx.push({ k: 'nadeboom', id: by, x: n.x, y: n.y, f: 1, r });
}

function act(s, p, did, fromX, fromY) {
  const y = p.y - PH / 2;
  const say = (k, extra) => s.fx.push({ k, id: p.id, x: p.x, y, f: p.f, ...extra });
  if (did & DID.SHOT) fireGun(s, p, did >> GUN_SHIFT);
  if (did & DID.EQUIP) say('equip');
  if (did & DID.NET) {
    s.nets.push({ id: s.nextId++, x: p.x + p.f * PW, y, vx: p.f * NET_SPEED, vy: NET_LIFT, o: p.id, t: Math.round(tune(p, TRAPPER, 'range') / NET_SPEED), h: Math.round(secs(tune(p, TRAPPER, 'hold'))) });
    say('throw');
  }
  if (did & DID.DECOY) say('decoy');
  if (did & DID.FADE) say('fade', { x: p.sx, y: p.sy - PH / 2 });
  if (did & DID.TELEPORT) say('teleport', { fromX, fromY: fromY - PH / 2 });
  if (did & DID.SPEED) say('speed');
  if (did & DID.SHRINK) say('shrink');
  if (did & DID.GIFT) {
    s.gifts.push({ id: s.nextId++, x: p.x + p.f * 14, y: y - 8, vx: p.f * LOB_X, vy: LOB_Y, o: p.id, t: GIFT_FUSE, r: tune(p, SANTA, 'radius') });
    say('lob');
  }
  if (did & DID.GUARD) {
    say('guard');
    for (const o of hittable(s)) {
      const ahead = (o.x - p.x) * p.f;
      if (o.id === p.id || o.i > 0 || ahead < 0 || ahead > GUARD_SLAM || Math.abs(o.y - p.y) > PH) continue;
      o.ck = GUARD_AGAIN;
      if (push(s, o, p.f * GUARD_KNOCK, KNOCK_UP, p.id)) s.fx.push({ k: 'hitbig', id: o.id, x: o.x, y: o.y - PH / 2, f: p.f });
    }
  }
  if (did & DID.CLONES) {
    // The shuffle: three spots, he lands on one at random, a copy on each of the others, all facing his way. The same flash at all three.
    const spots = shuffleSpots(s, p);
    const mine = Math.floor(Math.random() * 3);
    const fromX = p.x;
    const copies = spots.filter((_, i) => i !== mine);
    p.x = spots[mine];
    p.shf = SHUFFLE_SW;
    // They stand a beat (CLONE_THINK) facing his way while the smoke clears, as he can, then go about their own business.
    for (const x of copies) s.clones.push({ id: s.nextId++, o: p.id, h: p.hero, gun: p.gun, x, y: p.y, vx: 0, vy: p.vy, g: p.g, f: p.f, d: 0, w: CLONE_THINK, t: tuneSteps(p, ILLUSIONIST, 'time'), n: tuneSteps(p, ILLUSIONIST, 'time'), sh: 8 + CLONE_THINK, aim: CLONE_THINK, hp: CLONE_HP, kb: 0 });
    spots.forEach((x, i) => s.fx.push({ k: 'clones', id: p.id, x, y, f: p.f, n: i, from: fromX }));
  }
  if (did & DID.TRAP) {
    // 70 s of life on a 20 s cooldown would make 4, so the oldest goes to keep it at 3.
    // Traps a boss sets before the fight (`pre`, Emman's three) don't count, so they stay their whole 70 s.
    const mine = s.traps.filter((t) => t.o === p.id && !t.pre);
    while (mine.length >= tune(p, POACHER, 'max')) {
      const old = mine.shift();
      s.traps = s.traps.filter((t) => t !== old);
      s.fx.push({ k: 'poof', id: p.id, x: old.x, y: old.y - 6, f: 1 });
    }
    s.traps.push({ id: s.nextId++, x: p.x + p.f * 14, y: y - 8, vx: p.f * LOB_X, vy: LOB_Y, o: p.id, t: TRAP_LIFE, g: false, r: tune(p, POACHER, 'reach') });
    say('lob');
  }
  if (did & DID.HOOK) {
    s.hooks.push({ id: s.nextId++, x: p.x + p.f * PW, y, vx: p.f * HOOK_SPEED, f: p.f, o: p.id, t: Math.round(tune(p, ANGLER, 'range') / HOOK_SPEED), r: tune(p, ANGLER, 'hit') });
    say('cast');
  }
  if (did & DID.DOG) {
    s.dogs.push({ id: s.nextId++, o: p.id, x: p.x + p.f * 20, y: p.y, vx: 0, vy: 0, g: false, f: p.f, t: DOG_STEPS, hp: tune(p, HANDLER, 'hp'), mh: tune(p, HANDLER, 'hp'), sp: tune(p, HANDLER, 'speed'), c: 0 });
    say('dogcall');
  }
  if (did & DID.STORM) {
    s.storms.push({ id: s.nextId++, o: p.id, x: p.x + p.f * 30, y: p.y - 34, vx: p.f * STORM_SPEED, t: tuneSteps(p, RIME, 'time'), n: tuneSteps(p, RIME, 'time') });
    say('storm');
  }
  if (did & DID.ZIP) {
    const target = nearestFoe(s, p.id, p);
    if (target) {
      s.zips.push({ id: s.nextId++, o: p.id, c: 'o' in target ? -1 : target.id, cl: 'o' in target ? target.id : -1, n: ZIP_LIMIT });
      say('zip');
    } else {
      // Nobody to zip to: alone in a room, the press costs nothing.
      p.zp = 0;
      p[coolOf(p, TETHER)] = 0;
      if (p.bgw === 2 && p.h2 === TETHER) p.bgw = 1;
    }
  }
  if (did & DID.VANISH) say('vanish');
  if (did & DID.JUMP) say('jump');
  if (did & DID.JUMP2) say('jump2');
  if (did & DID.LAND) say('land', { v: Math.round(landFall) });
  if (did & DID.WALL) {
    const life = p.tough ? TOUGH_WALL_STEPS : Math.round(secs(tune(p, BOURBON, 'life')));
    const hp = tune(p, BOURBON, 'hp');
    s.walls.push({ id: s.nextId++, o: p.id, x: p.wx, y: p.wy, hp, mh: hp, t: life, full: life });
    say('wallup', { x: p.wx, y: p.wy });
  }
  if (did & DID.WAVE) {
    s.waves.push({ id: s.nextId++, x: p.x + p.f * 20, y, vx: p.f * WAVE_SPEED, o: p.id, t: WAVE_LIFE, hit: [] });
    say('wave');
  }
  if (did & DID.DASH) say('dash');
  // Breaker: everyone your dash passes through is shoved the way you're going, once a dash.
  if (p.rn === 'breaker' && p.ds > 0) {
    for (const o of hittable(s)) {
      if (o.id === p.id || o.i > 0 || p.bh.includes(o.id) || Math.abs(o.x - p.x) > PW * 2 || Math.abs(o.y - p.y) > PH) continue;
      p.bh.push(o.id);
      if (push(s, o, p.f * BREAKER_KNOCK, KNOCK_UP, p.id)) s.fx.push({ k: 'hit', id: o.id, x: o.x, y, f: p.f });
    }
  }
  if (did & DID.CAST) cast(s, p, say, y);
  // Both of these were set during the move, so the count only equals the full lock on the step it happened.
  if (p.lu === LAUNCH_LOCK) say('launch');
  if (p.dr === DOOR_LOCK) say('door', { fromX, fromY: fromY - PH / 2 });
}

// Walls, clones and dogs stop a bullet before any player can. Returns true if one did.
// Nov 30 (Adrian: "the sniper penetrates anything ... the whole horizontal line"): in the campaign the rifle's round goes on through every
// wall, cliff face, fall, veil, screen, clone, dog and turret in its line. Each one it passes takes its damage once (`b.hits`).
function pierced(s, b, lo, hi) {
  // William's shield stops even this round (Dec 9, Adrian: bullets don't go through).
  if (guardOn(s, b, lo, hi)) return true;
  const crosses = (x, half) => x > lo - half && x < hi + half;
  const dir = Math.sign(b.vx);
  const dmg = b.dmg ?? GUNS[b.g].dmg ?? 1;
  const once = (o) => {
    if (b.hits?.includes(o)) return false;
    (b.hits ??= []).push(o);
    return true;
  };
  for (const w of s.walls) {
    if (w.foe || w.you || !crosses(w.x, WALL_W / 2) || b.y <= w.y - wallH(w) || b.y >= w.y || !once(w)) continue;
    if (w.o !== b.o) w.hp -= dmg;
    if (!w.riser) s.fx.push({ k: w.ice ? 'icehit' : 'wallhit', id: b.o, x: w.x, y: b.y, f: dir, g: b.g, thru: 1 });
  }
  for (const c of s.screens) if (c.hp > 0 && crosses(c.x, SCREEN_W / 2) && b.y > c.y - SCREEN_H && b.y < c.y && once(c)) c.hp -= dmg;
  for (const c of [...s.clones]) if (c.o !== b.o && crosses(c.x, PW / 2 + 6) && b.y > c.y - HIT_H && b.y < c.y && once(c)) hitClone(s, c, dmg, dir, b.k, b.g);
  for (const d of s.dogs) if (d.o !== b.o && crosses(d.x, DOG_W / 2 + 6) && b.y > d.y - DOG_H && b.y < d.y && once(d)) d.hp -= dmg;
  for (const d of s.bears) if (d.o !== b.o && d.st >= BEAR.ROAR && d.st !== BEAR.FLEE && crosses(d.x, BEAR_W / 2) && b.y > d.y - BEAR_H && b.y < d.y && once(d)) d.hp -= dmg;
  for (const u of s.turrets) if (u.o !== b.o && crosses(u.x, TURRET_W / 2) && b.y > u.y - TURRET_H && b.y < u.y && once(u)) u.hp -= dmg;
  // Ken's rocks (Dec 15): the rifle's round chips each one in its line once and goes on.
  for (const r of [...s.boulders]) if (r.o !== b.o && crosses(r.x, r.r) && b.y > r.y - r.r * 2 && b.y < r.y + 2 && once(r)) chipBoulder(s, r, dmg, dir, b.y, b.g);
  return false;
}
// The free round flies twice the rifle's range, so a line the width of the screen is all in reach.
const PIERCE_LIFE = 2;

function bulletStopped(s, b, lo, hi) {
  if (s.pierce && b.g === SNIPER_GUN) return pierced(s, b, lo, hi);
  const crosses = (x, half) => x > lo - half && x < hi + half;
  const dir = Math.sign(b.vx);
  // Seedea's lift lets shots through (Dec 13); `fall` stays for the shape of what follows.
  const fall = null;
  // Shade's veils swallow every shot the same way, once they're down.
  const veil = !fall && s.veils.find((v) => v.t > VEIL_WARN && crosses(v.x, VEIL_W / 2) && b.y > VEIL_TOP && b.y < v.bot);
  const screen = !fall && !veil && s.screens.find((c) => c.hp > 0 && crosses(c.x, SCREEN_W / 2) && b.y > c.y - SCREEN_H && b.y < c.y);
  if (fall || veil || screen) {
    const [hit, k, w] = fall ? [fall, 'splash', FALL_W] : veil ? [veil, 'veilhit', VEIL_W] : [screen, 'paperhit', SCREEN_W];
    if (b.g === ROCKET) blast(s, b.x, b.y, ROCKET_RADIUS, b.k, undefined, false, b.o);
    else if (b.g !== FLAME) s.fx.push({ k, id: b.o, x: hit.x - (dir * w) / 2, y: b.y, f: dir, g: b.g });
    if (screen) screen.hp -= b.dmg ?? GUNS[b.g].dmg ?? 1;
    return true;
  }
  if (guardOn(s, b, lo, hi)) return true;
  const wall =s.walls.find((w) => !w.foe && !w.you && crosses(w.x, WALL_W / 2) && b.y > w.y - wallH(w) && b.y < w.y);
  const clone = !wall && s.clones.find((c) => c.o !== b.o && crosses(c.x, PW / 2 + 6) && b.y > c.y - HIT_H && b.y < c.y);
  const dog =
    !wall &&
    !clone &&
    (s.dogs.find((d) => d.o !== b.o && crosses(d.x, DOG_W / 2 + 6) && b.y > d.y - DOG_H && b.y < d.y) ||
      // Emman's bear takes shots like a dog once it's out of the cage, until it runs.
      s.bears.find((d) => d.o !== b.o && d.st >= BEAR.ROAR && d.st !== BEAR.FLEE && crosses(d.x, BEAR_W / 2) && b.y > d.y - BEAR_H && b.y < d.y));
  const turret = !wall && !clone && !dog && s.turrets.find((u) => u.o !== b.o && crosses(u.x, TURRET_W / 2) && b.y > u.y - TURRET_H && b.y < u.y);
  // Ken's rocks (Dec 15): a round stops in one and chips it; a rocket splits it whole.
  const rock = !wall && !clone && !dog && !turret && boulderAt(s, b, lo, hi);
  if (rock) {
    if (b.g === ROCKET) {
      chipBoulder(s, rock, BOULDER_HP, dir, b.y, b.g);
      blast(s, b.x, b.y, ROCKET_RADIUS, b.k, undefined, false, b.o);
    } else chipBoulder(s, rock, b.dmg ?? GUNS[b.g].dmg ?? 1, dir, b.y, b.g);
    return true;
  }
  if (turret) {
    if (b.g === ROCKET) blast(s, b.x, b.y, ROCKET_RADIUS, b.k, undefined, false, b.o);
    else {
      turret.hp -= b.dmg ?? GUNS[b.g].dmg ?? 1;
      if (b.g !== FLAME) s.fx.push({ k: 'turrethit', id: b.o, x: turret.x - (dir * TURRET_W) / 2, y: b.y, f: dir, g: b.g });
    }
    return true;
  }
  // The Procession: a false figure is torn down by any shot that isn't hers (the real one is her body, hit like anyone's).
  const fig = !wall && !clone && !dog && s.procs.find((f) => !f.me && f.o !== b.o && f.t >= PROC_WARN && crosses(f.x, PROC_W / 2) && b.y > f.y - PROC_H && b.y < f.y);
  if (fig) {
    if (b.g === ROCKET) blast(s, b.x, b.y, ROCKET_RADIUS, b.k, undefined, false, b.o);
    s.procs = s.procs.filter((f) => f !== fig);
    s.fx.push({ k: 'proctear', id: fig.o, x: fig.x, y: fig.y - PROC_H / 2, f: dir });
    return true;
  }
  if (!wall && !clone && !dog) return false;
  if (b.g === ROCKET) {
    blast(s, b.x, b.y, ROCKET_RADIUS, b.k, undefined, false, b.o);
    return true;
  }
  const dmg = b.dmg ?? GUNS[b.g].dmg ?? 1;
  if (clone) {
    hitClone(s, clone, dmg, dir, b.k, b.g);
    return true;
  }
  // The flamethrower hits 30 times a second, so it stays silent.
  if (b.g !== FLAME) s.fx.push({ k: wall?.ice ? 'icehit' : wall ? 'wallhit' : 'hit', id: b.o, x: wall ? wall.x - (dir * WALL_W) / 2 : dog.x, y: b.y, f: dir, g: b.g });
  // Your own bullets stop at your own wall, without chipping it. Dec 5 (Adrian): the Way Down's ice breaks to the rifle only; anything
  // else stops on it (the rifle's round never gets here in the campaign: `pierced`).
  if (dog) dog.hp -= dmg;
  else if (wall.o !== b.o && (!wall.ice || b.g === SNIPER_GUN)) wall.hp -= dmg;
  return true;
}

function moveBullets(s, playing) {
  s.bullets = s.bullets.filter((b) => {
    const from = b.x;
    // The Crescent slows, turns and comes back; on the turn it can hit everyone again.
    if (b.g === CRESCENT) {
      const was = b.vx;
      b.vx -= (b.d ??= Math.sign(b.vx)) * CRESCENT_PULL;
      if (Math.sign(was) !== Math.sign(b.vx)) b.hits = [];
    }
    b.x += b.vx;
    b.y += b.vy;
    b.t--;
    // The Sniper's ricochet round (Dec 16): the first wall or world edge it meets turns it back once, and it goes on.
    if (b.rc) {
      const edge = b.x < 0 ? 0 : b.x > MAP_W ? MAP_W : null;
      const wall = edge === null && s.walls.find((w) => !w.foe && !w.you && b.y > w.y - wallH(w) && b.y < w.y && Math.min(from, b.x) < w.x + WALL_W / 2 && Math.max(from, b.x) > w.x - WALL_W / 2);
      if (edge !== null || wall) {
        const at = edge ?? wall.x - Math.sign(b.vx) * (WALL_W / 2);
        Object.assign(b, { x: at - (b.x - at), vx: -b.vx, rc: 0 });
        s.fx.push({ k: 's2ricochet', id: b.o, x: at, y: b.y, f: -Math.sign(b.vx) });
      }
    }
    // Check the whole path, so a fast bullet can't jump over a player between steps.
    const lo = Math.min(from, b.x);
    const hi = Math.max(from, b.x);
    if (bulletStopped(s, b, lo, hi)) return false;
    // Mech William's bay (Dec 9): your shot sets off a barrel, or bursts a shell or a rocket of his where it is.
    if (s.mech && mechPop(s, b, lo, hi)) return false;
    // Vesper's event: your shot cracks a lantern of hers or bursts a moth.
    if (s.vesper && vesperPop(s, b, lo, hi)) return false;
    // A grenade in its path goes off where it is (Nov 29, Adrian), in the air or lying on a floor.
    const nade = s.gifts.find((n) => n.nd && n.x > lo - 8 && n.x < hi + 8 && Math.abs(b.y - (n.y - 4)) < NADE_HIT_Y);
    if (nade) {
      s.gifts = s.gifts.filter((n) => n !== nade);
      burstNade(s, nade, null, b.o);
      // The campaign's rifle round sets it off and goes on (Nov 30).
      if (!(s.pierce && b.g === SNIPER_GUN)) return false;
    }
    for (const p of playing) {
      if (p.id === b.o || (p.i > 0 && !warded(p)) || b.hits?.includes(p.id) || ducked(p)) continue;
      // A road's crew (Area 15's masked men) never shoot each other.
      if (p.crew && p.crew === s.players.find((o) => o.id === b.o)?.crew) continue;
      const extra = GUNS[b.g].hit ?? 0;
      const reach = bodySize(p).w / 2 + (extra || 6);
      if (p.x > lo - reach && p.x < hi + reach && b.y > p.y - hitH(p) - extra && b.y < p.y + extra) {
        // Dec 5 (Adrian): a shot on a respawn ward still passes through, but shows it struck and did nothing.
        if (p.i > 0) {
          (b.hits ??= []).push(p.id);
          s.fx.push({ k: 'ward', id: p.id, x: p.x, y: b.y, f: Math.sign(b.vx) });
          continue;
        }
        // Dextar's parry (Dec 16): the round goes back the way it came, his now, at full strength. A rocket or flame is only stopped (push).
        if (p.py > 0 && b.g !== ROCKET && b.g !== FLAME) {
          Object.assign(b, { vx: -b.vx, vy: -b.vy, o: p.id, x: p.x - Math.sign(b.vx) * reach, t: Math.max(b.t, GUNS[b.g].life) });
          s.fx.push({ k: 's2deflect', id: p.id, x: b.x, y: b.y, f: Math.sign(b.vx) });
          return true;
        }
        if (handUp(s, p, Math.sign(b.vx))) {
          // On the lens (Dec 9): mechfx.js draws it h = PH * MECH_K + 20 tall, bulging 0.38 of that (shield.js bulgeOf).
          const hh = PH * MECH_K + 20;
          const x = p.x - Math.sign(b.vx) * (bodySize(p).w / 2 + 40 + hh * 0.38 * domeX((p.y - b.y) / hh) + 1);
          if (b.g === ROCKET) blast(s, x, b.y, ROCKET_RADIUS, b.k, p.id, false, b.o);
          else if (b.g !== FLAME) s.fx.push({ k: 'handguard', id: p.id, x, y: b.y, f: Math.sign(b.vx) });
          return false;
        }
        // Into the Bronze Guard's face: the round glances back the way it came, weaker, now his. Every round into it wears it (Dec 14).
        const face = guardFaces(p, Math.sign(b.vx));
        const wear = b.dmg ?? GUNS[b.g].dmg ?? 1;
        if (face && b.g !== ROCKET && b.g !== FLAME && !(s.pierce && b.g === SNIPER_GUN)) {
          Object.assign(b, { vx: -b.vx, vy: -b.vy, k: b.k * GLANCE_K, o: p.id, x: p.x + p.f * reach, t: GUNS[b.g].life });
          s.fx.push({ k: 'glance', id: p.id, x: b.x, y: b.y, f: p.f });
          wearGuard(s, p, wear);
          return true;
        }
        if (b.g === ROCKET) {
          // On the near side of the body: a fast rocket can be past its target by the end of the step, and a blast behind them would throw them at the shooter.
          blast(s, p.x - Math.sign(b.vx) * reach, b.y, ROCKET_RADIUS, b.k, undefined, false, b.o);
        } else if (p.mech) {
          mechShot(s, p, b);
        } else if (push(s, p, Math.sign(b.vx) * b.k, KNOCK_UP, b.o)) {
          s.fx.push({ k: b.g === SNIPER_GUN || b.g === SHURIKEN || b.g === SNUFF ? 'hitbig' : 'hit', id: p.id, x: p.x, y: b.y, f: Math.sign(b.vx) });
        }
        // A rocket, a lick of flame or the campaign's rifle round into the guard's face: stopped by it (in push), and it wears it too.
        if (face) wearGuard(s, p, wear);
        // Nov 18 (Adrian): in the campaign (`s.pierce`) the rifle's round goes on through everyone in its way, each shoved in full.
        // The Crescent too, everywhere, once each way.
        if ((s.pierce && b.g === SNIPER_GUN && !p.mech) || b.g === CRESCENT) {
          (b.hits ??= []).push(p.id);
          continue;
        }
        return false;
      }
    }
    if (b.t <= 0 && b.g === ROCKET) blast(s, b.x, b.y, ROCKET_RADIUS, b.k, undefined, false, b.o);
    return b.t > 0;
  });
}

function moveNets(s, playing) {
  s.nets = s.nets.filter((n) => {
    n.x += n.vx;
    n.vy += NET_GRAVITY;
    n.y += n.vy;
    n.t--;
    const clone = cloneAt(s, n.o, n.x, n.y, NET_RADIUS);
    if (clone) {
      popClone(s, clone);
      return false;
    }
    for (const p of playing) {
      if (p.id === n.o || p.i > 0 || !overlaps(p, n.x, n.y, NET_RADIUS)) continue;
      if (blocked(s, p, Math.sign(n.vx))) return false;
      // Mech William (Dec 7, Adrian): it wraps all of him, then he tears it in half a second.
      const held = p.mech ? MECH_NET : n.h ?? NET_STEPS;
      // nf: how long this net holds in all, for its animation.
      Object.assign(p, { n: held, nf: held });
      s.fx.push({ k: 'snare', id: p.id, x: p.x, y: p.y - PH / 2, f: Math.sign(n.vx), net: 1, ...(p.mech && { mech: 1 }) });
      return false;
    }
    if (n.t <= 0 || stopAt(s, n.x, n.y)) {
      s.fx.push({ k: 'netdrop', id: n.o, x: n.x, y: n.y, f: Math.sign(n.vx) });
      return false;
    }
    return true;
  });
}

// One step of something lobbed. Returns the platform it came down on, if any.
function fly(s, n) {
  const oldY = n.y;
  n.vy += LOB_GRAVITY;
  n.x += n.vx;
  n.y += n.vy;
  if (wallAt(s, n.x, n.y, 6)) {
    n.x -= n.vx;
    n.vx *= -0.5;
  }
  if (n.vy <= 0) return null;
  const floor = PLATFORMS.find((pl) => oldY <= pl.y && n.y >= pl.y && n.x > pl.x && n.x < pl.x + pl.w);
  if (floor) n.y = floor.y;
  return floor;
}

// A gift always runs its whole fuse: touching an enemy doesn't set it off.
function moveGifts(s) {
  s.gifts = s.gifts.filter((n) => {
    if (fly(s, n)) {
      n.vy *= -0.5;
      n.vx *= 0.55;
    }
    if (--n.t > 0) return true;
    if (n.nd) burstNade(s, n, n.all ? null : n.o);
    else blast(s, n.x, n.y, n.r ?? GIFT_RADIUS, GIFT_FORCE, n.o, true);
    return false;
  });
}

function moveTraps(s, playing) {
  s.traps = s.traps.filter((t) => {
    if (--t.t <= 0) return false;
    if (!t.g) {
      if (fly(s, t)) {
        Object.assign(t, { g: true, vx: 0, vy: 0 });
        s.fx.push({ k: 'trapset', id: t.o, x: t.x, y: t.y, f: 1 });
      }
      return t.y < H + 20;
    }
    for (const p of playing) {
      if (p.id === t.o || p.i > 0 || !p.g || Math.abs(p.y - t.y) > 4 || Math.abs(p.x - t.x) > bodySize(p).w / 2 + (t.r ?? TRAP_REACH)) continue;
      // Mech William (Dec 7, Adrian): he walks on it and it crumples under his foot.
      if (p.mech) {
        s.fx.push({ k: 'trapcrush', id: p.id, x: t.x, y: t.y, f: p.f });
        return false;
      }
      if (!blocked(s, p, Math.sign(p.x - t.x))) {
        // Area 8 (Adrian, Nov 24): Emman's traps hold you 1.5 s at every difficulty, nothing after (`s.trapHold`, set by createFight).
        if (s.trapHold) Object.assign(p, { jw: s.trapHold, tr: s.trapHold });
        else if (s.players.find((o) => o.id === t.o)?.tough) Object.assign(p, { jw: TOUGH_TRAP_HOLD, ls: TOUGH_TRAP_SLOW });
        else Object.assign(p, { tr: TRAP_STEPS, jw: TRAP_HOLD });
        s.fx.push({ k: 'trapped', id: p.id, x: t.x, y: t.y, f: 1, ...(s.trapHold && { h: 1 }) });
      }
      return false;
    }
    return true;
  });
}

// Flies straight until it catches someone, then drags them to just behind the thrower for a short stun.
function moveHooks(s, playing) {
  s.hooks = s.hooks.filter((k) => {
    // `rev`: Mech William caught it and reels its thrower in (Dec 7).
    const owner = s.players.find((p) => p.id === (k.rev ?? k.o));
    if (!owner) return false;
    if (k.c !== undefined) {
      const prey = s.players.find((p) => p.id === k.c);
      if (!prey) return false;
      const share = 1 / k.t--;
      prey.x += (owner.x - k.f * (k.back ?? HOOK_BEHIND) - prey.x) * share;
      prey.y += (owner.y - prey.y) * share;
      prey.vx = prey.vy = 0;
      k.x = prey.x;
      k.y = prey.y - PH / 2;
      return k.t > 0;
    }
    k.x += k.vx;
    k.t--;
    // Twice, because it flies further in a step than a wall is wide.
    if (stopAt(s, k.x, k.y) || stopAt(s, k.x - k.vx / 2, k.y)) return false;
    const clone = cloneAt(s, k.o, k.x, k.y, k.r ?? HOOK_HIT);
    if (clone) {
      popClone(s, clone);
      return false;
    }
    for (const p of playing) {
      if (p.id === k.o || p.i > 0 || !overlaps(p, k.x, k.y, k.r ?? HOOK_HIT)) continue;
      if (blocked(s, p, k.f)) return false;
      // Mech William (Dec 7, Adrian): he catches the hook. Dec 9 (Adrian): then a tug of war on the line (campaign.js mechKit `tugStep`;
      // without the kit you're just held a while): you're held where you stand.
      if (p.mech) {
        Object.assign(owner, { jw: TUG_HOLD, ds: 0, vx: 0 });
        if (s.mech) s.mech.tug = { o: owner.id, v: 0.5, t: 0, x0: owner.x, d: Math.sign(owner.x - p.x) || -k.f, a: 0 };
        s.fx.push({ k: 'hookcatch', id: p.id, x: k.x, y: k.y, f: k.f });
        return false;
      }
      Object.assign(p, { hk: HOOK_PULL + HOOK_STUN, ds: 0, g: false });
      k.c = p.id;
      k.t = HOOK_PULL;
      s.fx.push({ k: 'hooked', id: p.id, x: p.x, y: p.y - PH / 2, f: k.f });
      return true;
    }
    return k.t > 0;
  });
}

// Mech William wins the tug (campaign.js mechKit): he reels you to his feet, where his disc is, stunned.
const TUG_HOLD = secs(4.5);
export function reelIn(s, boss, p) {
  Object.assign(p, { hk: HOOK_PULL + HOOK_STUN, ds: 0, jw: 0, g: false });
  s.hooks.push({ id: s.nextId++, x: p.x, y: p.y - PH / 2, vx: 0, f: Math.sign(boss.x - p.x) || 1, o: p.id, c: p.id, rev: boss.id, t: HOOK_PULL, back: bodySize(boss).w / 2 + 22 });
}

function floorAhead(s, b, dir) {
  const x = b.x + dir * 22;
  return PLATFORMS.some((pl) => pl.y === b.y && x > pl.x && x < pl.x + pl.w) || s.walls.some((w) => w.y - wallH(w) === b.y && Math.abs(x - w.x) < WALL_W / 2);
}

// Clones wander on their own and turn back at ledges, so they don't all fall off in the first second.
function moveClones(s) {
  for (const c of [...s.clones]) {
    if (--c.t <= 0 || c.y > H + 60) {
      popClone(s, c, false);
      continue;
    }
    if (--c.w <= 0) {
      c.w = CLONE_THINK + Math.floor(Math.random() * CLONE_THINK * 2);
      c.d = [-1, -1, 0, 1, 1][Math.floor(Math.random() * 5)];
      if (c.g && Math.random() < 0.35) c.vy = JUMP_1;
    }
    if (c.g && c.d && !floorAhead(s, c, c.d)) c.d = -c.d;
    if (c.aim > 0) c.aim--;
    else if (c.d) c.f = c.d;
    // Clones really fire, weakly, at whoever is level with them, so a bullet doesn't tell you who's real.
    const foe = nearestFoe(s, c.o, c);
    if (--c.sh <= 0 && foe && Math.abs(foe.y - c.y) < 50) {
      c.sh = CLONE_FIRE + Math.floor(Math.random() * CLONE_FIRE);
      c.f = Math.sign(foe.x - c.x) || c.f;
      c.aim = 12;
      const y = c.y - 18;
      s.fx.push({ k: 'shot', id: c.o, x: c.x, y, f: c.f, g: PISTOL });
      s.bullets.push({ id: s.nextId++, x: c.x + c.f * PW, y, vx: c.f * GUNS[PISTOL].speed, vy: 0, o: c.o, t: GUNS[PISTOL].life, k: GUNS[PISTOL].knock * CLONE_KNOCK, g: PISTOL, dmg: CLONE_KNOCK });
    }
    c.vx = c.d * MAX_RUN + (c.kb || 0);
    if (c.kb) c.kb = Math.abs(c.kb) < 0.2 ? 0 : c.kb * (c.g ? CLONE_KB_DRAG : GRIP_AIR);
    c.vy = Math.min(c.vy + GRAVITY, MAX_FALL);
    if (c.lu > 0) c.lu--;
    moveBody(c, PW / 2, PH, s.walls, false);
  }
}

// The dog runs at the nearest enemy, clones included, and shoves them every 1.5 s until it dies or its time is up.
function moveDogs(s, playing) {
  s.dogs = s.dogs.filter((d) => {
    if (--d.t <= 0 || d.hp <= 0 || d.y > H + 60) {
      s.fx.push({ k: 'dogout', id: d.o, x: d.x, y: Math.min(d.y, H) - DOG_H / 2, f: d.f });
      return false;
    }
    if (d.c > 0) d.c--;
    let prey = null;
    let far = Infinity;
    for (const o of [...playing, ...s.clones]) {
      if (('o' in o ? o.o : o.id) === d.o || o.i > 0 || o.iv > 0) continue;
      const gap = Math.hypot(o.x - d.x, o.y - d.y);
      if (gap < far) {
        far = gap;
        prey = o;
      }
    }
    const dx = prey ? prey.x - d.x : 0;
    const dy = prey ? prey.y - d.y : 0;
    const dir = Math.abs(dx) > 8 ? Math.sign(dx) : 0;
    if (dir) d.f = dir;
    d.vx = dir * (d.sp ?? DOG_SPEED);
    d.vy = Math.min(d.vy + GRAVITY, MAX_FALL);
    if (d.g && ((dy < -30 && Math.abs(dx) < 170) || (dir && !floorAhead(s, d, dir)))) d.vy = JUMP_1;
    if (d.lu > 0) d.lu--;
    moveBody(d, DOG_W / 2, DOG_H, s.walls, dy > 30);
    if (prey && d.c === 0 && Math.abs(prey.x - d.x) < DOG_REACH && Math.abs(prey.y - d.y) < 40) {
      d.c = DOG_BITE_GAP;
      s.fx.push({ k: 'bite', id: d.o, x: prey.x, y: prey.y - PH / 2, f: d.f });
      if ('o' in prey) popClone(s, prey);
      else push(s, prey, d.f * DOG_KNOCK, KNOCK_UP, d.o);
    }
    return true;
  });
}

// A slow blizzard that rolls forward and throws back anyone it reaches.
function moveStorms(s, playing) {
  s.storms = s.storms.filter((w) => {
    w.x += w.vx;
    for (const c of [...s.clones]) if (c.o !== w.o && Math.hypot(c.x - w.x, c.y - PH / 2 - w.y) < STORM_RADIUS) popClone(s, c);
    for (const p of playing) {
      if (p.id === w.o || p.i > 0 || p.ck > 0 || Math.hypot(p.x - w.x, p.y - PH / 2 - w.y) > STORM_RADIUS) continue;
      const away = Math.sign(p.x - w.x) || Math.sign(w.vx);
      p.ck = STORM_AGAIN;
      if (push(s, p, away * STORM_KNOCK, KNOCK_UP, w.o)) {
        p.fz = FREEZE_STEPS;
        s.fx.push({ k: 'chill', id: p.id, x: p.x, y: p.y - PH / 2, f: away });
      }
    }
    return --w.t > 0;
  });
}

// Flies the owner along a line to just beside their target, wherever it is, and slows the target on arrival.
function moveZips(s) {
  s.zips = s.zips.filter((z) => {
    const owner = s.players.find((p) => p.id === z.o);
    const to = z.cl >= 0 ? s.clones.find((c) => c.id === z.cl) : s.players.find((p) => p.id === z.c && p.lives > 0);
    if (!owner) return false;
    if (!to || --z.n <= 0) {
      owner.zp = 0;
      return false;
    }
    const side = Math.sign(to.x - owner.x) || owner.f;
    const dx = to.x - side * ZIP_GAP - owner.x;
    const dy = to.y - owner.y;
    const gap = Math.hypot(dx, dy);
    if (gap > ZIP_SPEED) {
      owner.x += (dx / gap) * ZIP_SPEED;
      owner.y += (dy / gap) * ZIP_SPEED;
      owner.zp = 2;
      return true;
    }
    Object.assign(owner, { x: to.x - side * ZIP_GAP, y: to.y, f: side, vx: 0, vy: 0, zp: 0, j: Math.max(owner.j, 1) });
    if ('o' in to) {
      popClone(s, to);
    } else if (!blocked(s, to, side)) {
      to.tr = tuneSteps(owner, TETHER, 'slow');
      s.fx.push({ k: 'zipped', id: to.id, x: to.x, y: to.y - PH / 2, f: side });
    }
    return false;
  });
}

function moveFalls(s) {
  s.falls = s.falls.filter((f) => {
    if (--f.t > 0) return true;
    s.fx.push({ k: 'falldown', id: f.o, x: f.x, y: f.y, f: 1 });
    return false;
  });
}

// A paper screen stays torn for a while, then the dojo patches it up.
function moveScreens(s) {
  for (const c of s.screens) {
    if (c.hp > 0) continue;
    if (c.t === 0) {
      c.t = SCREEN_BACK;
      s.fx.push({ k: 'papertear', id: -1, x: c.x, y: c.y - SCREEN_H / 2, f: 1 });
    } else if (--c.t === 0) {
      c.hp = SCREEN_HP;
      s.fx.push({ k: 'paperup', id: -1, x: c.x, y: c.y - SCREEN_H / 2, f: 1 });
    }
  }
}

// The bike and the knife fly the same way, and differ only in what a hit does.
function moveThrown(s, list, playing, reach, onHit) {
  return list.filter((n) => {
    n.x += n.vx;
    n.t--;
    // Twice, because they fly further in a step than a screen is wide.
    if (stopAt(s, n.x, n.y) || stopAt(s, n.x - n.vx / 2, n.y)) {
      s.fx.push({ k: 'clank', id: n.o, x: n.x, y: n.y, f: Math.sign(n.vx) });
      return false;
    }
    const clone = cloneAt(s, n.o, n.x, n.y, reach);
    if (clone) {
      popClone(s, clone);
      return false;
    }
    for (const p of playing) {
      if (p.id === n.o || p.i > 0 || !overlaps(p, n.x, n.y, reach)) continue;
      if (!blocked(s, p, Math.sign(n.vx))) onHit(p, n);
      return false;
    }
    return n.t > 0;
  });
}

function moveBikes(s, playing) {
  s.bikes = moveThrown(s, s.bikes, playing, BIKE_HIT, (p, n) => {
    // The stun runs first, then the slow is what's left of this timer.
    Object.assign(p, { hk: BIKE_STUN, ss: BIKE_STUN + BIKE_SLOW, ds: 0 });
    credit(s, p, n.o);
    s.fx.push({ k: 'crash', id: p.id, x: p.x, y: p.y - PH / 2, f: Math.sign(n.vx) });
  });
}

function moveKnives(s, playing) {
  s.knives = moveThrown(s, s.knives, playing, KNIFE_HIT, (p, n) => {
    const owner = s.players.find((o) => o.id === n.o);
    if (owner) Object.assign(owner, { mk: p.id, mr: tuneSteps(owner, DEXTAR, 'time') });
    s.fx.push({ k: 'marked', id: p.id, x: p.x, y: p.y - PH / 2, f: Math.sign(n.vx) });
  });
}

// VI's grenade flies until it finds a floor. Then it opens, and pulls everyone in reach to the middle for a moment.
function moveVacs(s, playing) {
  s.vacs = s.vacs.filter((v) => {
    if (!v.open) {
      if (fly(s, v)) {
        Object.assign(v, { open: true, t: VAC_STEPS, vx: 0, vy: 0 });
        s.fx.push({ k: 'vacopen', id: v.o, x: v.x, y: v.y, f: 1 });
      }
      return v.y < H + 20;
    }
    for (const c of [...s.clones]) if (c.o !== v.o && Math.hypot(c.x - v.x, c.y - v.y) < VAC_RADIUS) popClone(s, c);
    for (const p of playing) {
      // A dash is the way out. It's fast enough to beat the pull, so nothing else needs to be.
      // The guard (Dec 14: its face only) keeps it off too.
      if (p.id === v.o || p.i > 0 || p.zp > 0 || guardFaces(p, Math.sign(p.x - v.x))) continue;
      const dx = v.x - p.x;
      const dy = v.y - p.y;
      const far = Math.hypot(dx, dy);
      if (far > VAC_RADIUS) continue;
      if (!v.hit.includes(p.id)) {
        v.hit.push(p.id);
        // A crate shield gives up one hit to stay out of it, for good.
        if (blocked(s, p, -Math.sign(dx))) {
          v.safe = [...(v.safe ?? []), p.id];
          continue;
        }
        credit(s, p, v.o);
        s.fx.push({ k: 'pulled', id: p.id, x: p.x, y: p.y - PH / 2, f: Math.sign(dx) });
      }
      if (v.safe?.includes(p.id)) continue;
      p.ss = v.sl ?? VAC_SLOW;
      if (far > 1) {
        const pull = Math.min(far, VAC_PULL) * (mechStage(p) ? MECH_KNOCK[mechStage(p)] : 1);
        p.x += (dx / far) * pull;
        p.y += (dy / far) * pull;
      }
      p.vx *= 0.6;
      p.vy = Math.min(p.vy, 0);
    }
    return --v.t > 0;
  });
}

// William tosses the folded turret down at his feet. It lands, unfolds, and counts its life from there.
export function throwTurret(s, p) {
  s.turrets.push({ id: s.nextId++, o: p.id, x: p.x + p.f * 12, y: p.y - PH + 6, vx: p.f * 1.2, vy: -7, g: false, f: p.f, a: p.f > 0 ? 0 : Math.PI, t: TURRET_LIFE, c: TURRET_WARM, hp: TURRET_HP });
  s.fx.push({ k: 'turretthrow', id: p.id, x: p.x, y: p.y - PH / 2, f: p.f });
}

// face: the way its lens looks (toward you).
export function throwGuard(s, p, face = p.f) {
  s.guards.push({ id: s.nextId++, o: p.id, x: p.x + face * 12, y: p.y - PH + 6, vx: face * 1.6, vy: -5, g: false, f: face, t: 0 });
  s.fx.push({ k: 'turretthrow', id: p.id, x: p.x, y: p.y - PH / 2, f: face });
}
function moveGuards(s) {
  s.guards = s.guards.filter((u) => {
    if (!u.g) {
      if (fly(s, u)) {
        Object.assign(u, { g: true, vx: 0, vy: 0 });
        s.fx.push({ k: 'guardset', id: u.o, x: u.x, y: u.y, f: u.f });
      }
      return u.y < H + 20;
    }
    return ++u.t < GUARD_LIFE + GUARD_FOLD;
  });
}
// The shield whose lens a round strikes on this step, if any: up, not the shooter's, the round coming at its face.
function guardOn(s, b, lo, hi) {
  const dir = Math.sign(b.vx);
  const lensX = (u) => u.x + u.f * (GUARD_BULGE * domeX((u.y - b.y) / GUARD_H) + 1);
  const u = s.guards.find((u) => u.g && u.t >= GUARD_OPEN && u.t < GUARD_LIFE && u.o !== b.o && dir === -u.f && b.y > u.y - GUARD_H && b.y < u.y && hi > Math.min(u.x, lensX(u)) - 3 && lo < Math.max(u.x, lensX(u)) + 3);
  if (!u) return null;
  Object.assign(u, { hk: s.tick, hy: b.y });
  const x = lensX(u);
  if (b.g === ROCKET) blast(s, x, b.y, ROCKET_RADIUS, b.k, u.o, false, b.o);
  else if (b.g !== FLAME) s.fx.push({ k: 'guardhit', id: b.o, x, y: b.y, f: dir, g: b.g });
  return u;
}

// Three beams one after another, at the heights given. Each one waits for the one before to finish.
export function fireLasers(s, owner, heights) {
  heights.forEach((y, i) => s.lasers.push({ id: s.nextId++, o: owner, y, t: -1 - i * LASER_EACH, hit: [] }));
}

// It aims at you all the time, but shoots only at where you are when it fires, so anyone moving is hard to hit.
function moveTurrets(s) {
  s.turrets = s.turrets.filter((u) => {
    if (!u.g) {
      if (fly(s, u)) {
        Object.assign(u, { g: true, vx: 0, vy: 0 });
        s.fx.push({ k: 'turretset', id: u.o, x: u.x, y: u.y, f: u.f });
      }
      return u.y < H + 20;
    }
    if (u.hp <= 0 || --u.t <= 0) {
      s.fx.push({ k: 'turretout', id: u.o, x: u.x, y: u.y - TURRET_H / 2, f: u.f });
      return false;
    }
    const mx = u.x;
    const my = u.y - TURRET_H + 8;
    const foe = nearestFoe(s, u.o, { x: mx, y: my });
    if (foe) {
      u.a = Math.atan2(foe.y - PH / 2 - my, foe.x - mx);
      u.f = Math.cos(u.a) < 0 ? -1 : 1;
    }
    if (u.c > 0) u.c--;
    if (u.c === 0 && foe) {
      u.c = TURRET_FIRE;
      const speed = GUNS[PISTOL].speed;
      const vx = Math.cos(u.a) * speed;
      s.bullets.push({ id: s.nextId++, x: mx + Math.cos(u.a) * 18, y: my + Math.sin(u.a) * 18, vx: Math.abs(vx) < 0.01 ? u.f * 0.01 : vx, vy: Math.sin(u.a) * speed, o: u.o, t: TURRET_SHOT_LIFE, k: GUNS[PISTOL].knock, g: PISTOL });
      s.fx.push({ k: 'turretshot', id: u.o, x: mx + Math.cos(u.a) * 18, y: my + Math.sin(u.a) * 18, f: u.f, a: u.a });
    }
    return true;
  });
}

// Waiting (t below 0), warning, deadly for LASER_LIVE steps, then fading. It passes through its owner, his dog and his turret.
function moveLasers(s, playing) {
  s.lasers = s.lasers.filter((m) => {
    m.t++;
    if (m.t === 0) s.fx.push({ k: 'laserwarn', id: m.o, x: W / 2, y: m.y, f: 1 });
    if (m.t === LASER_WARN) s.fx.push({ k: 'laserfire', id: m.o, x: W / 2, y: m.y, f: 1 });
    if (m.t >= LASER_WARN && m.t < LASER_WARN + LASER_LIVE) {
      for (const p of playing) {
        if (p.id === m.o || p.i > 0 || m.hit.includes(p.id) || m.y < p.y - hitH(p) - LASER_HALF || m.y > p.y + LASER_HALF) continue;
        m.hit.push(p.id);
        const away = Math.sign(p.x - W / 2) || 1;
        if (push(s, p, away * LASER_KNOCK, LASER_LIFT, m.o)) s.fx.push({ k: 'laserhit', id: p.id, x: p.x, y: m.y, f: away });
      }
    }
    return m.t < LASER_EACH - 1;
  });
}

// ---------- Ken's kit (Area 2, mine, unconfirmed). Only his fight room starts either move, so PvP and Practice never meet them. ----------
// Rockslide: the ground shakes SLIDE_WARN where the rocks will come down, then SLIDE_ROCKS boulders drop onto that end of the row, one every SLIDE_GAP,
// and bound along it faster than you run. They follow the ledges: off an end they fall to the row below and keep rolling, so a slide up high sweeps down.
// Jump them or dash through. They never touch the man who cut them loose.
export const SLIDE_WARN = secs(1.5);
export const SLIDE_GAP = secs(0.8);
export const SLIDE_ROCKS = 3;
export const BOULDER_SPEED = 8.5;
const BOULDER_FALL = 9;
const BOULDER_KNOCK = 42;
const BOULDER_LIFT = -10;
// Dec 15 (Adrian: "make em destructable via shooting 3 times"): a rock takes BOULDER_HP shots' worth, weighted like the guard's (a pistol
// round 1, a pellet 0.4, a minigun round 0.5, a flame lick 0.1); a rocket breaks it at once. Each shot chips it ('rockchip', with how
// cracked it is now), the last splits it apart ('rocksmash'). His own shots never touch his rocks. Mine, unseen.
export const BOULDER_HP = 3;
// 0 whole, 1 cracked, 2 about to split.
export const boulderStage = (b) => ((b.hp ?? BOULDER_HP) > BOULDER_HP - 1 + 1e-9 ? 0 : (b.hp ?? BOULDER_HP) > 1 + 1e-9 ? 1 : 2);
// A shot into a rock: chip it, or split it at none left. Returns nothing; the caller stops the round.
function chipBoulder(s, r, dmg, dir, y, g) {
  r.hp = (r.hp ?? BOULDER_HP) - dmg;
  if (r.hp <= 1e-9) {
    s.boulders = s.boulders.filter((o) => o !== r);
    s.fx.push({ k: 'rocksmash', id: r.o, x: r.x, y: r.y, f: dir, r: r.r, s: r.id });
  } else if (g !== FLAME || Math.random() < 0.15) s.fx.push({ k: 'rockchip', id: r.o, x: r.x - dir * r.r * 0.8, y, f: dir, r: r.r, st: boulderStage(r), s: r.id });
}
const boulderAt = (s, b, lo, hi) => s.boulders.find((r) => r.o !== b.o && lo < r.x + r.r && hi > r.x - r.r && b.y > r.y - r.r * 2 && b.y < r.y + 2);
// Big throw: he whirls it BIG_WIND overhead, it goes up, its shadow follows you BIG_FOLLOW, stops, and BIG_DROP later it lands.
// Anyone under it, feet on that floor or jumping less than BIG_REACH_UP, is held BIG_HOLD. It lies there BIG_LIE before he pulls it back.
export const BIG_WIND = secs(0.9);
export const BIG_FOLLOW = secs(0.8);
export const BIG_DROP = secs(0.7);
export const BIG_LAND = BIG_WIND + BIG_FOLLOW + BIG_DROP;
export const BIG_LIE = secs(0.6);
export const BIG_R = 70;
export const BIG_HOLD = secs(2);
const BIG_REACH_UP = 60;

// The highest floor at or below a point, straight down, or nothing.
const floorBelow = (x, y) => Math.min(...PLATFORMS.filter((pl) => x > pl.x && x < pl.x + pl.w && pl.y >= y - 2).map((pl) => pl.y));

// f is the way the rocks roll; they come down on the row's far end from where they're going.
export function startSlide(s, owner, y, f) {
  const row = PLATFORMS.filter((pl) => pl.y === y);
  const x = f > 0 ? Math.min(...row.map((pl) => pl.x)) + 16 : Math.max(...row.map((pl) => pl.x + pl.w)) - 16;
  s.slides.push({ id: s.nextId++, o: owner, x, y, f, t: 0 });
  const lip = MAPS[s.map].slideFrom?.[f > 0 ? 0 : 1];
  s.fx.push({ k: 'slidewarn', id: owner, x, y, f, ...(lip && { lx: lip[0], ly: lip[1] }) });
  return x;
}

// Off a cliff's lip onto the row's end: dropped (no faster across than a rolling rock), tossed up a little when the end is far out, so it
// comes down on the end at the step it reaches the row.
export function offLip([lx, ly], sl) {
  const dy = sl.y - ly;
  const h = LOB_GRAVITY / 2;
  const n = Math.max((-h + Math.sqrt(h * h + 2 * LOB_GRAVITY * dy)) / LOB_GRAVITY, Math.abs(sl.x - lx) / BOULDER_SPEED);
  return { x: lx, y: ly, vx: (sl.x - lx) / n, vy: (dy - h * n * (n + 1)) / n };
}
function moveSlides(s) {
  s.slides = s.slides.filter((sl) => {
    const after = ++sl.t - SLIDE_WARN;
    if (after >= 0 && after % SLIDE_GAP === 0) {
      const r = Math.round(15 + Math.random() * 7);
      // Falling, it ignores every floor above its row (`to`); landed, it rolls like anything else.
      const lip = MAPS[s.map].slideFrom?.[sl.f > 0 ? 0 : 1];
      if (lip) s.boulders.push({ id: s.nextId++, o: sl.o, ...offLip(lip, sl), f: sl.f, r, to: sl.y, g: false, hit: [], hp: BOULDER_HP });
      else s.boulders.push({ id: s.nextId++, o: sl.o, x: sl.x, y: -10, vx: 0, vy: BOULDER_FALL, f: sl.f, r, to: sl.y, g: false, hit: [], hp: BOULDER_HP });
    } else if (after < 0 && after % 9 === 0) {
      const lip = MAPS[s.map].slideFrom?.[sl.f > 0 ? 0 : 1];
      s.fx.push({ k: 'quake', id: sl.o, x: sl.x, y: sl.y, f: sl.f, ...(lip && { lx: lip[0], ly: lip[1] }) });
    }
    return sl.t < SLIDE_WARN + (SLIDE_ROCKS - 1) * SLIDE_GAP;
  });
}

// y is the bottom of the rock, where it touches the floor.
function moveBoulders(s, playing) {
  s.boulders = s.boulders.filter((b) => {
    const oldY = b.y;
    b.vy += LOB_GRAVITY;
    b.x += b.vx;
    b.y += b.vy;
    b.g = false;
    const floor = b.vy > 0 && PLATFORMS.find((pl) => pl.y >= b.to && oldY <= pl.y && b.y >= pl.y && b.x > pl.x && b.x < pl.x + pl.w);
    if (floor) {
      const first = b.to > 0;
      Object.assign(b, { y: floor.y, to: 0, g: true, vx: b.f * BOULDER_SPEED, vy: first ? -7 : -(3.5 + Math.random() * 2.5) });
      s.fx.push({ k: first ? 'boulderland' : 'boulderbump', id: b.o, x: b.x, y: b.y, f: b.f, r: b.r });
    }
    for (const p of playing) {
      if (p.id === b.o || p.i > 0 || b.hit.includes(p.id) || !overlaps(p, b.x, b.y - b.r, b.r)) continue;
      b.hit.push(p.id);
      const dir = Math.sign(b.vx) || Math.sign(p.x - b.x) || 1;
      if (push(s, p, dir * BOULDER_KNOCK, BOULDER_LIFT, b.o)) s.fx.push({ k: 'boulderhit', id: p.id, x: p.x, y: b.y - b.r, f: dir });
    }
    return b.y < H + 60 && b.x > -80 && b.x < W + 80;
  });
}

export function throwBigNet(s, p) {
  s.bignets.push({ id: s.nextId++, o: p.id, t: 0, x: p.x, y: p.y, f: p.f });
  s.fx.push({ k: 'bigwhirl', id: p.id, x: p.x, y: p.y - PH, f: p.f });
}

function moveBigNets(s, playing) {
  s.bignets = s.bignets.filter((n) => {
    n.t++;
    if (n.t === BIG_WIND) {
      const by = s.players.find((o) => o.id === n.o);
      s.fx.push({ k: 'bigthrow', id: n.o, x: by?.x ?? n.x, y: (by?.y ?? n.y) - PH, f: n.f });
    }
    if (n.t < BIG_WIND + BIG_FOLLOW) {
      const foe = nearestFoe(s, n.o, n);
      if (foe) {
        n.x += (foe.x - n.x) * 0.3;
        const under = floorBelow(foe.x, foe.y);
        n.y = Number.isFinite(under) ? under : foe.y;
      }
    }
    if (n.t === BIG_LAND) {
      s.fx.push({ k: 'bignetland', id: n.o, x: n.x, y: n.y, f: 1 });
      for (const p of playing) {
        if (p.id === n.o || p.i > 0 || Math.abs(p.x - n.x) > BIG_R || p.y < n.y - BIG_REACH_UP || p.y > n.y + 4) continue;
        if (blocked(s, p, Math.sign(p.x - n.x) || 1)) continue;
        Object.assign(p, { n: n.h ?? BIG_HOLD, nf: n.h ?? BIG_HOLD, vx: 0 });
        n.c = 1;
        n.cx = p.x;
        s.fx.push({ k: 'snare', id: p.id, x: p.x, y: p.y - PH / 2, f: 1, net: 2 });
      }
    }
    return n.t < BIG_LAND + BIG_LIE;
  });
}

// ---------- Emman's kit (Area 4, Adrian picked the three moves Nov 8; every number here is mine, unconfirmed). Only his fight room starts them. ----------
// Loose the Catch: a cage comes down out of the trees on a rope over your floor's far end and hangs there rattling (CAGE_WARN). His hatchet cuts it,
// it drops and smashes (anyone under it is thrown), and the bear inside rears up and roars (BEAR_ROAR), then charges you along the floors.
// It leaps gaps, jumps up a row after you, turns back when it overshoots, and can't be outrun. It throws anyone it hits, Emman included.
// Jump it, dash through it, or put BEAR_HP into it and it runs off into the trees. It leaves by itself after BEAR_LIFE.
export const CAGE_WARN = secs(1.5);
export const CAGE_HANG = 150;
export const CAGE_W = 60;
const CAGE_KNOCK = 30;
export const BEAR_ROAR = secs(0.7);
export const BEAR_W = 72;
export const BEAR_H = 44;
export const BEAR_HP = 3;
const BEAR_LIFE = secs(9);
const BEAR_SPEED = 7.5;
const BEAR_KNOCK = 46;
const BEAR_LIFT = -11;
const BEAR_SKID = 10;
const BEAR_LEAP = -10;
// Bear states: hanging, falling cage, roaring, charging, skidding round, running off.
export const BEAR = { HANG: 0, FALL: 1, ROAR: 2, RUN: 3, SKID: 4, FLEE: 5 };
// Snare Line: he flings three nooses onto three floors (yours, under your feet, and the two nearest), each tied to a bent sapling up in the canopy.
// SNARE_WARN later they spring: anyone standing in a loop, or jumping less than SNARE_JUMP over it, is hoisted SNARE_LIFT up by the ankles and hangs
// SNARE_HOLD. Any hit while hanging cuts the line and sends you flying. Out of the loop, over it, or a dash, and it whips up empty.
export const SNARE_WARN = secs(1.5);
export const SNARE_R = 32;
export const SNARE_LIFT = 46;
export const SNARE_HOLD = secs(1.5);
const SNARE_JUMP = 50;
const SNARE_AFTER = secs(0.6);
// The Drive: he blows his horn; the beaters in the trees on one side start up, and for DRIVE_LIVE everything in the wood runs the other way:
// birds, leaves, and you, DRIVE_PUSH a step toward the edge you're nearest. That's under half your run, so walking against it wins. He's braced: never him.
export const DRIVE_WARN = secs(1.5);
export const DRIVE_LIVE = secs(4);
export const DRIVE_PUSH = 2.6;

// The floor under a point, or failing that the nearest one.
function floorFor(x, y) {
  const under = PLATFORMS.filter((pl) => x > pl.x && x < pl.x + pl.w && pl.y >= y - 2).sort((a, b) => a.y - b.y)[0];
  return under ?? [...PLATFORMS].sort((a, b) => Math.abs(a.x + a.w / 2 - x) + Math.abs(a.y - y) - (Math.abs(b.x + b.w / 2 - x) + Math.abs(b.y - y)))[0];
}

// The cage comes down on the end of your floor away from you, so the bear has the length of it to come at you.
export function looseBear(s, owner, foe) {
  const pl = floorFor(foe.x, foe.y);
  const left = foe.x > pl.x + pl.w / 2;
  const x = pl.w < CAGE_W * 2.4 ? pl.x + pl.w / 2 : left ? pl.x + CAGE_W / 2 + 6 : pl.x + pl.w - CAGE_W / 2 - 6;
  s.bears.push({ id: s.nextId++, o: owner, x, y: pl.y, cy: pl.y - CAGE_HANG, vx: 0, vy: 0, f: Math.sign(foe.x - x) || 1, t: 0, st: BEAR.HANG, hp: BEAR_HP, g: true, hit: [], c: 0 });
  s.fx.push({ k: 'cagedown', id: owner, x, y: pl.y, f: 1 });
  return x;
}

function moveBears(s, playing) {
  s.bears = s.bears.filter((b) => {
    b.t++;
    if (b.st === BEAR.HANG) {
      if (b.t === CAGE_WARN - 9) {
        const by = s.players.find((o) => o.id === b.o);
        if (by) s.fx.push({ k: 'hatchet', id: b.o, x: by.x + by.f * 10, y: by.y - 26, f: by.f, tx: b.x, ty: b.y - CAGE_HANG - 60 });
      }
      if (b.t >= CAGE_WARN) {
        b.st = BEAR.FALL;
        s.fx.push({ k: 'cagecut', id: b.o, x: b.x, y: b.y - CAGE_HANG - 60, f: 1 });
      }
      return true;
    }
    if (b.st === BEAR.FALL) {
      b.vy += GRAVITY;
      b.cy = Math.min(b.y, b.cy + b.vy);
      if (b.cy < b.y) return true;
      Object.assign(b, { st: BEAR.ROAR, t: 0, vy: 0, wx: b.x, wy: b.y });
      s.fx.push({ k: 'cageland', id: b.o, x: b.x, y: b.y, f: b.f });
      for (const p of playing) {
        if (p.id === b.o || p.i > 0 || Math.abs(p.x - b.x) > CAGE_W / 2 || p.y < b.y - 60 || p.y > b.y + 4) continue;
        const away = Math.sign(p.x - b.x) || b.f;
        if (push(s, p, away * CAGE_KNOCK, -12, b.o)) s.fx.push({ k: 'cagecrush', id: p.id, x: p.x, y: p.y - PH / 2, f: away });
      }
      return true;
    }
    if (b.st === BEAR.ROAR) {
      if (b.t === 6) s.fx.push({ k: 'bearroar', id: b.o, x: b.x + b.f * 20, y: b.y - BEAR_H, f: b.f });
      if (b.t >= BEAR_ROAR) Object.assign(b, { st: BEAR.RUN, t: 0 });
      return true;
    }
    // Shot enough, or tired of it: off into the trees, harmless.
    if (b.st !== BEAR.FLEE && (b.hp <= 0 || b.t > BEAR_LIFE)) {
      Object.assign(b, { st: BEAR.FLEE, f: b.x < W / 2 ? -1 : 1 });
      s.fx.push({ k: b.hp <= 0 ? 'bearhurt' : 'bearleave', id: b.o, x: b.x, y: b.y - BEAR_H / 2, f: b.f });
    }
    const foe = b.st === BEAR.FLEE ? null : nearestFoe(s, b.o, b);
    if (b.c > 0) b.c--;
    if (b.st === BEAR.SKID) {
      b.vx *= 0.78;
      if (--b.c <= 0) Object.assign(b, { st: BEAR.RUN, f: -b.f, hit: [] });
    } else {
      b.vx = b.f * BEAR_SPEED * (b.st === BEAR.FLEE ? 1.15 : 1);
      if (b.g && b.st === BEAR.RUN) {
        const dx = foe ? foe.x - b.x : 0;
        const above = foe && foe.y < b.y - 40 && Math.abs(dx) < 120 && PLATFORMS.some((pl) => pl.y < b.y && pl.y >= b.y - 85 && b.x > pl.x - 10 && b.x < pl.x + pl.w + 10);
        const ahead = b.x + b.f * 30;
        if (above && b.c === 0) {
          b.vy = JUMP_1;
          b.c = 20;
          s.fx.push({ k: 'bearleap', id: b.o, x: b.x, y: b.y, f: b.f });
        } else if (foe && dx * b.f < -70) {
          Object.assign(b, { st: BEAR.SKID, c: BEAR_SKID });
          s.fx.push({ k: 'bearskid', id: b.o, x: b.x, y: b.y, f: b.f });
        } else if (!floorAhead(s, b, b.f)) {
          // Off the end: across a gap if there's ground to land on, never into the fog.
          const [lo, hi] = b.f > 0 ? [ahead, ahead + 150] : [ahead - 150, ahead];
          const landing = PLATFORMS.some((pl) => pl.y >= b.y - 2 && pl.x < hi && pl.x + pl.w > lo);
          if (landing) {
            b.vy = BEAR_LEAP;
            s.fx.push({ k: 'bearleap', id: b.o, x: b.x, y: b.y, f: b.f });
          } else {
            Object.assign(b, { st: BEAR.SKID, c: BEAR_SKID });
            s.fx.push({ k: 'bearskid', id: b.o, x: b.x, y: b.y, f: b.f });
          }
        }
      }
    }
    const wasUp = !b.g;
    b.vy = Math.min(b.vy + GRAVITY, MAX_FALL);
    moveBody(b, BEAR_W / 2, BEAR_H, s.walls, false);
    if (wasUp && b.g) s.fx.push({ k: 'bearland', id: b.o, x: b.x, y: b.y, f: b.f });
    if (b.st !== BEAR.FLEE) {
      for (const p of playing) {
        if (p.i > 0 || b.hit.includes(p.id) || !overlaps(p, b.x, b.y - BEAR_H / 2, BEAR_W / 2 - PW / 2)) continue;
        b.hit.push(p.id);
        const dir = Math.abs(b.vx) > 1 ? Math.sign(b.vx) : Math.sign(p.x - b.x) || b.f;
        if (push(s, p, dir * BEAR_KNOCK, BEAR_LIFT, b.o)) s.fx.push({ k: 'bearhit', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
      }
    }
    return b.y < H + 60 && b.x > -120 && b.x < W + 120;
  });
}

// The two floors nearest yours get a noose in their middle; yours gets one under your feet.
export function setSnares(s, owner, foe) {
  const mine = floorFor(foe.x, foe.y);
  const others = PLATFORMS.filter((pl) => pl !== mine)
    .sort((a, b) => Math.hypot(a.x + a.w / 2 - foe.x, a.y - foe.y) - Math.hypot(b.x + b.w / 2 - foe.x, b.y - foe.y))
    .slice(0, 2);
  const spots = [{ x: Math.max(mine.x + 12, Math.min(foe.x, mine.x + mine.w - 12)), y: mine.y }, ...others.map((pl) => ({ x: pl.x + pl.w / 2, y: pl.y }))];
  for (const [i, at] of spots.entries()) s.snares.push({ id: s.nextId++, o: owner, x: Math.round(at.x), y: at.y, t: -i * 2, c: -1, side: i % 2 ? -1 : 1 });
  return spots;
}

function moveSnares(s, playing) {
  s.snares = s.snares.filter((r) => {
    r.t++;
    if (r.t === SNARE_WARN) {
      s.fx.push({ k: 'snarespring', id: r.o, x: r.x, y: r.y, f: r.side });
      const p = playing.find((p) => p.id !== r.o && p.i === 0 && Math.abs(p.x - r.x) < SNARE_R && p.y > r.y - SNARE_JUMP && p.y <= r.y + 4 && !s.snares.some((o) => o.c === p.id));
      if (p && !blocked(s, p, Math.sign(p.x - r.x) || r.side)) {
        r.c = p.id;
        Object.assign(p, { n: SNARE_HOLD, nf: SNARE_HOLD });
        s.fx.push({ k: 'snare', id: p.id, x: r.x, y: r.y - SNARE_LIFT - PH / 2, f: 1 });
      }
    }
    if (r.c >= 0) {
      const p = s.players.find((o) => o.id === r.c);
      // A hit while hanging (a push, which leaves speed behind) cuts the line, and so does respawning.
      if (!p || p.lives <= 0 || p.n <= 0 || p.i > 0 || p.vx !== 0 || p.vy < 0) {
        if (p && p.n > 0 && p.i === 0) {
          p.n = 0;
          s.fx.push({ k: 'snarecut', id: r.o, x: r.x, y: r.y - SNARE_LIFT - PH, f: Math.sign(p.vx) || 1 });
        }
        r.c = -2;
        r.t = SNARE_WARN + SNARE_HOLD;
      } else Object.assign(p, { x: r.x, y: r.y - SNARE_LIFT, vx: 0, vy: 0, g: false });
    }
    return r.c >= 0 || r.t < (r.c === -2 ? SNARE_WARN + SNARE_HOLD + SNARE_AFTER : SNARE_WARN + SNARE_AFTER);
  });
}

// f is the way the wood runs: toward the edge you're nearest.
export function startDrive(s, owner, f) {
  s.drives.push({ id: s.nextId++, o: owner, f, t: 0 });
  s.fx.push({ k: 'horn', id: owner, x: 0, y: 0, f });
}

function moveDrives(s, playing) {
  s.drives = s.drives.filter((d) => {
    d.t++;
    if (d.t === DRIVE_WARN) s.fx.push({ k: 'drive', id: d.o, x: d.f > 0 ? 0 : W, y: 0, f: d.f });
    if (d.t > DRIVE_WARN) for (const p of playing) if (p.id !== d.o && p.i === 0 && !(p.zp > 0) && !s.snares.some((r) => r.c === p.id)) p.x += d.f * DRIVE_PUSH;
    return d.t < DRIVE_WARN + DRIVE_LIVE;
  });
}

// ---------- Bourbon's kit (Area 10; Adrian picked the moves Nov 8, redone Dec 9: Groundswell and Standing Stone gone, Sinking Slab, Root Lash
// and The Last Stone in; every number here is mine, unconfirmed). Only his fight room starts them.
// Sinking Slab (Adrian, Dec 9): his mark on the slab you stand on; SLAB_WARN later it sinks into the drop and takes whoever's on it under,
// stays down SLAB_UNDER and rises back to its place. Jump to another.
export const SLAB_WARN = secs(1.5);
export const SLAB_DROP = secs(1);
export const SLAB_UNDER = secs(6);
export const SLAB_RISE = secs(1.2);
// Root Lash (Adrian, Dec 9): roots whip out of the hall's wall on his side and run along your row, one after another, to the far wall.
// Decided the moment the front reaches you: feet on that row and you're shoved on, away from him; over it (a jump) or dashing, it passes.
export const LASH_WARN = secs(1.5);
export const LASH_RUN = secs(1.2);
export const LASH_AFTER = secs(0.5);
// How high over the row the roots whip: a jump clears it.
export const LASH_H = 26;
const LASH_KNOCK = 40;
const LASH_LIFT = -8;
// The Last Stone (Adrian, Dec 9: once, on his last life. He goes up onto the top slab and raises two of his walls, shorter than his own, at
// its far ends, a gap each side of him to land in; the slabs sink in pairs from the outside in until only a way up to him is left; he
// stands still; any shot that lands on him ends it: the walls go down and the slabs come back. The rifle goes through these walls like any
// other. A real ultimate: earthquake, grit from the roof, his hands up, an aura.) Mine: it needs formation A (the kit sends the grove home
// first), the timings, the pairs and the way up (0, 4, 7, 9).
export const LAST_RISE = secs(2);
export const LAST_WALL_H = 56;
export const LAST_WALL_UP = 18;
const LAST_TOP = 9;
// Each wall's middle this far in from the slab's end, so its broken foot stays on the stone; the gap beside him stays wider than you.
export const LAST_INSET = 22;
export const LAST_PAIRS = [[3, 6], [2, 8], [1, 5]];
export const LAST_FIRST = secs(1);
export const LAST_PAIR_EVERY = secs(2.5);
// While it runs you come back over the upper left slab (230-360 at 195), on the way up: the usual spots are under.
const LAST_SPAWN = [295, 295, 295, 295];
// The Little Ones: the canopy over three floors shakes (LITTLE_WARN), and his little ones drop out of it curled up, one after another,
// land (a bump to anyone right under), get up and waddle at you along their floor, turning at an edge or a wall. Walking into one shoves you.
// Land on one and it's flattened (you bounce, your second jump back); shoot one and it flies off. They never touch him. Gone after LITTLE_LIFE.
export const LITTLE = { WAIT: 0, FALL: 1, UP: 2, WALK: 3, FLAT: 4, FLOWN: 5 };
export const LITTLE_WARN = secs(1.5);
export const LITTLE_GAP = 8;
export const LITTLE_UP = secs(0.5);
export const LITTLE_W = 26;
export const LITTLE_H = 24;
export const LITTLE_LIFE = secs(10);
export const LITTLE_FLAT = secs(1.2);
export const LITTLE_SPEED = 1.4;
// The ring under one as it falls: the bump's reach.
export const LITTLE_R = LITTLE_W / 2 + PW / 2;
const LITTLE_KNOCK = 16;
const LITTLE_LIFT = -7;
const LITTLE_EDGE = 30;
const LITTLE_AGAIN = 30;
const LITTLE_TURN = 20;
const LITTLE_BOUNCE = -13;
export const LITTLE_FROM = -40;

// The slab under you (or the nearest one) goes, unless he's on it, it's going already, or the grove is moving.
export function sinkSlab(s, owner, foe) {
  const g = groveOf(s, owner);
  if (g.t < GROVE_END || g.ls) return -1;
  const pl = floorFor(foe.x, foe.y);
  const i = g.slots.indexOf(pl);
  const boss = s.players.find((p) => p.id === owner);
  if (i < 0 || s.sinks.some((k) => k.i === i) || (boss?.g && floorFor(boss.x, boss.y) === pl)) return -1;
  sinkSlot(s, owner, i, SLAB_WARN + SLAB_DROP + SLAB_UNDER);
  return i;
}

// up: the step it starts back up; 0 holds it under until told (The Last Stone).
function sinkSlot(s, owner, i, up) {
  const pl = s.grove.slots[i];
  s.sinks.push({ id: s.nextId++, o: owner, i, t: 0, y: pl.y, up });
  s.fx.push({ k: 'sinkcall', id: owner, x: pl.x + pl.w / 2, y: pl.y, f: 1, w: pl.w });
}

// A sinking slot's height t steps in (y its home): down into the dark, under, back up. Shared with mosshall.js, which draws from it.
export function slabY(t, up, y) {
  const d = t - SLAB_WARN;
  if (d <= 0) return y;
  if (!up || t < up) return y + (GROVE_DEEP - y) * Math.min(1, d / SLAB_DROP) ** 2;
  const u = Math.min(1, (t - up) / SLAB_RISE);
  return GROVE_RISE + (y - GROVE_RISE) * (1 - (1 - u) ** 3);
}

function moveSinks(s) {
  if (!s.sinks.length) return;
  const g = s.grove;
  s.sinks = s.sinks.filter((k) => {
    k.t++;
    const pl = g.slots[k.i];
    const at = { id: k.o, x: pl.x + pl.w / 2, y: k.y, f: 1, w: pl.w };
    if (k.t === SLAB_WARN) s.fx.push({ k: 'sinkgo', ...at });
    if (k.t === k.up) s.fx.push({ k: 'sinkrise', ...at });
    const y = Math.round(slabY(k.t, k.up, k.y));
    if (y !== pl.y) {
      carrySlab(s, pl, 0, y - pl.y);
      pl.y = y;
    }
    return !k.up || k.t < k.up + SLAB_RISE;
  });
  // A slab under the drop is no floor: the bots stop counting on it and nobody comes back over it.
  const floors = g.slots.filter((pl) => pl && pl.y < H);
  if (floors.length !== g.floors.length) g.floors = floors;
  groveFloors(g);
}

export function startLash(s, owner, foe) {
  const boss = s.players.find((p) => p.id === owner);
  const pl = floorFor(foe.x, foe.y);
  const d = Math.sign(foe.x - (boss?.x ?? W / 2)) || 1;
  s.lashes.push({ id: s.nextId++, o: owner, y: pl.y, d, t: 0, hit: [] });
  s.fx.push({ k: 'lashcall', id: owner, x: d > 0 ? 0 : W, y: pl.y, f: d });
  return { y: pl.y, d };
}

// Where the roots' front is t steps in: from the wall on his side to the far one.
export function lashFront(l, t) {
  const u = Math.max(0, Math.min(1, (t - LASH_WARN) / LASH_RUN));
  return l.d > 0 ? u * W : W - u * W;
}

function moveLashes(s, playing) {
  s.lashes = s.lashes.filter((l) => {
    l.t++;
    if (l.t === LASH_WARN) s.fx.push({ k: 'lashgo', id: l.o, x: l.d > 0 ? 0 : W, y: l.y, f: l.d });
    if (l.t >= LASH_WARN && l.t <= LASH_WARN + LASH_RUN) {
      const x = lashFront(l, l.t);
      for (const p of playing) {
        if (p.id === l.o || l.hit.includes(p.id) || (p.x - x) * l.d > 0) continue;
        l.hit.push(p.id);
        if (p.i > 0 || p.y > l.y + 4 || p.y < l.y - LASH_H) continue;
        if (push(s, p, l.d * LASH_KNOCK, LASH_LIFT, l.o)) s.fx.push({ k: 'lashhit', id: p.id, x: p.x, y: p.y - PH / 2, f: l.d });
      }
    }
    return l.t < LASH_WARN + LASH_RUN + LASH_AFTER;
  });
}

// Only from formation A, at rest, nothing sinking. Returns whether it started.
export function startLastStone(s, owner) {
  const g = groveOf(s, owner);
  const p = s.players.find((o) => o.id === owner);
  if (!p || g.t < GROVE_END || g.to !== 0 || s.sinks.length || g.ls) return false;
  const top = g.slots[LAST_TOP];
  g.ls = { t: 0, x0: p.x, y0: p.y, x: top.x + top.w / 2, y: top.y, lt: p.lt };
  s.fx.push({ k: 'lastcall', id: owner, x: p.x, y: p.y, f: 1 });
  groveFloors(g);
  return true;
}

function moveLastStone(s) {
  const g = s.grove;
  const ls = g?.ls;
  if (!ls) return;
  ls.t++;
  const p = s.players.find((o) => o.id === g.o && o.lives > 0);
  if (!p) return endLastStone(s);
  // The hall quakes the whole time: the floor shaking, grit off the roof.
  if (ls.t % 10 === 0) s.fx.push({ k: 'quake', id: g.o, x: 0, y: 0, f: 1 });
  if (ls.t <= LAST_RISE) {
    // Up off his slab in an arc to the top one, out of reach of anything on the way.
    const e = smooth(ls.t / LAST_RISE);
    Object.assign(p, { x: ls.x0 + (ls.x - ls.x0) * e, y: ls.y0 + (ls.y - ls.y0) * e - 90 * Math.sin(Math.PI * e), vx: 0, vy: 0, g: ls.t === LAST_RISE, i: Math.max(p.i, 2) });
    if (ls.t < LAST_RISE) return;
    const top = g.slots[LAST_TOP];
    for (const side of [-1, 1]) {
      const x = side < 0 ? top.x + LAST_INSET : top.x + top.w - LAST_INSET;
      s.walls.push({ id: s.nextId++, o: g.o, x, y: top.y, hp: 999, mh: 999, t: 1e6, full: 1e6, h: LAST_WALL_H, ru: LAST_WALL_UP, foot: 0.6, last: 1 });
      s.fx.push({ k: 'lastwall', id: g.o, x, y: top.y, f: side });
      // Anyone standing where one comes up is thrown off the slab's end.
      for (const o of s.players) if (o.id !== g.o && o.lives > 0 && Math.abs(o.x - x) < WALL_W / 2 + PW / 2 && Math.abs(o.y - top.y) < 4) push(s, o, side * 20, -10, g.o);
    }
    ls.lt = p.lt;
    return;
  }
  // Behind them he stands still; a shot that lands ends it.
  if (p.lt > ls.lt) return endLastStone(s);
  ls.lt = p.lt;
  const k = ls.t - LAST_RISE - LAST_FIRST;
  const n = k / LAST_PAIR_EVERY;
  if (k >= 0 && Number.isInteger(n) && n < LAST_PAIRS.length) for (const i of LAST_PAIRS[n]) sinkSlot(s, g.o, i, 0);
}

// The walls go down with their dust; every slab it took starts back up (one still in its warning just stays).
export function endLastStone(s) {
  const g = s.grove;
  if (!g?.ls) return;
  const boss = s.players.find((o) => o.id === g.o);
  s.fx.push({ k: 'lastend', id: g.o, x: boss?.x ?? W / 2, y: boss?.y ?? 0, f: 1 });
  g.ls = null;
  for (const w of s.walls) if (w.last) w.t = 1;
  s.sinks = s.sinks.filter((k) => k.up || (k.t >= SLAB_WARN && (k.up = Math.max(k.t + 1, SLAB_WARN + SLAB_DROP))));
  groveFloors(g);
}

// One on your floor a little way off, coming at you; one on each of the two floors nearest yours.
export function dropLittles(s, owner, foe) {
  const mine = floorFor(foe.x, foe.y);
  const others = PLATFORMS.filter((pl) => pl !== mine)
    .sort((a, b) => Math.hypot(a.x + a.w / 2 - foe.x, a.y - foe.y) - Math.hypot(b.x + b.w / 2 - foe.x, b.y - foe.y))
    .slice(0, 2);
  const inside = (pl, x) => (pl.w < LITTLE_EDGE * 2 + LITTLE_W * 2 ? pl.x + pl.w / 2 : Math.max(pl.x + LITTLE_EDGE + LITTLE_W, Math.min(x, pl.x + pl.w - LITTLE_EDGE - LITTLE_W)));
  const away = foe.x > mine.x + mine.w / 2 ? -1 : 1;
  const spots = [{ x: inside(mine, foe.x + away * 90), y: mine.y }, ...others.map((pl) => ({ x: inside(pl, pl.x + pl.w / 2), y: pl.y }))];
  for (const [i, at] of spots.entries()) {
    s.littles.push({ id: s.nextId++, o: owner, x: Math.round(at.x), y: at.y, cy: LITTLE_FROM, vx: 0, vy: 0, f: Math.sign(foe.x - at.x) || 1, st: LITTLE.WAIT, t: -i * LITTLE_GAP, bump: 0, c: 0 });
  }
  s.fx.push({ k: 'canopy', id: owner, x: foe.x, y: foe.y, f: 1, to: spots });
  return spots;
}

function moveLittles(s, playing) {
  if (!s.littles.length) return;
  const was = (s.feet ??= {});
  const floorAt = (x, y) => PLATFORMS.some((pl) => pl.y === y && x > pl.x && x < pl.x + pl.w);
  const wallIn = (x, y) => s.walls.some((w) => w.y === y && Math.abs(x - w.x) < WALL_W / 2);
  s.littles = s.littles.filter((b) => {
    b.t++;
    if (b.bump > 0) b.bump--;
    if (b.c > 0) b.c--;
    if (b.st === LITTLE.WAIT) {
      if (b.t >= LITTLE_WARN) {
        Object.assign(b, { st: LITTLE.FALL, vy: 4 });
        s.fx.push({ k: 'littledrop', id: b.o, x: b.x, y: b.y, f: b.f });
      }
      return true;
    }
    if (b.st === LITTLE.FALL) {
      b.vy = Math.min(b.vy + GRAVITY, MAX_FALL);
      b.cy = Math.min(b.y, b.cy + b.vy);
      if (b.cy < b.y) return true;
      Object.assign(b, { st: LITTLE.UP, t: 0, vy: 0 });
      s.fx.push({ k: 'littleland', id: b.o, x: b.x, y: b.y, f: b.f });
      for (const p of playing) {
        if (p.id === b.o || p.i > 0 || Math.abs(p.x - b.x) >= LITTLE_R || p.y < b.y - PH - 10 || p.y > b.y + 4) continue;
        const dir = Math.sign(p.x - b.x) || 1;
        if (push(s, p, dir * LITTLE_KNOCK, -9, b.o)) s.fx.push({ k: 'littlebump', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
      }
      return true;
    }
    if (b.st === LITTLE.FLOWN) {
      b.x += b.vx;
      b.vy += GRAVITY;
      b.cy += b.vy;
      return b.cy < H + 60;
    }
    if (b.st === LITTLE.FLAT) {
      if (b.t < LITTLE_FLAT) return true;
      s.fx.push({ k: 'littlegone', id: b.o, x: b.x, y: b.y, f: b.f });
      return false;
    }
    if (b.st === LITTLE.UP) {
      if (b.t >= LITTLE_UP) Object.assign(b, { st: LITTLE.WALK, t: 0 });
      return true;
    }
    if (b.t > LITTLE_LIFE) {
      s.fx.push({ k: 'littlegone', id: b.o, x: b.x, y: b.y, f: b.f });
      return false;
    }
    // Waddling: turn to face you when you're behind it on its floor, turn back at an edge or a wall.
    const foe = nearestFoe(s, b.o, b);
    if (foe && b.c === 0 && Math.abs(foe.y - b.y) < 4 && (foe.x - b.x) * b.f < -40) {
      b.f = -b.f;
      b.c = LITTLE_TURN;
    }
    const ahead = b.x + b.f * (LITTLE_W / 2 + 2);
    if (!floorAt(ahead + b.f * LITTLE_EDGE, b.y) || wallIn(ahead, b.y)) {
      b.f = -b.f;
      b.c = LITTLE_TURN;
    } else b.x += b.f * LITTLE_SPEED;
    // The whole path of a bullet this step: a sniper's would jump right over one.
    const shot = s.bullets.find((n) => n.o !== b.o && b.x > Math.min(n.x, n.x - n.vx) - LITTLE_W / 2 - 6 && b.x < Math.max(n.x, n.x - n.vx) + LITTLE_W / 2 + 6 && n.y > b.y - LITTLE_H - 6 && n.y < b.y + 2);
    if (shot) {
      const dir = Math.sign(shot.vx) || 1;
      s.bullets = s.bullets.filter((n) => n !== shot);
      Object.assign(b, { st: LITTLE.FLOWN, t: 0, cy: b.y, vx: dir * 4.5, vy: -10 });
      s.fx.push({ k: 'littleshot', id: shot.o, x: b.x, y: b.y - LITTLE_H / 2, f: dir });
      return true;
    }
    for (const p of playing) {
      if (p.id === b.o || p.i > 0 || Math.abs(p.x - b.x) > LITTLE_W / 2 + PW / 2 - 3) continue;
      const top = b.y - LITTLE_H;
      const from = was[p.id] ?? p.y;
      if (from <= top + 6 && p.y >= top && p.y >= from) {
        Object.assign(b, { st: LITTLE.FLAT, t: 0 });
        Object.assign(p, { y: Math.min(p.y, top), vy: LITTLE_BOUNCE, g: false, j: Math.max(p.j, 1) });
        s.fx.push({ k: 'stomp', id: p.id, x: b.x, y: b.y, f: p.f });
        break;
      }
      if (b.bump === 0 && p.y > top && p.y - PH < b.y) {
        b.bump = LITTLE_AGAIN;
        const dir = Math.sign(p.x - b.x) || -b.f;
        if (push(s, p, dir * LITTLE_KNOCK, LITTLE_LIFT, b.o)) s.fx.push({ k: 'littlebump', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
      }
    }
    return true;
  });
  // Where everyone's feet were, so next step a landing on one counts even if the floor stopped you in the same step.
  for (const p of s.players) was[p.id] = p.y;
}

// The Shifting Grove (Adrian, Nov 15: every 30 s he moves his slabs into the next formation, A → B → C → A, fewer each time so it's easier to
// fall; glide, carrying whoever stands on them; a bubble every shift). Ten slots; a slot missing from a formation is under the water. A slab in
// both glides there on an arc and carries whatever stands on it; one leaving sinks into the pool (ride it down and you're out); one arriving rises
// out of it. A slot keeps its width in every formation, so it keeps its sprite. Gaps fit the bots' map (bot.js navFor: up 140 / across 90).
// Only his fight room starts it (`mossKit`), so PvP never meets it. Formations B and C, the timings, the arc and his hover are mine, unconfirmed.
const GROVE_A = MAPS.find((m) => m.name === 'Bourbon’s Grove');
export const GROVE_FORMS = [
  GROVE_A.platforms,
  [null, { x: 220, y: 270, w: 110 }, { x: 630, y: 270, w: 110 }, null, { x: 190, y: 420, w: 130 }, { x: 640, y: 420, w: 130 }, null, { x: 415, y: 195, w: 130 }, null, { x: 400, y: 345, w: 160 }],
  [null, { x: 220, y: 345, w: 110 }, { x: 630, y: 345, w: 110 }, { x: 440, y: 150, w: 80 }, null, null, null, { x: 415, y: 270, w: 130 }, null, { x: 400, y: 420, w: 160 }],
];
const GROVE_SPAWN = [GROVE_A.spawn, [255, 705, 480, 480], [275, 685, 480, 480]];
// The wind-up (he stands, palms lifting; the slabs shudder; cream marks where each will lock), then the move, while he hovers over it all.
export const GROVE_WARN = secs(2);
export const GROVE_MOVE = secs(1.5);
export const GROVE_END = GROVE_WARN + GROVE_MOVE;
const GROVE_ARC = 40;
const GROVE_DEEP = H + OUT_MARGIN + 30;
const GROVE_RISE = H + 40;
const GROVE_HOVER = 60;
const GROVE_LOST = ['walls', 'littles', 'traps', 'turrets', 'crates'];
const smooth = (u) => u * u * (3 - 2 * u);

// Where slot i stands t steps into a shift from formation a to b (past the end: b's own spot). Shared with fx.js, which draws from it.
export function slabAt(a, b, i, t) {
  const from = GROVE_FORMS[a][i];
  const to = GROVE_FORMS[b][i];
  const u = Math.max(0, Math.min(1, (t - GROVE_WARN) / GROVE_MOVE));
  if (from && to) {
    const e = smooth(u);
    return { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e - GROVE_ARC * Math.sin(Math.PI * e), w: from.w };
  }
  if (from) return u < 1 ? { x: from.x, y: from.y + (GROVE_DEEP - from.y) * u * u, w: from.w } : null;
  if (to) return u > 0 ? { x: to.x, y: GROVE_RISE + (to.y - GROVE_RISE) * (1 - (1 - u) ** 3), w: to.w } : null;
  return null;
}

// Returns the formation it's going to (the next one, or `to`: his outro sends it home to A).
// The grove as it stands, made at formation A the first time a move needs it.
function groveOf(s, owner) {
  const g = (s.grove ??= { o: owner, f: 0, to: 0, t: GROVE_END, slots: GROVE_FORMS[0].map((p) => ({ x: p.x, y: p.y, w: p.w })) });
  g.floors ??= g.slots.filter(Boolean);
  groveFloors(g);
  return g;
}

export function startShift(s, owner, to) {
  const g = groveOf(s, owner);
  Object.assign(g, { f: g.to, to: to ?? (g.to + 1) % GROVE_FORMS.length, t: 0 });
  const p = s.players.find((o) => o.id === owner);
  s.fx.push({ k: 'shiftcall', id: owner, x: p?.x ?? W / 2, y: p?.y ?? 0, f: 1 });
  return g.to;
}

function groveFloors(g) {
  PLATFORMS = g.floors;
  const spots = g.ls ? LAST_SPAWN : GROVE_SPAWN[g.t < GROVE_WARN ? g.f : g.to];
  // At rest, a spot over a slab that's under (Sinking Slab) moves to the middle of the nearest one that's up.
  const over = (x) => PLATFORMS.some((pl) => x > pl.x && x < pl.x + pl.w);
  SPAWN_X =
    g.t < GROVE_END || spots.every(over)
      ? spots
      : spots.map((x) => (over(x) ? x : PLATFORMS.reduce((m, pl) => (Math.abs(pl.x + pl.w / 2 - x) < Math.abs(m - x) ? pl.x + pl.w / 2 : m), Infinity)));
}

// Whatever stands on a slab goes where it goes: players with their feet on it, and his walls, little ones, traps, turrets, crates, decoys, dogs.
export function carrySlab(s, pl, dx, dy, skip) {
  const on = (o) => Math.abs(o.y - pl.y) < 0.5 && o.x > pl.x - 2 && o.x < pl.x + pl.w + 2;
  for (const p of s.players) {
    if (p.id !== skip && p.g && on(p)) {
      p.x += dx;
      p.y += dy;
    }
  }
  for (const k of [...GROVE_LOST, 'clones', 'dogs']) {
    for (const o of s[k] ?? []) {
      if (!on(o)) continue;
      // A little one's drawn height follows its feet.
      if (o.cy !== undefined && Math.abs(o.cy - o.y) < 0.5) o.cy += dy;
      o.x += dx;
      o.y += dy;
    }
  }
}

function moveGrove(s) {
  const g = s.grove;
  if (!g || g.t >= GROVE_END) return;
  g.t++;
  if (g.t < GROVE_WARN) {
    if (g.t % 10 === 0) s.fx.push({ k: 'tremor', id: g.o, x: 0, y: 0, f: 1 });
    return;
  }
  const boss = s.players.find((p) => p.id === g.o && p.lives > 0);
  if (g.t === GROVE_WARN) {
    s.fx.push({ k: 'shiftgo', id: g.o, x: boss?.x ?? W / 2, y: boss?.y ?? 0, f: 1, a: g.f, b: g.to });
    // He rises off his slab and drifts to over the nearest slab of the new formation, then drops onto it when it locks.
    if (boss) {
      const land = GROVE_FORMS[g.to].filter(Boolean).sort((m, n) => Math.hypot(m.x + m.w / 2 - boss.x, m.y - boss.y) - Math.hypot(n.x + n.w / 2 - boss.x, n.y - boss.y))[0];
      g.h = { x0: boss.x, y0: boss.y, x: Math.max(land.x + 20, Math.min(boss.x, land.x + land.w - 20)), y: land.y - GROVE_HOVER };
    }
  }
  let changed = false;
  for (let i = 0; i < g.slots.length; i++) {
    const was = g.slots[i];
    const at = slabAt(g.f, g.to, i, g.t);
    if (!at) {
      if (was) {
        g.slots[i] = null;
        changed = true;
      }
      continue;
    }
    const x = Math.round(at.x);
    const y = Math.round(at.y);
    if (!was) {
      g.slots[i] = { x, y, w: at.w };
      changed = true;
      continue;
    }
    // A sinking slab breaks the surface.
    if (was.y < FLOOD_FROM && y >= FLOOD_FROM) s.fx.push({ k: 'shiftsink', id: g.o, x: x + at.w / 2, y: FLOOD_FROM, f: 1, w: at.w });
    if (x !== was.x || y !== was.y) carrySlab(s, was, x - was.x, y - was.y, boss && g.h ? g.o : null);
    was.x = x;
    was.y = y;
  }
  if (changed) g.floors = g.slots.filter(Boolean);
  groveFloors(g);
  if (boss && g.h) {
    const e = smooth((g.t - GROVE_WARN) / GROVE_MOVE);
    Object.assign(boss, { x: g.h.x0 + (g.h.x - g.h.x0) * e, y: g.h.y0 + (g.h.y - g.h.y0) * e - 50 * Math.sin(Math.PI * e), vx: 0, vy: 0, g: false });
  }
  if (g.t === GROVE_END) {
    g.h = null;
    for (const k of GROVE_LOST) s[k] = s[k].filter((o) => o.y < H);
    s.fx.push({ k: 'shiftlock', id: g.o, x: boss?.x ?? W / 2, y: boss?.y ?? 0, f: 1, a: g.f, b: g.to });
  }
}

// A shift under way ends at once (the Nov 15 outro "Last Command" used it; removed Nov 26, the hall's fight lets a shift finish instead).
export function endShift(s) {
  const g = s.grove;
  if (!g || g.t >= GROVE_END) return;
  g.t = GROVE_END - 1;
  moveGrove(s);
}

// ---------- Rods' kit (Area 8, Adrian picked the three moves Nov 8). Only his fight room starts them. ----------
// Flood Tide (Adrian: first at 30 s, then every 40 s, the water stays 7 s, the bottom floor goes under so you can't go there, and you die faster).
// He kicks a plug of rock out of the grotto wall (FLOOD_WARN): the roof drips run to streams, the pool trembles, a cream waterline shows where it
// will come to. Then the pool rises over the bottom row (FLOOD_RISE), stands FLOOD_HOLD, and drains (FLOOD_DRAIN). Under the water is a lost
// life, like a fall, a dash or not: it's the lava moved up. Rods too (mine), so knocking him in while it's up is the trick to find.
// Every number but his two is mine.
export const FLOOD_WARN = secs(2);
export const FLOOD_RISE = secs(0.6);
export const FLOOD_HOLD = secs(7);
export const FLOOD_DRAIN = secs(1);
export const FLOOD_END = FLOOD_WARN + FLOOD_RISE + FLOOD_HOLD + FLOOD_DRAIN;
// Gone, but the floors it covered shine wet and drip a while longer. Harmless.
export const FLOOD_AFTER = secs(1);
// The water stands this far over the lowest floor, so feet on it are under. It comes up from the pool's own surface (art.js LAVA_Y).
const FLOOD_OVER = 14;
export const FLOOD_FROM = 492;
// The Swing (Adrian picked it Nov 8, every number mine). He whips his line up into the roof right over you (SWING_CAST), is hauled up off his feet
// to hang on one side of you (SWING_HAUL), then swings down through where you stood, boots first, and up the far side, and lets go. The cream arc
// is his feet's exact path. Anyone his body meets is kicked hard the way he's going. Off the arc, over it, or a dash, and he misses.
// Any hit on him once he's off his feet breaks his grip: he drops where he is, still flying, maybe into the water.
export const SWING_CAST = secs(0.35);
export const SWING_HAUL = secs(0.45);
export const SWING_WARN = secs(1.2);
export const SWING_TIME = secs(1);
// The hook bites the roof this high.
export const SWING_ROOF = 8;
const SWING_KNOCK = 48;
const SWING_LIFT = -12;
// How far out to each side he hangs, widest first: [angle from straight down] in radians.
const SWING_ANGLES = [0.9, 0.75, 0.6];
// Gill Net (Adrian picked it Nov 8, every number mine). He whirls a net and casts it at the two gaps nearest you (GILL_WARN): a cream frame shows
// each one's exact size. Then they drop open, hung from lines in the roof (or under the floor above), and hang GILL_LIFE. Jump into one and you're
// caught: you hang GILL_HOLD, then he reels and it tears free, throwing you toward him. A hit while you hang cuts you out, flying. Bullets go
// through the mesh, but a shot through the float line along its top cuts it down. Never him; a dash goes through.
export const GILL_WARN = secs(1.2);
export const GILL_LIFE = secs(8);
export const GILL_HOLD = secs(1.5);
export const GILL_W = 30;
export const GILL_TALL = 130;
export const GILL_DROP = 26;
export const GILL_FLOAT = 8;
const GILL_YANK = 26;
const GILL_YANK_LIFT = -9;

export function startFlood(s, owner) {
  const y = Math.max(...PLATFORMS.map((pl) => pl.y)) - FLOOD_OVER;
  s.floods.push({ id: s.nextId++, o: owner, t: 0, y });
  s.fx.push({ k: 'floodcall', id: owner, x: W / 2, y, f: 1 });
}

// How high a flood's water stands at step t: FLOOD_FROM while it's still only a warning.
export function floodLevel(fd, t) {
  const k = t - FLOOD_WARN;
  if (k <= 0) return FLOOD_FROM;
  const up = k < FLOOD_RISE ? (1 - Math.cos((Math.PI * k) / FLOOD_RISE)) / 2 : k < FLOOD_RISE + FLOOD_HOLD ? 1 : Math.max(0, 1 - (k - FLOOD_RISE - FLOOD_HOLD) / FLOOD_DRAIN);
  return FLOOD_FROM + (fd.y - FLOOD_FROM) * up;
}

// Feet below this are under water and drowned. Infinity when no flood is in.
export function seaLevel(s) {
  let sea = Infinity;
  for (const fd of s.floods) if (fd.t > FLOOD_WARN && fd.t < FLOOD_END) sea = Math.min(sea, floodLevel(fd, fd.t));
  return sea;
}

// Where the water will come to, from the moment he kicks the plug: the bots get off the bottom row during the warning.
export const floodTop = (s) => s.floods.reduce((m, fd) => Math.min(m, fd.y), Infinity);

function moveFloods(s) {
  s.floods = s.floods.filter((fd) => {
    fd.t++;
    if (fd.t < FLOOD_WARN && fd.t % 8 === 0) s.fx.push({ k: 'floodrumble', id: fd.o, x: W / 2, y: fd.y, f: 1 });
    if (fd.t === FLOOD_WARN) s.fx.push({ k: 'floodrise', id: fd.o, x: W / 2, y: fd.y, f: 1 });
    if (fd.t === FLOOD_WARN + FLOOD_RISE + FLOOD_HOLD) s.fx.push({ k: 'flooddrain', id: fd.o, x: W / 2, y: fd.y, f: 1 });
    return fd.t < FLOOD_END + FLOOD_AFTER;
  });
}

// The Fishery's boats (Adrian, Nov 28: they float up on his flood, the only low floors that are safe while it stands). A floor with `boat`
// rests where the map has it; once the water comes within BOAT_FREE of its deck it rides the water, BOAT_FREE above it, bobbing, and carries
// whoever stands on it. Platforms never move, except these, Bourbon's grove and the Five Eaves' hanging platform. The freeboard and the bob are mine.
export const BOAT_FREE = 24;
const BOAT_BOB = 1.5;
// Where a boat's deck is at water level `sea` on step `tick` (rest: its map height). Shared with fx/fishery.js, which draws from it.
export function boatY(rest, sea, tick, i) {
  const y = sea - BOAT_FREE;
  return y >= rest ? rest : Math.min(rest, Math.round(y + BOAT_BOB * Math.sin(tick / 9 + i * 2.1)));
}
function moveBoats(s) {
  const base = MAPS[s.map]?.platforms;
  if (s.floors || !base?.some((pl) => pl.boat)) {
    s.boats = null;
    return;
  }
  let sea = Infinity;
  for (const fd of s.floods) sea = Math.min(sea, floodLevel(fd, fd.t));
  const now = base.map((pl, i) => (pl.boat ? { ...pl, y: boatY(pl.y, sea, s.tick, i) } : pl));
  const was = s.boats ?? base;
  now.forEach((pl, i) => pl.boat && pl.y !== was[i].y && carrySlab(s, was[i], 0, pl.y - was[i].y));
  const afloat = now.some((pl, i) => pl.y !== base[i].y);
  s.boats = afloat ? now : null;
  // Also the step one settles: the floors were the boats' old ones.
  PLATFORMS = now;
}

// The Five Eaves' platform on the crane's ropes (Adrian, Dec 17: "when i stand there it should kinda move because of the gravity ...
// swing too", his pick "real, but fair"): a pendulum and a stretchy rope. What moves it is what would: your feet. Whatever speed the floor
// gives or takes from you (running, landing, a shot's shove dying off) it gets back the other way, by your share of the weight; standing
// off its middle pulls it across until your weight and its own balance under the hook; a landing drives it down. It carries you, and it
// never moves fast enough to throw you off. Numbers mine. Kept to 1/16 so a floor's height and your feet stay exactly equal.
const HANG_ROPE = ((Math.PI * 2) / secs(3.4)) ** 2; // the swing's pull home: a 3.4 s swing, what 3 m of rope gives
const HANG_DAMP = 0.018; // about 4 s to die away
const HANG_LIFT = ((Math.PI * 2) / secs(0.6)) ** 2; // the rope's stretch
const HANG_LIFT_DAMP = 0.1;
const HANG_WEIGHT = 0.085; // yours against the platform's and its load's
const HANG_OFF = 0.12; // how far it slides under the hook for each unit you stand off its middle
const HANG_SAG = 2; // how low one person sits on it
export const HANG_SWING = 14;
const HANG_DIP = [-3, 9];
const HANG_LAND = 6; // a fall faster than this makes the ropes groan (fx.js 'hang')
const sixteenth = (v) => Math.round(v * 16) / 16;
const hangOf = (map) => MAPS[map]?.platforms.find((pl) => pl.hang);
// The floors with it at [dx, dy] from its rest: one list per map, changed in place, so the bots' paths are worked out once. The room and
// the page's prediction both stand on it.
const hangLists = new Map();
export function hangFloors(map, [dx, dy]) {
  const home = hangOf(map);
  if (!home) return;
  if (!hangLists.has(map)) hangLists.set(map, MAPS[map].platforms.map((pl) => (pl.hang ? { ...pl } : pl)));
  PLATFORMS = hangLists.get(map);
  Object.assign(PLATFORMS.find((pl) => pl.hang), { x: home.x + dx, y: home.y + dy });
}
const onHang = (p, pl) => p.g && Math.abs(p.y - pl.y) < 0.5 && p.x + PW / 2 > pl.x && p.x - PW / 2 < pl.x + pl.w;
function moveHang(s) {
  const home = !s.floors && !s.plat && !s.grove && hangOf(s.map);
  if (!home) {
    s.hang = null;
    return;
  }
  const h = (s.hang ??= { x: 0, vx: 0, y: 0, vy: 0, at: [0, 0] });
  const was = { x: home.x + h.at[0], y: home.y + h.at[1], w: home.w };
  const riders = s.players.filter((p) => p.lives > 0 && onHang(p, was));
  const pull = -riders.reduce((sum, p) => sum + (p.x - was.x - home.w / 2), 0) * HANG_OFF;
  h.vx += HANG_ROPE * (Math.max(-9, Math.min(9, pull)) - h.x) - HANG_DAMP * h.vx;
  h.vy += HANG_LIFT * (Math.min(2, riders.length) * HANG_SAG - h.y) - HANG_LIFT_DAMP * h.vy;
  // Never past its swing: the whole of it (how far out and how fast) is held to HANG_SWING, so it slows into the end like a swing does.
  const reach = Math.hypot(h.x, h.vx / Math.sqrt(HANG_ROPE)) / HANG_SWING;
  if (reach > 1) {
    h.x /= reach;
    h.vx /= reach;
  }
  h.x += h.vx;
  h.y += h.vy;
  if (h.y < HANG_DIP[0] || h.y > HANG_DIP[1]) {
    h.y = Math.max(HANG_DIP[0], Math.min(HANG_DIP[1], h.y));
    h.vy = 0;
  }
  const at = [sixteenth(h.x), sixteenth(h.y)];
  const dx = at[0] - h.at[0];
  const dy = at[1] - h.at[1];
  if (dx || dy) {
    carrySlab(s, was, dx, dy);
    // Coming up, it meets whoever was just about to land on it.
    if (dy < 0) for (const p of s.players) if (!p.g && p.vy >= 0 && p.y > was.y + dy && p.y <= was.y && p.x > was.x && p.x < was.x + was.w) p.y = was.y + dy;
  }
  h.at = at;
  hangFloors(s.map, at);
}
// After someone's step: what the floor did to them, done back to it. from: their speed before it, and whether they stood on it.
function hangPush(s, p, from) {
  const pl = PLATFORMS.find((o) => o.hang);
  if (!pl) return;
  const on = onHang(p, pl);
  if (on) s.hang.vx -= (p.vx - from.vx) * HANG_WEIGHT;
  if (on && !from.on) {
    s.hang.vy += from.vy * HANG_WEIGHT;
    if (from.vy > HANG_LAND) s.fx.push({ k: 'hang', id: p.id, x: pl.x + pl.w / 2, y: pl.y, f: 1, v: Math.round(from.vy) });
  } else if (from.on && !on && p.vy < 0) s.hang.vy -= p.vy * HANG_WEIGHT * 0.5;
}

// Where his feet are at angle a on a swing.
export const swingAt = (sw, a) => ({ x: sw.cx + sw.r * Math.sin(a), y: SWING_ROOF + sw.r * Math.cos(a) });

// The arc goes through your feet: its low point if there's room, or, near a wall, the hook bites further in and you're on its side.
// He hangs on his own side if he can; the far end needs a floor under it, so he never swings himself into the water.
export function startSwing(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  if (!p || foe.y - SWING_ROOF < 80) return null;
  const inward = Math.sign(W / 2 - foe.x) || 1;
  for (let shift = 0; shift <= 240; shift += 40) {
    const cx = Math.round(foe.x + inward * shift);
    const r = Math.hypot(foe.x - cx, foe.y - SWING_ROOF);
    const you = Math.atan2(foe.x - cx, foe.y - SWING_ROOF);
    const mine = Math.sign(p.x - cx) || 1;
    for (const side of [mine, -mine]) {
      for (const th of SWING_ANGLES) {
        if (Math.abs(you) > th - 0.1) continue;
        const sw = { id: s.nextId, o: owner, t: 0, cx, r, a: side * th, f: -side, x0: Math.round(p.x), y0: p.y, px: p.x, py: p.y, lt: p.lt, hit: [] };
        const from = swingAt(sw, sw.a);
        const to = swingAt(sw, -sw.a);
        if (Math.min(from.x, to.x) < 30 || Math.max(from.x, to.x) > W - 30 || !Number.isFinite(floorBelow(to.x, to.y))) continue;
        s.nextId++;
        s.swings.push(sw);
        s.fx.push({ k: 'swingcast', id: owner, x: p.x, y: p.y - 30, f: p.f, tx: cx });
        return sw;
      }
    }
  }
  return null;
}

function moveSwings(s, playing) {
  s.swings = s.swings.filter((sw) => {
    const p = s.players.find((o) => o.id === sw.o);
    if (!p || p.lives <= 0) return false;
    sw.t++;
    if (sw.t <= SWING_CAST) {
      if (sw.t === SWING_CAST) s.fx.push({ k: 'swingbite', id: sw.o, x: sw.cx, y: SWING_ROOF, f: sw.f });
      sw.lt = p.lt;
      return true;
    }
    // Off his feet: a hit (it renews `lt`), a net or a hook breaks his grip, and he flies on from where he was.
    if (sw.t > SWING_CAST + 1 && (p.lt > sw.lt || p.n > 0 || p.hk > 0)) {
      s.fx.push({ k: 'swingdrop', id: sw.o, x: p.x, y: p.y - PH, f: Math.sign(p.vx) || sw.f });
      return false;
    }
    const from = swingAt(sw, sw.a);
    let at;
    if (sw.t <= SWING_CAST + SWING_HAUL) {
      const u = (1 - Math.cos((Math.PI * (sw.t - SWING_CAST)) / SWING_HAUL)) / 2;
      at = { x: sw.x0 + (from.x - sw.x0) * u, y: sw.y0 + (from.y - sw.y0) * u };
      p.f = -sw.f;
    } else if (sw.t <= SWING_WARN) {
      at = from;
    } else {
      // Slow at the ends, fastest at the bottom, like a pendulum.
      const u = Math.min(1, (sw.t - SWING_WARN) / SWING_TIME);
      at = swingAt(sw, sw.a * Math.cos(Math.PI * u));
      p.f = sw.f;
      if (sw.t === SWING_WARN + 1) s.fx.push({ k: 'swinggo', id: sw.o, x: from.x, y: from.y - PH, f: sw.f });
      // The whole path this step: at the bottom he covers 25 px a step.
      const n = Math.max(1, Math.ceil(Math.hypot(at.x - sw.px, at.y - sw.py) / 8));
      for (const q of playing) {
        if (q.id === sw.o || q.i > 0 || sw.hit.includes(q.id)) continue;
        let met = false;
        for (let i = 1; i <= n && !met; i++) met = overlaps(q, sw.px + ((at.x - sw.px) * i) / n, sw.py + ((at.y - sw.py) * i) / n - PH / 2, PW / 2 - 2);
        if (!met) continue;
        sw.hit.push(q.id);
        const dir = Math.sign(at.x - sw.px) || sw.f;
        if (push(s, q, dir * SWING_KNOCK, SWING_LIFT, sw.o)) s.fx.push({ k: 'swinghit', id: q.id, x: q.x, y: q.y - PH / 2, f: dir });
      }
      if (u >= 1) {
        Object.assign(p, { x: at.x, y: at.y, vx: sw.f * 4, vy: -5, g: false });
        s.fx.push({ k: 'swingletgo', id: sw.o, x: at.x, y: at.y - PH, f: sw.f });
        return false;
      }
    }
    Object.assign(p, { x: at.x, y: at.y, vx: at.x - sw.px, vy: at.y - sw.py, g: false });
    sw.px = at.x;
    sw.py = at.y;
    sw.lt = p.lt;
    return true;
  });
}

// Every gap a net can hang across: two floors on one row with room between them, and nothing standing in the net's way. Its top is GILL_TALL
// over the floor, or just under the floor above it.
function gillSpots() {
  const out = [];
  for (const a of PLATFORMS) {
    const right = a.x + a.w;
    const next = PLATFORMS.filter((b) => b.y === a.y && b.x >= right).sort((m, n) => m.x - n.x)[0];
    if (!next || next.x - right < 40 || next.x - right > 280) continue;
    const x = Math.round((right + next.x) / 2);
    const over = PLATFORMS.filter((pl) => pl.y < a.y - 20 && x > pl.x - GILL_W && x < pl.x + pl.w + GILL_W).map((pl) => pl.y + 6);
    const top = Math.max(a.y - GILL_TALL, ...over);
    if (a.y - top >= 50) out.push({ x, y: a.y, top });
  }
  return out;
}

export function castGills(s, owner, foe) {
  const spots = gillSpots()
    .sort((m, n) => Math.hypot(m.x - foe.x, m.y - foe.y) - Math.hypot(n.x - foe.x, n.y - foe.y))
    .slice(0, 2);
  for (const [i, at] of spots.entries()) s.gills.push({ id: s.nextId++, o: owner, x: at.x, y: at.y, top: at.top, bot: at.y + GILL_DROP, t: -i * 4, c: -1, hy: 0 });
  return spots;
}

function moveGills(s, playing) {
  s.gills = s.gills.filter((n) => {
    n.t++;
    if (n.t === GILL_WARN) s.fx.push({ k: 'gillopen', id: n.o, x: n.x, y: n.top, f: 1 });
    if (n.t <= GILL_WARN) return true;
    if (n.c >= 0) {
      const p = s.players.find((o) => o.id === n.c);
      // A hit while hanging (a push, which leaves speed behind) cuts you out, and so does respawning.
      if (!p || p.lives <= 0 || p.i > 0 || p.vx !== 0 || p.vy < 0) {
        if (p && p.n > 0) p.n = 0;
        s.fx.push({ k: 'gilltear', id: n.o, x: n.x, y: n.hy - PH / 2, f: Math.sign(p?.vx ?? 0) || 1 });
        return false;
      }
      if (p.n <= 0) {
        // He reels: it tears off the lines and throws you at him.
        const by = s.players.find((o) => o.id === n.o && o.lives > 0);
        const dir = by ? Math.sign(by.x - p.x) || 1 : Math.sign(W / 2 - p.x) || 1;
        if (push(s, p, dir * GILL_YANK, GILL_YANK_LIFT, n.o)) s.fx.push({ k: 'gillreel', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
        return false;
      }
      Object.assign(p, { x: n.x, y: n.hy, vx: 0, vy: 0, g: false });
      return true;
    }
    if (n.t > GILL_WARN + GILL_LIFE) {
      s.fx.push({ k: 'gillgone', id: n.o, x: n.x, y: n.top, f: 1 });
      return false;
    }
    // The whole path of a bullet this step: a sniper's would jump right over the float line.
    const cut = s.bullets.find((b) => b.o !== n.o && Math.min(b.x, b.x - b.vx) < n.x + GILL_W / 2 && Math.max(b.x, b.x - b.vx) > n.x - GILL_W / 2 && b.y > n.top - 6 && b.y < n.top + GILL_FLOAT);
    if (cut) {
      s.bullets = s.bullets.filter((b) => b !== cut);
      s.fx.push({ k: 'gillcut', id: cut.o, x: n.x, y: n.top, f: Math.sign(cut.vx) || 1 });
      return false;
    }
    for (const p of playing) {
      if (p.id === n.o || p.i > 0 || Math.abs(p.x - n.x) >= GILL_W / 2 + PW / 2 || p.y <= n.top || p.y - PH >= n.bot) continue;
      if (s.gills.some((o) => o.c === p.id) || s.snares.some((r) => r.c === p.id) || blocked(s, p, Math.sign(p.x - n.x) || -p.f)) continue;
      n.c = p.id;
      n.hy = Math.max(n.top + PH, Math.min(p.y, n.bot));
      Object.assign(p, { n: GILL_HOLD, nf: GILL_HOLD, x: n.x, y: n.hy, vx: 0, vy: 0, g: false });
      s.fx.push({ k: 'gillcatch', id: p.id, x: n.x, y: n.hy - PH / 2, f: 1 });
      break;
    }
    return true;
  });
}

// ---------- Shade's kit (Area 11, Adrian picked the three moves Nov 8: Behind You, The Veils, Snuff). Only her fight room starts them. ----------
// Every number here is mine, unconfirmed.
// Behind You. Her smoke-curl, the mark she daubs on the rock, shows on your floor right behind you (LURK_WARN) and cold mist lifts off it, while she
// stands still wherever she is, half out of hiding. Then she steps out of the curl: anyone with their feet in its ring and low (LURK_UP) is thrown
// hard away from her, and there she is, in plain sight. Step out of the ring, jump, or dash. A hit on her during the warning breaks it.
export const LURK_WARN = secs(1.2);
export const LURK_R = 36;
export const LURK_UP = 40;
const LURK_BACK = 24;
const LURK_KNOCK = 44;
const LURK_LIFT = -11;
// The Veils. She cuts the torn veils down from the roof (VEIL_WARN: a cream frame shows each one's exact size). Three drop and hang to the floor
// under them for VEIL_LIFE. Bodies pass; every bullet stops in the cloth, hers and yours, like a waterfall. Anyone inside one is hard to see.
export const VEIL_WARN = secs(1.2);
export const VEIL_LIFE = secs(8);
export const VEIL_W = 26;
export const VEIL_TOP = -120;
const VEIL_APART = 150;
// Snuff. She pinches out every candle in the Hush (SNUFF_WARN: they gutter and lean), and for SNUFF_DARK only eyes, shots and a little light
// around you show. Then they come back one by one (SNUFF_LIGHT). It hits nobody: it's only the dark. Dusk's Blackout idea, given to her (Nov 8).
export const SNUFF_WARN = secs(1.2);
export const SNUFF_DARK = secs(5);
export const SNUFF_LIGHT = secs(0.8);
export const SNUFF_END = SNUFF_WARN + SNUFF_DARK + SNUFF_LIGHT;

// Only at you standing on a floor: the curl goes on it, behind the way you face.
export function startLurk(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  const pl = foe.g && PLATFORMS.find((q) => foe.x > q.x && foe.x < q.x + q.w && Math.abs(foe.y - q.y) < 3);
  if (!p || !pl) return null;
  const x = Math.round(Math.max(pl.x + 12, Math.min(pl.x + pl.w - 12, foe.x - (foe.f || 1) * LURK_BACK)));
  const lk = { id: s.nextId++, o: owner, t: 0, x, y: pl.y, f: Math.sign(foe.x - x) || foe.f || 1, lt: p.lt };
  s.lurks.push(lk);
  s.fx.push({ k: 'lurkmark', id: owner, x, y: pl.y, f: lk.f });
  return lk;
}

function moveLurks(s, playing) {
  s.lurks = s.lurks.filter((lk) => {
    const p = s.players.find((o) => o.id === lk.o);
    if (!p || p.lives <= 0) return false;
    lk.t++;
    // Half out of hiding: a hit (it renews `lt`), a net, a hook or a lost life breaks it.
    if (p.lt > lk.lt || p.n > 0 || p.hk > 0 || p.i > 0) {
      s.fx.push({ k: 'lurkbreak', id: lk.o, x: lk.x, y: lk.y, f: lk.f });
      return false;
    }
    lk.lt = p.lt;
    if (lk.t < LURK_WARN) return true;
    Object.assign(p, { x: lk.x, y: lk.y, vx: 0, vy: 0, g: true, f: lk.f, iv: 0 });
    s.fx.push({ k: 'lurkout', id: lk.o, x: lk.x, y: lk.y - PH / 2, f: lk.f });
    for (const q of playing) {
      if (q.id === lk.o || q.i > 0 || Math.abs(q.x - lk.x) >= LURK_R || q.y < lk.y - LURK_UP || q.y > lk.y + 4) continue;
      const dir = Math.sign(q.x - lk.x) || lk.f;
      if (push(s, q, dir * LURK_KNOCK, LURK_LIFT, lk.o)) s.fx.push({ k: 'lurkhit', id: q.id, x: q.x, y: q.y - PH / 2, f: dir });
    }
    return false;
  });
}

// Three veils, as near the middle of you and her as they'll go, VEIL_APART from each other, never on top of either of you.
export function cutVeils(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  const mid = p ? (p.x + foe.x) / 2 : foe.x;
  const spots = [];
  for (let x = 40; x <= W - 40; x += 10) {
    const bot = floorBelow(x, VEIL_TOP);
    if (Number.isFinite(bot) && Math.abs(x - foe.x) > 50 && !(p && Math.abs(x - p.x) < 40)) spots.push({ x, bot });
  }
  spots.sort((m, n) => Math.abs(m.x - mid) - Math.abs(n.x - mid));
  const out = [];
  for (const sp of spots) if (out.length < 3 && out.every((o) => Math.abs(o.x - sp.x) >= VEIL_APART)) out.push(sp);
  for (const [i, v] of out.entries()) s.veils.push({ id: s.nextId++, o: owner, x: v.x, bot: v.bot, t: -i * 4 });
  return out;
}

function moveVeils(s) {
  s.veils = s.veils.filter((v) => {
    v.t++;
    if (v.t === VEIL_WARN) s.fx.push({ k: 'veildrop', id: v.o, x: v.x, y: v.bot, f: 1 });
    if (v.t === VEIL_WARN + VEIL_LIFE) s.fx.push({ k: 'veilgone', id: v.o, x: v.x, y: v.bot, f: 1 });
    return v.t < VEIL_WARN + VEIL_LIFE;
  });
}

// The Procession, her ultimate (Adrian picked it from three, Nov 30; every number mine). The hall's shrouds drop off their rods and stand up
// as hooded figures, one on each spot (PROC_WARN), and she is one of them: hidden, her body carried with her figure. Then they all drift at
// the nearest of you for PROC_LIFE. A false one that touches you falls to dust and does nothing; any shot tears one down. The real one
// throws you hard and she's out; any hit on her (it renews `lt`), a net or a hook ends it too, and she's out where she is. Time up: they
// all fall and she's out.
export const PROC_WARN = secs(1.4);
export const PROC_LIFE = secs(7);
export const PROC_W = 22;
export const PROC_H = 46;
const PROC_SPEED = 1.15;
const PROC_KNOCK = 50;
const PROC_LIFT = -12;
export function startProcession(s, owner, spots, real) {
  const p = s.players.find((o) => o.id === owner);
  if (!p || !spots.length) return null;
  const r = Math.max(0, Math.min(spots.length - 1, real));
  s.procs = spots.map(([x, y], i) => ({ id: s.nextId++, o: owner, x, y, t: 0, ...(i === r && { me: 1, lt: p.lt }) }));
  Object.assign(p, { x: spots[r][0], y: spots[r][1], vx: 0, vy: 0, iv: Math.max(p.iv, 2) });
  s.fx.push({ k: 'proccall', id: owner, x: W / 2, y: H / 2, f: 1 });
  return s.procs;
}
function moveProcs(s, playing) {
  if (!s.procs.length) return;
  const real = s.procs.find((f) => f.me);
  const p = real && s.players.find((o) => o.id === real.o);
  const end = () => {
    for (const f of s.procs) if (!f.me) s.fx.push({ k: 'procfall', id: f.o, x: f.x, y: f.y, f: 1 });
    s.procs = [];
    if (!p) return;
    p.iv = 0;
    s.fx.push({ k: 'procout', id: p.id, x: p.x, y: p.y - PH / 2, f: p.f });
  };
  if (!p || p.lives <= 0 || p.lt > real.lt || p.n > 0 || p.hk > 0) return end();
  let hit = false;
  for (const f of s.procs) {
    f.t++;
    if (f.t < PROC_WARN) continue;
    let q = null;
    for (const o of playing) if (o.id !== f.o && o.lives > 0 && (!q || Math.hypot(o.x - f.x, o.y - f.y) < Math.hypot(q.x - f.x, q.y - f.y))) q = o;
    if (!q) continue;
    const dx = q.x - f.x;
    const dy = q.y - f.y;
    const d = Math.hypot(dx, dy) || 1;
    const v = PROC_SPEED * (1 + (f.id % 5) * 0.07);
    f.x += (dx / d) * Math.min(v, d);
    f.y += (dy / d) * Math.min(v, d);
    if (q.i > 0 || Math.abs(q.x - f.x) >= (PW + PROC_W) / 2 || Math.abs(q.y - f.y) >= PROC_H * 0.8) continue;
    if (f.me) {
      const dir = Math.sign(q.x - f.x) || p.f || 1;
      if (push(s, q, dir * PROC_KNOCK, PROC_LIFT, f.o)) s.fx.push({ k: 'prochit', id: q.id, x: q.x, y: q.y - PH / 2, f: dir });
      hit = true;
    } else {
      f.gone = true;
      s.fx.push({ k: 'procdust', id: f.o, x: f.x, y: f.y - PROC_H / 2, f: 1 });
    }
  }
  s.procs = s.procs.filter((f) => !f.gone);
  Object.assign(p, { x: real.x, y: real.y, vx: 0, vy: 0, g: false, iv: Math.max(p.iv, 2) });
  if (hit || real.t >= PROC_WARN + PROC_LIFE) end();
}

export function startSnuff(s, owner) {
  s.snuffs.push({ id: s.nextId++, o: owner, t: 0 });
  s.fx.push({ k: 'snuffcall', id: owner, x: W / 2, y: H / 2, f: 1 });
}

function moveSnuffs(s) {
  s.snuffs = s.snuffs.filter((d) => {
    d.t++;
    if (d.t === SNUFF_WARN) s.fx.push({ k: 'snuffout', id: d.o, x: W / 2, y: H / 2, f: 1 });
    if (d.t === SNUFF_WARN + SNUFF_DARK) s.fx.push({ k: 'snufflight', id: d.o, x: W / 2, y: H / 2, f: 1 });
    return d.t < SNUFF_END;
  });
}

// ---------- Mae's kit (Area 17, Adrian picked Nov 8: Lantern Fall, The Twirl, Umbrella Glide, and the Long Glide once at 3 hearts) ----------
// Only her fight room starts them. None of it touches her or her guards.
const spared = (s, p, owner) => p.id === owner || p.i > 0 || (p.crew && p.crew === s.players.find((o) => o.id === owner)?.crew);
// What her picture is doing (`gl` on her, only while it's set): under the open umbrella on the Long Glide, gliding a row, twirling, or held
// out of reach with it shut (the look before the jump and the drop at the end). Any of them means she doesn't blink while `i` is up.
export const GL_SOAR = 1;
export const GL_LANE = 2;
export const GL_TWIRL = 3;
export const GL_HOLD = 4;

// Lantern Fall (Adrian's pick; the fire lasting 5 s and keeping you off it are his). She flicks her umbrella at the sky and a string of paper
// lanterns is let down into sight over the floors nearest you, a cream band on each floor where it will burn (LANTERN_WARN). Then the cords go
// one by one and they drift down. Shot in the air, one pops and is gone; one that drifts into somebody bursts on them. On a floor it burns
// FIRE_LIFE, and stepping in throws you up and away like Mech William's hot metal (HOT_PUSH, at most once every HOT_AGAIN). Mine: every other number.
export const LANTERN_WARN = secs(1);
export const LANTERN_HANG = 26;
export const LANTERN_FALL = 3.2;
export const LANTERN_R = 9;
export const LANTERN_GAP = 5;
const LANTERN_COUNT = 5;
const LANTERN_APART = 76;
export const FIRE_W = 54;
export const FIRE_LIFE = secs(5);

// A lantern falls on the first floor under it, so each spot is the top floor there, with room for the whole fire on it.
export function dropLanterns(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  const spots = [];
  for (let x = 20; x <= W - 20; x += 6) {
    const pl = PLATFORMS.filter((q) => x > q.x && x < q.x + q.w).sort((m, n) => m.y - n.y)[0];
    if (pl && x - FIRE_W / 2 >= pl.x && x + FIRE_W / 2 <= pl.x + pl.w) spots.push({ x, bot: pl.y, d: Math.abs(x - foe.x) + Math.abs(pl.y - foe.y) * 0.6 });
  }
  spots.sort((m, n) => m.d - n.d);
  const out = [];
  for (const sp of spots) if (out.length < LANTERN_COUNT && out.every((o) => Math.abs(o.x - sp.x) >= LANTERN_APART)) out.push(sp);
  for (const [i, sp] of out.entries()) s.lanterns.push({ id: s.nextId++, o: owner, x: sp.x, y: LANTERN_HANG, bot: sp.bot, t: 0, at: LANTERN_WARN + i * LANTERN_GAP });
  if (out.length) s.fx.push({ k: 'lanterncall', id: owner, x: p?.x ?? foe.x, y: (p?.y ?? foe.y) - 40, f: p?.f ?? 1 });
  return out;
}

// Whether a bullet's whole path this step passed within r of (x, y): a sniper's would jump right over a lantern.
function pathNear(b, x, y, r) {
  const dx = b.vx;
  const dy = b.vy || 0;
  const ax = b.x - dx;
  const ay = b.y - dy;
  const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(ax + dx * u - x, ay + dy * u - y) < r;
}

function moveLanterns(s, playing) {
  s.lanterns = s.lanterns.filter((l) => {
    l.t++;
    if (l.t === l.at) s.fx.push({ k: 'lanterncut', id: l.o, x: l.x, y: l.y, f: 1 });
    if (l.t <= l.at) return true;
    l.y += LANTERN_FALL;
    const shot = s.bullets.find((b) => b.o !== l.o && pathNear(b, l.x, l.y, LANTERN_R + 3));
    if (shot) {
      s.bullets = s.bullets.filter((b) => b !== shot);
      s.fx.push({ k: 'lanternpop', id: shot.o, x: l.x, y: l.y, f: 1 });
      return false;
    }
    const by = playing.find((p) => !spared(s, p, l.o) && Math.abs(p.x - l.x) < PW / 2 + LANTERN_R && l.y > p.y - PH - LANTERN_R && l.y < p.y + LANTERN_R);
    if (by) {
      const away = Math.sign(by.x - l.x) || by.f || 1;
      push(s, by, away * HOT_PUSH, HOT_LIFT, l.o);
      s.fx.push({ k: 'lanternburst', id: by.id, x: l.x, y: l.y, f: away });
      return false;
    }
    if (l.y + LANTERN_R < l.bot) return true;
    s.fires.push({ id: s.nextId++, o: l.o, x: l.x, y: l.bot, t: 0 });
    s.fx.push({ k: 'lanternland', id: l.o, x: l.x, y: l.bot, f: 1 });
    return false;
  });
}

// Feet on the burning boards, any part of the body over the band: thrown up and away from the middle of the fire.
function moveFires(s, playing) {
  s.fires = s.fires.filter((f) => {
    f.t++;
    for (const p of playing) {
      if (spared(s, p, f.o) || !p.g || p.y !== f.y || Math.abs(p.x - f.x) >= FIRE_W / 2 + PW / 2 || s.tick < (p.hb ?? 0)) continue;
      p.hb = s.tick + HOT_AGAIN;
      const away = Math.sign(p.x - f.x) || -p.f || 1;
      if (push(s, p, away * HOT_PUSH, HOT_LIFT, f.o)) s.fx.push({ k: 'fireburn', id: p.id, x: p.x, y: p.y, f: away });
    }
    if (f.t < FIRE_LIFE) return true;
    s.fx.push({ k: 'fireout', id: f.o, x: f.x, y: f.y, f: 1 });
    return false;
  });
}

// The Twirl (Adrian's pick). She plants her feet and spins her open umbrella overhead (TWIRL_WARN: a cream ring shows how far it reaches, a small
// one how close is too close). For TWIRL_PULL everyone in the big ring is drawn in toward her, slower than you run. Then she snaps it shut and the
// burst throws whoever is in the small ring away. Run against it, get out of the ring, or dash. A net or a hook on her ends it. Mine: every number.
export const TWIRL_WARN = secs(1);
export const TWIRL_PULL = secs(1.5);
export const TWIRL_END = TWIRL_WARN + TWIRL_PULL;
export const TWIRL_R = 230;
export const TWIRL_BURST = 74;
const TWIRL_DRAG = 2.4;
const TWIRL_KNOCK = 50;
const TWIRL_LIFT = -12;
// Adrian, Nov 13: it's her weakest moment, so she plants her feet. Through the whole Twirl a hit moves her this much of its usual push.
export const TWIRL_HOLD = 0.12;

export function startTwirl(s, owner) {
  const p = s.players.find((o) => o.id === owner);
  if (!p) return null;
  const tw = { id: s.nextId++, o: owner, x: p.x, y: p.y, t: 0 };
  s.twirls.push(tw);
  p.gl = GL_TWIRL;
  s.fx.push({ k: 'twirlwarn', id: owner, x: p.x, y: p.y, f: 1 });
  return tw;
}

function moveTwirls(s, playing) {
  s.twirls = s.twirls.filter((tw) => {
    const p = s.players.find((o) => o.id === tw.o);
    if (!p || p.lives <= 0) return false;
    tw.t++;
    Object.assign(tw, { x: p.x, y: p.y });
    if (p.n > 0 || p.hk > 0) {
      delete p.gl;
      s.fx.push({ k: 'twirlbreak', id: tw.o, x: p.x, y: p.y - PH, f: 1 });
      return false;
    }
    const cy = p.y - PH / 2;
    const within = (q, r) => Math.hypot(q.x - p.x, q.y - PH / 2 - cy) < r;
    if (tw.t > TWIRL_WARN && tw.t < TWIRL_END) {
      for (const q of playing) {
        if (spared(s, q, tw.o) || !within(q, TWIRL_R) || Math.abs(q.x - p.x) <= TWIRL_DRAG || q.zp > 0 || s.snares.some((r) => r.c === q.id)) continue;
        q.x += Math.sign(p.x - q.x) * TWIRL_DRAG;
      }
    }
    if (tw.t < TWIRL_END) return true;
    delete p.gl;
    s.fx.push({ k: 'twirlburst', id: tw.o, x: p.x, y: cy, f: 1 });
    for (const q of playing) {
      if (spared(s, q, tw.o) || !within(q, TWIRL_BURST)) continue;
      const away = Math.sign(q.x - p.x) || -q.f || 1;
      if (push(s, q, away * TWIRL_KNOCK, TWIRL_LIFT, tw.o)) s.fx.push({ k: 'twirlhit', id: q.id, x: q.x, y: q.y - PH / 2, f: away });
    }
    return false;
  });
}

// Umbrella Glide (Adrian's pick). Only along a row you're both standing on. She crouches and opens her umbrella (GLIDE_WARN: a cream line runs
// along the row at body height to where she'll stop, the far end of the row past you), then glides it end to end, low and fast, over any water
// between, throwing whoever she meets. Jump over her, drop a row, or dash. Nothing stops it once it starts, not a shot, a net or a hook (Adrian,
// Nov 8): she's held in her crouch through the warning and on her line after. Mine: every number.
export const GLIDE_WARN = secs(1);
export const GLIDE_SPEED = 14;
export const GLIDE_OVER = 4;
const GLIDE_KNOCK = 46;
const GLIDE_LIFT = -9;

// `dir` sends her that way along her own row, wherever you are (her way home after the Long Glide).
export function startGlide(s, owner, foe, dir = 0) {
  const p = s.players.find((o) => o.id === owner);
  if (!p || !p.g || (!dir && (!foe.g || p.y !== foe.y || Math.abs(foe.x - p.x) < 60))) return null;
  const f = dir || Math.sign(foe.x - p.x);
  const row = PLATFORMS.filter((pl) => pl.y === p.y);
  const x1 = f > 0 ? Math.max(...row.map((pl) => pl.x + pl.w)) - 14 : Math.min(...row.map((pl) => pl.x)) + 14;
  if ((x1 - p.x) * f <= 0) return null;
  const gd = { id: s.nextId++, o: owner, y: p.y, x: p.x, x1, f, t: 0, hit: [] };
  s.glides.push(gd);
  p.f = f;
  s.fx.push({ k: 'glidewarn', id: owner, x: p.x, y: p.y, f });
  return gd;
}

function moveGlides(s, playing) {
  s.glides = s.glides.filter((gd) => {
    const p = s.players.find((o) => o.id === gd.o);
    if (!p || p.lives <= 0) return false;
    gd.t++;
    if (gd.t <= GLIDE_WARN) {
      Object.assign(p, { x: gd.x, y: gd.y, vx: 0, vy: 0, g: true, f: gd.f });
      return true;
    }
    const from = gd.x;
    gd.x = gd.f > 0 ? Math.min(gd.x1, gd.x + GLIDE_SPEED) : Math.max(gd.x1, gd.x - GLIDE_SPEED);
    Object.assign(p, { x: gd.x, y: gd.y - GLIDE_OVER, vx: 0, vy: 0, g: false, f: gd.f, gl: GL_LANE });
    const lo = Math.min(from, gd.x) - PW;
    const hi = Math.max(from, gd.x) + PW;
    for (const q of playing) {
      if (spared(s, q, gd.o) || gd.hit.includes(q.id) || q.x < lo || q.x > hi || q.y <= p.y - PH || q.y - PH >= p.y) continue;
      gd.hit.push(q.id);
      if (push(s, q, gd.f * GLIDE_KNOCK, GLIDE_LIFT, gd.o)) s.fx.push({ k: 'glidehit', id: q.id, x: q.x, y: q.y - PH / 2, f: gd.f });
    }
    if (gd.x !== gd.x1) return true;
    delete p.gl;
    Object.assign(p, { vx: 0, vy: 0, g: false, n: 0, hk: 0 });
    s.fx.push({ k: 'glideend', id: gd.o, x: p.x, y: p.y - PH, f: gd.f });
    return false;
  });
}

// The Long Glide (Adrian, Nov 8): once, when she's down to 3 hearts, straight from her respawn on the crane's top. She turns, jumps for height,
// the umbrella opens at the top, and she glides nearly level the whole way left to the old tree over the rock, throwing war fans all the way:
// lots of them, slow, made to be dodged. Nothing reaches her until she's down: over the tree she shuts the umbrella and drops onto the rock.
// Mine: the timings, the heights, and the fans' speed, push and pattern.
export const SOAR_LOOK = secs(0.6);
export const SOAR_HOP = secs(0.4);
export const SOAR_OPEN = secs(0.3);
export const SOAR_GLIDE = secs(6);
export const SOAR_FLY = SOAR_LOOK + SOAR_HOP + SOAR_OPEN + SOAR_GLIDE;
const SOAR_TOP = 104;
const SOAR_TO = { x: 85, y: 150 };
const SOAR_RISE_X = 24;
export const FAN_EVERY = 10;
const FAN_SPEED = 3.3;
const FAN_SPREAD = 0.32;
const FAN_KNOCK = 22;
const FAN_LIFT = -6;
export const FAN_R = 9;
const FAN_LIFE = secs(9);

export function startSoar(s, owner) {
  const p = s.players.find((o) => o.id === owner);
  if (!p) return null;
  const f = Math.sign(SOAR_TO.x - p.x) || -1;
  const so = { id: s.nextId++, o: owner, t: 0, x0: p.x, y0: p.y, f, n: 0 };
  s.soars.push(so);
  Object.assign(p, { gl: GL_HOLD, f });
  s.fx.push({ k: 'soarlook', id: owner, x: p.x, y: p.y, f });
  return so;
}

// One throw from her hand at whoever is nearest: a single fan, or a spread of three.
function throwFans(s, p, playing, n) {
  const hx = p.x + p.f * 14;
  const hy = p.y - 30;
  const foe = playing.filter((q) => q.id !== p.id && !(q.crew && q.crew === p.crew)).sort((m, k) => Math.abs(m.x - hx) - Math.abs(k.x - hx))[0];
  if (!foe) return;
  const a = Math.atan2(foe.y - PH / 2 - hy, foe.x - hx);
  for (let i = 0; i < n; i++) {
    const b = a + (i - (n - 1) / 2) * FAN_SPREAD;
    s.fans.push({ id: s.nextId++, o: p.id, x: hx, y: hy, vx: Math.cos(b) * FAN_SPEED, vy: Math.sin(b) * FAN_SPEED, t: 0 });
  }
  s.fx.push({ k: 'maethrow', id: p.id, x: hx, y: hy, f: p.f, n });
}

function moveSoars(s, playing) {
  s.soars = s.soars.filter((so) => {
    const p = s.players.find((o) => o.id === so.o);
    if (!p || p.lives <= 0) return false;
    so.t++;
    p.i = Math.max(p.i, 2);
    const hop = SOAR_LOOK;
    const open = hop + SOAR_HOP;
    const fly = open + SOAR_OPEN;
    const sx = so.x0 + so.f * SOAR_RISE_X;
    if (so.t <= hop) {
      Object.assign(p, { x: so.x0, vx: 0, f: so.f });
      return true;
    }
    if (so.t <= open) {
      if (so.t === hop + 1) s.fx.push({ k: 'soarhop', id: so.o, x: p.x, y: p.y, f: so.f });
      const u = 1 - (1 - (so.t - hop) / SOAR_HOP) ** 3;
      Object.assign(p, { x: so.x0 + (sx - so.x0) * u, y: so.y0 + (SOAR_TOP - so.y0) * u, vx: 0, vy: 0, g: false, f: so.f });
      return true;
    }
    if (so.t <= fly) {
      // The canopy catches the air: a little dip, and she's held.
      if (so.t === open + 1) {
        p.gl = GL_SOAR;
        s.fx.push({ k: 'soaropen', id: so.o, x: p.x, y: p.y - 70, f: so.f });
      }
      const u = (so.t - open) / SOAR_OPEN;
      Object.assign(p, { x: sx + so.f * 6 * u, y: SOAR_TOP + Math.sin(u * Math.PI) * 7, vx: 0, vy: 0, g: false });
      return true;
    }
    if (so.t <= SOAR_FLY) {
      const k = so.t - fly;
      const x0 = sx + so.f * 6;
      const u = k / SOAR_GLIDE;
      Object.assign(p, { x: x0 + (SOAR_TO.x - x0) * u, y: SOAR_TOP + (SOAR_TO.y - SOAR_TOP) * u ** 1.5 + Math.sin(k * 0.13) * 3, vx: 0, vy: 0, g: false, f: so.f });
      // A throw every FAN_EVERY steps, every third a spread of three; none as the canopy opens or over the tree.
      if (k > 6 && k < SOAR_GLIDE - 12 && k % FAN_EVERY === 0) throwFans(s, p, playing, so.n++ % 3 === 2 ? 3 : 1);
      return true;
    }
    if (so.t === SOAR_FLY + 1) {
      p.gl = GL_HOLD;
      Object.assign(p, { vx: 0, vy: 0, g: false });
      s.fx.push({ k: 'soarclose', id: so.o, x: p.x, y: p.y - 70, f: so.f });
    }
    // Down through the tree: still out of reach until her feet are on the rock.
    if (!p.g && p.y < H) return true;
    delete p.gl;
    p.i = 0;
    s.fx.push({ k: 'soarland', id: so.o, x: p.x, y: p.y, f: so.f });
    return false;
  });
}

function moveFans(s, playing) {
  s.fans = s.fans.filter((n) => {
    n.t++;
    // A curving fan (Area 18's girls, `cv` its way out): out to R and back to her hand over T, dipping by dy and coming back `up` higher.
    if (n.cv) {
      const u = Math.PI * Math.min(1, n.t / n.T);
      const [x, y] = [n.x0 + n.cv * n.R * Math.sin(u), n.y0 + n.dy * Math.sin(u) - (n.up * u) / Math.PI];
      Object.assign(n, { vx: x - n.x || n.cv, vy: y - n.y, x, y });
      // A shot cuts it down.
      const crew = (id) => s.players.find((o) => o.id === id)?.crew;
      const shot = s.bullets.find((b) => b.o !== n.o && !(crew(b.o) && crew(b.o) === crew(n.o)) && pathNear(b, n.x, n.y, FAN_R + 3));
      if (shot) {
        s.bullets = s.bullets.filter((b) => b !== shot);
        s.fx.push({ k: 'fancut', id: shot.o, x: n.x, y: n.y, f: Math.sign(shot.vx) || 1 });
        return false;
      }
    } else {
      n.x += n.vx;
      n.y += n.vy;
    }
    for (const p of playing) {
      if (spared(s, p, n.o) || Math.abs(p.x - n.x) >= PW / 2 + FAN_R || n.y <= p.y - PH - FAN_R || n.y >= p.y + FAN_R) continue;
      const dir = Math.sign(n.vx) || 1;
      if (push(s, p, dir * FAN_KNOCK, FAN_LIFT, n.o)) s.fx.push({ k: 'fanhit', id: p.id, x: n.x, y: n.y, f: dir });
      return false;
    }
    return n.cv ? n.t < n.T : n.t < FAN_LIFE && n.x > -60 && n.x < W + 60 && n.y > -80 && n.y < H + 40;
  });
}

function moveWalls(s) {
  s.walls = s.walls.filter((w) => {
    if (--w.t > 0 && w.hp > 0) return true;
    s.fx.push({ k: w.ice ? 'icedown' : 'walldown', id: w.o, x: w.x, y: w.y - wallH(w) / 2, f: 1 });
    return false;
  });
}

// Mae's umbrella lives as long as her window to reach it, lands like a trap, and shoves every enemy who touches it, every time, the same as a raised guard.
function moveBrollies(s, playing) {
  s.brollies = s.brollies.filter((u) => {
    const owner = s.players.find((o) => o.id === u.o);
    if (!owner || !(owner.ub > 0)) return false;
    if (!u.g) {
      if (fly(s, u)) {
        Object.assign(u, { g: true, vx: 0, vy: 0 });
        s.fx.push({ k: 'brollyset', id: u.o, x: u.x, y: u.y, f: 1 });
      }
      if (u.y < H + 20) return true;
      owner.ub = 0;
      return false;
    }
    for (const o of playing) {
      if (o.id === u.o || o.i > 0 || o.ck > 0 || Math.abs(o.x - u.x) > BROLLY_TOUCH || Math.abs(o.y - u.y) > PH) continue;
      const away = Math.sign(o.x - u.x) || -o.f;
      o.ck = GUARD_AGAIN;
      if (push(s, o, away * GUARD_KNOCK, KNOCK_UP, u.o)) s.fx.push({ k: 'hitbig', id: o.id, x: o.x, y: o.y - PH / 2, f: away });
    }
    const clone = cloneAt(s, u.o, u.x, u.y - PH / 2, BROLLY_TOUCH);
    if (clone) popClone(s, clone);
    return true;
  });
}

// A raised guard knocks away anyone touching its face, twice as hard as a pistol hit.
function guardTouch(s, playing) {
  for (const p of playing) {
    if (!(p.gd > 0)) continue;
    for (const o of playing) {
      if (o.id === p.id || o.i > 0 || o.ck > 0 || Math.abs(o.x - p.x) > GUARD_TOUCH || Math.abs(o.y - p.y) > PH) continue;
      const away = Math.sign(o.x - p.x) || p.f;
      // Its face only (Dec 14): behind him, you can lean on him like anyone.
      if (away !== p.f) continue;
      o.ck = GUARD_AGAIN;
      if (push(s, o, away * GUARD_KNOCK, KNOCK_UP, p.id)) s.fx.push({ k: 'hitbig', id: o.id, x: o.x, y: o.y - PH / 2, f: away });
    }
    const clone = cloneAt(s, p.id, p.x, p.y - PH / 2, GUARD_TOUCH);
    if (clone) popClone(s, clone);
  }
}

function moveWaves(s, playing) {
  s.waves = s.waves.filter((w) => {
    w.x += w.vx;
    w.t--;
    for (const p of playing) {
      if (p.id === w.o || p.i > 0 || w.hit.includes(p.id)) continue;
      if (Math.abs(p.x - w.x) > 26 || Math.abs(p.y - PH / 2 - w.y) > WAVE_HEIGHT / 2) continue;
      w.hit.push(p.id);
      if (!blocked(s, p, Math.sign(w.vx))) {
        const owner = s.players.find((o) => o.id === w.o);
        p.bl = p.bn = owner ? tuneSteps(owner, DUSK, 'blind') : BLIND_STEPS;
        if (owner) owner.gh = GHOST_STEPS;
        s.fx.push({ k: 'blinded', id: p.id, x: p.x, y: p.y - PH / 2, f: Math.sign(w.vx) });
      }
    }
    return w.t > 0;
  });
}

function moveMeteors(s, playing) {
  if (s.meteors > 0 && --s.meteors % 9 === 0) {
    s.rocks.push({ id: s.nextId++, x: 40 + Math.random() * (W - 80), y: -20, vx: Math.random() * 4 - 2, vy: 11 });
  }
  s.rocks = s.rocks.filter((r) => {
    r.x += r.vx;
    r.y += r.vy;
    for (const p of playing) {
      if (p.i > 0 || !overlaps(p, r.x, r.y, METEOR_RADIUS)) continue;
      const away = Math.sign(p.x - r.x) || 1;
      if (push(s, p, away * METEOR_KNOCK, KNOCK_UP)) s.fx.push({ k: 'hit', id: p.id, x: p.x, y: r.y, f: away });
      return false;
    }
    return r.y < H + 20;
  });
}

export function isEndgame(s) {
  return s.round >= ENDGAME_AFTER && s.players.length >= 2 && hittable(s).some((p) => p.lives === 1);
}

// Picks what falls next. roll is 0 to 1, so the test can pass exact values.
export function chooseItem(s, roll = Math.random()) {
  // Dec 16 (Adrian: "remove it"): no borrowed gear where everyone has their own two skills, which is PvP.
  const own2 = s.players.some((p) => isSecond(p.h2));
  const open = ITEMS.filter((it) => (!it.endgame || isEndgame(s)) && !(own2 && it.id === 'borrow'));
  let left = roll * open.reduce((sum, it) => sum + it.w, 0);
  for (const it of open) {
    left -= it.w;
    if (left <= 0) return ITEMS.indexOf(it);
  }
  return ITEMS.indexOf(open[open.length - 1]);
}

// Over a platform, so nearly every crate lands somewhere you can reach. y: the first floor it meets on the way down.
function crateSpot() {
  const pl = PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)];
  const x = pl.x + 24 + Math.random() * (pl.w - 48);
  return { x, y: Math.min(...PLATFORMS.filter((o) => x > o.x && x < o.x + o.w).map((o) => o.y)) };
}

// at: a spot picked earlier (Scavenger's `nc`).
// fy: the floor it'll land on, for its shadow on the way down.
export function dropCrate(s, item, at = crateSpot()) {
  s.crates.push({ id: s.nextId++, i: item, x: at.x, y: -24, t: CRATE_STAY, g: false, fy: at.y });
}

export function applyItem(s, p, item) {
  const it = ITEMS[item];
  s.fx.push({ k: 'pickup', id: p.id, x: p.x, y: p.y - PH, f: p.f, i: item });
  if (it.gun !== undefined) {
    p.gun = it.gun;
    p.ammo = GUNS[it.gun].ammo;
    p.c = 0;
  } else if (it.id === 'refresh') {
    p.cd = p.cd2 = 0;
    if (p.bgw) p.bgc = 0;
  } else if (it.id === 'borrow') {
    borrowGear(p);
  } else if (it.id === 'adren') {
    p.adr = ADREN_STEPS;
    p.dc = 0;
  } else if (it.id === 'shield') {
    p.sh = SHIELD_HITS;
    p.shT = SHIELD_STEPS;
  } else if (it.id === 'heavy') {
    p.hv = HEAVY_STEPS;
  } else if (it.id === 'life') {
    p.lives++;
  } else if (it.id === 'boots') {
    if (!p.rb) p.j++;
    p.rb = BOOTS_STEPS;
  } else if (it.id === 'golden') {
    p.gb = GOLDEN_STEPS;
  } else if (it.id === 'giant') {
    p.gi = GIANT_STEPS;
    p.sm = 0;
  } else if (it.id === 'lowg') {
    for (const o of s.players) o.lg = LOWG_STEPS;
  } else if (it.id === 'meteor') {
    s.meteors = METEOR_STEPS;
  }
  // Scavenger: what's in it lasts longer (a gun's rounds too).
  if (p.rn === 'scavenger') {
    if (it.gun !== undefined) p.ammo = Math.round(p.ammo * SCAV_MORE);
    const k = { shield: 'shT', heavy: 'hv', boots: 'rb', golden: 'gb', giant: 'gi', borrow: 'bgt', adren: 'adr' }[it.id];
    if (k) p[k] = Math.round(p[k] * SCAV_MORE);
  }
}

function moveCrates(s, playing) {
  if (--s.drop <= 0 && s.crates.length < MAX_CRATES) {
    s.drop = DROP_MIN + Math.floor(Math.random() * DROP_SPREAD);
    dropCrate(s, chooseItem(s), s.nc ?? undefined);
    s.nc = null;
  }
  // Scavenger: the next crate's spot, picked SCAV_WARN early so he sees it (snapshot `nc`).
  if (!s.nc && s.drop <= SCAV_WARN && playing.some((p) => p.rn === 'scavenger')) s.nc = crateSpot();
  s.crates = s.crates.filter((c) => {
    if (c.g) {
      c.t--;
    } else {
      const oldY = c.y;
      c.y += CRATE_FALL;
      const floor = PLATFORMS.find((pl) => oldY <= pl.y && c.y >= pl.y && c.x > pl.x && c.x < pl.x + pl.w);
      if (floor) {
        c.y = floor.y;
        c.g = true;
        s.fx.push({ k: 'dropland', x: c.x, y: c.y, i: c.i });
      }
    }
    const taker = playing.find((p) => !p.mech && overlaps(p, c.x, c.y - 14, 16));
    if (taker) {
      applyItem(s, taker, c.i);
      return false;
    }
    // Left too long: it breaks up where it stands.
    if (c.g && c.t <= 0) s.fx.push({ k: 'dropgone', x: c.x, y: c.y, i: c.i });
    return c.t > 0 && c.y < H + 30;
  });
}

// ---------- Kalpe's kit (Area 19; Adrian picked the four moves Nov 14: Substitution, Swing Log, Zipline, Falling Hawk. Every number is mine). ----------
// One list, s.kalpe, one entry per move (`kind`). Only his fight room starts them. While he's out of sight (`hid`) he's out of play: nothing moves him,
// nothing hits him (`hittable`). None of them ever touches him, and a dash (`i`) goes through all of them.
// Substitution: he makes the sign (SUB_SEAL, standing still), smoke, gone. Three logs drop in smoke: one SUB_NEAR from you on your floor, one on each
// of the two floors nearest you. SUB_WAIT later he bursts out of the real one and cuts all round it (SUB_R). Only the real one twitches, SUB_TWITCH
// before. Shoot the real one first and he's knocked out of it early, no cut; shoot a fake and it goes up in smoke.
export const SUB_SEAL = secs(0.5);
export const SUB_WAIT = secs(1.5);
export const SUB_TWITCH = secs(0.5);
const SUB_NEAR = 80;
const SUB_R = 64;
const SUB_KNOCK = 40;
const SUB_LIFT = -10;
const SUB_SHOT = 30;
// Swing Log: he cuts a rope (TLOG_CUT, standing still) and a training log, hung over your row from high in the rig and held back on his side,
// is let go at TLOG_WARN. It swings down through where you stood, up the far side, and back (TLOG_PASS each way), then its rope goes. The cream arc
// is its exact path. At the bottom it rides TLOG_FEET over the floor and is TLOG_H thick, so a jump clears it.
export const TLOG_CUT = secs(0.4);
export const TLOG_WARN = secs(1.2);
export const TLOG_PASS = secs(1.1);
export const TLOG_R = 250;
export const TLOG_A = 0.8;
export const TLOG_W = 64;
export const TLOG_H = 22;
const TLOG_FEET = 8;
const TLOG_KNOCK = 42;
const TLOG_LIFT = -11;
// Zipline: he fires his grapple past you to a far post (RIDE_AIM, the line flying). It's taut and marked until RIDE_WARN, his feet's exact path,
// then he rides it blade out at RIDE_SPEED and lets go over a floor. A hit on him before the end snaps it, like Rods' swing.
export const RIDE_AIM = secs(0.35);
export const RIDE_WARN = secs(1);
export const RIDE_HAND = 44;
const RIDE_SPEED = 20;
const RIDE_KNOCK = 46;
const RIDE_LIFT = -10;
// Falling Hawk: his grapple bites high in the rig and hauls him up out of sight (HAWK_UP). A ring follows you along your floor (HAWK_FOLLOW), stops,
// and HAWK_DROP later he lands in it blade first. Anyone in the ring, feet on that floor or less than HAWK_REACH_UP above it, is thrown out of it.
export const HAWK_UP = secs(0.6);
export const HAWK_FOLLOW = secs(1);
export const HAWK_DROP = secs(0.8);
export const HAWK_LAND = HAWK_UP + HAWK_FOLLOW + HAWK_DROP;
export const HAWK_R = 70;
const HAWK_REACH_UP = 60;
const HAWK_KNOCK = 44;
const HAWK_LIFT = -12;
const HAWK_FALL = 5;
// Shadow Step (Adrian picked it, Nov 15): he sinks into his own shadow (SINK_DOWN, standing still) and is gone. The shadow comes onto your floor at
// the end nearest him and slides along it after you at SINK_SPEED for up to SINK_CHASE. Once it's under you (or time's up) it stops, swells for
// SINK_RISE, and he rises out of it: anyone within SINK_R, feet on that floor or less than SINK_UP above it, is thrown up. A jump or a dash beats it.
export const SINK_DOWN = secs(0.5);
export const SINK_CHASE = secs(1.6);
export const SINK_RISE = secs(0.45);
export const SINK_R = 46;
const SINK_SPEED = 300 / STEPS_PER_SEC;
const SINK_UP = 30;
const SINK_KNOCK = 18;
const SINK_LIFT = -17;

const kclamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const floorOf = (x, y) => PLATFORMS.find((pl) => pl.y === y && x > pl.x - 2 && x < pl.x + pl.w + 2);

export function startSub(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  const mine = foe.g && floorOf(foe.x, foe.y);
  if (!p || !mine) return null;
  const side = foe.x - mine.x > mine.x + mine.w - foe.x ? -1 : 1;
  const near = { x: kclamp(foe.x + side * SUB_NEAR, mine.x + 14, mine.x + mine.w - 14), y: mine.y };
  const others = PLATFORMS.filter((pl) => pl !== mine)
    .map((pl) => ({ x: kclamp(foe.x, pl.x + 20, pl.x + pl.w - 20), y: pl.y }))
    .sort((a, b) => Math.hypot(a.x - foe.x, a.y - foe.y) - Math.hypot(b.x - foe.x, b.y - foe.y))
    .slice(0, 2);
  // Each shadow faces you.
  const logs = [near, ...others].map((l) => ({ ...l, gone: 0, f: Math.sign(foe.x - l.x) || 1 }));
  const m = { id: s.nextId++, o: owner, kind: 'sub', t: 0, logs, real: Math.floor(Math.random() * logs.length), x0: p.x, y0: p.y };
  p.f = Math.sign(foe.x - p.x) || p.f;
  s.kalpe.push(m);
  s.fx.push({ k: 'subseal', id: owner, x: p.x, y: p.y - 30, f: p.f });
  return m;
}

// Where the log hangs at step k, as an angle from straight down: held back on his side, then over and back.
export function logAngle(m, k) {
  if (k <= TLOG_WARN) return -m.f * TLOG_A;
  const u = (k - TLOG_WARN) / TLOG_PASS;
  return u <= 1 ? -m.f * TLOG_A * Math.cos(Math.PI * u) : m.f * TLOG_A * Math.cos(Math.PI * Math.min(1, u - 1));
}
export const logAt = (m, a) => ({ x: m.cx + TLOG_R * Math.sin(a), y: m.cy + TLOG_R * Math.cos(a) });

export function startLog(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  const row = floorBelow(foe.x, foe.y);
  if (!p || !Number.isFinite(row)) return null;
  const cx = kclamp(foe.x, 140, W - 140);
  // It starts on his side and swings away from him first.
  const f = Math.sign(cx - p.x) || 1;
  const m = { id: s.nextId++, o: owner, kind: 'log', t: 0, cx, cy: row - TLOG_FEET - TLOG_H / 2 - TLOG_R, f, hit: [] };
  const from = logAt(m, -f * TLOG_A);
  Object.assign(m, { px: from.x, py: from.y });
  p.f = Math.sign(cx - p.x) || p.f;
  s.kalpe.push(m);
  s.fx.push({ k: 'logcut', id: owner, x: p.x + p.f * 10, y: p.y - 40, f: p.f });
  return m;
}

export function startRide(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  if (!p) return null;
  const dx = foe.x - p.x;
  const dy = foe.y - p.y;
  const len = Math.hypot(dx, dy);
  if (len < 120) return null;
  // On past you until the far end is over a floor he can drop to.
  for (let ext = 160; ext <= 420; ext += 40) {
    const x1 = Math.round(foe.x + (dx / len) * ext);
    const y1 = Math.round(foe.y + (dy / len) * ext);
    if (x1 < 40 || x1 > W - 40 || y1 < 80) break;
    const under = floorBelow(x1, y1);
    if (!Number.isFinite(under) || under - y1 > 150) continue;
    const m = { id: s.nextId++, o: owner, kind: 'ride', t: 0, x0: Math.round(p.x), y0: p.y, x1, y1, px: p.x, py: p.y, lt: p.lt, f: Math.sign(dx) || 1, hit: [] };
    p.f = m.f;
    s.kalpe.push(m);
    s.fx.push({ k: 'swingcast', id: owner, x: p.x, y: p.y - RIDE_HAND, f: p.f });
    return m;
  }
  return null;
}

export function startHawk(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  if (!p || !p.g) return null;
  const pl = floorOf(foe.x, floorBelow(foe.x, foe.y)) ?? floorOf(p.x, p.y);
  if (!pl) return null;
  const m = { id: s.nextId++, o: owner, kind: 'hawk', t: 0, x: kclamp(foe.x, pl.x + 10, pl.x + pl.w - 10), y: pl.y, x0: p.x, y0: p.y };
  s.kalpe.push(m);
  s.fx.push({ k: 'swingcast', id: owner, x: p.x, y: p.y - RIDE_HAND, f: p.f });
  return m;
}

export function startSink(s, owner, foe) {
  const p = s.players.find((o) => o.id === owner);
  const pl = foe && floorOf(foe.x, floorBelow(foe.x, foe.y));
  if (!p || !p.g || !pl) return null;
  const x = kclamp(p.x, pl.x + 10, pl.x + pl.w - 10);
  const m = { id: s.nextId++, o: owner, kind: 'sink', t: 0, x, px: x, y: pl.y, x0: p.x, y0: p.y, stop: 0, l: pl.x + 10, r: pl.x + pl.w - 10 };
  p.f = Math.sign(foe.x - p.x) || p.f;
  s.kalpe.push(m);
  s.fx.push({ k: 'sinkdown', id: owner, x: p.x, y: p.y, f: p.f });
  return m;
}

// Did anything his body met on its way from (fx, fy) to (tx, ty) this step get hit? Feet points, checked every 8 px, once per foe per pass.
function sweepHit(s, m, playing, fx, fy, tx, ty, knock, lift, kind) {
  const n = Math.max(1, Math.ceil(Math.hypot(tx - fx, ty - fy) / 8));
  for (const q of playing) {
    if (q.id === m.o || q.i > 0 || m.hit.includes(q.id)) continue;
    let met = false;
    for (let i = 1; i <= n && !met; i++) {
      const x = fx + ((tx - fx) * i) / n;
      const y = fy + ((ty - fy) * i) / n;
      met = kind === 'log' ? [-0.35, 0, 0.35].some((u) => overlaps(q, x + u * TLOG_W, y, TLOG_H / 2)) : overlaps(q, x, y - PH / 2, PW / 2 - 2);
    }
    if (!met) continue;
    m.hit.push(q.id);
    const dir = Math.sign(tx - fx) || m.f || 1;
    if (push(s, q, dir * knock, lift, m.o)) s.fx.push({ k: 'swinghit', id: q.id, x: q.x, y: q.y - PH / 2, f: dir });
  }
}

function moveKalpe(s, playing) {
  s.kalpe = s.kalpe.filter((m) => {
    const p = s.players.find((o) => o.id === m.o);
    if (!p || p.lives <= 0) {
      if (p) p.hid = 0;
      return false;
    }
    const k = ++m.t;
    if (m.kind === 'sub') {
      if (k < SUB_SEAL) return true;
      if (k === SUB_SEAL) {
        s.fx.push({ k: 'vanish', id: m.o, x: p.x, y: p.y - 18, f: p.f });
        for (const l of m.logs) s.fx.push({ k: 'sublog', id: m.o, x: l.x, y: l.y, f: 1 });
      }
      Object.assign(p, { hid: 1, x: m.x0, y: m.y0, vx: 0, vy: 0 });
      const out = (shot) => {
        const l = m.logs[m.real];
        Object.assign(p, { hid: 0, x: l.x, y: l.y, vx: 0, vy: 0, g: true, i: 0 });
        for (const o of m.logs) if (o !== l && !o.gone) s.fx.push({ k: 'subpop', id: m.o, x: o.x, y: o.y, f: 1 });
        if (shot) {
          push(s, p, (Math.sign(shot.vx) || 1) * SUB_SHOT, -8, shot.o);
          s.fx.push({ k: 'subspot', id: m.o, x: l.x, y: l.y - PH, f: 1 });
          return false;
        }
        s.fx.push({ k: 'subcut', id: m.o, x: l.x, y: l.y - PH / 2, f: 1 });
        for (const q of playing) {
          if (q.id === m.o || q.i > 0 || Math.hypot(q.x - l.x, q.y - l.y) > SUB_R) continue;
          const dir = Math.sign(q.x - l.x) || 1;
          if (push(s, q, dir * SUB_KNOCK, SUB_LIFT, m.o)) s.fx.push({ k: 'swinghit', id: q.id, x: q.x, y: q.y - PH / 2, f: dir });
        }
        return false;
      };
      for (const [i, l] of m.logs.entries()) {
        if (l.gone) continue;
        const shot = s.bullets.find((b) => b.o !== m.o && pathNear(b, l.x, l.y - 20, 16));
        if (!shot) continue;
        s.bullets = s.bullets.filter((b) => b !== shot);
        if (i === m.real) return out(shot);
        l.gone = 1;
        s.fx.push({ k: 'subpop', id: m.o, x: l.x, y: l.y, f: 1 });
      }
      return k < SUB_SEAL + SUB_WAIT || out(null);
    }
    if (m.kind === 'log') {
      if (k === TLOG_WARN) s.fx.push({ k: 'swinggo', id: m.o, x: m.px, y: m.py, f: m.f });
      if (k === TLOG_WARN + TLOG_PASS) m.hit = [];
      const at = logAt(m, logAngle(m, k));
      if (k > TLOG_WARN) sweepHit(s, m, playing, m.px, m.py, at.x, at.y, TLOG_KNOCK, TLOG_LIFT, 'log');
      Object.assign(m, { px: at.x, py: at.y });
      if (k < TLOG_WARN + 2 * TLOG_PASS) return true;
      s.fx.push({ k: 'logdrop', id: m.o, x: at.x, y: at.y, f: m.f });
      return false;
    }
    if (m.kind === 'ride') {
      // A hit, a net or a hook while he's on it snaps the line.
      if (k > 1 && (p.lt > m.lt || p.n > 0 || p.hk > 0)) {
        s.fx.push({ k: 'swingdrop', id: m.o, x: p.x, y: p.y - PH, f: m.f });
        return false;
      }
      m.lt = p.lt;
      if (k <= RIDE_WARN) return true;
      if (k === RIDE_WARN + 1) s.fx.push({ k: 'swinggo', id: m.o, x: p.x, y: p.y - PH, f: m.f });
      const len = Math.hypot(m.x1 - m.x0, m.y1 - m.y0);
      const u = Math.min(1, ((k - RIDE_WARN) * RIDE_SPEED) / len);
      const at = { x: m.x0 + (m.x1 - m.x0) * u, y: m.y0 + (m.y1 - m.y0) * u };
      sweepHit(s, m, playing, m.px, m.py, at.x, at.y, RIDE_KNOCK, RIDE_LIFT, 'ride');
      Object.assign(p, { x: at.x, y: at.y, vx: at.x - m.px, vy: at.y - m.py, g: false, f: m.f });
      Object.assign(m, { px: at.x, py: at.y, lt: p.lt });
      if (u < 1) return true;
      Object.assign(p, { vx: m.f * 4, vy: -4 });
      return false;
    }
    if (m.kind === 'sink') {
      if (k < SINK_DOWN) return true;
      if (k === SINK_DOWN) s.fx.push({ k: 'sinkgo', id: m.o, x: m.x, y: m.y, f: p.f });
      Object.assign(p, { hid: 1, x: m.x0, y: m.y0, vx: 0, vy: 0 });
      m.px = m.x;
      if (!m.stop) {
        const foe = nearestFoe(s, m.o, m);
        const dx = (foe ? kclamp(foe.x, m.l, m.r) : m.x) - m.x;
        m.x += kclamp(dx, -SINK_SPEED, SINK_SPEED);
        if (Math.abs(dx) <= SINK_SPEED || k >= SINK_DOWN + SINK_CHASE) {
          m.stop = k;
          s.fx.push({ k: 'sinkstop', id: m.o, x: m.x, y: m.y, f: 1 });
        }
        return true;
      }
      if (k < m.stop + SINK_RISE) return true;
      Object.assign(p, { hid: 0, x: m.x, y: m.y, vx: 0, vy: 0, g: true, i: 0 });
      s.fx.push({ k: 'sinkrise', id: m.o, x: m.x, y: m.y, f: p.f });
      for (const q of playing) {
        if (q.id === m.o || q.i > 0 || Math.abs(q.x - m.x) > SINK_R || q.y < m.y - SINK_UP || q.y > m.y + 4) continue;
        const dir = Math.sign(q.x - m.x) || 1;
        if (push(s, q, dir * SINK_KNOCK, SINK_LIFT, m.o)) s.fx.push({ k: 'swinghit', id: q.id, x: q.x, y: q.y - PH / 2, f: dir });
      }
      return false;
    }
    // Falling Hawk.
    if (k <= HAWK_UP) {
      const u = (1 - Math.cos((Math.PI * k) / HAWK_UP)) / 2;
      Object.assign(p, { x: m.x0, y: m.y0 - (m.y0 + PH * 3) * u, vx: 0, vy: 0, g: false, hid: k === HAWK_UP ? 1 : 0 });
      return true;
    }
    if (k < HAWK_UP + HAWK_FOLLOW) {
      const foe = nearestFoe(s, m.o, m);
      const pl = foe && floorOf(foe.x, floorBelow(foe.x, foe.y));
      if (pl) Object.assign(m, { x: kclamp(m.x + (foe.x - m.x) * 0.3, pl.x + 10, pl.x + pl.w - 10), y: pl.y });
    }
    // He shows for the last few steps, falling into the ring.
    const left = HAWK_LAND - k;
    Object.assign(p, { x: m.x, y: m.y - left * 60, vx: 0, vy: 0, g: false, hid: left > HAWK_FALL ? 1 : 0 });
    if (left > 0) return true;
    Object.assign(p, { y: m.y, g: true, i: 0 });
    s.fx.push({ k: 'hawkland', id: m.o, x: m.x, y: m.y, f: 1 });
    for (const q of playing) {
      if (q.id === m.o || q.i > 0 || Math.abs(q.x - m.x) > HAWK_R || q.y < m.y - HAWK_REACH_UP || q.y > m.y + 4) continue;
      const dir = Math.sign(q.x - m.x) || 1;
      if (push(s, q, dir * HAWK_KNOCK, HAWK_LIFT, m.o)) s.fx.push({ k: 'swinghit', id: q.id, x: q.x, y: q.y - PH / 2, f: dir });
    }
    return false;
  });
}

// One step of the match. keysOf(playerId) gives that player's keys for this step.
// ---------- Seedea's kit (The Tide Steps; Adrian, Dec 12: an epic fight for the ocean's girl, with a boss kit. The four moves, their
// names, the arena and every number here are mine, from the design doc he approved; unconfirmed). Only her fight room starts them.
// Undertow: the sea pulls the two bottom rows (the causeway and the pool steps) out toward the open sides at about half your run. Run
// against it or get up a row.
export const UNDER_WARN = secs(1.5);
export const UNDER_LIVE = secs(4);
export const UNDER_PULL = 3.2;
// The rows it takes: feet at the pool steps' height or lower.
export const UNDER_ROW = 345;
// Blowholes: three holes in the rock (two on the causeway, one on the stack). Each is marked in turn, and in turn throws a jet of white water
// straight up the screen for JET_LIVE: whoever stands over it goes up with it. The hole she stands on stays shut.
export const BLOW_HOLES = [
  [300, 420],
  [480, 345],
  [660, 420],
];
export const JET_W = 56;
export const JET_MARK = secs(0.5);
export const JET_WARN = secs(1.5);
export const JET_EVERY = secs(1);
export const JET_LIVE = secs(1);
const JET_LIFT = -18;
const JET_SIDE = 4;
// Breaker: a wave rolls the length of the causeway from the end away from her. Decided the moment its front reaches you: feet on the causeway
// and you're carried on; over it (a jump) or dashing, it passes.
export const BREAK_WARN = secs(1.5);
export const BREAK_RUN = secs(2.5);
export const BREAK_AFTER = secs(0.5);
export const BREAK_H = 26;
export const BREAK_ROW = 420;
export const BREAK_FROM = 200;
export const BREAK_TO = 760;
const BREAK_KNOCK = 40;
const BREAK_LIFT = -8;
// Spring Tide (her last life, once): she goes up to the shell throne on the bridge and the sea comes in twice. Low water first with the crest
// line marked, then a wave up to it that carries anyone under it out over the sides; a higher line, a second wave. She stands still blowing
// the conch the whole time; any shot that lands on her ends it and the sea goes back out.
export const TIDE_RISE = secs(2);
export const TIDE_LOW = secs(4);
export const TIDE_WAVE = secs(2.5);
export const TIDE_LOW2 = secs(3);
export const TIDE_LINES = [300, 225];
export const TIDE_THRONE = [480, 195];
// The water's surface when it's out: under the arena.
export const TIDE_OUT = H + 30;
// How fast it comes in and goes back out inside a wave, and how hard it carries you to the nearer side.
const TIDE_SURGE = secs(0.6);
const TIDE_CARRY = 8;
// While it runs you come back over the throne bridge, the one floor it never reaches.
const TIDE_SPAWN = [430, 530, 430, 530];

// The phases from the end of the rise: low, wave, low, wave. Shared with the drawing.
export function tidePhase(t) {
  let k = t - TIDE_RISE;
  if (k < 0) return { ph: 'rise', u: t / TIDE_RISE, n: 0 };
  const parts = [
    ['low', TIDE_LOW, 0],
    ['wave', TIDE_WAVE, 0],
    ['low', TIDE_LOW2, 1],
    ['wave', TIDE_WAVE, 1],
  ];
  for (const [ph, len, n] of parts) {
    if (k < len) return { ph, u: k / len, k, len, n };
    k -= len;
  }
  return { ph: 'done', u: 1, n: 1 };
}

// Where the sea's surface is t steps in.
export function tideLevel(t) {
  const q = tidePhase(t);
  if (q.ph !== 'wave') return TIDE_OUT;
  const line = TIDE_LINES[q.n];
  const e = Math.min(1, q.k / TIDE_SURGE, (q.len - q.k) / TIDE_SURGE);
  return TIDE_OUT + (line - TIDE_OUT) * smooth(Math.max(0, e));
}

export const TIDE_END = TIDE_RISE + TIDE_LOW + TIDE_WAVE + TIDE_LOW2 + TIDE_WAVE;

export function startUndertow(s, owner) {
  if (s.unders.length) return false;
  s.unders.push({ id: s.nextId++, o: owner, t: 0 });
  s.fx.push({ k: 'undercall', id: owner, x: W / 2, y: BREAK_ROW, f: 1 });
  return true;
}

function moveUnders(s, playing) {
  s.unders = s.unders.filter((u) => {
    u.t++;
    if (u.t === UNDER_WARN) s.fx.push({ k: 'undergo', id: u.o, x: W / 2, y: BREAK_ROW, f: 1 });
    if (u.t > UNDER_WARN)
      for (const p of playing) {
        if (p.id === u.o || p.i > 0 || !p.g || p.y < UNDER_ROW - 1 || p.zp > 0) continue;
        p.x += (Math.sign(p.x - W / 2) || 1) * UNDER_PULL;
      }
    return u.t < UNDER_WARN + UNDER_LIVE;
  });
}

// Her own hole stays shut; the rest go nearest you first.
export function startBlowholes(s, owner, foe) {
  if (s.blows.length) return [];
  const boss = s.players.find((p) => p.id === owner);
  const mine = (h) => boss && Math.abs(boss.x - h[0]) < JET_W && Math.abs(boss.y - h[1]) < 4;
  const order = BLOW_HOLES.map((h, i) => i)
    .filter((i) => !mine(BLOW_HOLES[i]))
    .sort((a, b) => Math.abs(BLOW_HOLES[a][0] - foe.x) + Math.abs(BLOW_HOLES[a][1] - foe.y) - (Math.abs(BLOW_HOLES[b][0] - foe.x) + Math.abs(BLOW_HOLES[b][1] - foe.y)));
  s.blows.push({ id: s.nextId++, o: owner, t: 0, holes: order, hit: order.map(() => []) });
  s.fx.push({ k: 'blowcall', id: owner, x: boss?.x ?? W / 2, y: boss?.y ?? 0, f: 1 });
  return order;
}

// When hole k of a set (its place in the order) is marked, and when it fires.
export const jetMark = (k) => k * JET_MARK;
export const jetFire = (k) => JET_WARN + k * JET_EVERY;

function moveBlows(s, playing) {
  s.blows = s.blows.filter((b) => {
    b.t++;
    b.holes.forEach((i, k) => {
      const [x, y] = BLOW_HOLES[i];
      if (b.t === jetMark(k) + 1) s.fx.push({ k: 'blowmark', id: b.o, x, y, f: 1 });
      if (b.t === jetFire(k)) s.fx.push({ k: 'blowgo', id: b.o, x, y, f: 1 });
      if (b.t < jetFire(k) || b.t >= jetFire(k) + JET_LIVE) return;
      for (const p of playing) {
        if (p.id === b.o || b.hit[k].includes(p.id) || p.i > 0 || Math.abs(p.x - x) >= JET_W / 2 || p.y > y + 4) continue;
        b.hit[k].push(p.id);
        if (push(s, p, (Math.sign(p.x - x) || 1) * JET_SIDE, JET_LIFT, b.o)) s.fx.push({ k: 'blowhit', id: p.id, x: p.x, y: p.y, f: 1 });
      }
    });
    return b.t < jetFire(b.holes.length - 1) + JET_LIVE;
  });
}

// From the causeway's end away from her, toward her.
export function startBreaker(s, owner) {
  if (s.breaks.length) return 0;
  const boss = s.players.find((p) => p.id === owner);
  const d = (boss?.x ?? W / 2) < W / 2 ? -1 : 1;
  s.breaks.push({ id: s.nextId++, o: owner, d, t: 0, hit: [] });
  s.fx.push({ k: 'breakcall', id: owner, x: d > 0 ? BREAK_FROM : BREAK_TO, y: BREAK_ROW, f: d });
  return d;
}

// Where the wave's front is t steps in.
export function breakFront(b, t) {
  const u = Math.max(0, Math.min(1, (t - BREAK_WARN) / BREAK_RUN));
  return b.d > 0 ? BREAK_FROM + u * (BREAK_TO - BREAK_FROM) : BREAK_TO - u * (BREAK_TO - BREAK_FROM);
}

function moveBreaks(s, playing) {
  s.breaks = s.breaks.filter((b) => {
    b.t++;
    if (b.t === BREAK_WARN) s.fx.push({ k: 'breakgo', id: b.o, x: b.d > 0 ? BREAK_FROM : BREAK_TO, y: BREAK_ROW, f: b.d });
    if (b.t >= BREAK_WARN && b.t <= BREAK_WARN + BREAK_RUN) {
      const x = breakFront(b, b.t);
      for (const p of playing) {
        if (p.id === b.o || b.hit.includes(p.id) || (p.x - x) * b.d > 0) continue;
        b.hit.push(p.id);
        if (p.i > 0 || p.y > BREAK_ROW + 4 || p.y < BREAK_ROW - BREAK_H) continue;
        if (push(s, p, b.d * BREAK_KNOCK, BREAK_LIFT, b.o)) s.fx.push({ k: 'breakhit', id: p.id, x: p.x, y: p.y - PH / 2, f: b.d });
      }
    }
    return b.t < BREAK_WARN + BREAK_RUN + BREAK_AFTER;
  });
}

// Once a fight (the kit keeps count). Everything else she has going stops.
export function startSpringTide(s, owner) {
  const p = s.players.find((o) => o.id === owner);
  if (!p || s.tide) return false;
  s.unders = [];
  s.blows = [];
  s.breaks = [];
  s.tide = { o: owner, t: 0, x0: p.x, y0: p.y, lt: p.lt };
  s.fx.push({ k: 'springcall', id: owner, x: p.x, y: p.y, f: 1 });
  return true;
}

function moveTide(s, playing) {
  const st = s.tide;
  if (!st) return;
  st.t++;
  const p = s.players.find((o) => o.id === st.o && o.lives > 0);
  if (!p || st.t >= TIDE_END) return endSpringTide(s);
  if (st.t <= TIDE_RISE) {
    // Up off the causeway in an arc to the shell throne, out of reach of anything on the way.
    const e = smooth(st.t / TIDE_RISE);
    const [x, y] = TIDE_THRONE;
    Object.assign(p, { x: st.x0 + (x - st.x0) * e, y: st.y0 + (y - st.y0) * e - 80 * Math.sin(Math.PI * e), vx: 0, vy: 0, g: st.t === TIDE_RISE, i: Math.max(p.i, 2) });
    st.lt = p.lt;
    return;
  }
  // On the throne she stands still; a shot that lands ends it.
  if (p.lt > st.lt) return endSpringTide(s);
  st.lt = p.lt;
  const q = tidePhase(st.t);
  if (q.k === 0) s.fx.push({ k: q.ph === 'low' ? 'springline' : 'springwave', id: st.o, x: W / 2, y: TIDE_LINES[q.n], f: 1, n: q.n });
  if (q.ph === 'wave' && q.k % 10 === 0) s.fx.push({ k: 'springrumble', id: st.o, x: 0, y: 0, f: 1 });
  const sea = tideLevel(st.t);
  for (const o of playing) if (o.id !== st.o && o.i === 0 && o.y > sea) o.x += (Math.sign(o.x - W / 2) || 1) * TIDE_CARRY;
}

export function endSpringTide(s) {
  const st = s.tide;
  if (!st) return;
  const boss = s.players.find((o) => o.id === st.o);
  s.fx.push({ k: 'springend', id: st.o, x: boss?.x ?? W / 2, y: boss?.y ?? 0, f: 1 });
  s.tide = null;
}

export function step(s, keysOf) {
  // A campaign road brings its own floors.
  if (s.floors) usePlatforms(s.floors);
  else useMap(s.map);
  // Bourbon's grove brings its own slabs once he has moved them.
  if (s.grove) groveFloors(s.grove);
  // The Fishery's boats afloat on his flood.
  if (s.boats) PLATFORMS = s.boats;
  // The Five Eaves' platform, wherever its ropes have it.
  if (s.hang && !s.grove) hangFloors(s.map, s.hang.at);
  // A fight whose floors change (Area 1's bridge, campaign.js bruteBridge) but still scores, unlike a road's `floors`.
  if (s.plat) PLATFORMS = s.plat;
  // Seedea's Spring Tide: everyone comes back over the throne bridge while the sea is in.
  if (s.tide) SPAWN_X = TIDE_SPAWN;
  s.tick++;
  // Anyone who came in without a level (bosses, bots, road foes) takes the room's.
  if (s.lv) for (const p of s.players) p.lv ??= s.lv;
  if (s.pick > 0) {
    // Practising alone has no clock.
    if (s.players.length >= 2) s.pick--;
    if (s.pick === 0 || (s.players.length > 0 && s.players.every((p) => p.ready))) startRound(s);
    return;
  }
  if (s.over > 0) {
    if (--s.over === 0) startPick(s);
    return;
  }
  s.round++;
  const playing = hittable(s);
  // Before anyone moves, so whoever a slab carries lands back on it this step.
  moveGrove(s);
  moveSinks(s);
  moveLastStone(s);
  moveTide(s, playing);
  moveBoats(s);
  moveHang(s);
  for (const p of playing) {
    // Vesper (the event) is placed by her kit (vesper.js), and fires from it.
    if (p.vq) continue;
    const { x, y } = p;
    const gd0 = p.gd;
    const from = s.hang && { vx: p.vx, vy: p.vy, on: onHang(p, PLATFORMS.find((pl) => pl.hang)) };
    const did = movePlayer(p, keysOf(p.id), s.walls, s.falls);
    if (from) hangPush(s, p, from);
    act(s, p, did, x, y);
    // The Bronze Guard's time ran out with shots left (Dec 14 revamp): it swings back onto his back, a glint and the strap (fx.js).
    if (gd0 === 1 && !(p.gd > 0) && guardLeft(p) > 1e-9) s.fx.push({ k: 'guardoff', id: p.id, x: p.x - p.f * 8, y: p.y - bodySize(p).h * 0.55, f: p.f });
  }
  moveBullets(s, playing);
  moveNets(s, playing);
  moveHooks(s, playing);
  moveGifts(s);
  moveTraps(s, playing);
  moveWaves(s, playing);
  moveMeteors(s, playing);
  moveCrates(s, playing);
  moveClones(s);
  moveDogs(s, playing);
  moveStorms(s, playing);
  moveZips(s);
  moveWalls(s);
  moveFalls(s);
  moveBikes(s, playing);
  moveKnives(s, playing);
  moveVacs(s, playing);
  moveBrollies(s, playing);
  moveScreens(s);
  moveTurrets(s);
  moveGuards(s);
  moveLasers(s, playing);
  moveSprays(s, playing);
  moveSlides(s);
  moveBoulders(s, playing);
  moveBigNets(s, playing);
  moveBears(s, playing);
  moveSnares(s, playing);
  moveDrives(s, playing);
  moveLashes(s, playing);
  moveLittles(s, playing);
  moveFloods(s);
  moveSwings(s, playing);
  moveGills(s, playing);
  moveLurks(s, playing);
  moveVeils(s);
  moveSnuffs(s);
  moveProcs(s, playing);
  moveLanterns(s, playing);
  moveFires(s, playing);
  moveTwirls(s, playing);
  moveGlides(s, playing);
  moveSoars(s, playing);
  moveKalpe(s, playing);
  moveUnders(s, playing);
  moveBlows(s, playing);
  moveBreaks(s, playing);
  moveFans(s, playing);
  guardTouch(s, playing);
  moveSeconds(s, playing);

  // A road has no score, and its floors run far past the arena's sides. Its room handles falls itself.
  const inMatch = s.floors ? [] : s.players.filter((p) => p.hero !== null);
  const scoring = inMatch.length >= 2;
  // Rods' flood: under the water is out, like a fall.
  const sea = s.floods.length ? seaLevel(s) : Infinity;
  for (const p of playing) {
    const drowned = p.y > sea;
    // `outY` (Dec 8, campaign only): a road whose floors go deeper than the arena's (Area 18's Sorting Line) puts the out line lower.
    if (drowned || p.y > (s.outY ?? H + OUT_MARGIN) || (!s.floors && (p.x < -OUT_MARGIN || p.x > (MAPS[s.map]?.w ?? W) + OUT_MARGIN))) {
      // Whoever hit you within the last 5 s gets the KO.
      const by = p.lt > 0 ? p.lh : null;
      s.fx.push({ k: 'ko', id: p.id, x: p.x, y: drowned ? sea : Math.min(H, p.y), f: p.f, by, ...(drowned && { sea: 1 }) });
      if (scoring) {
        p.lives--;
        p.falls++;
        const scorer = s.players.find((o) => o.id === by);
        if (scorer) scorer.kos++;
      }
      // A hook or zip in progress lets go if either end of it is gone.
      s.hooks = s.hooks.filter((k) => k.o !== p.id && k.c !== p.id);
      s.zips = s.zips.filter((z) => z.o !== p.id && z.c !== p.id);
      clearMarks(s, p.id);
      s.brollies = s.brollies.filter((u) => u.o !== p.id);
      // Mae's glides and twirl end with her.
      if (p.gl) {
        for (const k of ['twirls', 'glides', 'soars']) s[k] = s[k].filter((m) => m.o !== p.id);
        delete p.gl;
      }
      // Kalpe's moves end with him.
      s.kalpe = s.kalpe.filter((m) => m.o !== p.id);
      // A yank back to Tether's anchor, and the song toward Seedea, end with either of them.
      s.yanks = s.yanks.filter((k) => k.o !== p.id);
      for (const o of s.players) if (o.sgo === p.id) o.sg = 0;
      if (p.lives > 0) spawn(p);
    }
  }
  if (scoring) {
    const alive = inMatch.filter((p) => p.lives > 0);
    if (alive.length <= 1) {
      s.over = END_HOLD;
      s.win = alive.length ? alive[0].id : null;
      if (alive.length) alive[0].wins++;
    }
  }
}

// What everyone is sent each step. Short keys, because a phone's connection pays for every byte.
export function snapshotOf(s) {
  return { t: 's', k: s.tick, p: s.players, u: s.bullets, n: s.nets, gr: s.gifts, v: s.waves, c: s.crates, r: s.rocks, cl: s.clones, tp: s.traps, hk: s.hooks, dg: s.dogs, wl: s.walls, sm: s.storms, zs: s.zips, fl: s.falls, bi: s.bikes, kn: s.knives, vg: s.vacs, ub: s.brollies, tu: s.turrets, lz: s.lasers, ...(s.guards.length && { sd: s.guards }), sn: s.screens.map((c) => c.hp), ...(s.slides.length && { sl: s.slides }), ...(s.boulders.length && { bo: s.boulders }), ...(s.bignets.length && { bn: s.bignets }), ...(s.bears.length && { be: s.bears }), ...(s.snares.length && { sr: s.snares }), ...(s.drives.length && { dv: s.drives }), ...(s.lashes.length && { rl: s.lashes }), ...(s.littles.length && { lo: s.littles }), ...(s.floods.length && { fd: s.floods }), ...(s.swings.length && { rs: s.swings }), ...(s.gills.length && { gn: s.gills }), ...(s.lurks.length && { lk: s.lurks }), ...(s.veils.length && { vl: s.veils }), ...(s.snuffs.length && { sf: s.snuffs }), ...(s.procs.length && { pc: s.procs.map(({ id, x, y, t }) => ({ id, x, y, t })) }), ...(s.lanterns.length && { la: s.lanterns }), ...(s.fires.length && { fe: s.fires }), ...(s.twirls.length && { tw: s.twirls }), ...(s.glides.length && { gw: s.glides }), ...(s.fans.length && { fa: s.fans }), ...(s.kalpe.length && { kp: s.kalpe }), ...(s.sprays.length && { ty: s.sprays }), ...(s.unders.length && { uw: s.unders }), ...(s.blows.length && { jh: s.blows }), ...(s.breaks.length && { bw: s.breaks }), ...(s.tide && { tx: { o: s.tide.o, t: s.tide.t } }), ...(s.grove && { gv: { o: s.grove.o, f: s.grove.f, to: s.grove.to, t: s.grove.t, ...(s.sinks.length && { sk: s.sinks.map((k) => [k.i, k.t, k.up]) }), ...(s.grove.ls && { ls: s.grove.ls.t }) } }), ...(s.boats && { bt: s.boats.filter((pl) => pl.boat).map((pl) => pl.y) }), ...(s.hang && { hg: s.hang.at }), ...(s.nc && { nc: s.nc }), ...(s.tosses.length && { ts: s.tosses }), ...(s.parasols.length && { ps: s.parasols }), ...(s.lines.length && { ln: s.lines.map(({ id, o, k, x0, x1, y, t, full }) => ({ id, o, k, x0, x1, y, t, full })) }), ...(s.darks.length && { dk: s.darks }), ...(s.yanks.length && { yk: s.yanks }), x: s.fx, o: s.over, w: s.win, pk: s.pick, m: s.map, ch: s.choice, h: s.host };
}

// ---------- Second skills (Dec 16) ----------
// Adrian (Dec 15-16): in PvP every hero has two skills of their own, K the old one and L a new one, in place of another hero's gear on
// L ("1 remove it": no borrowed gear in PvP either). The campaign keeps its gear bag as it is: the second skills come to it later, from
// chests and secret ones. His picks: Ken's big throw, Emman's bear, William's turret, Shade's darkness. The other 17, every number and
// every rule here are mine, from the preview he passed on Dec 16 (one of each, with sounds, on the game's own sprites).
// Kind S2 + hero is that hero's second skill, so gear.js, inkicons.js and TUNE key them like any other gear.
// Floor rules (Dec 16, tested on every floor list the game ships): a skill laid on the floor (caltrops, spikes, black ice) and a slide
// (Sprinter, Dusk) only work on the ground; pressed in the air, or with under MIN_LINE of floor ahead, nothing happens and the cooldown
// isn't spent. A line is cut at the floor's end, a wall or the world's edge, rides its floor if the floor moves, and touches only feet on it.

// The floor at a point, at exactly that height (ramps sloped), or nothing.
const yOn = (pl, x) => (pl.ramp ? rampY(pl, x) : pl.y);
const floorAt = (x, y) => PLATFORMS.find((pl) => x >= pl.x && x <= pl.x + pl.w && Math.abs(yOn(pl, x) - y) <= 0.5);
const MIN_LINE = 24;
// The stretch you can walk on from a floor without leaving the ground: it, and any floor that meets its end at the same height.
function runOf(pl) {
  let lo = pl.x;
  let hi = pl.x + pl.w;
  const used = new Set([pl]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const q of PLATFORMS) {
      if (used.has(q) || q.boat || q.free || pl.boat || pl.free) continue;
      if (Math.abs(q.x - hi) <= 2 && Math.abs(yOn(q, q.x) - yOn(pl, hi)) <= 0.5) [hi, grew] = [q.x + q.w, used.add(q)];
      else if (Math.abs(q.x + q.w - lo) <= 2 && Math.abs(yOn(q, q.x + q.w) - yOn(pl, lo)) <= 0.5) [lo, grew] = [q.x, used.add(q)];
    }
  }
  return [lo, hi, [...used].map((q) => PLATFORMS.indexOf(q))];
}
// A line of up to len px on your own floor ahead of you, or null (not cast, cooldown kept).
function castLine(p, walls, len) {
  if (!p.g) return null;
  const pl = floorAt(p.x, p.y);
  if (!pl) return null;
  const [rlo, rhi, run] = runOf(pl);
  const lo = Math.max(rlo, 0);
  const hi = Math.min(rhi, MAP_W);
  const a = p.x + p.f * 6;
  let b = p.f > 0 ? Math.min(hi, p.x + len) : Math.max(lo, p.x - len);
  for (const w of walls) {
    if (Math.abs(w.y - p.y) > 2 || w.x + WALL_W / 2 <= Math.min(a, b) || w.x - WALL_W / 2 >= Math.max(a, b)) continue;
    b = p.f > 0 ? Math.min(b, w.x - WALL_W / 2) : Math.max(b, w.x + WALL_W / 2);
  }
  if ((b - a) * p.f < MIN_LINE) return null;
  return { x0: Math.min(a, b), x1: Math.max(a, b), y: p.y, run, f: p.f, py: PLATFORMS[run[0]].y };
}
const lineY = (ln, x) => {
  for (const i of ln.run) {
    const q = PLATFORMS[i];
    if (q && x >= q.x && x <= q.x + q.w) return yOn(q, x);
  }
  return ln.y;
};
// After the floors move: the line rides its floor, and keeps only what still has floor under it. False when too little is left.
function keepLine(ln) {
  const q = PLATFORMS[ln.run[0]];
  if (!q) return false;
  if (q.y !== ln.py) {
    ln.y += q.y - ln.py;
    ln.py = q.y;
  }
  const on = (x) => !!floorAt(x, lineY(ln, x));
  while (ln.x0 < ln.x1 && !on(ln.x0)) ln.x0 += 2;
  while (ln.x1 > ln.x0 && !on(ln.x1)) ln.x1 -= 2;
  for (let x = ln.x0; x <= ln.x1; x += 4) if (!on(x)) ln.x1 = x - 2;
  return ln.x1 - ln.x0 >= MIN_LINE;
}
// Feet on the line: on the ground, at its height, and over it.
const onLine = (p, ln) => p.g && p.x + PW / 4 > ln.x0 && p.x - PW / 4 < ln.x1 && Math.abs(p.y - lineY(ln, Math.max(ln.x0, Math.min(ln.x1, p.x)))) <= 1.5;

// Numbers. Steps unless named.
const RICO_SPEED = 40;
const RICO_LIFE = 60;
const RICO_KNOCK = 40;
const BIG_HOLD2 = secs(1);
export const CALTROP_LEN = 110;
export const CALTROP_LIFE = secs(6);
const CALTROP_SLOW = secs(1);
const CALTROP_PACE = 0.55;
export const SLIDE2_STEPS = Math.round(secs(0.55));
const SLIDE2_V = 13;
const TRIP_STEPS = Math.round(secs(0.6));
const TRIP_KNOCK = 9;
export const CRATE2_STEPS = secs(3);
const CRATE2_HITS = 2;
const SPOOL_SPEED = 13;
const SPOOL_LIFE = Math.round(secs(0.8));
export const WRAP_STEPS = secs(1.5);
export const INK2_STEPS = Math.round(secs(1.2));
const INK2_V = 8.5;
const SPEAR_SPEED = 11;
const SPEAR_LIFE = Math.round(secs(0.9));
const SPEAR_KNOCK = 44;
const SPEAR_STUN = Math.round(secs(0.5));
const CARD_SPEED = 16;
const CARD_LIFE = Math.round(secs(0.6));
const FISH_SPEED = 12;
const FISH_LIFE = Math.round(secs(0.7));
export const SLIP_STEPS = Math.round(secs(0.6));
const TURRET2 = { hp: 4, warm: secs(2), life: secs(10) };
export const SPIKE_LEN = 150;
export const SPIKE_RISE = Math.round(secs(0.15));
export const SPIKE_LIFE = Math.round(secs(1.3));
const SPIKE_POP = -13;
export const ICE_LEN = 170;
export const ICE_LIFE = secs(6);
export const LINE2_STEPS = secs(6);
const YANK_STEPS = 9;
const LINE_DROP = 90;
export const DARK2 = { w: Math.round(secs(0.5)), d: Math.round(secs(2.5)), l: Math.round(secs(0.5)) };
const SIREN_REACH = 420;
export const SIREN_STEPS = Math.round(secs(1.2));
const ROAR_REACH = 150;
const ROAR_KNOCK = 14;
export const ROAR_MUTE = secs(2);
export const PARRY_STEPS = Math.round(secs(0.5));
const PARRY_STUN = Math.round(secs(0.5));
export const FLIP_STEPS = Math.round(secs(1.5));
const FLIP_REACH = 640;
const PARASOL_SPEED = 16;
const PARASOL_PULL = 0.43;
const PARASOL_LIFE = secs(4);
const PARASOL_KNOCK = 16;
const PARASOL_STUN = Math.round(secs(0.5));
const TOSS_HIT = 14;
const INK_SINK = 6;
// Black ice: how much grip you get to change direction with.
const ICE_GRIP = 0.3;

export const SECOND_CLEAR = Object.fromEntries([...SECOND_TIMERS, 'pdh'].map((k) => [k, 0]));
// Under the shots: sliding low, or down in the ink.
const ducked = (p) => p.sd > 0 || p.ik > 0;

// The press, from movePlayer (so the client predicts it): false when it can't happen here, and the cooldown isn't spent.
// Slides and the ink start here; everything else starts in castSecond.
function secondReady(p, kind, walls) {
  const h = kind - S2;
  if (h === NINJA || h === BOURBON || h === RIME) {
    const ln = castLine(p, walls, h === NINJA ? CALTROP_LEN : h === BOURBON ? SPIKE_LEN : ICE_LEN);
    if (!ln) return false;
    p.ln2 = ln;
    return true;
  }
  if (h === SPRINTER) {
    if (!p.g) return false;
    Object.assign(p, { sd: SLIDE2_STEPS, sdh: [], vx: p.f * SLIDE2_V });
    return true;
  }
  if (h === DUSK) {
    if (!p.g) return false;
    Object.assign(p, { ik: INK2_STEPS, vx: 0 });
    return true;
  }
  if (h === SHIFTER) Object.assign(p, { pd: CRATE2_STEPS, pdh: 0, vx: 0 });
  if (h === DEXTAR) p.py = PARRY_STEPS;
  return true;
}

// What a second skill does once pressed (from cast).
function castSecond(s, p, say, y) {
  const h = p.cs - S2;
  const toss = (k, speed, life) => {
    s.tosses.push({ id: s.nextId++, o: p.id, k, x: p.x + p.f * PW, y, vx: p.f * speed, t: life });
    say(`s2throw`, { h });
  };
  const refund = () => {
    p[coolOf(p, p.cs)] = 0;
  };
  if (h === SNIPER) {
    s.bullets.push({ id: s.nextId++, x: p.x + p.f * PW, y: muzzleY(p), vx: p.f * RICO_SPEED, vy: 0, o: p.id, t: RICO_LIFE, k: RICO_KNOCK, g: SNIPER_GUN, rc: 1 });
    p.vx -= p.f * GUNS[SNIPER_GUN].recoil;
    say('s2rico');
  } else if (h === TRAPPER) {
    throwBigNet(s, p);
    s.bignets[s.bignets.length - 1].h = BIG_HOLD2;
  } else if (h === NINJA || h === BOURBON || h === RIME) {
    const ln = p.ln2;
    delete p.ln2;
    if (!ln) return refund();
    // One patch each of a kind.
    s.lines = s.lines.filter((l) => !(l.o === p.id && l.k === h));
    const life = h === NINJA ? CALTROP_LIFE : h === BOURBON ? SPIKE_LIFE : ICE_LIFE;
    s.lines.push({ id: s.nextId++, o: p.id, k: h, ...ln, t: life, full: life, hit: [] });
    say(h === NINJA ? 's2caltrops' : h === BOURBON ? 's2spikes' : 's2ice', { x: (ln.x0 + ln.x1) / 2, y: ln.y, x0: ln.x0, x1: ln.x1 });
  } else if (h === SPRINTER) say('s2slide');
  else if (h === SHIFTER) say('s2crate');
  else if (h === SANTA) toss(SANTA, SPOOL_SPEED, SPOOL_LIFE);
  else if (h === DUSK) say('s2ink');
  else if (h === AQUILLES) toss(AQUILLES, SPEAR_SPEED, SPEAR_LIFE);
  else if (h === ILLUSIONIST) toss(ILLUSIONIST, CARD_SPEED, CARD_LIFE);
  else if (h === ANGLER) toss(ANGLER, FISH_SPEED, FISH_LIFE);
  else if (h === POACHER) {
    const foe = nearestFoe(s, p.id, p);
    if (!foe) return refund();
    looseBear(s, p.id, foe);
  } else if (h === HANDLER) {
    // One out at a time.
    s.turrets = s.turrets.filter((u) => u.o !== p.id || !u.s2);
    throwTurret(s, p);
    Object.assign(s.turrets[s.turrets.length - 1], { s2: 1, hp: TURRET2.hp, c: TURRET2.warm, t: TURRET2.life });
  } else if (h === TETHER) {
    Object.assign(p, { tl: LINE2_STEPS, tax: p.x, tay: p.y });
    say('s2anchor');
  } else if (h === SHADE) {
    s.darks = s.darks.filter((d) => d.o !== p.id);
    s.darks.push({ id: s.nextId++, o: p.id, t: 0, ...DARK2 });
    say('s2dark');
  } else if (h === SEEDEA) {
    const foe = s.players.filter((o) => o.id !== p.id && o.hero !== null && o.lives > 0 && !(o.i > 0) && !(o.iv > 0) && Math.hypot(o.x - p.x, o.y - p.y) < SIREN_REACH).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!foe || blocked(s, foe, 0)) return refund();
    Object.assign(foe, { sg: SIREN_STEPS, sgx: p.x, sgo: p.id });
    credit(s, foe, p.id);
    say('s2siren', { to: foe.id });
  } else if (h === CASSIO) {
    say('s2roar');
    for (const o of hittable(s)) {
      const ahead = (o.x - p.x) * p.f;
      if (o.id === p.id || o.i > 0 || ahead < -PW / 2 || ahead > ROAR_REACH || Math.abs(o.y - p.y) > PH * 1.5) continue;
      if (!push(s, o, p.f * ROAR_KNOCK, KNOCK_UP, p.id)) continue;
      endSkills(s, o);
      o.ns = ROAR_MUTE;
      s.fx.push({ k: 's2muted', id: o.id, x: o.x, y: o.y - PH, f: p.f });
    }
  } else if (h === DEXTAR) say('s2parry');
  else if (h === VI) {
    const foe = nearestFoe(s, p.id, p);
    if (!foe || Math.hypot(foe.x - p.x, foe.y - p.y) > FLIP_REACH) return refund();
    say('s2flip', { to: 'o' in foe ? -1 : foe.id, tx: foe.x, ty: foe.y - PH });
    // A copy just goes.
    if ('o' in foe) return popClone(s, foe);
    if (blocked(s, foe, 0)) return;
    foe.mf = FLIP_STEPS;
    credit(s, foe, p.id);
  } else if (h === MAE) {
    s.parasols = s.parasols.filter((u) => u.o !== p.id);
    s.parasols.push({ id: s.nextId++, o: p.id, x: p.x + p.f * PW, y, vx: p.f * PARASOL_SPEED, f: p.f, t: 0, hit: 0 });
    say('s2parasol');
  }
}

// Cassio's roar: whatever skill they have running stops now.
function endSkills(s, o) {
  if (o.st > 0) {
    o[coolOf(o, NINJA)] = skillCd(o, NINJA);
    o.st = 0;
  }
  Object.assign(o, { sp: 0, sm: 0, gd: 0, iv: 0, vr: 0, gh: 0, bk: 0, mr: 0, ub: 0, pd: 0, ik: 0, sd: 0, tl: 0, py: 0, sk: 0 });
  if (o.mk >= 0) o.mk = -1;
  s.brollies = s.brollies.filter((u) => u.o !== o.id);
}

// Everything a second skill leaves in the world, after everyone has moved.
function moveSeconds(s, playing) {
  const foesOf = (id) => playing.filter((p) => p.id !== id && !(p.i > 0));
  // Thrown straight: the spool, the spear, the card, the fish.
  s.tosses = moveThrown(s, s.tosses, playing, TOSS_HIT, (p, n) => {
    const dir = Math.sign(n.vx) || 1;
    credit(s, p, n.o);
    if (n.k === SANTA) {
      p.rw = WRAP_STEPS;
      s.fx.push({ k: 's2wrap', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
    } else if (n.k === AQUILLES) {
      if (push(s, p, dir * SPEAR_KNOCK, KNOCK_UP * 1.4, n.o)) Object.assign(p, { hk: SPEAR_STUN, dn: SPEAR_STUN, dk: 3 });
      s.fx.push({ k: 's2spearhit', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
    } else if (n.k === ILLUSIONIST) {
      const by = s.players.find((o) => o.id === n.o);
      if (by && by.lives > 0) {
        const at = { x: by.x, y: by.y };
        s.fx.push({ k: 's2swap', id: by.id, x: by.x, y: by.y - PH / 2, f: dir, tx: p.x, ty: p.y - PH / 2 });
        Object.assign(by, { x: p.x, y: p.y, vx: 0, vy: 0, g: false });
        Object.assign(p, { x: at.x, y: at.y, vx: 0, vy: 0, g: false });
      }
    } else if (n.k === ANGLER) {
      Object.assign(p, { hk: SLIP_STEPS, dn: SLIP_STEPS, dk: 2, vx: dir * 3 });
      s.fx.push({ k: 's2slip', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
    }
  });
  // The parasol: out, slowing, turning, and back to her hand. The first enemy it meets each way is knocked back a step and stunned.
  s.parasols = s.parasols.filter((u) => {
    const by = s.players.find((o) => o.id === u.o);
    if (!by || by.lives <= 0 || ++u.t > PARASOL_LIFE) return false;
    const back = u.t > PARASOL_SPEED / PARASOL_PULL;
    if (!back) u.vx -= u.f * PARASOL_PULL;
    else {
      const dx = by.x - u.x;
      const dy = by.y - PH / 2 - u.y;
      const d = Math.hypot(dx, dy);
      if (d < 22) {
        s.fx.push({ k: 's2catch', id: by.id, x: by.x, y: by.y - PH / 2, f: by.f });
        return false;
      }
      const sp = Math.min(PARASOL_SPEED, Math.abs(u.vx) + PARASOL_PULL * 1.5);
      u.vx = (dx / d) * sp;
      u.y += (dy / d) * sp;
    }
    u.x += u.vx;
    if (stopAt(s, u.x, u.y)) u.t = Math.max(u.t, Math.ceil(PARASOL_SPEED / PARASOL_PULL) + 1);
    const way = back ? 2 : 1;
    if (!(u.hit & way)) {
      for (const p of foesOf(u.o)) {
        if (!overlaps(p, u.x, u.y, TOSS_HIT)) continue;
        u.hit |= way;
        const dir = Math.sign(u.vx) || u.f;
        if (push(s, p, dir * PARASOL_KNOCK, KNOCK_UP, u.o)) {
          p.hk = Math.max(p.hk ?? 0, PARASOL_STUN);
          s.fx.push({ k: 's2parasolhit', id: p.id, x: p.x, y: u.y, f: dir });
        }
        break;
      }
    }
    return true;
  });
  // Lines on the floor.
  s.lines = s.lines.filter((ln) => {
    if (--ln.t <= 0 || !keepLine(ln)) return false;
    const age = ln.full - ln.t;
    for (const p of foesOf(ln.o)) {
      if (!onLine(p, ln)) continue;
      if (ln.k === NINJA) {
        if (!(p.cq > 0)) s.fx.push({ k: 's2prick', id: p.id, x: p.x, y: p.y, f: p.f });
        Object.assign(p, { cq: CALTROP_SLOW, nd: 2 });
        credit(s, p, ln.o);
      } else if (ln.k === RIME) {
        p.sl = Math.max(p.sl ?? 0, 2);
        p.ic = 2;
        credit(s, p, ln.o);
      } else if (ln.k === BOURBON && age >= SPIKE_RISE && age < SPIKE_RISE + secs(0.6) && !ln.hit.includes(p.id)) {
        ln.hit.push(p.id);
        if (push(s, p, 0, SPIKE_POP, ln.o)) s.fx.push({ k: 's2spikehit', id: p.id, x: p.x, y: p.y, f: p.f });
      }
    }
    return true;
  });
  // The darkness over everyone but its caster.
  s.darks = s.darks.filter((d) => {
    d.t++;
    if (d.t === d.w) s.fx.push({ k: 's2darkout', id: d.o, x: W / 2, y: H / 2, f: 1 });
    if (d.t === d.w + d.d) s.fx.push({ k: 's2darkback', id: d.o, x: W / 2, y: H / 2, f: 1 });
    return d.t < d.w + d.d + d.l;
  });
  // Tether's yank back to her anchor.
  s.yanks = s.yanks.filter((k) => {
    const p = s.players.find((o) => o.id === k.o);
    if (!p || p.lives <= 0) return false;
    const u = ++k.t / YANK_STEPS;
    const e = 1 - (1 - u) ** 2;
    Object.assign(p, { x: k.x0 + (k.x - k.x0) * e, y: k.y0 + (k.y - k.y0) * e - Math.sin(Math.PI * u) * 30, vx: 0, vy: 0, g: false });
    if (k.t < YANK_STEPS) return true;
    Object.assign(p, { x: k.x, y: k.y - 1, zp: 0 });
    return false;
  });
  for (const p of playing) {
    // The slide: whoever it reaches is swept off their feet, once a slide.
    if (p.sd > 0) {
      for (const o of foesOf(p.id)) {
        if ((p.sdh ??= []).includes(o.id) || Math.abs(o.x - p.x) > PW + 4 || Math.abs(o.y - p.y) > PH / 2) continue;
        p.sdh.push(o.id);
        if (push(s, o, p.f * TRIP_KNOCK, KNOCK_UP, p.id)) {
          Object.assign(o, { hk: TRIP_STEPS, dn: TRIP_STEPS, dk: 1 });
          s.fx.push({ k: 's2trip', id: o.id, x: o.x, y: o.y - PH / 3, f: p.f });
        }
      }
    }
    // The parry: anyone touching him is stunned.
    if (p.py > 0) {
      for (const o of foesOf(p.id)) {
        if (o.hk > 0 || Math.abs(o.x - p.x) > PW + 6 || Math.abs(o.y - p.y) > PH) continue;
        o.hk = PARRY_STUN;
        credit(s, o, p.id);
        s.fx.push({ k: 's2parried', id: o.id, x: o.x, y: o.y - PH / 2, f: Math.sign(o.x - p.x) || 1 });
      }
    }
    // The song: she's where they walk to, wherever she goes.
    if (p.sg > 0) {
      const by = s.players.find((o) => o.id === p.sgo);
      if (by && by.lives > 0) p.sgx = by.x;
      else p.sg = 0;
    }
    // The safety line: the first fall well below the anchor, or off the side, and it pulls her back.
    if (p.tl > 0 && !(p.zp > 0) && !p.g && (p.y > p.tay + LINE_DROP || p.x < -10 || p.x > (MAPS[s.map]?.w ?? W) + 10)) {
      s.yanks.push({ id: s.nextId++, o: p.id, x0: p.x, y0: p.y, x: p.tax, y: p.tay, t: 0 });
      s.fx.push({ k: 's2yank', id: p.id, x: p.x, y: p.y - PH / 2, f: p.f, tx: p.tax, ty: p.tay });
      Object.assign(p, { tl: 0, zp: YANK_STEPS + 1, vx: 0, vy: 0, n: 0, hk: 0 });
    }
  }
}

// ---------- Mech William (Area 14). Only his fight room sets `mech` on a player and `s.mech` on the game, so PvP and Practice never meet any of it. ----------

// Armour (Adrian: about 25 s of good shooting breaks it all). A pistol fires every 8 steps, 3.75 a second: 94 shots in 25 s, and about 3 in 4 land.
export const MECH_ARMOUR = 70;
// A hit that isn't a bullet (a rocket's blast, a skill, a crate's push) wears it like this many pistol shots. Mine.
const MECH_HIT = 3;
// Knockback he takes by stage (Adrian, Dec 7; was 0/30%/100%): 1 and 2 none, 3 bare half, and only from there can he be knocked off.
export const MECH_KNOCK = [1, 0, 0, 0.5];
// Stage 3: a shot on the bare core, from the front, shoves 1.3x (mine).
export const MECH_CORE = 1.3;
// Dec 7 (Adrian): 3x your size (was 2x). The core and the gun arm sit as high on him as they did, scaled.
export const MECH_K = 3;
export const MECH_CORE_Y = 51;
export const MECH_GUN_Y = 45;
// The beam's port, low on his chest at your chest height, so a level beam takes your row (the core is over your head now).
export const MECH_BEAM_Y = 26;
// Ken's net on him (Dec 7, Adrian): all of him wrapped. Dec 9 (Adrian): 1 s (1.5 was too long), his disc saws out of it (mechnet.js).
export const MECH_NET = secs(1);
const CORE_BAND = 19;
// About 60% of your run (mine).
const MECH_PACE = 0.6;
export const mechStage = (p) => (!p.mech ? 0 : p.ar > MECH_ARMOUR / 2 ? 1 : p.ar > 0 ? 2 : 3);

// The armour never grows back (Adrian): nothing refills `ar`, and spawn leaves it alone.
function wearArmour(s, p, dmg) {
  if (!(p.ar > 0)) return;
  const was = mechStage(p);
  p.ar = Math.max(0, p.ar - dmg);
  const now = mechStage(p);
  if (now !== was) s.fx.push({ k: 'mechstage', id: p.id, x: p.x, y: p.y - PH, f: p.f, st: now });
}

// A bullet on the mech: sparks at the exact point it struck, and a harder shove on the bare core from the front.
function mechShot(s, p, b) {
  const dir = Math.sign(b.vx) || 1;
  const st = mechStage(p);
  // The beam's lens while it charges (Dec 9): a shot from the front at its height counts; enough and it backfires (campaign.js mechKit).
  const m = s.mech;
  if (m?.lens >= 0 && !p.ms && dir === -p.f && Math.abs(b.y - (p.y - MECH_LENS_Y)) < LENS_BAND) {
    m.lens++;
    s.fx.push({ k: 'lenshit', id: p.id, x: p.x + p.f * LENS_X, y: p.y - MECH_LENS_Y, f: p.f, n: m.lens });
  }
  const core = st === 3 && dir === -p.f && Math.abs(b.y - (p.y - MECH_CORE_Y)) < CORE_BAND;
  if (push(s, p, dir * b.k * (core ? MECH_CORE : 1), KNOCK_UP, b.o, b.dmg ?? GUNS[b.g].dmg ?? 1)) {
    s.fx.push({ k: 'clank', id: p.id, x: p.x - dir * PW, y: b.y, f: dir, st, core, g: b.g });
  }
}

// Furnace Floor: warning, burning, cooling. Only the `hot` ledges burn.
export const HEAT_WARN = 1;
export const HEAT_BURN = 2;
export const HEAT_COOL = 3;
// Touching hot metal (Adrian, option A): thrown up about a jump and out toward the nearer side, at most once every 0.5 s. The push is mine.
const HOT_LIFT = -13.5;
const HOT_PUSH = 11;
const HOT_AGAIN = secs(0.5);
// Ground Slam: a shockwave runs both ways along the ledge he lands on. Anyone on that ledge's floor when it passes is thrown.
export const SLAM_SPEED = 15;
const SLAM_KNOCK = 24;
const SLAM_LIFT = -9;
const SLAM_REACH = 18;
// Core Beam: from the core along his row. In stage 3 it starts aimed up over the high rows and sweeps down to level.
export const BEAM_HALF = 9;
export const BEAM_STEPS = secs(1);
export const SWEEP_STEPS = secs(2);
export const BEAM_SWEEP = 0.42;
const BEAM_KNOCK = 58;
const BEAM_LIFT = -10;
// Magnet Core: drags you toward him for 2 s. You run 6.5, so running against it gets you out, slowly.
export const MAGNET_STEPS = secs(2);
const MAGNET_PULL = 3.6;
// Dec 7 (Adrian): Gear Toss is gone; his new kit is below.

// ---------- Mech William's new kit (Dec 7). Adrian's picks: The Charge, Steam Vent, Stack Mortar (planted, can't move or shoot, 3-5 shells),
// rockets (planted; four go up one by one and each locks on where you are the moment it locks), a minigun arm and a grinder disc arm
// (near him means a huge push), Two waking on his last life; and what he does to the gear you carry (below). Numbers mine. ----------
// The Charge: he runs the bay floor's length; anyone on the floor in his way is thrown.
export const CHARGE_SPEED = 14;
const CHARGE_KNOCK = 50;
const CHARGE_LIFT = -15;
// Steam Vent: a ring of steam out of his valves, shoving everyone it passes away from him.
export const VENT_SPEED = 16;
export const VENT_REACH = 430;
const VENT_KNOCK = 34;
const VENT_LIFT = -9;
// Stack Mortar: a shell lobbed at a spot, its ring on the ground the whole flight (the mark is the hit area).
export const SHELL_STEPS = Math.round(secs(1.15));
export const SHELL_R = 64;
const SHELL_FORCE = 40;
// Rockets: up off the top, then each locks on where you are and dives there.
export const ROCKET_UP = secs(0.8);
export const ROCKET_DIVE = secs(1.0);
export const ROCKET_R = 72;
const ROCKET_FORCE = 46;
const ROCKET_TOP = -220;
// The grinder disc: a swing in front of him that reaches up to the ledge over his head. Adrian: a push, the biggest in the game.
export const DISC_REACH = 132;
export const DISC_HIGH = 170;
const DISC_KNOCK = 92;
const DISC_LIFT = -15;
// The minigun: light rounds, many of them.
export const MINI_KNOCK = 9;
const MINI_SPEED = 20;
const MINI_LIFE = 70;
// Two's arm: a sweep over its scaffold deck; its chest cannon: once along the floor.
const TWO_ARM_KNOCK = 60;
const TWO_SHOT_KNOCK = 70;

export const newMech = () => ({ heat: 0, waves: [], beam: null, pull: 0, shells: [], rockets: [], vent: null, disc: null, charge: null, two: null, scan: null, barrels: [], melt: null, lens: -1 });

// ---------- Dec 9 (Adrian's picks, from the Genshin research): overheat, the lens, shooting his shells, the barrels, Meltdown. Numbers mine. ----------
// Overheated after his big moves (campaign.js `hot`): every hit wears this many times over.
export const MECH_HOT_WEAR = 3;
// The beam's lens: how high on him, how far in front, how close a shot must pass; the hits that make it backfire.
export const MECH_LENS_Y = 28;
const LENS_X = 90;
const LENS_BAND = 16;
export const LENS_HITS = 3;
// An oil barrel (Adrian: "booms hard"; 5 bullets' worth of armour; in stage 3 it throws him in full). Its size drawn and hit.
export const BARREL_W = 18;
export const BARREL_H = 27;
export const BARREL_R = 150;
const BARREL_FORCE = 60;
export const BARREL_WEAR = 5;
// A barrel caught in another's blast goes this many steps later (a chain you can see).
const BARREL_CHAIN = 5;
// A shell or rocket of his you burst: its blast, where it is, thrown at everyone near (him too: a bullet's worth less than a barrel).
const POP_WEAR = 3;
// Meltdown's beam: anyone it reaches is gone (Adrian: a sure lost life); only the solid pieces between you and him keep it off.
const MELT_KNOCK = 40;
// How thick each of the bay's pieces is drawn (longbay.js uses these): Meltdown's shadows are cast by these blocks.
export const BAY_TH = { floor: 60, rack: 18, plank: 14, foot: 26, scaffold: 17, boiler: 40, cab: 52, crates: 75, cage: 75, loft: 17, bottles: 75, hand: 75 };
// The blocks that throw Meltdown's shadows: every thick piece standing now, [x, y, w, th]. It burns through planks, the scaffold, the loft
// and the racks (William: "Find something thick."); the crate stack, the hand, the bottles, the boiler, the cab and the floor stop it.
// Measured Dec 9: with every piece blocking, two thirds of the bay was shade at grazing angles; thick only, about half, behind the stacks.
const MELT_THICK = 40;
export const meltBlocks = () => PLATFORMS.filter((l) => BAY_TH[l.k] >= MELT_THICK).map((l) => [l.x, l.y, l.w, BAY_TH[l.k]]);
// Whether the line from (sx, sy) to (x, y) crosses any of the blocks (a slab test per block).
export function shaded(bl, sx, sy, x, y) {
  const dx = x - sx;
  const dy = y - sy;
  return bl.some(([bx, by, bw, bh]) => {
    let lo = 0;
    let hi = 1;
    for (const [d, a, b] of [[dx, bx - sx, bx + bw - sx], [dy, by - sy, by + bh - sy]]) {
      if (Math.abs(d) < 1e-9) {
        if (a > 0 || b < 0) return false;
        continue;
      }
      const t0 = Math.min(a / d, b / d);
      const t1 = Math.max(a / d, b / d);
      lo = Math.max(lo, t0);
      hi = Math.min(hi, t1);
      if (lo > hi) return false;
    }
    return true;
  });
}

// A blast of yours (a barrel, a shell or rocket you burst): everyone near thrown from it, him included, the bay's pieces struck, any
// barrel near caught. Measured to the nearest point of each body, so his size counts.
function popBlast(s, x, y, r, force, by, dmg, full) {
  for (const p of hittable(s)) {
    if (p.i > 0) continue;
    const { w, h } = bodySize(p);
    const far = Math.hypot(Math.max(p.x - w / 2, Math.min(p.x + w / 2, x)) - x, Math.max(p.y - h, Math.min(p.y, y)) - y);
    if (far > r) continue;
    const power = force * (1 - (far / r) * 0.5);
    push(s, p, (Math.sign(p.x - x) || 1) * power, -Math.min(12, power * 0.3), by, dmg, full);
  }
  s.smash?.(x, y, r);
  for (const o of s.mech.barrels) if (!o.gone && !(o.fuse > 0) && Math.hypot(o.x - x, o.y - BARREL_H / 2 - y) < r * 0.8) Object.assign(o, { fuse: BARREL_CHAIN, by });
}
export function barrelBoom(s, o, by) {
  o.gone = 1;
  o.fuse = 0;
  s.fx.push({ k: 'barrelboom', id: by ?? -1, x: o.x, y: o.y - BARREL_H / 2, f: 1, r: BARREL_R, hang: o.h ? 1 : 0 });
  popBlast(s, o.x, o.y - BARREL_H / 2, BARREL_R, BARREL_FORCE, by, BARREL_WEAR, true);
}
// A shot's path (lo..hi at height b.y) through a barrel, a shell or a rocket. His own rounds never do it.
function mechPop(s, b, lo, hi) {
  if (b.red || s.players.find((o) => o.id === b.o)?.mech) return false;
  const m = s.mech;
  const near = (x, y, rx, ry) => x > lo - rx && x < hi + rx && Math.abs(b.y - y) < ry;
  const o = m.barrels.find((q) => !q.gone && near(q.x, q.y - BARREL_H / 2, BARREL_W / 2 + 2, BARREL_H / 2 + 2));
  if (o) {
    barrelBoom(s, o, b.o);
    return true;
  }
  for (const [list, force, r] of [[m.shells, SHELL_FORCE, SHELL_R], [m.rockets, ROCKET_FORCE, ROCKET_R]]) {
    const q = list.find((z) => near(z.x, z.y, 12, 12));
    if (!q) continue;
    list.splice(list.indexOf(q), 1);
    s.fx.push({ k: 'shellpop', id: b.o, x: q.x, y: q.y, f: 1, r });
    popBlast(s, q.x, q.y, r, force, b.o, POP_WEAR, false);
    return true;
  }
  return false;
}

// He lands: two shockwaves leave his feet, one each way.
export function slamWave(s, boss) {
  const pl = PLATFORMS.find((l) => l.y === boss.y && boss.x + PW > l.x && boss.x - PW < l.x + l.w);
  if (!pl) return;
  for (const d of [-1, 1]) s.mech.waves.push({ x: boss.x, y: boss.y, d, lo: pl.x - PW, hi: pl.x + pl.w + PW, hit: [] });
  s.fx.push({ k: 'slam', id: boss.id, x: boss.x, y: boss.y, f: boss.f, lo: pl.x, hi: pl.x + pl.w });
  // The long bay (Dec 7): the landing shakes loose what hangs or stands near over him (campaign.js bayFloors).
  s.smash?.(boss.x, boss.y - 70, 150);
}

export function fireBeam(s, boss, sweep) {
  const t = sweep ? SWEEP_STEPS : BEAM_STEPS;
  s.mech.beam = { x: boss.x + boss.f * 8, y: boss.y - MECH_BEAM_Y, f: boss.f, a: sweep ? -BEAM_SWEEP : 0, da: sweep ? BEAM_SWEEP / t : 0, t, full: t, hit: [] };
  s.fx.push({ k: 'beamfire', id: boss.id, x: boss.x, y: boss.y - MECH_BEAM_Y, f: boss.f });
}

// A blast of his: anyone near is thrown (him spared), his own turrets spared, an earth wall gone in one hit, the bay's pieces struck.
function mechBlast(s, boss, x, y, r, force) {
  blast(s, x, y, r, force, boss.id, false, boss.id);
  for (const w of s.walls) if (!w.ice && Math.hypot(w.x - x, w.y - WALL_H / 2 - y) < r + 10 && w.hp > 0) {
    w.hp = 0;
    s.fx.push({ k: 'wallsmash', id: boss.id, x: w.x, y: w.y - WALL_H / 2, f: Math.sign(w.x - x) || 1 });
  }
  s.smash?.(x, y, r);
}

export function lobShell(s, boss, tx, ty) {
  const x = boss.x - boss.f * 14;
  const y = boss.y - 104;
  s.mech.shells.push({ id: s.nextId++, x0: x, y0: y, x, y, tx, ty, t: 0 });
  s.fx.push({ k: 'mortar', id: boss.id, x, y, f: boss.f, tx, ty });
}
export function launchRocket(s, boss, i) {
  const x = boss.x - boss.f * (6 + i * 5);
  const y = boss.y - 100;
  s.mech.rockets.push({ id: s.nextId++, i, x0: x, y0: y, x, y, t: 0, tx: null, ty: null, ox: x, oy: ROCKET_TOP });
  s.fx.push({ k: 'rocketup', id: boss.id, x, y, f: boss.f, i });
}
export function startVent(s, boss) {
  s.mech.vent = { x: boss.x, y: boss.y - 50, r: 30, hit: [] };
  s.fx.push({ k: 'vent', id: boss.id, x: boss.x, y: boss.y - 50, f: boss.f });
}
export function startCharge(s, boss, dir) {
  s.mech.charge = { d: dir, hit: [] };
  s.fx.push({ k: 'chargego', id: boss.id, x: boss.x, y: boss.y, f: dir });
}
export function swingDisc(s, boss) {
  s.mech.disc = { t: secs(0.25), f: boss.f, hit: [] };
  s.fx.push({ k: 'discswing', id: boss.id, x: boss.x + boss.f * 60, y: boss.y - 80, f: boss.f });
}
// One round of the minigun at angle a (0 level, toward f).
export function miniRound(s, boss, a) {
  const y = boss.y - MECH_GUN_Y;
  // Out of the barrels' tips as drawn (mechbody.js).
  const x = boss.x + boss.f * 100;
  s.bullets.push({ id: s.nextId++, x, y, vx: Math.cos(a) * MINI_SPEED * boss.f, vy: Math.sin(a) * MINI_SPEED, o: boss.id, t: MINI_LIFE, k: MINI_KNOCK, g: PISTOL, red: 1, dmg: 1 });
}
// Two wakes (his last life): its one arm sweeps its scaffold deck, then its chest cannon fires once along the floor.
export function twoWakes(s, boss, arm, shot) {
  s.mech.two = { arm, shot, t: 0, hit: [] };
}
// Where a shell is on its arc, u of the way.
export const shellAt = (sh, u) => [sh.x0 + (sh.tx - sh.x0) * u, sh.y0 + (sh.ty - sh.y0) * u - 260 * 4 * u * (1 - u)];

// One step of everything the mech has out. The fight room calls it right after `step`. A dash gets through all of it (`i`).
export function mechStep(s) {
  const m = s.mech;
  const boss = s.players.find((p) => p.mech && p.lives > 0);
  if (!m || !boss) return;
  const foes = hittable(s).filter((p) => !p.mech);
  m.waves = m.waves.filter((w) => {
    w.x += w.d * SLAM_SPEED;
    for (const p of foes) {
      if (p.i > 0 || !p.g || p.y !== w.y || w.hit.includes(p.id) || Math.abs(p.x - w.x) > SLAM_REACH + PW / 2) continue;
      w.hit.push(p.id);
      if (push(s, p, w.d * SLAM_KNOCK, SLAM_LIFT, boss.id)) s.fx.push({ k: 'hitbig', id: p.id, x: p.x, y: p.y - PH / 2, f: w.d });
    }
    return w.x > w.lo && w.x < w.hi;
  });
  const b = m.beam;
  if (b) {
    b.a += b.da;
    const dx = Math.cos(b.a) * b.f;
    const dy = Math.sin(b.a);
    // The long bay (Dec 7): what the beam crosses takes a hit.
    if (s.smash) for (let d = 30; d < 2600; d += 36) s.smash(b.x + dx * d, b.y + dy * d, 22);
    for (const p of foes) {
      if (p.i > 0 || b.hit.includes(p.id)) continue;
      const h = bodySize(p).h;
      const rx = p.x - b.x;
      const ry = p.y - h / 2 - b.y;
      if (rx * dx + ry * dy <= 0 || Math.abs(rx * dy - ry * dx) > BEAM_HALF + h / 2) continue;
      b.hit.push(p.id);
      if (push(s, p, b.f * BEAM_KNOCK, BEAM_LIFT, boss.id)) s.fx.push({ k: 'beamhit', id: p.id, x: p.x, y: p.y - h / 2, f: b.f });
    }
    if (--b.t <= 0) m.beam = null;
  }
  if (m.pull > 0) {
    m.pull--;
    for (const p of foes) {
      const dx = boss.x - p.x;
      if (p.i === 0 && !(p.zp > 0) && Math.abs(dx) > PW * 2) p.x += Math.sign(dx) * MAGNET_PULL;
    }
  }
  // Mortar shells: along their arc, a blast where they land.
  m.shells = m.shells.filter((sh) => {
    sh.t++;
    [sh.x, sh.y] = shellAt(sh, Math.min(1, sh.t / SHELL_STEPS));
    if (sh.t < SHELL_STEPS) return true;
    mechBlast(s, boss, sh.tx, sh.ty - 8, SHELL_R, SHELL_FORCE);
    s.fx.push({ k: 'shellboom', id: boss.id, x: sh.tx, y: sh.ty, f: 1, r: SHELL_R });
    return false;
  });
  // Rockets: up and away, then a lock on where you are that moment, then the dive.
  const you = foes[0];
  m.rockets = m.rockets.filter((r) => {
    r.t++;
    if (r.t <= ROCKET_UP) {
      const u = r.t / ROCKET_UP;
      r.x = r.x0 + (r.i - 1.5) * 30 * u;
      r.y = r.y0 + (ROCKET_TOP - r.y0) * u * u;
      r.ox = r.x;
      if (r.t === ROCKET_UP) {
        // The lock: where you are now, not where you'll be.
        r.tx = you ? you.x : boss.x + boss.f * 300;
        r.ty = you ? you.y : boss.y;
        s.fx.push({ k: 'rocketlock', id: boss.id, x: r.tx, y: r.ty, f: 1, i: r.i });
      }
      return true;
    }
    const u = Math.min(1, (r.t - ROCKET_UP) / ROCKET_DIVE);
    const e = u * u;
    r.x = r.ox + (r.tx - r.ox) * e;
    r.y = ROCKET_TOP + (r.ty - ROCKET_TOP) * e;
    if (u < 1) return true;
    mechBlast(s, boss, r.tx, r.ty - 10, ROCKET_R, ROCKET_FORCE);
    s.fx.push({ k: 'rocketboom', id: boss.id, x: r.tx, y: r.ty, f: 1, r: ROCKET_R });
    return false;
  });
  // Steam Vent: the ring's front shoves whoever it passes.
  const v = m.vent;
  if (v) {
    v.r += VENT_SPEED;
    for (const p of foes) {
      if (p.i > 0 || v.hit.includes(p.id)) continue;
      const d = Math.hypot(p.x - v.x, p.y - 18 - v.y);
      if (d > v.r || d < v.r - VENT_SPEED - 30) continue;
      v.hit.push(p.id);
      const dir = Math.sign(p.x - v.x) || 1;
      if (push(s, p, dir * VENT_KNOCK, VENT_LIFT, boss.id)) s.fx.push({ k: 'venthit', id: p.id, x: p.x, y: p.y - PH / 2, f: dir });
    }
    if (v.r >= VENT_REACH) m.vent = null;
  }
  // The Charge: the room flies him low over the floor (Dec 7); anyone his body or his jets run into is thrown.
  const c = m.charge;
  if (c) {
    const half = bodySize(boss).w / 2;
    for (const w of s.walls) if (w.hp > 0 && !w.ice && Math.abs(w.x - boss.x - c.d * half) < WALL_W && Math.abs(w.y - boss.y) < 40) {
      w.hp = 0;
      s.fx.push({ k: 'wallsmash', id: boss.id, x: w.x, y: w.y - WALL_H / 2, f: c.d });
    }
    for (const p of foes) {
      if (p.i > 0 || c.hit.includes(p.id) || p.y < boss.y - bodySize(boss).h || p.y - PH > boss.y + 6) continue;
      if (Math.abs(p.x - (boss.x + c.d * 10)) > half + PW / 2) continue;
      c.hit.push(p.id);
      if (push(s, p, c.d * CHARGE_KNOCK, CHARGE_LIFT, boss.id)) s.fx.push({ k: 'chargehit', id: p.id, x: p.x, y: p.y - PH / 2, f: c.d });
    }
  }
  // The disc's swing: anything in the arc in front of him, up to the ledge over his head.
  const dc = m.disc;
  if (dc) {
    for (const p of foes) {
      if (p.i > 0 || dc.hit.includes(p.id)) continue;
      const dx = (p.x - boss.x) * dc.f;
      if (dx < -10 || dx > DISC_REACH + PW / 2 || p.y < boss.y - DISC_HIGH || p.y > boss.y + 8) continue;
      dc.hit.push(p.id);
      if (push(s, p, dc.f * DISC_KNOCK, DISC_LIFT, boss.id)) s.fx.push({ k: 'dischit', id: p.id, x: p.x, y: p.y - PH / 2, f: dc.f });
    }
    if (--dc.t <= 0) m.disc = null;
  }
  // Barrels caught in a blast go a moment later.
  for (const o of m.barrels) if (o.fuse > 0 && --o.fuse === 0) barrelBoom(s, o, o.by);
  // Meltdown (Dec 9): while it burns, anyone in its light (not behind a block from where it comes out) is gone, once.
  const ml = m.melt;
  if (ml?.on) {
    for (const p of foes) {
      if (p.i > 0 || ml.hit.includes(p.id) || shaded(ml.bl, ml.x, ml.y, p.x, p.y - bodySize(p).h / 2)) continue;
      ml.hit.push(p.id);
      const { x, y } = p;
      if (!push(s, p, (Math.sign(p.x - ml.x) || 1) * MELT_KNOCK, -6, boss.id)) continue;
      s.fx.push({ k: 'melted', id: p.id, x, y: y - PH / 2, f: Math.sign(x - ml.x) || 1 });
      // Burnt off the floor and into the metal: the fall the room counts.
      Object.assign(p, { y: H + OUT_MARGIN + 40, vy: 0, g: false });
    }
  }
  // Two: its arm over the scaffold deck, then its shot along the floor.
  const two = m.two;
  if (two) {
    two.t++;
    const { arm, shot } = two;
    if (two.t >= arm.at && two.t < arm.at + arm.len) {
      const x = arm.x0 + ((arm.x1 - arm.x0) * (two.t - arm.at)) / arm.len;
      for (const p of foes) {
        if (p.i > 0 || two.hit.includes(p.id) || Math.abs(p.x - x) > 34 || Math.abs(p.y - arm.y) > 60) continue;
        two.hit.push(p.id);
        if (push(s, p, Math.sign(arm.x1 - arm.x0) * TWO_ARM_KNOCK, -12, boss.id)) s.fx.push({ k: 'hitbig', id: p.id, x: p.x, y: p.y - PH / 2, f: 1 });
      }
    }
    if (two.t === shot.at) {
      s.mech.beam = { x: shot.x, y: shot.y, f: shot.f, a: 0, da: 0, t: BEAM_STEPS, full: BEAM_STEPS, hit: [], two: 1 };
      s.fx.push({ k: 'twoshot', id: boss.id, x: shot.x, y: shot.y, f: shot.f });
    }
    if (two.t > shot.at + BEAM_STEPS) m.two = null;
  }
  // His grinder swats grenades away that come into its reach (what he does to Juno's).
  for (const n of s.gifts) {
    if (n.o === boss.id || n.sw) continue;
    const dx = (n.x - boss.x) * boss.f;
    if (dx < -20 || dx > DISC_REACH || n.y < boss.y - DISC_HIGH || n.y > boss.y + 10) continue;
    Object.assign(n, { sw: 1, o: boss.id, vx: boss.f * 13, vy: -9 });
    s.fx.push({ k: 'swat', id: boss.id, x: n.x, y: n.y, f: boss.f });
  }
  if (m.heat !== HEAT_BURN) return;
  for (const p of foes) {
    if (p.i > 0 || !p.g || s.tick < (p.hb ?? 0)) continue;
    if (!PLATFORMS.some((pl) => pl.hot && pl.y === p.y && p.x + PW / 2 > pl.x && p.x - PW / 2 < pl.x + pl.w)) continue;
    p.hb = s.tick + HOT_AGAIN;
    const away = Math.sign(p.x - (MAPS[s.map]?.w ?? W) / 2) || p.f;
    if (push(s, p, away * HOT_PUSH, HOT_LIFT, boss.id)) s.fx.push({ k: 'scorch', id: p.id, x: p.x, y: p.y, f: away });
  }
}
// ---------- Area 1's brute (Nov 26). Only his fight room sets `br` on a player and `s.brute` on the game, so PvP and Practice never meet it. ----------
// Adrian: big, not heavy. Nov 27 (Adrian: a little smaller, like his men but bossier): drawn 1.2 times everyone's size and hit on that body;
// a shot shoves him like anyone.
export const BRUTE_K = 1.2;
// His one move (Nov 27, Adrian: the jump only, straight up where he stands, a shockwave when he lands that pushes you): a crouch, then up
// and down on his own spot in an arc nothing stops, and a shockwave both ways along the floor he lands on. It throws anyone standing on
// that floor as it passes; a jump goes over it. Numbers mine.
export const LEAP_STEPS = secs(0.9);
const LEAP_UP = 150;
export const BRUTE_WAVE = 13;
const BRUTE_WAVE_KNOCK = 21;
const BRUTE_WAVE_LIFT = -9;
const BRUTE_WAVE_REACH = 18;

export const newBrute = () => ({ leap: null, waves: [] });

// Off his feet; he comes down on (x, y), his own spot.
export function bruteLeap(s, b, x = b.x, y = b.y) {
  s.brute.leap = { x0: b.x, y0: b.y, x1: x, y1: y, t: 0 };
  if (Math.abs(x - b.x) > 2) b.f = Math.sign(x - b.x);
  s.fx.push({ k: 'bruteleap', id: b.id, x: b.x, y: b.y, f: b.f });
}

// One step of the jump and the waves. The fight room calls it right after `step`. A dash gets through all of it (`i`).
export function bruteStep(s) {
  const B = s.brute;
  if (!B) return;
  const b = s.players.find((p) => p.br && p.lives > 0);
  if (B.leap && b) {
    const L = B.leap;
    const u = Math.min(1, ++L.t / LEAP_STEPS);
    // Placed on the arc every step, after the room has moved him: a shove in the air changes nothing.
    Object.assign(b, { x: L.x0 + (L.x1 - L.x0) * u, y: L.y0 + (L.y1 - L.y0) * u - LEAP_UP * 4 * u * (1 - u), vx: 0, vy: 0, g: false });
    if (u >= 1) {
      B.leap = null;
      Object.assign(b, { y: L.y1, g: true, j: 2 });
      const pl = PLATFORMS.find((l) => l.y === b.y && b.x + PW > l.x && b.x - PW < l.x + l.w);
      if (pl) for (const d of [-1, 1]) B.waves.push({ x: b.x, y: b.y, d, lo: pl.x - PW, hi: pl.x + pl.w + PW, hit: [] });
      s.fx.push({ k: 'bruteland', id: b.id, x: b.x, y: b.y, f: b.f, lo: pl ? pl.x : b.x - 60, hi: pl ? pl.x + pl.w : b.x + 60 });
    }
  } else B.leap = null;
  const by = b?.id ?? -1;
  // His own men (`crew`) keep their feet.
  const foes = hittable(s).filter((p) => !p.br && !p.crew);
  B.waves = B.waves.filter((w) => {
    w.x += w.d * BRUTE_WAVE;
    for (const p of foes) {
      if (p.i > 0 || !p.g || p.y !== w.y || w.hit.includes(p.id) || Math.abs(p.x - w.x) > BRUTE_WAVE_REACH + PW / 2) continue;
      w.hit.push(p.id);
      if (push(s, p, w.d * BRUTE_WAVE_KNOCK, BRUTE_WAVE_LIFT, by)) s.fx.push({ k: 'hitbig', id: p.id, x: p.x, y: p.y - PH / 2, f: w.d });
    }
    return w.x > w.lo && w.x < w.hi;
  });
}

// ---------- Area 1's breaking floors (Nov 27, Adrian: "small cuts" instead of the whole floor at once) ----------
// A `tip` floor breaks into chunks along these lines; snow.js draws each falling on its own. The same x's for both, from the floor alone.
// Nov 28 (Adrian: "realistic"): a cornice fails all at once at its root, not in a steady zipper. `cutSteps`: when each chunk goes, in
// steps after the floor breaks. A `root` floor (an overhang off a rock, 'l' or 'r') goes whole; a `split` floor (a snow bridge between two
// rocks, roots 'lr') sags and drops its middle first, then its two stubs SPLIT_LAG later; any other `tip` floor still goes from its
// left end a chunk every CUT_STEPS. Numbers mine.
export const CUT_W = 46;
export const CUT_STEPS = 3;
export const SPLIT_LAG = 26;
export function cutsOf(pl) {
  const n = Math.max(3, Math.round(pl.w / CUT_W));
  const xs = [pl.x];
  for (let k = 1; k < n; k++) xs.push(Math.round(pl.x + (pl.w * k) / n + 9 * Math.sin(pl.x * 0.37 + k * 2.1)));
  xs.push(pl.x + pl.w);
  return xs;
}
export function cutSteps(pl) {
  const n = cutsOf(pl).length - 1;
  const mid = (n - 1) / 2;
  return [...Array(n).keys()].map((k) => (pl.split ? (Math.abs(k - mid) < 1 ? 0 : SPLIT_LAG) : pl.root ? 0 : k * CUT_STEPS));
}

// ---------- Vesper, the Moth Queen (the event below the shop, Dec 14). Only her room (vesper.js) sets `vq` on a player and `s.vesper` on
// the game, so PvP, Practice and the campaign never meet any of it. ----------

// Twice a hero (the approved design).
export const VESPER_K = 2;
// What one pistol round is worth on her: a hit's push over this. A rocket or a skill counts by its push, at most VESPER_MOST rounds.
const VESPER_ROUND = 21;
const VESPER_LEAST = 0.25;
const VESPER_MOST = 3;
// While any lantern is lit she takes a quarter (the design's shield).
export const VESPER_SHIELD = 0.25;
// A lantern's body, centred this far over its ledge; a shot within this of its middle cracks it.
export const LANTERN_UP = 22;
const LANTERN_HIT = 14;
export const MOTH_HIT = 12;

// A hit on her: counted for her kit (vesper.js turns it into health), never a push. Returns true, so the shot shows its hit.
function vesperHurt(s, p, vx, vy, by) {
  const v = s.vesper;
  if (!v || by === p.id || !v.open) return false;
  const lit = v.lanterns.some((l) => l.hp > 0) && !v.down;
  const worth = Math.max(VESPER_LEAST, Math.min(VESPER_MOST, Math.max(Math.abs(vx), Math.abs(vy)) / VESPER_ROUND));
  v.hurt += worth * (lit ? VESPER_SHIELD : 1);
  credit(s, p, by);
  s.fx.push({ k: 'vqhurt', id: p.id, x: p.x, y: p.y - PH, f: Math.sign(vx) || 1, ...(lit && { sh: 1 }) });
  return true;
}

// A round on one of her lanterns or moths. Her own rounds pass them.
export function vesperPop(s, b, lo, hi) {
  const v = s.vesper;
  if (s.players.find((o) => o.id === b.o)?.vq) return false;
  for (let i = 0; i < v.lanterns.length; i++) {
    const l = v.lanterns[i];
    if (l.hp <= 0 || l.x < lo - LANTERN_HIT || l.x > hi + LANTERN_HIT || Math.abs(b.y - (l.y - LANTERN_UP)) > LANTERN_HIT) continue;
    l.hp--;
    l.hit = b.o;
    s.fx.push({ k: l.hp > 0 ? 'vqcrack' : 'vqbreak', id: b.o, x: l.x, y: l.y - LANTERN_UP, i, f: Math.sign(b.vx) || 1 });
    return true;
  }
  for (const m of v.moths) {
    if (m.hp <= 0 || m.x < lo - MOTH_HIT || m.x > hi + MOTH_HIT || Math.abs(b.y - m.y) > MOTH_HIT) continue;
    m.hp = 0;
    s.fx.push({ k: 'vqmoth', id: b.o, x: m.x, y: m.y });
    return true;
  }
  return false;
}
