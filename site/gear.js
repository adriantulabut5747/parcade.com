// The gear icons: drawn in inkicons.js (Dec 10, "Ink Stamp", replacing the Nov 8 painted sheet). installGear() puts one hidden <svg> of
// symbols in the page; gearIcon(h) is a tiny <svg> that points at one, so the bag, the slots and the HUD share them.
import { CHAIN_ICON, GEAR_ICONS, LOCK_ICON } from './inkicons.js';
import { SECOND_ICONS } from './skillicons.js';

// [hero, gear name, skill, cooldown, roles, what it does, line]. Same order as HEROES.
export const GEAR = [
  ['Sniper', 'Parker’s Long Rifle', 'Long Shot', '25 s', ['Gun'], 'Five heavy rifle rounds that shove twice as far. You fade almost out of sight while you hold it.', 'Parker’s own. Five rounds. He never needed a sixth.'],
  ['Ken the Trapper', 'The Hunter’s Snare', 'Snare Net', '15 s', ['Control'], 'A long-range net. The first enemy caught can’t run or jump for 1.5 s, but can still be pushed.', 'Ken tied every knot himself.'],
  ['Kalpe the Ninja', 'The Swap Log', 'Smoke Step', '20 s after the log', ['Escape'], 'Leave a log, then press again within 7 s, inside its circle, to swap back to it. Breaks a net and arms 3 big shurikens.', 'Leave it behind. Come back to it.'],
  ['Sprinter', 'The Overdrive Coil', 'Overdrive', '25 s', ['Speed', 'Gun'], 'Run half again as fast for 6 s and draw an arc gun with 5 shots that reaches across the map.', 'Built for a man who never waits.'],
  ['Shifter', 'The Shrinking Draught', 'Shrink', '20 s', ['Dodge'], 'Shrink and run a little faster for 5 s. Shots fired from your own floor fly over your head.', 'One sip. Less to hit.'],
  ['Santa', 'The Last Gift', 'Gift Bomb', '15 s', ['Push'], 'Toss a gift in front of you. After 1.1 s it bursts with a huge sideways shove on every enemy near it.', 'Open it from a distance.'],
  ['Calli', 'The Ink Well', 'Ink Tide', '25 s', ['Control'], 'A tall ink wave that slows and nearly blinds for 3 s. Landing it makes you a fast shadow for 3 s.', 'One drop darkens a room.'],
  ['Aquilles', 'The Bronze Guard', 'Bronze Guard', '20 s', ['Guard', 'Push'], 'Slam the shield down for 4 s: anyone in front is thrown back. Everything stops; shots into its face glance back. Nothing shoves you; you walk.', 'Nothing passes.'],
  ['Illusionist', 'The Half Mask', 'Double Trouble', '20 s', ['Decoy'], 'Two copies of you run around firing weak shots for 5 s. One hit from anything and a copy vanishes.', 'Which one is real?'],
  ['Emman the Poacher', 'The Iron Jaw', 'Bear Trap', '15 s', ['Trap'], 'Toss a trap onto a platform. It holds the first enemy for 0.8 s, then slows them. Up to 3 stay out.', 'It has waited longer than you.'],
  ['Harry the Angler', 'The Angler’s Reel', 'Reel In', '20 s', ['Pull'], 'A fast, long hook drags the first enemy to just behind you and stuns them for 0.8 s.', 'Everything comes to the line.'],
  ['William the Mechanic', 'Greg’s Collar', 'Good Dog', '25 s', ['Summon'], 'Greg goes after the nearest enemy for 15 s and shoves them every 1.5 s. Five shots bring him down.', 'He comes when called.'],
  ['Bourbon', 'The Moss Stone', 'Earth Wall', '15 s', ['Wall'], 'A wall of earth for 10 s. It stops players and bullets, holds your weight and takes 10 shots.', 'Older than the grove.'],
  ['Rime', 'The Storm Horn', 'Whiteout', '25 s', ['Push', 'Control'], 'A slow blizzard rolls forward for 4 s, throwing back and slowing anyone it reaches, again and again.', 'Blow once. Winter answers.'],
  ['Tether', 'The Silk Spool', 'Zip Line', '20 s', ['Reach'], 'Web the nearest enemy wherever they are and zip to them. They’re webbed and slowed for 1 s.', 'However far they run.'],
  ['Shade', 'The Hush Bomb', 'Vanish', '25 s', ['Stealth'], 'Smoke, then invisible for 6 s. You fire a slow candle-snuff bolt that hits harder than a sniper round, and it shows you.', 'Seen once. Then not.'],
  ['Seedea', 'The Tide Shell', 'Bubble Lift', '20 s', ['Trap', 'Recovery'], 'A tide pool on the floor ahead for 7 s. It carries you up to the floor above. An enemy who steps in floats up sealed in a bubble for 1.4 s, helpless, and shots still move them.', 'The sea keeps its promises.'],
  ['Cassio', 'The Road King’s Key', 'Road King', '25 s', ['Speed'], 'Ride the bike almost twice as fast for 8 s. Press again to hurl it: whoever it hits is stunned for 1.5 s.', 'The bike is never far.'],
  ['Dextar', 'The Marked Blade', 'Marked Blade', '20 s', ['Teleport'], 'A huge knife crosses the map and marks the first enemy. Press again within 5 s to appear behind them and stun them.', 'Where it lands, he follows.'],
  ['VI', 'The Vortex Charge', 'Mind Vortex', '20 s', ['Pull'], 'A grenade opens a huge vortex on the floor that drags enemies in and slows them for 2 s. A dash breaks free.', 'Everything falls inward.'],
  ['Mae the Canopy', 'Mae’s Umbrella', 'Canopy Step', '20 s', ['Push', 'Recovery'], 'Plant the umbrella for 7 s. Enemies who walk into it are shoved. Press again inside its circle to land on it, even from a fall.', 'Rain or not, she lands.'],
];
// Big Juno's grenades (Nov 29): the first gear, in MAFIA's slot. Name and line mine.
GEAR[26] = ['Big Juno', 'Juno’s Grenades', 'Frag Grenade', '12 s', ['Push'], 'Lob a grenade that bounces, then bursts and throws everyone near it, you too. A shot sets one off where it is.', 'He made every one himself.'];

// Dec 16: each hero's second skill, on L in PvP (sim.js `secondOf`: kind 40 + hero). Names and lines mine; the four picks are Adrian's.
GEAR[40] = [GEAR[0][0], 'The Bent Round', 'Ricochet Round', '15 s', ['Gun'], 'One heavy round that turns back once off the edge of the arena or a wall, and carries on. Whoever it hits gets a rifle-size shove.', 'It goes where he meant.'];
GEAR[41] = [GEAR[1][0], 'The Big Net', 'Big Throw', '20 s', ['Control'], 'The big net, thrown high. Its shadow follows the nearest enemy for 1 s, stops, and the net lands. Anyone under it is held 1 s.', 'The one he saves.'];
GEAR[42] = [GEAR[2][0], 'The Iron Seeds', 'Caltrops', '16 s', ['Trap'], 'Iron spikes over a short patch of floor ahead for 6 s. Anyone on them is slowed and can’t dash.', 'Mind your step.'];
GEAR[43] = [GEAR[3][0], 'Track Spikes', 'Slide Tackle', '12 s', ['Dodge', 'Push'], 'A long low slide along the floor. Shots pass over him, and anyone he hits is swept off their feet.', 'Under, then through.'];
GEAR[44] = [GEAR[4][0], 'The Crate', 'Prop Disguise', '20 s', ['Guard'], 'A wooden crate for 3 s. He can’t move or shoot inside, and nothing moves him. 2 hits break it early.', 'Nothing to see here.'];
GEAR[45] = [GEAR[5][0], 'The Ribbon Spool', 'Ribbon Wrap', '18 s', ['Control'], 'A ribbon spool thrown ahead. The first enemy it hits can’t shoot for 1.5 s. They can still move and dash.', 'Tied with a bow.'];
GEAR[46] = [GEAR[6][0], 'The Ink Pool', 'Ink Slip', '15 s', ['Dodge'], 'She sinks into a pool of ink that slides along the floor for 1.2 s under the fire, and stops at a ledge.', 'Gone into the floor.'];
GEAR[47] = [GEAR[7][0], 'The Spear', 'Spear Throw', '20 s', ['Push'], 'A heavy spear thrown straight ahead: a big shove and a 0.5 s stun on the first enemy it hits.', 'Bronze, then the spear.'];
GEAR[48] = [GEAR[8][0], 'The Swap Card', 'Switcheroo', '18 s', ['Teleport'], 'One card flicked straight ahead. If it hits an enemy, the two of you swap places.', 'Pick a card.'];
GEAR[49] = [GEAR[9][0], 'The Bear', 'The Bear', '25 s', ['Summon'], 'Lets the bear loose at the nearest enemy. It charges, throws whoever it hits, then runs off.', 'He knows this one.'];
GEAR[50] = [GEAR[10][0], 'The Catch', 'Slippery Catch', '16 s', ['Control'], 'A fresh fish from his catch, thrown ahead. The first enemy it hits slips and falls for 0.6 s.', 'Still wet.'];
GEAR[51] = [GEAR[11][0], 'The Turret', 'Turret', '25 s', ['Summon'], 'A little turret: 2 s to unfold, then it shoots at the nearest enemy. 4 hits break it, and it lasts 10 s.', 'Greg’s backup.'];
GEAR[52] = [GEAR[12][0], 'The Stone Teeth', 'Stone Spike', '16 s', ['Trap', 'Push'], 'A line of stone spikes bursts out of the floor ahead. Anyone on it is popped straight up. A jump clears it.', 'The grove bites.'];
GEAR[53] = [GEAR[13][0], 'The Black Ice', 'Black Ice', '18 s', ['Trap'], 'A strip of floor ahead freezes for 6 s. Anyone on it slides and can’t stop or turn quickly.', 'It looks like floor.'];
GEAR[54] = [GEAR[14][0], 'The Anchor Thread', 'Safety Line', '25 s', ['Recovery'], 'A thread anchored where he stands. For 6 s, the first time he’s knocked off or falls, it pulls him back.', 'Always tied off.'];
GEAR[55] = [GEAR[15][0], 'The Dark', 'Darkness', '25 s', ['Control'], 'Every enemy’s view goes dark for 2.5 s. They see only eyes, shots and a little light round themselves.', 'Lights out.'];
GEAR[56] = [GEAR[16][0], 'The Song', 'Siren Song', '20 s', ['Pull'], 'A short song at the nearest enemy: they walk toward her for 1.2 s. They can still shoot, and a dash breaks it.', 'Come closer.'];
GEAR[57] = [GEAR[17][0], 'The Exhaust', 'Engine Roar', '22 s', ['Push', 'Control'], 'A blast of noise and exhaust ahead. Enemies in front are shoved, lose any skill running, and can’t use skills for 2 s.', 'Loud enough to stop anything.'];
GEAR[58] = [GEAR[18][0], 'The Rapier', 'Parry', '15 s', ['Guard'], 'The rapier out for 0.5 s. A shot that hits him goes back at its sender, nothing moves him, and anyone touching him is stunned.', 'Return to sender.'];
GEAR[59] = [GEAR[19][0], 'The Mind Flip', 'Mind Flip', '22 s', ['Control'], 'The nearest enemy’s left and right swap for 1.5 s. A small swirl over their head shows it.', 'Which way was it?'];
GEAR[60] = [GEAR[20][0], 'The Parasol', 'Parasol Throw', '16 s', ['Push'], 'Her folded umbrella, thrown spinning. Each way, the first enemy it hits is knocked back and stunned 0.5 s, and it comes back to her hand.', 'It always comes back.'];

let installed = false;
export function installGear() {
  if (installed) return;
  installed = true;
  const lib = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  lib.setAttribute('width', '0');
  lib.setAttribute('height', '0');
  lib.setAttribute('aria-hidden', 'true');
  lib.style.position = 'absolute';
  lib.innerHTML =
    Object.entries({ ...GEAR_ICONS, ...SECOND_ICONS }).map(([i, s]) => `<symbol id="gear-${i}" viewBox="0 0 128 128">${s}</symbol>`).join('') +
    `<symbol id="gear-chain" viewBox="0 0 128 128">${CHAIN_ICON}</symbol><symbol id="gear-lock" viewBox="0 0 128 128">${LOCK_ICON}</symbol>`;
  document.body.prepend(lib);
}

// One hero's gear as markup. Draws nothing until installGear() has run.
export const gearIcon = (h) => `<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-${h}"/></svg>`;
export const chainIcon = () => '<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-chain"/></svg>';
export const lockIcon = () => '<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-lock"/></svg>';
