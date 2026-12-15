# Boss kits: extra moves for a campaign boss

A kit is a set of extra moves a campaign boss gets on top of their own hero skill. The moves run on timers in the fight room, not from the bot's keys. They make each boss fight feel like that person in that place, not a bot with a different hat.

Built so far:

| Area | Boss | Moves | Code |
| --- | --- | --- | --- |
| 2 | Ken the Trapper | Rockslide (a row), Big Throw (a circle) | `kenKit`, `moves` on his fight |
| 4 | Emman the Poacher | Loose the Catch (a summon), Snare Line (zones), The Drive (a field) | `emmanKit`, `moves` on his fight |
| 10 | Bourbon | Sinking Slab (his slabs), Root Lash (a lane), The Little Ones (a summon), the Shift; ultimate The Last Stone (Dec 9, once on his last life) | `mossKit`, `moves` on his fight, sim.js `sinkSlab`/`startLash`/`startLastStone` |
| 8 | Rods the Angler | Flood Tide (a fill), The Swing (a lane, him on his line), Gill Net (a fence) | `rodsKit`, `moves` on his fight |
| 11 | Shade | Behind You (a zone), The Veils (a fence), Snuff (a prop: the dark); ultimate The Procession (Nov 30, once on her last heart) | `shadeKit`, `moves` and `proc` on her fight, sim.js `startProcession` |
| 13 | William the Mechanic | Turret (a summon), Laser (3 rows) | `williamKit`, `kit` on his fight |
| 14 | Mech William | His own system, bigger than a kit | `mechKit`, `docs/mech.md` |
| 17 | Mae | Lantern Fall (a prop, then zones of fire), The Twirl (a field), Umbrella Glide (a lane, her on her umbrella), the Long Glide (once at 3 hearts: a set piece, a sky full of fans) | `maeKit`, `moves` + `soar` on her fight |
| 19 | Kalpe | Swing Log (a lane), Zipline (a diagonal lane, him on his grapple), Substitution (a lie: three logs), Falling Hawk (a zone, him from above) | `kalpeKit`, `moves` on his fight |
| dev | Seedea (Dec 13, no Area yet) | Undertow (a field: the low rows drag to the drop), Blowholes (zones: three jets, nearest you first), Breaker (a lane: a wave down the causeway); ultimate Spring Tide (a fill, once on her last life: she takes the throne, the sea rises in two lines) | `seedeaKit`, `moves` on `SEEDEA_FIGHT`, sim.js `startUndertow`/`startBlowholes`/`startBreaker`/`startSpringTide`; arena The Tide Steps (tidesteps.js) |

Kits are campaign only. PvP, Practice and the gear you absorb never change. Absorbing a boss gives their hero skill, never their kit.

---

## The ten rules

### 1. Only they could do it
Every move comes from who they are and where they live. Check: cover the name, read the move, guess the boss. If the answer could be anyone, throw it out.

- Ken traps for a living on a mountain pass, so he drops the mountain on you and throws a net big enough for bears.
- Dec 15 (Adrian: "fix that, it should be similar to the one we have rn, the skill"; the rocks "destructable via shooting 3 times", with a destroying animation, texture and sfx, "and maybe each shot too"): the big net lands as his Snare Net's own mesh, rim rope and lead weights lying spread on the floor (`drawBigNet`), and a man caught wears the Snare Net's drape. Rockslide rocks are angular broken stone (`boulderSprite`: four shapes, faces split along chords, grain, lichen; light laid on fixed so a tumbling rock stays lit from above) and take 3 shots (`BOULDER_HP`, weighted like Aquilles' guard: pellet 0.4, minigun 0.5, flame 0.1; a rocket splits one at once; Ken's own shots pass through). Shot 1 knocks a corner off and cracks it, shot 2 knocks another and cracks it across, shot 3 splits it along its own faces into pieces that bounce and fade (`rockchip`, `rocksmash`). New sounds for each (`rockfall`, `rockland`, `rockbump`, `rockhit`, `rockchip`, `rockcrack`, `rocksmash`, `bigwhirl`, `bigheave`, `bignetland`). Every shape, colour and sound mine, unheard. Local campaign only, so no Worker redeploy.
- William builds machines, so he throws a turret and fires lasers from a remote.

Use **their trade** (what they do), **their home** (the map), and **their story** (what the hit list or their last words say about them). The best moves use two of the three.

### 2. Change the arena, never move a platform
Platforms never move (CLAUDE.md), and Down never drops you into lava except where the map says `free`. Changing the map means one of these:

| Way | What it does | Example |
| --- | --- | --- |
| **Lane** | A whole row turns dangerous for a moment | William's laser, Ken's rockslide |
| **Zone** | A marked patch of floor turns dangerous | Ken's big net |
| **Fill** | Something rises or spreads over part of the arena: water, mist, ink, dark | (idea bank) |
| **Fence** | Something solid appears for a while: a wall, a net, spears, ice | Bourbon's wall is the hero version |
| **Summon** | A thing or helper that acts by itself | William's turret and Greg |
| **Field** | A force over the arena: pull, wind, slippery floor | Mech William's magnet |
| **Prop** | Something the map already has comes alive: a bell, lanterns, a bridge rope, the pond | (idea bank) |
| **Lie** | The arena stops telling the truth: a fake floor, a false light, a decoy boss | (idea bank, the Illusionist's) |

Pick **two different ways** per boss. Ken is Lane + Zone, William is Summon + Lane. Two moves of the same way (two lanes) feel like one move.

Things added to the map are drawn on top of it. A boulder rolls *along* the floors, a fence stands *on* one. Nothing changes the platform list.

The one exception (Adrian, Nov 15): Bourbon's Shifting Grove, where moving his slabs *is* his power. It runs on its own list (`s.grove`, sim.js `moveGrove`), not the map's, carries whatever stands on a moving slab, keeps every formation on the bots' map (`navFor`), and warns like any move. Don't copy it for another boss without asking.

### 3. One idea per move, beaten with keys you already have
A move has one idea ("the row gets swept", "the circle gets netted"). It is beaten with what the player already has:

- **Move** out of it (the net's circle)
- **Jump** it (boulders, a sweeping log)
- **Dash** through it (everything: dash sets `i`, and every kit move must respect `i > 0`)
- **Shoot** it (the turret's 6 hits)
- **Climb** away from it (a fill that rises, a lane on the bottom row)

No new buttons, no quick-time prompts, no "press K to break free".

### 4. Every move warns in three ways
A tell has to read from the far side of the arena, on a phone, mid-fight. Give it all three:

1. **The boss's body.** He stops and does something you can see: yanks a rope, whirls a net, raises a remote. The kit holds his keys at 0 while he does it (`keys()` in `kenKit`).
2. **The world.** The place reacts: dust, pebbles, cracks, rumble, lights flicker, water trembles.
3. **The mark.** The exact place, size and direction, drawn in cream: chevrons along a row, a ring on the floor, a thin line. **The mark shows the true hit area**, pixel for pixel. If the ring is 70 wide, the catch is 70 wide.

Plus a sound at the start of the warning, and a different one when it hits.

### 5. Readable first, then fast
Warning times so far, and how they should go down across the campaign:

| Stage | Areas | Shortest warning | Moves at once |
| --- | --- | --- | --- |
| Learning | 2-6 | 1.5 s | one, never two within 6 s (`apart`) |
| Comfortable | 8-14 | 1.2 s | one, plus a summon running |
| Hard | 16-22 | 1.0 s | two can overlap if they're different ways |
| Nightfall | 24+ | 0.8 s | combos on purpose |

Never under 0.8 s. A move you can't react to isn't hard, it's luck.

### 6. Timers: early enough to show, rare enough to matter
- The **first** use comes early (Ken: 15 s, then 25 s), so a short fight still sees everything.
- Then **every 25-50 s**. Strong ones (a lane across the whole map) sit at the long end.
- The clock counts fight time only, and keeps running through lost lives (`fought` in the kit).
- A move waits while the boss is in the air or netted, and starts when he can do it properly.
- **Same on every difficulty** (the bot rule: no cheats). Difficulty changes only the brain. If a move is too much on Easy, the move is wrong, not the difficulty.

### 7. It hits like the place, not like a number
The push should feel like what hit you. A boulder shoves hard the way it rolls (42). A laser throws you across the map (72). A net holds you (2 s), it doesn't push. For scale, a pistol shot pushes 21.

The boss's own moves **never touch the boss** (Ken's rocks pass through him). Break that only on purpose and with a good reason: it gives the player a trick to find. Example: a goat stampede that shoves Ken too, so you can bait him into it.

### 8. Epic in five beats
Every move is animated in five beats. Skip one and it feels cheap.

1. **Wind-up.** The body tells (rule 4), with the world starting to react.
2. **Release.** One sharp moment: the rope snaps, the net leaves his hand. A sound, a small shake.
3. **Travel.** You watch it come: a growing shadow, streaks, dust behind it, spin.
4. **Impact.** The biggest moment: chips, dust ring, shake (5-9), a heavy sound. On a hit: the hit burst plus a shout if it holds you (TRAPPED).
5. **Aftermath.** Something lingers half a second: the net lies draped, dust settles, the beam fades, he drags it back.

Shake budget: warnings 2-3, impacts 6-7, hitting the player 8-9. Never more than 9.

### 9. Looks like Parcade
- Colours from the place (Ridge granite, cream rope, gold weights). Marks in cream with an ink edge. **No coloured glows**, no purple unless it's VI.
- Ink outlines (`outlined`), shaded fills, the same rope as Ken's normal net (`netShape`).
- Fast drawing (CLAUDE.md "Keeping it fast"): the art is baked into sprites once (`sprite`, `stamp`), no gradient made per frame, no `shadowBlur` or `filter`, particles through `burst` / `smoke` (they cut down on phones).

### 10. Words: one bark, first time only
The first time a move happens, the boss says one short line over his head (`barks`, sent as `mechsay`). In character, dry, no puns, serious. "Kid" is The Boss's word only. Barks are a proposal: **Adrian's wording is his.**

---

## Before building: pitch it
CLAUDE.md "Ask first": pitch 2-3 moves per boss, one line each, with the way it changes the map (rule 2) and its counter (rule 3). Adrian picks. Then write down the timings and the tells, and build. In the code comments, mark what is his and what is mine.

A pitch line looks like this:

> **Rockslide** (Lane). He cuts a rope; boulders bound along your row from the far end. Jump them or dash. Every ~30 s.

---

## Building it (copy Ken's)

Ken's kit is the template: one list of things in the sim, a timer in the room, drawing in fx.js.

### `site/sim.js`: the rules
1. Constants with a comment saying what each does and whose number it is (`SLIDE_WARN`, `BIG_R`...). Export the ones the drawing needs.
2. A list on the game: add it to `clearWorld` (`slides: [], boulders: [], bignets: []`).
3. A start function the kit calls (`startSlide(s, owner, y, f)`, `throwBigNet(s, p)`). It pushes the thing and an fx for the warning.
4. A move function, called in `step` after `moveLasers` (`moveSlides`, `moveBoulders`, `moveBigNets`). Every check skips `p.id === owner` and `p.i > 0` (dash and respawn), and every push goes through `push(...)` so shields and boots count. Anything a fast bullet must hit has to check the whole path.
5. Send it in `snapshotOf` **only while it has something**: `...(s.boulders.length && { bo: s.boulders })`. PvP pays for every byte. Pick a short key nobody uses yet.
6. `DID` bits are full, but kits don't need them: the room calls the start functions directly.
7. Only a fight room starts these, so PvP never meets them and the Worker needs no deploy. Deploy only if you touched PvP rules or movement.

### `site/campaign.js`: the clock
1. On the fight in `BUILT_FIGHTS`, a config with every timing: `moves: { slide: [15, 25], net: [25, 30], apart: 6 }`, plus `barks`.
2. A kit function beside `williamKit` / `kenKit` that returns `step()` (count fight steps, start moves) and `keys(k)` (hold the boss still during his wind-up).
3. Wire it in the fight room next to `kit`: wrap `bossKeys` with `keys`, call `step()` only in phase `fight`.

### `site/fx.js` + `site/client.js`: the picture
1. A draw function per list (`drawSlide`, `drawBoulder`, `drawBigNet`). Sprites for anything solid. Positions are interpolated in client.js like the others (`between(na.x, nb.x, mix)`).
2. Add them to the draw loop after `drawLaser`, reading `b.key ?? []`.
3. Each fx name gets a branch in `trigger`: sound, particles, shake, and an `effect(...)` for anything that animates over time (Ken's rope snap).

### `site/audio.js`: the sound
One sound per beat that matters: the warning, the release, the impact. Built from `tone`, `noise`, `swell`, `click`. Under the gunshots in volume.

### `sim-test.mjs`: one check per rule
At least: nothing hits during the warning, it hits when it should and the right way, it never hits its owner, a dash gets through, and it cleans itself up. Then `node --check` the edited files and run `node sim-test.mjs` / `node campaign-test.mjs`.

### `CLAUDE.md`: one line
Under Campaign: what the moves are, their main numbers, and what is Adrian's versus yours.

---

## Idea bank (none of this is pitched or approved)

Material for the next pitches, ordered by `REGIONS`. Each idea says its way (rule 2) and its counter. Pick from it, mix it, or ignore it.

### 17 · Mae the Canopy, The Five Eaves
Built (Nov 8): Lantern Fall, The Twirl, Umbrella Glide and the Long Glide. The ideas below were for the old map (pond stones, pagoda) and are left for the record.
- **Starfall** (Zone). She opens her umbrella to the sky. Three star-glints land on the floors one after another, each with a ring, and a meteor comes down on each a second later. Counter: move. The meteors are already in her sky, so the place keeps its promise.
- **High Water** (Fill + Prop). She strikes the pond with the umbrella tip. The water swells over the stepping stones for 4 s: anyone standing in it wades at half speed and can only hop. The pond's ripples are the tell. Counter: get onto the bridge or the pagoda.
- **Paper Rain** (Prop). She cuts the cords of the eave lanterns. They drift down slowly, lit, swaying, and burst where they touch the floor. Slow, beautiful, easy to read: a breather move between the hard ones.
- **Shelter** (Fence). She plants a ring of umbrellas on one floor. Bullets glance off them and anyone walking into one gets shoved, like her skill but a wall. Counter: shoot over, go around.

### 17 · Kalpe (Ninja), The Gorge Rig (ropes, planks, mist, dawn, the bell)
Built Nov 14: Swing Log, Zipline, Substitution, Falling Hawk (Adrian picked them; his grapple never hooks you). His masked men are out for now (Adrian: a duel; how they come in is to talk about).
- **The Bell** (Prop + Field). He kicks the striking log into the bronze bell. One deep toll: a ring of sound rolls out from the bell and shoves everyone it meets away from it. Jump the ring like a wave. Then the bell hums and the next toll comes faster.
- **Mist Rising** (Fill). The gorge mist climbs over the bottom rows for 5 s. Inside it you see only eyes and shuriken glints, his and yours. Counter: climb, or fight blind.
- **Swing Log** (Lane). He cuts a rope and a hanging training log swings across one row like a pendulum and back. It's not a platform, it's a hazard that hangs from the rig. Counter: jump it, or duck below the row. The rope creaks first.

### 18 · Mae & Kalpe, together
Two bosses means **duo moves**: one marks, the other strikes.
- **Umbrella and Blade.** Mae plants her umbrella next to you; a beat later Kalpe smoke-steps to it and slashes. The umbrella is the tell.
- **Widow's Turn.** When one of them goes down to their last life, the other's moves change. They get slower and heavier, and the grief shows on screen. A fight that tells their marriage without a line of dialogue.

### 20 · Dusk (Ink Tide)
- ~~**Blackout** (Lie).~~ Taken: Shade's Snuff is this idea (Adrian, Nov 8). Dusk needs something else here.
- **Ink Pools** (Fill). Ink rains in drops that leave black pools on the floors for 10 s. Standing in one slows you like his tide. The map shrinks while they last. Nothing clears a pool: you wait it out or fight around it.
- **Twin Tide** (Lane). Two waves from both sides at once, with one gap in the middle. Counter: find the gap.

### 22 · The Illusionist (Double Trouble, half mask)
His whole kit is **Lie**: the arena stops telling the truth. Every lie needs a true tell for those paying attention.
- **False Floor** (Lie). Two fake platforms shimmer into gaps in the map; they look real, but they're painted. The tell: fake ones flicker on a beat, real ones never do. A step onto one is a fall.
- **The Shell Game** (Summon + Lie). Three of him walk out of a puff of smoke and swap places. Only the real one blinks. His copies already exist as a hero skill, so this is the boss version with a puzzle on top.
- **Mirror Curtain** (Fence). A curtain drops across the arena; bullets that hit it come back reflected. Shoot it and you shoot yourself.

### Aquilles (Bronze Guard), the Roman tournament
The music already says it's his.
- **The Crowd's Verdict** (Field). A roar from unseen stands; thumbs turn. For 6 s the arena tilts to one side: everyone slides slowly toward one edge. Counter: run against it, or use it to push him off.
- **Spear Wall** (Fence). He plants a row of spears across a floor that stands as a wall for 8 s. Bullets stop, you can stand on the shafts.
- **Chariot** (Lane). Gates open at the bottom of the arena and a riderless chariot crosses the bottom row at full speed.

### Allam, Henry (heroes not named yet)
Start with rule 1. Write down their trade, their home and their story in three lines, then find the two ways (rule 2) that fit those lines best.

---

## Checklist

- [ ] Could only this boss do it? (rule 1)
- [ ] Two different ways of changing the map, no platform moves (rule 2)
- [ ] Each move beaten by move / jump / dash / shoot / climb (rule 3)
- [ ] Body, world and mark tells, the mark exactly the hit area, a sound (rule 4)
- [ ] Warning at least the stage's minimum, `apart` set (rule 5)
- [ ] Early first use, sensible gap, same on every difficulty (rule 6)
- [ ] Push sized like what hit you, spares its owner (rule 7)
- [ ] Wind-up, release, travel, impact, aftermath (rule 8)
- [ ] Colours of the place, no glows, sprites, nothing heavy per frame (rule 9)
- [ ] One bark, first time only, flagged as a proposal (rule 10)
- [ ] Pitched, picked by Adrian, sim-test checks added, CLAUDE.md line written

---

## Bourbon's redo (Dec 9, built, unseen by Adrian)

**Adrian's calls:** Standing Stone goes (the 2D stone out of nowhere). New: **Sinking Slab** (his mark on the slab you stand on, 1.5 s later it sinks into the drop, rises back later; jump to another) and **Root Lash** (roots whip out of the hall's wall along one row, one after another; jump or dash). His last life gets an ultimate, **A. The floor goes** (sketch: https://claude.ai/artifact/6tsaXQPY9eyBKcHVrwfwvw), with his own protection on top:

- On his last life he goes to the top slab and raises **two of his walls** (his skill, the 2.5D rock wall), at the slab's far left and far right, a gap between each wall and him wide enough to land in. **Shorter** than his normal wall so a double jump from the slab below clears them.
- Then the slabs sink pair by pair from the outside in, until only a route to him is left.
- He **stands still** inside the walls: no shots, no other moves. The danger is the floor.
- **Any shot that lands** on him ends it: the walls go down and every sunk slab rises back to its place. The fight goes on, his last life, no second ultimate.
- **The rifle goes through** these walls like any other (a reward for saving its rounds).
- A **real ultimate**: earthquake, grit and pebbles falling from the roof, a low steady screen shake, him raising both hands, an aura round him (in his stone and moss: dust and pebbles lifting round him, his moss runes; no coloured glow).

**Mine, unseen:**
- Starts like Shade's Procession (`boss.lives === 1`, grounded, not netted), once. The grove is sent home to formation A first (`startShift(game, BOSS, 0)`): formation C's top slab is 80 wide, too narrow for two walls and a gap.
- The numbers: top slab x 400-560; walls 30 wide at 402-432 and 528-558, about 56 tall (normal is 76); him at 480; each gap about 36 (you are 24). From the slab below the wall's top is about 131 up (a double jump is about 156).
- The kept route (formation A): bottom middle (350,420), middle left (320,270), upper left (230,195), top. Sinking order: the outer pair (100 and 780 at 270), then 660/345 and 600/195, then 190/345 and 510/270, one pair every 2.5 s, each with 1.5 s of cream marks. Shot through the gap from above or the side counts; walls take no damage while it runs.
- Sounds: their own (a long rising stone groan for the wind-up, a grind per sinking pair, a deep crack when the walls drop and the slabs rise).

**Adrian, Dec 9, later:** Groundswell goes too; the Little Ones stay. His kit: Sinking Slab, Root Lash, The Little Ones, the Shift, and the ultimate, named **The Last Stone**. Sounds: his kit first, the other bosses one at a time later.

**Built Dec 9 (mine, unseen):** Sinking Slab first at 15 s then every 28 (warning 1.5 s, sinks 1 s, under 6 s, rises 1.2 s; never his
own slab; a slab under the drop is no floor, so bots stop counting on it and a respawn over it moves to the nearest slab up); Root Lash
first at 25 s then every 30, from the wall on his side along your row (warning 1.5 s, runs the arena in 1.2 s, push 40, a jump of 26
clears it), drawn from the screen's edge, sagging into the row's gaps with its shadow on the slabs; the Little Ones at 32 s; barks
"Nothing here holds you up.", "The roots were here first.", "Then I'll be the last stone." (proposals). The Last Stone: 2 s rise in an
arc to the top slab, walls 56 tall 22 in from its ends (gap 31, you are 24; their broken foot drawn at 0.6 so it stays on the stone),
pairs every 2.5 s from 1 s after the walls, the hall quaking (`quake`: low shake, grit off the roof) all through, you respawn over the
upper left slab. Sounds all new (audio.js `sinkcall`... `lastend`). Dev `?campaign=1&moss10=1&bk=sink|lash|little|last`.
/rate Dec 9, two rounds: 8.5 each. Fixed: the root hole floating at x 960 (now the screen's edge), roots like rattan/barbed wire
(tapered, braided, grain, sag, shadow), the aura's square pebbles then pale bubbles (rough lit chips, off his face), the walls' foot
hanging off the slab, dust clouds piling up through the quake, a respawn over a sunk slab dying again and again. Left: the roots come
out of the off-screen dark, not a wall you see; nothing of his (roots, chips) takes the hall's lamp light; the moss on the roots is
evenly spaced dots; Sinking Slab's mark is a plain rounded box; the HUD's spine sits close over the top slab's walls.
