# Building map 11: The Mech Bay

The arena for Area 14, Mech William. This doc is only the **map**: the platforms, the baked art and the wiring. The mech itself is in `docs/mech.md`, being built in another session. The Area 13 escape, the search at the start of Area 14 and the tarp reveal are other sessions too. See "Who owns what" at the end.

Read `CLAUDE.md` first. Its Look, Arena and Testing rules all apply.

## The story around it (Adrian's picks, Nov 7)

1. **End of Area 13, "The Shutter".** William is beaten. He says "Greg. Lights.", the lights die, there's smoke, and a shutter on the Workbench's back wall slams. Outside: he limps across a rope bridge over the canyon with Greg, into a huge **foundry door glowing gold**. That door is the way into this bay.
2. **Area 14 opens in the Workbench**, where 13 ended. You search for him and walk **past something big under a tarp**.
3. **The trail ends in this bay.** It's empty: his bench, his tools set down, a cold coffee, Greg's empty bed. One heavy footstep behind you. The tarp stands up. It's William's mech, with William in the cockpit and Greg on the shoulder.
4. **The fight.** The mech is 2× a player, armoured, and stays on the middle ledges. Its big move against the map is **Furnace Floor**: the middle "pyramid" of ledges goes white-hot for 4 s and throws anyone touching it toward the pit, while the 4 rack shelves on the walls stay safe. The details are in `docs/mech.md`.

So the bay is part of the same foundry as the Workbench, but bigger and taller. It's where he builds the mech.

## Layout (Adrian confirmed, Nov 7)

```
            gantry cab
195                      ======
270  =====            ============            =====    <- high rack shelves (breathers)
345  =====         =====        =====         =====
420          =================================          <- bay floor, the mech's ground
     ^rack           ^chain steps ^                ^rack
     ~~~~~~~~~~~~~~~~ molten metal ~~~~~~~~~~~~~~~~~~
```

```js
{
  // Campaign only, William's mech bay (Area 14, Adrian picked the layout, Nov 7). One wide floor for the mech; tool racks up both walls
  // are your breathers; a gantry and its cab up top. `hot`: the pyramid that Furnace Floor burns, and the only ledges the mech stands on.
  name: 'The Mech Bay',
  spawn: [230, 730, 65, 895],
  platforms: [
    { x: 150, y: 420, w: 660, hot: true }, // the bay floor (150-810). bodySpot: 480,420
    { x: 20, y: 345, w: 90 },              // left rack, low shelf
    { x: 850, y: 345, w: 90 },             // right rack, low shelf
    { x: 20, y: 270, w: 90 },              // left rack, high shelf
    { x: 850, y: 270, w: 90 },             // right rack, high shelf
    { x: 300, y: 345, w: 90, hot: true },  // chain-hung step
    { x: 570, y: 345, w: 90, hot: true },  // chain-hung step
    { x: 360, y: 270, w: 240, hot: true }, // the gantry
    { x: 420, y: 195, w: 120, hot: true }, // the crane cab on top
  ],
}
```

- The rows are 420 / 345 / 270 / 195, 75 apart. A jump is about 88 and a double about 156, so every row can be reached from the one under it.
- There are 4 distinct rows, so `laserRows` gives the beam 4 rows to pick from.
- It's checked by hand against all 11 existing maps and isn't a copy. The `layout` check in sim-test compares only x, y and w, so the `hot` flags don't affect it.
- `bodySpot` (centre of the lowest row) lands on 480,420, the middle of the bay floor, where William climbs out for the absorb.
- **Down** never drops into the pit (no `free: true` anywhere).
- **The `hot` flags are part of the map**, so add them. The mech session reads them for Furnace Floor and for where the mech may stand. Nothing else in the game looks at them.

## Wiring checklist

Copy what map 10, The Workbench, does at each of these:

1. **`site/sim.js`**: append the entry to the end of `MAPS`, after The Workbench, so it gets index 11. Never insert before `PVP_MAPS`. **No Worker deploy needed**, since it's past `PVP_MAPS` and doesn't change movement.
2. **`site/campaign.js`**: add a constant next to `WORKBENCH`: `const MECH_BAY = MAPS.findIndex((m) => m.name === 'The Mech Bay');` and **export** it. The mech session puts `map: MECH_BAY` on the Area 14 stop; don't add the fight yourself.
3. **`site/art.js`**:
   - **Arena drawing:** add `else if (map === 11) mechBayArena(g, view, r, left, top, wide, tall, platforms);` in `bakeArena` next to `map === 10`. Write `mechBayArena` after `workbenchArena`. Reuse `workshopBackdrop`, `chain`, `catwalk`, `IRON`, `BRASS`, `fadeV` and `outlined`, so it's clearly the same foundry.
   - **Hazard look:** append a `THEMES` entry at index 11, a copy of the Workbench's molten metal (`HAZARD_THUMB` follows from it).
   - **Glowing ledges:** export a way to get the **glowing versions of the `hot` ledges**, e.g. `bakeHotLedges(view, q)`, returning one canvas the size of the arena bake. It holds only the 5 hot ledges, white-hot (white-gold tops, orange sides, dark-red edges), so Furnace Floor can fade it in over the arena with `globalAlpha` and never draws gradients per frame.
   - **Exported spots:** `BAY_DOOR = { x, y, w, h }` (the gold foundry door) and `MECH_SPOT = { x, y }` (the empty floor spot where the tarp stands, about x 300 on the floor: you come in from the left, walk past it to his bench on the right, and it rises behind you).
4. **`site/fx.js`**: append a `MAP_LOOK` entry at index 11, a copy of the Workbench's (iron grit, molten splash).
5. **Tests**:
   - `sim-test.mjs`: change `assert.equal(MAPS.length, 11)` to 12. The other map checks (spawns over floors, every platform reachable, clears the hazard, Down safety, unique layout) loop over every map and should pass as is. Add one check: the Mech Bay's `hot` ledges are exactly the floor, the two chain steps, the gantry and the cab, and no rack shelf is `hot`.
   - `campaign-test.mjs`: add `assert.equal(MAPS[MECH_BAY].name, 'The Mech Bay')`. The Area 14 stop check belongs to the mech session.
   - Run `node --check` on edited files, then `node sim-test.mjs` and `node campaign-test.mjs`. Nothing else, per CLAUDE.md.
6. **To look at it** before the fight exists: there's no URL for picking a map, and the map tab only shows the first `PVP_MAPS`. Ask Adrian how he wants to preview it. Don't add a debug route without asking.

## Art notes

- **Look:** quiet black and gold, iron and brass, warm work lights. No purple, no coloured glows. Night outside is navy.
- **Background, back to front:**
  - The foundry hall, taller than the Workbench, with roof girders.
  - The big foundry door on the left, at the floor's left end (Adrian, Nov 7; it was "right wall" before): riveted, two leaves, gold seam light.
  - The mech's blueprint pinned up big. The Area 12 house already has `blueprint(g, x, y, w, h, r, true)`, which draws the mech plan, so reuse it.
  - Hanging chains and hooks.
  - William's bench on the right floor: tools set down mid-job, a mug, Greg's bed (a flat cushion with a bowl).
- **The racks:** the 4 shelves are tool racks bolted up both walls, iron uprights with tools hanging on them. They should read as a different material from the pyramid (wood-and-iron racks against riveted steel plate), so players learn "racks are safe" by looking.
- **The pyramid:** the floor, steps, gantry and cab are **riveted steel plate**, the stuff that can heat up. A few dull heat-scorch marks on them hint at what's coming.
- **The empty mech spot (`MECH_SPOT`):** bake it **empty**, because the reveal draws the tarp and the mech. Put down a docking frame (two low clamp arms), a big oil stain, and cables lying slack across the floor to where the mech was plugged in. The mech plants its feet here for Furnace Floor.
- **Wider screens** show more of the hall at the sides. The platforms never move.
- **Speed:** everything is baked once in `bakeArena` (and `bakeHotLedges`). No per-frame drawing in the map. If you add anything that moves (a flickering lamp, sparks), measure it with `browser-tests/perf.mjs`.

## The bar: the stage for the most legendary boss fight (Adrian)

Adrian, Nov 7: "this is the most legendary boss fight and I want users to experience the best one. Go crazy on designing. Add animation, add effects, add everything."

So this is the most detailed arena in the game. Spend the detail budget here. The list below is **approved by Adrian, so build all of it**. If you think of more in the same spirit, add it and tell him. Don't stop to ask about polish.

Two things still win:
- **CLAUDE.md's look:** black and gold, no purple, no coloured glows, night skies navy.
- **CLAUDE.md's speed rules:**
  - the static picture is baked once
  - anything alive is stamped sprites
  - no gradient creation per frame
  - no canvas `filter`/`shadowBlur`
  - particles capped (fewer on `low` quality)
  - measure with `browser-tests/perf.mjs`

  Phones must stay smooth.

### Baked (the still picture, as rich as you like)

- **The hall:**
  - Tall girders and roof trusses fading up into the dark, rivet lines on every beam.
  - A high row of grimy skylights with navy night beyond them.
  - Light cones from the work lamps lying across the back wall, baked in.
- **The foundry door:**
  - Huge, two riveted leaves with a wheel lock.
  - Gold light leaking from every seam, and a dent where William shouldered through it.
  - Greg's paw prints in the dust in front of it.
- **The mech's birthplace:**
  - The docking cradle and its clamp arms.
  - Slack cables and hoses, and a big oil stain.
  - Chalk marks and measurements on the floor.
  - A rolling tool chest left open.
  - A welding mask on a hook.
  - Spare plates stacked against the wall, the same plates the mech wears.
- **William's bench:**
  - The blueprint pinned up big (`blueprint(..., true)`).
  - A cold mug, a half-eaten sandwich, a calendar with nights crossed off ("six years of nights").
  - Greg's bed and bowl, his name painted on the bowl.
  - A photo pinned up: a small framed shape, no faces needed.
- **The racks:**
  - Wood and iron, hung with real tools (wrenches, saws, coils of chain), so they clearly aren't the steel the mech heats.
- **The pyramid:**
  - Riveted steel plate with tread patterns.
  - Old heat-scorch rings, which hint at Furnace Floor.
  - Hazard chevrons on the gantry edges.
  - The cab with a small lit window.
- **Under the floor:**
  - The trestles go down into the molten metal.
  - The pit's surface is whiter and hotter than the Workbench's (its `THEMES` entry).
  - Slag crust drifting on it.

### Alive (stamped, cheap, always running)

- **The pit:**
  - sparks and embers drifting up from the molten metal
  - now and then a bubble bursting with a spit of sparks
- **The air:**
  - dust motes turning slowly in the lamp light cones
- **Moving decor** (the platforms never move, only the decor does):
  - chains and an empty crane hook swaying gently in the back
- **Lights:**
  - one work lamp that flickers now and then
  - the gold seam light at the foundry door breathing faintly
  - the cab window glowing
- **Steam:**
  - a slow wisp from a vent in the wall
- **Paper:**
  - the blueprint's loose corner lifting in the draught

### Reacting to the fight (export these for the mech session to call)

**Built (Nov 7, Adrian's pick):** the map draws its whole live layer itself from `drawLavaBack` / `drawLavaFront` (theme flag `bay`), so the bay is alive with or without the mech. The mech session only calls, from `art.js`:
- `bayKick('slam' | 'stage' | 'ko', now, x)`: `now` is the draw clock (`performance.now()`), `x` only matters for `'ko'` (where she went into the pit).
- `setBayHeat(h)`: 0 to 1 through Furnace Floor (warning ramps up, burn 1, cool-down back to 0). It drives everything below except the glowing ledges, which the mech session fades in itself from `bakeHotLedges(view, q)`.
- `setArtMap` resets both.

There is no `drawBayLive`. The door is on the **left** (Adrian, Nov 7): `BAY_DOOR = { x: 196, y: 420, w: 72, h: 128 }` (x is its middle, y its foot), `MECH_SPOT = { x: 300, y: 420 }`. Preview: `?bots=1&level=easy&map=11` (Practice on any map).

What each hook does:
- **`slam`:** dust and grit falls from the girders, the hanging chains and hook swing harder, and the lamps sway and flicker.
- **Stage change:** every lamp flickers out for a beat and comes back.
- **`heat`** (0–1, Furnace Floor):
  - the pit brightens
  - embers stream up over the pyramid
  - the tools on the racks rattle on their hooks
  - the cab window goes orange
  - heat shimmer as stamped wavy strips
- **The knockout:** a big splash surge across the pit, and a steam column the mech session layers its film over.

## Who owns what (five sessions at once)

| Session | Builds | Files it mostly touches |
| --- | --- | --- |
| **Map (this doc)** | Map 11 platforms with `hot` flags, baked art, the live layer and its hooks (`drawBayLive`, `bayKick`), `bakeHotLedges`, `THEMES`/`MAP_LOOK`, `BAY_DOOR`, `MECH_SPOT` | `sim.js` (one `MAPS` entry), `art.js`, `fx.js`, `campaign.js` (one const) |
| Mech (`docs/mech.md`) | The mech: look, armour, stages, attacks, Furnace Floor's rule, brain, HUD bar, lines, knockout | `sim.js`, `campaign.js`, `bot.js`, `heroes.js`, `fx.js`, `audio.js`, `client.js` |
| Escape | End of Area 13: "Greg. Lights.", lights out, shutter, the bridge shot. William no longer unlocks in 13 | `campaign.js` fight room, `client.js`, `entrance.js`, Workbench art (adds the shutter) |
| Search | Start of Area 14: from the Workbench to the bay, the trail, walking past the tarp | `campaign.js` (road), `art.js` (road art) |
| Reveal | The tarp entrance in the bay | `entrance.js` |

Everyone edits `sim.js`, `art.js` and `campaign.js` at once, so keep your changes **additive**: append to arrays, add new functions, and don't reformat or move code you didn't write. Adrian merges the sessions' work himself.
