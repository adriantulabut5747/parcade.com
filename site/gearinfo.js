// What each piece of gear does and its numbers, for the bag's detail side (Dec 12, Adrian: "what does the skill do, all its stats, and
// a setting what level you are aiming"). The lines and labels are mine, unseen.
// A stat is [label, key, format, fixed]: a key sim.js TUNE has for the hero reads its five levels; otherwise `fixed` is the one value.
// shortcut: the fixed values are copies of sim.js constants that don't level (fuses, radii, speeds); if one changes there, change it here.
import { AQUILLES, ANGLER, BOURBON, CASSIO, DEXTAR, DUSK, HANDLER, ILLUSIONIST, MAE, MAFIA, NINJA, POACHER, RIME, SANTA, SEEDEA, SHADE, SHIFTER, SNIPER, SPRINTER, TETHER, TRAPPER, TUNE, VI } from './sim.js';

const PISTOL_KNOCK = 21;
const S = (v) => `${+v.toFixed(1)} s`;
const M = (px) => `${+(px / 30).toFixed(1)} m`;
const N = (v) => `${v}`;
const SHOVE = (k) => `${(k / PISTOL_KNOCK).toFixed(1)}× pistol`;
const PCT = (v) => `+${v}%`;
const MPS = (v) => `${v} m/s`;

const CD = () => ['Cooldown', 'cd', S];

export const INFO = {
  [SNIPER]: {
    does: ['Swaps your pistol for the rifle.', 'Each round shoves far harder than a pistol shot.', 'In the campaign a round goes through walls and everyone in its line.', 'You fade almost out of sight while you hold it.'],
    stats: [CD(), ['Rounds', 'ammo', N], ['Shove', 'knock', SHOVE]],
  },
  [MAFIA]: {
    does: ['Lobs a grenade that bounces, then bursts.', 'The blast throws everyone near it, you too.', 'Shoot it to set it off where it is.'],
    stats: [CD(), ['Fuse', 'fuse', S, 34 / 30], ['Blast radius', 'radius', M, 165]],
  },
  [TRAPPER]: {
    does: ['Throws a net straight ahead.', 'The first enemy it hits can’t run or jump.', 'They can still be shoved.'],
    stats: [CD(), ['Range', 'range', M], ['Holds for', 'hold', S]],
  },
  [NINJA]: {
    does: ['Leaves a log where you stand.', 'Press again inside its circle to swap back to it.', 'The swap breaks a net and gives you 3 shurikens.', 'The cooldown starts once the log is gone.'],
    stats: [CD(), ['Log stays', 'log', S], ['Swap reach', 'reach', M]],
  },
  [SPRINTER]: {
    does: ['You run half again as fast.', 'You draw an arc gun that reaches across the map.'],
    stats: [CD(), ['Lasts', 'time', S, 6], ['Arc shots', 'shots', N, 5], ['Run speed', 'boost', PCT, 50]],
  },
  [SHIFTER]: {
    does: ['You shrink and run a little faster.', 'Shots fired from your own floor fly over your head.'],
    stats: [CD(), ['Lasts', 'time', S, 5], ['Run speed', 'boost', PCT, 20]],
  },
  [SANTA]: {
    does: ['Tosses a gift in front of you.', 'It bursts after a short fuse.', 'Every enemy near it is thrown sideways.'],
    stats: [CD(), ['Fuse', 'fuse', S, 33 / 30], ['Blast radius', 'radius', M, 200]],
  },
  [DUSK]: {
    does: ['Sends a tall ink wave ahead.', 'Anyone it hits is slowed and nearly blind.', 'Landing it makes you a fast shadow.'],
    stats: [CD(), ['Blinds for', 'blind', S, 3], ['Shadow for', 'shadow', S, 3], ['Wave height', 'height', M, 220]],
  },
  [AQUILLES]: {
    does: ['Slams a shield down in front of you.', 'Anyone in front is thrown back.', 'Shots into it glance back; six break it.', 'It covers your front only.', 'You walk slowly behind it.'],
    stats: [CD(), ['Lasts', 'time', S, 4]],
  },
  [ILLUSIONIST]: {
    does: ['You and two copies swap places in smoke.', 'No one can tell which is you.', 'A copy takes two shots, then shatters.', 'Its glass dazzles anyone close.', 'Copies fire weak shots.'],
    stats: [CD(), ['Lasts', 'time', S, 5], ['Copies', 'copies', N, 2], ['Copy shots', 'power', (v) => `${v}% of yours`, 25]],
  },
  [POACHER]: {
    does: ['Tosses a trap onto a floor.', 'It holds the first enemy, then slows them.', 'Traps stay out until they catch someone.'],
    stats: [CD(), ['Holds for', 'hold', S, 0.8], ['Trap reach', 'reach', M], ['Traps out', 'max', N]],
  },
  [ANGLER]: {
    does: ['Casts a fast hook straight ahead.', 'It drags the first enemy to just behind you.', 'They’re stunned when they land.'],
    stats: [CD(), ['Range', 'range', M], ['Hook size', 'hit', M], ['Stun', 'stun', S, 0.8]],
  },
  [HANDLER]: {
    does: ['Greg runs at the nearest enemy.', 'He shoves them again and again.', 'Shots bring him down.'],
    stats: [CD(), ['Lasts', 'time', S, 15], ['Shots to stop him', 'hp', N], ['Speed', 'speed', MPS]],
  },
  [BOURBON]: {
    does: ['Raises a wall of earth in front of you.', 'It stops players and bullets.', 'You can stand on it.'],
    stats: [CD(), ['Stands for', 'life', S], ['Shots to break', 'hp', N]],
  },
  [RIME]: {
    does: ['A slow blizzard rolls ahead.', 'It throws back and slows anyone it reaches, again and again.'],
    stats: [CD(), ['Lasts', 'time', S, 4]],
  },
  [TETHER]: {
    does: ['Webs the nearest enemy, wherever they are.', 'You zip straight to them.', 'They’re webbed and slowed.'],
    stats: [CD(), ['Slowed for', 'slow', S, 1]],
  },
  [SHADE]: {
    does: ['A puff of smoke, then you’re invisible.', 'You fire slow snuff bolts that hit hard.', 'Each bolt shows where you are.'],
    stats: [CD(), ['Invisible for', 'time', S, 6], ['Bolts', 'bolts', N], ['Bolt shove', 'knock', SHOVE]],
  },
  [SEEDEA]: {
    does: ['Opens a tide pool on the floor ahead.', 'Step in and it carries you up a floor.', 'An enemy who steps in floats up sealed in a bubble.', 'Shots still move them.'],
    stats: [CD(), ['Pool stays', 'life', S, 7], ['Bubble holds', 'hold', S, 1.4]],
  },
  [CASSIO]: {
    does: ['You ride the bike, almost twice as fast.', 'Press again to hurl it.', 'Whoever it hits is stunned.'],
    stats: [CD(), ['Ride for', 'time', S, 8], ['Stun', 'stun', S, 1.5], ['Ride speed', 'boost', PCT, 90]],
  },
  [DEXTAR]: {
    does: ['Throws a huge knife across the map.', 'It marks the first enemy it hits.', 'Press again to appear behind them and stun them.'],
    stats: [CD(), ['Mark lasts', 'time', S, 5]],
  },
  [VI]: {
    does: ['Throws a grenade that opens a vortex on the floor.', 'It drags enemies in and slows them.', 'A dash breaks free.'],
    stats: [CD(), ['Pull radius', 'radius', M, 230], ['Pulls for', 'pull', S, 1.2], ['Slowed for', 'slow', S, 2]],
  },
  [MAE]: {
    does: ['Plants the umbrella where you stand.', 'Enemies who walk into it are shoved.', 'Press again inside its circle to land on it, even from a fall.'],
    stats: [CD(), ['Stays', 'life', S], ['Land reach', 'reach', M]],
  },
};

// Has this gear five levels yet?
export const levelled = (h) => !!TUNE[h];
// The stats at level `lv` (1-5): [label, text, changed from level `from`].
export function statsAt(h, lv, from = lv) {
  return (INFO[h]?.stats ?? []).map(([label, key, fmt, fixed]) => {
    const row = TUNE[h]?.[key];
    const v = row ? row[lv - 1] : fixed;
    return [label, fmt(v), !!row && row[lv - 1] !== row[from - 1]];
  });
}
