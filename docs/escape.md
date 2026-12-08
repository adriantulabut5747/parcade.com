# Building the Area 13 outro: "The Shutter"

**Built, Nov 7:**
- **The cutscene:** `site/escape.js`.
- **The room's `flee` step and the save rule:** `campaign.js`.
- **The page hooks and the skip:** `client.js`, `style.css`.
- **The shutter:** `WORK_SHUTTER` in `art.js`.
- **Sounds and the `elegy` cue:** `audio.js`.
- **Checks:** `campaign-test.mjs`.

The rest of this doc is the plan it was built from.

When you beat William in Area 13 he doesn't die and you don't absorb him: **he gets away.** This cutscene is how. Area 14 then starts in the same arena and you go looking for him (another session builds that, along with the tarp reveal and Mech William; see `docs/mech.md` and `docs/mech-bay.md`).

Read `CLAUDE.md` first. The Cutscenes, Look, Words, Keeping it fast and Testing rules all apply.

## What Adrian decided (Nov 7)

- **The escape is "The Shutter"** (he picked it out of three).
- **His line:** "Greg. Lights." (Adrian kept it).
- **It plays every time** Area 13 is won, first time and rematches. It's skippable, and the skip asks first (`#skip-ask`).
- **No absorb in Area 13.** William isn't unlocked, gets no medal and isn't struck from the list here. All of that moves to Area 14. Adrian is fine with his own save showing William locked again until Area 14 exists.
- **Area 14 picks up where this leaves off:** in the Workbench arena, where the fight was.
- **"It should be great and epic too" (Adrian).** It's the outro to the second-longest entrance in the game ("The Lights", about 25 s), so it should match it.

The shot list, timings, music and every detail below are mine, written for Adrian to read before the session starts. Build them as written, tune timings by eye, and tell him what changed.

## The bar

This is a film moment, not a banner:
- movie bars (`drawBars`) the whole way
- camera moves (`camera()`), held shots and one hard cut to outside
- sound carrying the dark part
- music that turns from fight to elegy

It **mirrors his entrance**: "The Lights" turned his workshop on bank by bank; this turns it off the same way. Use the same `BANK_TILES`/`BANK_LAMPS` idea in reverse, so players feel the echo.

Rules that still win:
- **Cutscene rules:**
  - Use only the `now` you're given (`cineNow`), so the skip prompt pauses it.
  - No canvas `filter` or `shadowBlur`.
  - No gradient creation per frame.
- **Painting:** bake the outside painting once, when the cutscene starts, and stamp anything that moves.
- **Look:** black and gold, navy night, no purple, no coloured glows, eyes-only faces.
- **Measure** with `browser-tests/perf.mjs`.

## The shot list (about 17 s)

Times are ms from the start of the escape. *Mine, tune by eye.*

| # | Shot | Time | What happens |
|---|---|---|---|
| 1 | **The Catch** | 0–2200 | His last life: he's falling toward the molten pit, **in slow motion**. Bars slide in, and the fight music drops out under a low drone. **Greg** launches off the bench edge, catches William's collar in his teeth at the lip, and strains, claws scraping sparks off the bench. He hauls him up onto the bench at `bodySpot`, with steam rising off William's boots. *This replaces the usual body arc out of the pit (`death`): William is alive.* |
| 2 | **One Knee** | 2200–4300 | The camera pushes in slowly. William on one knee, coughing, wiping his goggles on his sleeve. Greg stands in front of him, hackles up, growling at you. William looks up at you and says **"Greg. Lights."** (a bubble with full `readMs`; stretch the shot if it needs it). His thumb finds the remote on his belt; a tiny gold light blinks. |
| 3 | **Lights Out** | 4300–5800 | His entrance in reverse: the banks die one at a time, **right, roof, left** (`BANK_LAMPS` order backwards), each with a heavy breaker clunk and a small shake. The bench lamp goes last, with a fizzle. Then the pilot lights blink out one by one, like dominoes. |
| 4 | **In the Dark** | 5800–7900 | Almost pure black. What's left visible: **William's goggle glint, Greg's two eyes, the remote's gold light.** Sound carries it: a canister hisses (smoke), a chain rattles, a motor whines. **A slit of navy night appears low on the back wall behind the bench**: the shutter rolling up. Smoke pours through the light. In silhouette, William limps under with Greg slipping through ahead. |
| 5 | **The Chase** | 6900–7900 | Overlaps 4. **You** run for the gap. The cutscene draws you (`hero()` hook) sprinting across the bench, kicking through the smoke. *The player can't steer this; it's yours to animate.* |
| 6 | **The Slam** | 7900–8600 | The shutter crashes down **a step before you reach it**: a big shake, dust bursting from the frame, a spray of sparks along the bottom edge. You skid into it, hands flat on the steel. One beat of total silence. |
| 7 | **Outside** | 8600–13600 | A **hard cut** through 150 ms of black to the outside (screen space, `over()`). A wide night shot: navy sky, stars, a thin moon. Left: the workshop's rock face, the shutter now shut, a thread of smoke leaking from it. Across the canyon: **a rope bridge**, swaying. Right, carved into the far cliff: **the foundry**, huge, its chimneys breathing gold-orange and its **great door glowing gold at the seams.** William, a small silhouette, **limps across the bridge**, one hand on the rope, Greg trotting ahead. **Mid-bridge Greg stops and looks back; William stops too and looks back at the workshop**, at you, for a beat. Then on. The camera drifts slowly right with them. Wind, bridge creaks, a far-off clank from the foundry. |
| 8 | **The Door** | 13600–16200 | The foundry door's leaves **grind open**. Gold light floods out across the bridge's end and up the canyon walls, and William and Greg go black against it. They walk in. The door grinds shut and the light narrows to a seam. **A final boom** echoes down the canyon, and the chimneys flare once. |
| 9 | **Black** | 16200–17400 | Hold on the foundry for a breath, then fade to black. Then on to what's next (see "When it ends"). |

### Small things that make it

- **Shot 1:** the slow motion is the cutscene's own clock, drawn slow (the room is already frozen, with keys held at 0). Embers drift up past William in slow motion, and Greg's ears blow back.
- **Shot 2:** William's suit is singed (a baked damage variant of his sprite, a few scorch marks, `skin`-style). He's breathing hard: a slow shoulder rise. Greg's growl is a real sound.
- **Shot 3:** each bank dying throws its light cone off with a short flicker, like "The Lights" did with `lit()`. One lamp **swings** after it goes dark.
- **Shot 4:** the smoke is stamped puffs, lit only from the slit. Keep the black at the same `0.97` as his entrance, so it's the same dark.
- **Shot 6:** the shutter has a small barred window. In the shot after the slam, one beat of the outside's navy shows through it, a hint of the cut to come.
- **Shot 7:**
  - The bridge sways on a slow sine, and the planks under William's feet dip as he steps.
  - He limps on the left leg, and his shadow from the foundry light stretches back toward you.
  - A few sparks drift up from the canyon's molten river far below (the same pit as the Workbench, seen from above).
  - **Greg's look back is the emotional beat.** Give it a held moment.
- **Shot 8:** dust motes swirling in the flood of light. The door's grind is slow and heavy.

### The parts William and Greg need

- **William:**
  - kneel, cough, goggle-wipe, look up
  - thumb to the remote
  - limp-walk (side view and small silhouette)
  - the look back
- **Greg:**
  - the leap
  - the collar-bite strain
  - the growl stance
  - the trot
  - the look back

Use `stampHero` (see `person()` in `cage.js` for drawing a hero outside the fight) and `Fx.drawHound`. Bake anything new as sprite frames.

## Sound and music (synthesised in `audio.js`)

- **Shot 1:** the fight song cuts (`setSong('none')`) under a low string drone, with a heart-thump on Greg's catch.
- **Shots 3–6:**
  - breaker clunks
  - a fizzle
  - the canister hiss
  - the chain rattle
  - the shutter motor whine rising
  - **the slam as the loudest sound in the cutscene**
  - then true silence
- **Shot 7:** wind, rope creaks and soft steps on planks. Then **a new short cue**, an elegy: slow, noble, a Roman tournament after the games, not chiptune.
- **Shot 8:** the cue swells as the door opens and cuts dead on the boom.
- Reuse existing sounds where they fit (`gateslam`, `hum`, `steam`, `snuff`, `creak`, `growl`, `vaultopen`). Add new ones for the rest.

## The art it needs

- **The shutter, in the Workbench's baked art** (Adrian said yes, so it's there during the whole fight as a setup):
  - **Where:** on the back wall behind the bench, bottom at the bench top (y 420), about 56 wide and 66 tall, somewhere left of the toolboard (which spans about 400–480). Check it doesn't overlap `gearpile` (x 120).
  - **Exports:** `WORK_SHUTTER = { x, y, w, h }` from `art.js`.
  - **The design:** an iron roll-up with slats, a small barred window, and a chain and pulley at the side. Draw it in `workbenchArena` like `workDoor`.
- **The cutscene draws over it:** the shutter rolling up (its slats sliding into a drum at the top), the navy slit with smoke, and the slam.
- **The outside painting:** a new baked canvas at view size, made when the escape starts, never per frame. It needs the canyon, the sky with stars and moon, the workshop rock face with the shut shutter, the bridge's anchor posts, the foundry and its door, and the river far below. Stamp the moving parts on top: the bridge ropes and planks, William and Greg, smoke, the chimney flares, the door's light. **This foundry and door are what the map session's Mech Bay sits behind** (`BAY_DOOR` in `docs/mech-bay.md`: gold seam light, two riveted leaves). Match them.

## Wiring (where it goes)

### The room (`createFight` in `campaign.js`)

- Mark William's built fight (the `HANDLER` entry in `BUILT_FIGHTS`) with `flees: true`. Area 14 is a named stop, so it doesn't inherit it.
- In `bossDown`, keep the "out on the same step still counts" part. Then, if `stop.flees`, go to a new phase **`flee`** instead of `death`. Skip the `list`, `claim` and `absorb` phases entirely.
- During `flee`, hold your keys at 0. Add it to the `held` check next to `absorb` and `list`. The room keeps stepping, so you stay drawn.
- The snapshot already sends the fall point (`fx`, `fy`) and `bodySpot` (`x`, `y`) in `camp` once `from` is set, which is what shot 1 needs.

### The page (`client.js`)

- In `onCamp`, on `c.ph === 'flee'`:
  - hide the banner
  - set `run.entrance = createEscape(...)`
  - add the `cinema` class
- The draw loop already runs any `run.entrance`: `tick`, `camera`, `back`, `front`, `hero`, `over`, `bars`, `gone`. **Write `createEscape` with the same shape as `williamEntrance` in `entrance.js`.** Put it in `entrance.js` next to his entrance, or in its own `escape.js` if that's cleaner.
- **Players:** after `bossDown` the room's players are only you, so the escape draws William and Greg itself. You (shots 5–6) come through the `hero()` hook.
- **Skip:** entrances only listen for K during the face-off talk (`cageInput` needs `need() === 'talk'`). For the escape:
  - add a small check: K (and the touch skip button, like `#scene-skip` for the opening scene) calls `confirmSkip(() => run.entrance?.skip(cineNow(...)))`.
  - The skip jumps straight to the black of shot 9.
- **When it ends** (or is skipped), from black:
  1. `finish()` (saves the stop).
  2. `next = nextAfter(run.i)`.
  3. `next === null` (Area 14 not built yet) means `toMap()`.
  4. Otherwise, with fewer than 2 heroes unlocked, `startStop(next)`; else `toMap(next); trail.play()`, so you choose your hero again (Adrian: "yes you will choose again").
  
  Copy the `goal && run.road.drop` branch in `onCamp`, which does exactly this after black. No end panel and no "unlocked" text.

### The save (`campaign.js`)

- **`unlockedHeroes`:** skip fight stops with `flees` (`s.kind === 'fight' && !s.flees`).
- **`finishStop`:** for a `flees` stop, don't add to `fresh`, don't change `hero`, don't set a medal. Still move `done` on.
- **Medals are keyed by hero,** so once Area 14 is won, both William nodes on the trail show its medal. That's fine. Check `trail.js` (around the `save.medals[stop.hero]` lines) that Area 13's node doesn't show a struck or beaten William before 14 is won.
- **Old saves:** `loadSave` drops a William medal and unlock automatically, because `unlockedHeroes` no longer counts Area 13. Adrian is fine with that.

### No Worker deploy

This is campaign only and touches neither `PVP_MAPS` nor movement.

## Tests

`campaign-test.mjs`:
- Area 13's stop has `flees`.
- `finishStop` on it moves `done` on but doesn't unlock `HANDLER` or set a medal.
- `unlockedHeroes` past Area 13 doesn't include `HANDLER`.
- If the test can drive `createFight`: the boss's last life going makes the phase `flee`, not `death`, and your keys do nothing during it.

Then `node --check` on edited files, and `node sim-test.mjs` / `node campaign-test.mjs`. No playthroughs (CLAUDE.md).

## Settled with Adrian (Nov 7)

- The whole shot list above, as written.
- **The end is black only.** No banner, no title card.
- **The full 17 s on every win**, rematches too, with no short cut. It's skippable.
- **Until Area 14 is built**, it ends on the campaign map with Area 13 marked done.
- **On phones**, the same small Skip button the opening cutscene uses.
- **To be built in the planning session itself**, not a separate one.

## Other sessions working at the same time

The map (`docs/mech-bay.md`) and the mech (`docs/mech.md`) may be built in this same folder at the same time. Only make small edits to existing files, never rewrite a whole file, and don't touch their parts. This session owns Workbench art changes, the `flees` rule and the save changes.
