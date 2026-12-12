// The gear icons: drawn in inkicons.js (Dec 10, "Ink Stamp", replacing the Nov 8 painted sheet). installGear() puts one hidden <svg> of
// symbols in the page; gearIcon(h) is a tiny <svg> that points at one, so the bag, the slots and the HUD share them.
import { CHAIN_ICON, GEAR_ICONS, LOCK_ICON } from './inkicons.js';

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
    Object.entries(GEAR_ICONS).map(([i, s]) => `<symbol id="gear-${i}" viewBox="0 0 128 128">${s}</symbol>`).join('') +
    `<symbol id="gear-chain" viewBox="0 0 128 128">${CHAIN_ICON}</symbol><symbol id="gear-lock" viewBox="0 0 128 128">${LOCK_ICON}</symbol>`;
  document.body.prepend(lib);
}

// One hero's gear as markup. Draws nothing until installGear() has run.
export const gearIcon = (h) => `<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-${h}"/></svg>`;
export const chainIcon = () => '<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-chain"/></svg>';
export const lockIcon = () => '<svg class="gear-svg" viewBox="0 0 128 128" aria-hidden="true"><use href="#gear-lock"/></svg>';
