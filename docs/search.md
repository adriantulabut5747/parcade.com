# Area 14, part 1: "The Search" (road from the Workbench to the foundry door)

**Built Nov 8. Nobody has played it yet.**
- **The road:** `SEARCH_ROAD` in `campaign.js`, on the Mech William stop as `search`. Its machines and wind are `moveWeather` in `createRoad` (`blasts`, `gusts`).
- **Its look:** `art.js`, from `canyonBackdrop` to `drawSearchLive` at the end of the file.
- **Its sounds:** `fx.js` (`stackblow`, `chuteblow`, `flareblow`, `gust`).
- **The page:** `startStop(i, fight)` in `client.js`. The road's goal goes through black into the fight, and Rematch skips the road. A beat with no `dodge` asks before skipping.
- **The entrance:** `mechEntrance` in `entrance.js`. The parts come from `stampSuitPart` / `stampSuitLight` in `mech.js`.
- **The lines:** `suit` on the stop, said before the `{ beat: 'suit' }` (`openingLines`).
- **The card:** "Mech William" (`showBossCard`'s `name`).
- **Checks:** `campaign-test.mjs` (every hop, the floors, your own gear, a stack's blast, the wind and a dash).
- **Changed from the plan below:** the lines are longer (Adrian asked for more, with trash talk).
- **Second pass (Nov 8, Adrian: "the outside is so bad", "it lacks interaction"):** the rock face is gone. Stretches 2–3 are now **his works' roofs** (960–3440): the workshop's flat roof with a vent to learn on and a water tank, the sawtooth shop, the light well whose vent throws you onto the high roof (`lift`: no jump reaches it), rusted `tin` over the yard (it gives way; the yard leads back to the vent), the boiler house (a stack), then his ore `belt`s (one carries you on, the next runs back). The anchor is now **the landing**: his workshop's stone front with the shutter, lamps and his cog, and two iron bollards the bridge is tied to; the foot ropes run unbroken to the tear and the rails sag from the bollards' tops. Past mid-bridge six rotten `plank`s snap behind you. The foundry is a real building now (brick, pilasters, tall arched windows, banded chimneys; a whole works across the canyon in the backdrop), and its roof is longer (to 9.7k): the chimney ridge, the glass hall, a third flare, then the skylight. **Then (Nov 8, Adrian):** no lava past the workshop, a summit over a night cloud sea; every building bigger (storeys of ~2.5 of you, tall many-paned windows); then no brick at all, and windows only up top (Adrian: the inside has few): every building is the bay from outside, plates, one high row of grimy windows under the eaves, the truss, iron columns, pipe runs with valve wheels, lamps throwing cones down the wall, vents, fans, gauges, a ladder on wide ones; the foundry has arched high windows, his cog on its first wall and furnace grilles glowing low; roofs are the bay's deck plates with chevron ends, with extractors, glazed hoods and masts whose beacons blink; and the sawtooth shop is a plain roof (it read as noise); the landing widened to 3392 so the bridgehouse stands on it; a big stepped-gable bridgehouse; a thick outlined pylon at the tear; the glimpse of William and Greg removed. **The skylight** is the road's `drop`: you stop, stamp, it cracks, it goes (`glasscrack`, `glassbreak`), the camera eases in and follows you down, black, and the film opens mid-fall. Five flags: the light well, the landing, mid-bridge, the widest bucket, the winch house. The claw is gone from "Suit Up": the parts fly out of the bay and come back one at a time, each locking to the last (latches, bolts, a seam of light). All of it mine except the ideas Adrian picked.

The rest of this doc is the plan it was built from.

Area 14 comes in two parts: first this road, then the entrance film "Suit Up" (you drop through the bay's skylight, William talks, the claw builds his mech onto him), then the Mech William fight (`docs/mech.md`). It's one stop and one trail node. The area numbers stay as they are.

Read `CLAUDE.md` and `docs/roads.md` first. The Look, Words, Arena, Keeping it fast and Testing rules all apply.

## What Adrian decided (Nov 8)

- **Two parts, one area.** Area 14 opens with a road. At its end a cutscene plays, then you're locked into the boss fight.
- **The route is "Over the Top".** The shutter is locked from outside, so you climb out through a hatch in the workshop roof and go along the cliff top at night.
- **You cross the bridge they crossed, broken.** William wrecked it behind him: planks are missing, and the far third has torn loose and hangs down. The last stretch is the ore cableway's still buckets.
- **Loadout:** your own K and L (picked on the trail after Area 13), with road cooldowns (`ROAD_COOL`). No `as` lock: William hasn't been absorbed.
- **Machines only.** No foes and no turrets. The danger is steam stacks, wind and the drop.
- **You get in from above.** The road ends on the foundry roof, and you drop into the bay through the ceiling.
- **The entrance (Nov 8):**
  - **The surprise:** William is still in human form, and a bubble shows he didn't expect you could get in.
  - **He accepts it.**
  - **The suit-up:** he lifts off the floor and the claw puts the mech on him, part by part, about 8 s, **the helmet last**.
- **It builds the mech already made** (`mech.js`): the "helmet" is its glass dome closing over him.
- **The magnet cradle lifts him** (the docking cradle at `MECH_SPOT`).
- **The full film every time,** rematches too. William's Area 13 entrance "The Lights" now plays in full every time as well (done Nov 8).
- **The bubbles:** I draft them, he changes them.
- **No tarp.**

Everything below that isn't in that list is mine. Build it as written, tune it by eye, and tell him what changed.

## Where it starts and ends

- **Start:** in the Workbench, at the shutter, where the escape leaves you (`WORK_SHUTTER` x 300, on the bench at y 420). Start at about **x 330, y 420**, just right of the shutter. This is the one road that doesn't start at `bodySpot`, so its test checks the shutter spot instead.
- **End:** a broken skylight on the foundry roof. Below it is the bay's high row of skylights (already in the bay's art). Stepping into it is the goal.
- **The gold door** (the escape's door, `BAY_DOOR` inside) stays shut and out of reach: the torn bridge ended short of its landing. You only see it from the cableway. That's what William's surprise line is about.
- **Then:** a short black, and the entrance film "Suit Up", which opens with you falling through the bay's ceiling. Then the fight.

## The stretches (lengths are mine)

| # | Stretch | x (about) | What happens |
| --- | --- | --- | --- |
| 1 | **The Workbench** | 0–960 | The fight's arena, exactly (`arena: WORKBENCH`). The shutter won't move. Up the crates to the crane walkway (580–840, y 195). At its right end, a **roof hatch** stands open (a new `hatch` gate) and the ladder goes up. Every arena floor not on the way to the walkway is `off`. |
| 2 | **The Roof** | 960–2400 | Out onto the workshop's roof and the cliff top above it, at rows 195/120. The backdrop fades from the workshop to **the escape's canyon night**: navy sky, stars, thin moon, the foundry's chimneys breathing across the gap. **The exhaust stacks** of his forge sit on the roof and blow steam on a timer: standing over one throws you up and sideways. |
| 3 | **The Rock Face** | 2400–3500 | Ledges stepping down the cliff from 120 to 420. Wind gusts start here (they push you sideways). Below you the whole time: the molten river. |
| 4 | **The Anchor** | 3500–3800 | The landing outside the shutter: **the same shutter, from the other side**, still leaking a thread of smoke, with the bridge's anchor posts. A flag. His boot prints, one dragging, and Greg's paw prints head out onto the planks. |
| 5 | **The Broken Bridge** | 3800–6400 | Planks are short floors at 420. Some are missing (normal hops), the gusts get stronger, and the ropes sway (art only: **planks never move**). A flag mid-bridge, where Greg looked back, with something of his dropped on the planks (mine: his chewed rope toy). **The far third is gone**, torn loose and hanging down into the dark. |
| 6 | **The Cableway** | 6400–8600 | The foundry's ore cableway runs above the bridge. Jump up from the last good plank to the first bucket (75 up), then go bucket to bucket at rows 345/270. The buckets hang still. The winch house's **spark chute** spills on a timer over two buckets: a shove and a hiss, like the stacks. A flag on a bucket. |
| 7 | **The Foundry Roof** | 8600–9600 | The last bucket reaches the winch house on the foundry's roof. Below you, out of reach, the great door's gold seams. Across the roof, between the chimneys (which flare on a timer, a push like the stacks), one skylight has its glass knocked out. Step in: goal. |

About 9.6k long. Three flags: the anchor, mid-bridge and the cableway.

## Rules

- **A fall** from the bridge or the cableway is a fall into the river: a life lost, and you go back to the last flag, as on every road.
- **Steam stacks and the spark chute** push you, they don't hit you. The push strength is like Emman's drive (mine).
- **Gusts** blow from the foundry side, in pulses: a 1 s warning (dust and rope flutter), then 1.5 s of push (mine). A dash goes through one.
- **Rematch after losing the fight** starts at the fight, not the road. **Starting Area 14 from the map** always plays the road (no new save field).
- **No list strike, no story line crossing William off.** That happens in the fight.

## Lines (mine, suggestions for Adrian to change)

`story`, short and dry:
- at the shutter: "Locked from outside."
- at the hatch: "There's always a roof."
- at the anchor: "One boot drags."
- mid-bridge: "He cut it behind him."
- at the skylight: "He locked the door."

## Wiring

- **The stop:** the `Mech William` entry gets `search: SEARCH_ROAD`. `startStop(i)` on a stop with `search` opens the road room first. At the road's goal, copy the `goal && run.road.drop` branch in `client.js`: black (`FALL_BLACK_MS`), then the fight room for the same stop, with no map and no bag in between. The fight's Rematch calls the fight directly, and the entrance (the drop included) plays again.
- **The entrance:** replace the `!stop.mech` skip in `startStop` with `ENTRANCES` running `mechEntrance` for the named stop. `createEntrance` picks by `stop.hero`, and Area 13 shares the hero, so pick by `stop.mech` first.
- **The road's own hero:** with no `as`, check that the road room keeps the save's `gearK`/`gear` and applies `ROAD_COOL`, the way the Pass stays plain. Fix it in one place if it doesn't.
- **New arena (`roads.md` §3):**
  - a `ledgeSprite` branch for the Workbench
  - the Workbench in `bakeRoad`, on both the first screen and the long backdrop
  - `WORKBENCH_MAP` in `art.js`
- **New art:**
  - the `hatch` gate
  - roof stacks
  - rock-face ledges
  - bridge planks (floor sprite)
  - the hanging ropes and the torn far third
  - cable buckets (floor sprite)
  - the winch house and chute
  - the stone landing and great door

  The night canyon backdrop must match `escape.js`'s outside painting (palette, moon, foundry, chimneys) and `BAY_DOOR`'s door. Reuse its colours, not its canvas: the road bakes its own long strip. Bake once. Only the ropes, steam, sparks and dust are stamped live.
- **New hazards** (`campaign.js`, local room, no prediction, like the other road hazards): `stacks`, `gusts`, `chute`.
- **Sound:** steam blast, wind gusts, rope creaks underfoot, the winch's grind. Reuse `steam`, `creak`, `hum` where they fit. Music: none on the roof, wind only, and the elegy's opening phrase at the anchor (mine).

## Tests (`campaign-test.mjs`)

- The Area 14 stop has `search`, and its road has `arena === WORKBENCH`.
- Every Workbench floor is in the road with the same x, y and w.
- `start` is the shutter spot, on the bench floor.
- The shared loops already hop every pair and run a bot through it. Make sure the bot handles the stacks and gusts, or give it its own run like Area 7.
- `node --check` on edited files. No playthroughs.

## Part 2: the entrance, "Suit Up" (`mechEntrance` in `entrance.js`)

Movie bars the whole way, `cineNow` only, K/Skip asks. It plays in full every time. The shot list is mine; the beats in **bold** are Adrian's.

| # | Shot | Time (ms, mine) | What happens |
| --- | --- | --- | --- |
| 1 | **The Drop** | 0–1800 | Inside the bay, quiet. The racks are lit, and the mech lies in parts around the docking cradle (x 300): legs on the floor, torso hung in chains, the dome on a stand. William, **in human form**, has his back to you, tightening a bolt, with Greg asleep on the bench. Then glass smashes in the high skylights. **You drop from the ceiling**, shards falling with you, past the gantry, and land in a crouch at x 640 (where the fight starts you). Dust, a shake, shards bouncing. |
| 2 | **"How?"** | 1800–5000 | Greg is up and growling. William turns, wrench in hand, and looks up at the broken skylight, then at you. **The surprise bubble.** You answer. (`readMs` for each bubble; stretch the shot to fit.) |
| 3 | **He accepts it** | 5000–7500 | A long breath. He sets the wrench down, wipes his goggles and pulls them on. **The accepting bubble.** He walks back to the cradle, and his thumb finds the remote. |
| 4 | **Lift** | 7500–8500 | The cradle's magnet hums and turns. **He rises off the floor**, boots dangling, arms out, coat and loose bolts drifting up around him. The bay's lamps dip, and the gantry's claw unlocks overhead. |
| 5 | **Suit Up** | 8500–16500 | **About 8 s, the claw fitting the mech onto him one part at a time.** Each part: the claw swings in from the racks, sets it, and it clamps on with a bang, sparks and a hiss of steam. The camera cuts closer on each one. Order (mine): **legs** (they take the weight, so he stops floating), **hips**, **torso** (plates close around him), **the core** (it lights gold), **back stacks** (first puff), **the clamp arm**, **the cannon arm** (it cycles, and a shell casing drops), **Greg's basket** (Greg leaps up into it). |
| 6 | **The Helmet** | 16500–18000 | **Last: the glass dome**, lowered over his head. It seals with a hiss, the eye-lamps light one, two, and the core flares. |
| 7 | **The Card** | 18000–19500 | The first heavy step toward you, stacks blasting. The card "Mech William" slams in. Then the `intro` face-off lines, then the fight. |

About 19.5 s before the face-off.

### Bubbles (mine, for Adrian to change)

- **Surprise**, William: "The door was locked." You: "I didn't use it."
- **Accepting**, William: "Then you've earned her. Greg. Wake her up."

### Art and parts

- **The mech's parts already draw separately** (`leg`, `chest`, `core`, `stacks`, `basket`, `farArm`, `dome`, `cannonSprite` in `mech.js`). Bake each part once as its own sprite and stamp it as the claw places it. Never bake the half-built mech per frame.
- **William in human form** comes from `stampHero` (see `person()` in `cage.js`). He needs a float pose (arms out, boots down) and the goggles going on.
- **The claw** hangs from the bay's gantry: a cable, a block and three steel fingers. It's new art, drawn in the cutscene.
- **One skylight in the bay's baked art** needs to be able to show broken. The film draws the break over it.
- **Sounds:** glass smash, landing thud, magnet hum (reuse the Magnet Core's), clamp bang, steam hiss, the dome's seal, the eye-lamps' click. The `mech1` music starts on the card.

### What it changes elsewhere

- **The tarp is gone.** `docs/mech-bay.md` and `docs/mech.md` still describe the tarp and "walk past it". They're stale on that point.
- **Adrian's `intro` lines** in `NAMED_FIGHTS` start with "You walked right past her." That no longer fits without the tarp. A suggestion (his call): drop that line, or change it to "You came in through my roof." The other three lines still fit.
- **The bay's floor at `MECH_SPOT`** stays baked empty (cradle, oil stain, slack cables). The film draws the parts around it.
