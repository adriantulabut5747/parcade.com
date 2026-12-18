const HOOK_ROAD = {
  name: 'Brickwater',
  map: GROTTO,
  // Its picture is drownway.js's (Nov 29, Adrian: Rods' brick like Areas 11-13, then Shade's black). It starts on the far side of the
  // door you leave Area 13 by (his pick, Nov 29; it was William's room till then): the door at the back of the first walk.
  drown: true,
  dark: true,
  caveFrom: 0,
  grab: true,
  grate: true,
  gate: 'shade',
  tip: 'You’re Harry here. Anything in reach lights up: hook it. What you reel lands behind you. Hang from a ring, jump to let go.',
  light: [
    { x: 260, y: 345 },
    { x: 1300, y: 345 },
    { x: 1760, y: 345 },
    { x: 3330, y: 345 },
    { x: 4480, y: 420 },
    { x: 5400, y: 195 },
    { x: 6000, y: 270 },
  ],
  logs: [],
  rollers: [],
  // Nov 30 (Adrian): all of them Parcademy's soldiers, some with pistols, some with rifles. Who holds which is mine.
  foes: [
    // The first one waits across the water and can't get at you: the lesson.
    { kind: 'guard', soldier: true, x: 1260, y: 345 },
    // Under the last ring, waiting for whoever lands.
    { kind: 'guard', soldier: true, gun: RIFLE, x: 3900, y: 420 },
    // On the far bank, shooting at the raft.
    { kind: 'lookout', soldier: true, label: 'Soldier', gun: RIFLE, x: 4820, y: 420 },
    { kind: 'lookout', soldier: true, label: 'Soldier', x: 4940, y: 420 },
    // Up top with the plates.
    { kind: 'guard', soldier: true, gun: RIFLE, x: 5410, y: 195 },
  ],
  rings: [
    // Shade's dark at the end has two more, at 7760 and 8830.
    { x: 1190, y: 225 },
    { x: 3060, y: 200 },
    { x: 3340, y: 165 },
    { x: 3620, y: 200 },
    { x: 5200, y: 125 },
    { x: 7760, y: 180 },
    { x: 8830, y: 200 },
  ],
  crates: [
    { x: 1870, y: 120 },
    { x: 2290, y: 195 },
    { x: 2480, y: 345 },
    // The lookouts' own, between them on the bank.
    { x: 4880, y: 420 },
    { x: 5470, y: 420 },
  ],
  // Low, so it floats on the water: a step down onto it from the bank, a jump up off it at the far one.
  rafts: [{ home: 4570, to: 4150, y: 480, w: 120 }],
  // Rods' old boat, half sunk under the rings. Only scenery: it sits in the water, so nobody mistakes it for a floor.
  wrecks: [{ x: 3260, tilt: -0.22 }],
  bars: [{ x: 6320, y: 345 }],
  // Rods' powder, left at the end of the ledge above the barricade: you hook it from beside the planks, behind you on your left, and he
  // spins it and throws it at them (Adrian, Nov 29). Its spot mine.
  kegs: [{ x: 6040, y: 270, bar: 0 }],
  gates: [
    { id: 'g1', x: 2050, y: 345 },
    { id: 'g2', x: 2790, y: 345 },
    { id: 'g3', x: 5650, y: 195 },
  ],
  plates: [
    { x: 1720, y: 345, w: 90, opens: 'g1' },
    // Nov 30 (Adrian): one plate here, its right one (2600) gone; both crates kept.
    { x: 2350, y: 345, w: 90, opens: 'g2' },
    { x: 5280, y: 195, w: 90, opens: 'g3' },
    // Nov 29 (Adrian: "plate is too close on the gate"): moved from 5560, clear of the gate's back pier.
    { x: 5470, y: 195, w: 90, opens: 'g3' },
  ],
  props: [
    // Rods' things all the way down: he fished these waters. Her candles are drownway.js's.
    { k: 'drum', x: 1410, y: 345 },
    { k: 'fishrack', x: 1600, y: 345 },
    { k: 'catch', x: 1935, y: 345 },
    { k: 'lantern', x: 3780, y: 420 },
    { k: 'drum', x: 4985, y: 420 },
    { k: 'smoke', x: 6520, y: 345 },
    // Shade's dark: smoke lying everywhere, thicker as you go.
    { k: 'smoke', x: 7080, y: 345 },
    { k: 'smoke', x: 7930, y: 270 },
    { k: 'smoke', x: 8340, y: 345 },
    { k: 'smoke', x: 8960, y: 270 },
    { k: 'smoke', x: 9180, y: 270 },
  ],
  // Shade's stretch (Adrian, Nov 7: "make it feel like you are being ghosted"). From `shade.from` the cave goes black but for a ring of light around
  // you, full dark by `shade.to`. `ghosts`: Shade, seen at the edge of your light from `show` on, gone in a puff of smoke when you get within reach, or,
  // for one that's `behind` you, the moment you turn to look. `eyes`: pale points in the dark that blink and go when you come close.
  // `snuff`: lanterns ahead of you that go out as you reach them. All of it is only drawn: none of it can touch you. My calls, all of it.
  shade: { from: 6500, to: 7000 },
  ghosts: [
    { x: 7270, y: 345, show: 6880 },
    { x: 8060, y: 270, show: 7720 },
    { x: 8000, y: 270, show: 8250, behind: true },
    { x: 9150, y: 270, show: 8800 },
  ],
  eyes: [
    { x: 6980, y: 150 },
    { x: 7480, y: 250 },
    { x: 7640, y: 120 },
    { x: 8420, y: 180 },
    { x: 8620, y: 290 },
    { x: 9040, y: 110 },
  ],
  snuff: [
    { x: 6960, y: 345 },
    { x: 7230, y: 345 },
    { x: 7900, y: 270 },
    { x: 8330, y: 345 },
    { x: 8980, y: 270 },
    // 9230 went with the end wall (Dec 1): it stood behind the Veiled Gate's wall.
  ],
  story: [
    { x: 520, text: 'Harry. Four names crossed off.' },
    { x: 520, text: 'His hook came with the coat.' },
    { x: 560, who: 'Guard', at: { x: 1260, y: 300 }, of: 1, text: 'Hey! That’s Harry’s coat!' },
    { x: 690, text: 'Too far to jump. Not too far to reel.' },
    { x: 1560, text: 'His catch crates. Heavy enough for a plate.' },
    { x: 2240, text: 'Two plates. He liked his locks.' },
    { x: 2860, text: 'Rings in the roof. Don’t look down.' },
    { x: 3720, who: 'Guard', at: { x: 3900, y: 375 }, of: 2, text: 'Nobody crosses Harry’s water!' },
    { x: 4060, text: 'His raft. Tied up on the wrong side.' },
    { x: 4300, text: 'Lookouts on the far bank. Reel them in.' },
    { x: 4760, text: 'Plates up there. Crates down here.' },
    { x: 5220, who: 'Guard', at: { x: 5410, y: 150 }, of: 5, text: 'Back in the water, fisherman!' },
    { x: 5820, text: 'Boarded up. Somebody wants to be alone.' },
    { x: 6000, text: 'His powder. That will open it.' },
    { x: 6380, text: 'Smoke. It’s getting dark in here.' },
    { x: 6560, who: 'A voice', at: { x: 6750, y: 290 }, text: 'You walk loud for a fisherman.' },
    { x: 6900, text: 'Shade. I know you’re there.' },
    { x: 6960, who: 'A voice', at: { x: 7270, y: 290 }, text: 'Then you know more than Harry did.' },
    { x: 7100, text: 'Gone again.' },
    { x: 7720, who: 'A voice', at: { x: 8060, y: 215 }, text: 'Parker never looked back either.' },
    { x: 7840, text: 'Leave him out of this.' },
    { x: 8260, who: 'A voice', at: { x: 8000, y: 215 }, text: 'Behind you.' },
    { x: 8380, text: '...Nothing.' },
    { x: 8860, who: 'A voice', at: { x: 9150, y: 215 }, text: 'Closer.' },
    { x: 9060, text: 'Gladly.' },
  ],
  // yk: foes reeled in. cw: crates lost in the water. rp: the barricade torn down.
  events: [
    { on: 'yk', at: 1, lines: [{ text: 'Down here, everything that falls is bait.' }] },
    { on: 'yk', at: 4, lines: [{ text: 'They keep biting.' }] },
    { on: 'cw', at: 1, lines: [{ text: 'Wrong way. Back to the plate, then reel.' }] },
    { on: 'rp', at: 1, lines: [{ text: 'Knock knock.' }] },
  ],
  lessons: [
    { x: 380, title: 'Hook', text: 'Foes, rings, crates: anything in reach lights up. Hook it. 2 second wait here.', keys: ['L'], touch: 'Tap the hook button', show: ['skill2'] },
    { x: 760, title: 'Swing', text: 'Hook a ring to swing up to it. Jump to let go, or hook the next ring.', keys: ['L', 'W'], touch: 'Hook button to hook, up on the left control to let go', show: ['skill2', 'stick', 'pad'] },
    { x: 1650, title: 'Reel', text: 'What you reel lands behind you. Back to the plate, then hook the crate.' },
  ],
  // On the first walk, under the shaft (Dec 10, later; it was the doorway, where Area 9 ended).
  start: { x: 520, y: 345 },
  // Dec 10, later (Adrian): you come in from its ceiling, down the shaft from the Garage's floor grate: you start this high over the start,
  // falling (drownway.js `shaftArt` draws its mouth).
  dropIn: 210,
  goal: { x: 9300, y: 270 },
  end: 9600,
  platforms: [
    // The back door of the workshop, and a rock out in the water: the guard across it is out of reach of a jump, not of the hook.
    { x: 0, y: 345, w: 600 },
    { x: 690, y: 345, w: 110 },
    { x: 1150, y: 345, w: 300, grab: true },
    // Gate 1: one plate, its crate on a shelf too high to climb.
    // Nov 29: each gate's floor runs on past its far post, so the whole gate stands on it (Adrian: they "doesnt even look connected").
    { x: 1540, y: 345, w: 590 },
    { x: 1820, y: 120, w: 100, side: true, shelf: true },
    // Gate 2: one plate (Nov 30), a crate on a shelf and one on the floor.
    { x: 2190, y: 345, w: 680 },
    { x: 2240, y: 195, w: 90, side: true, shelf: true },
    // Three rings over the flooded hall, then the guard's floor.
    { x: 3700, y: 420, w: 440, grab: true },
    // The raft crossing, to the lookouts' bank.
    // Short, so a guard reeled off the plates' floor above clears it and goes in the water.
    { x: 4700, y: 420, w: 300, grab: true },
    // A ring up to the plates. The crate under them sits on a rock you can drop to and swing back up from.
    { x: 5160, y: 195, w: 560, grab: true },
    { x: 5440, y: 420, w: 140, side: true },
    // Down past the barricade to the smoke.
    { x: 5770, y: 270, w: 300 },
    { x: 6160, y: 345, w: 640 },
    // Shade's dark: a floor, a ring over the water, a step down, a last ring up to the way in.
    { x: 6890, y: 345, w: 440 },
    { x: 7720, y: 270, w: 380, grab: true },
    { x: 8190, y: 345, w: 300 },
    { x: 8790, y: 270, w: 700, grab: true },
  ],
  checks: [
    { x: 1200, y: 345 },
    { x: 1590, y: 345 },
    { x: 2240, y: 345 },
    { x: 3740, y: 420 },
    { x: 4750, y: 420 },
    { x: 5210, y: 195 },
    { x: 5820, y: 270 },
    { x: 6940, y: 345 },
    { x: 7800, y: 270 },
    { x: 8240, y: 345 },
    { x: 8880, y: 270 },
  ],
  traps: [],
};

// Area 16, Mechanic Cave (Adrian's plan and name, Nov 7; rebuilt Nov 29 from his drawing): played as Shade. Out of her Hush, through the
// candle tunnel to William's back door (the ring lock), then his secret factory under the mountain, a climb in three storeys: right along
// the ground (garage, parts store, his garden cavern, forge, machine shop), up the right stairs, back left (kitchen, drafting loft, the
// bridge over the same garden, turret bench, beam hall), up the left stairs, right again (watch room, lockdown) to his gear lock. Stealth
