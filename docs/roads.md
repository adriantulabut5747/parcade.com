# Making a road that starts in the boss's arena

Every road after a boss fight opens inside that boss's arena, so the fight and the road feel like one place (Adrian's rule since Nov 5). You stand where you absorbed the boss. The floors, the backdrop and the camera are the fight's own. You leave through a gate that rose out of the floor at the end of the fight.

Built this way so far:

| Area | Road | After | Arena (`MAPS`) | Exit gate |
| --- | --- | --- | --- | --- |
| 3 | Ken's Village | Ken (Area 2) | The Broken Ridge, `RIDGE` | `stone` on the right ledge, 845,420 |
| 5 | Emman's Camp | Emman (Area 4) | Hunter's Hollow, `HOLLOW` | `wood` on the right ledge, 820,420 |
| 7 | The Sunken Steps | Bourbon (Area 6) | Bourbon's Grove, `GROVE` | `moss` on the right ledge, 860,270 |
| 9 (not built) | after Rods | Rods (Area 8) | Rods' Grotto, `GROTTO` | `cave` on the right shelf, 880,270 (`exit` on the fight for now) |

Copy whichever of these is closest. All the code is in `site/campaign.js` (the road) and `site/art.js` (how it looks).

## 1. Put the road in the right slot

`buildStops` hands out `ROADS` in order to the `road(...)` stops in `REGIONS` after Area 1, so `ROADS[n]` is the (n+2)th road on the trail. Roads can follow roads (Area 9 then 10) and fights can follow fights. Append the new road at the end of `ROADS`. Never reorder `ROADS` or `REGIONS` without telling Adrian, because both decide which road follows which boss.

The fight before it must already be in `BUILT_FIGHTS` with its `map`. That map is the arena the road starts in.

## 2. The fields that make it start in the arena

```js
{
  name: 'Road Name',
  map: GROVE,            // the hazard and water theme while you're on the road
  arena: GROVE,          // the fight's map index: turns on everything below
  exit: { x: 860, y: 420, gate: 'moss' }, // where the gate rises in the fight, and which gate
  start: { x: 480, y: 420 },              // must equal bodySpot(MAPS[GROVE].platforms)
  platforms: [
    // The arena's own floors, every one, exactly as in the fight.
    ...MAPS[GROVE].platforms.map((p, n) => ({ ...p, ledge: true, off: n !== 0 && n !== 2 })),
    // Then the road's own floors, starting just past the arena's right edge.
  ],
  props: [{ k: 'mossgate', x: 860, y: 420 }, ...], // the same gate, standing where it rose
  ...
}
```

- **`arena`**: set it to the boss's map index. It makes `bakeRoad` paint the fight's backdrop on the first screen (same seed, same framing) and fade it into the long road picture. It also makes `roadCamera` start centred the way the fight's camera was, then ease to the usual road spot by x 900 (`ARENA_OUT`).
- **`start`**: use `bodySpot(platforms)` of the arena. That's the middle of the lowest row, where the boss's body landed and you absorbed it. Hard-code the result and let the test check it.
- **Arena floors**: spread all of `MAPS[arena].platforms` with `ledge: true`, so they're drawn the way the fight draws them (`ledgeSprite`). Mark every floor that isn't on the way out as `off: true`. Off floors can still be stood on, but the hop checks skip them. Keep the route floors, usually the middle floor plus the floors climbing to the exit ledge. Never move or resize an arena floor: the test compares every one with the fight.
- **`exit`**: a point on a floor you can reach on the arena's right side. `gate` is one of `stone`, `wood`, `moss`, `hook` or `cave` (`gateOf` in `art.js`). A fight with no road after it yet can carry its own `exit`. Pick the gate that belongs to the boss whose arena this is (his land), not the next boss's.
- **The gate prop**: put a prop at exactly `exit.x, exit.y` that draws the same gate: `stones` for stone, `woodgate` for wood, `mossgate` for moss. In the fight, `client.js` raises `STOPS[i + 1].road.exit` out of the floor during the absorb (`drawArenaExit`). The road then opens with that gate already standing in the same spot. That's the seam that makes it feel connected.
- **The first road floor**: start it a normal hop past the arena's last route floor (gap about 90, rows 75 apart). The test hops every pair.

## 3. A new arena needs these too

Only the first time a map is used as an arena (Ridge, Hollow and Grove already have them):

1. **`ledgeSprite(pl, map)`** in `art.js`: add a branch that draws that map's floor exactly as `bakeArena` does (rock ledges for the Ridge, plank decks for the Hollow, `slabPlatform` for the Grove).
2. **`bakeRoad`**: add the map to both choices, the long backdrop and the first screen's picture. The first screen uses `seeded(4217 + map * 991)`, the same seed as `bakeArena`, so it matches the fight.
3. **`gateOf`**, if the land needs its own gate: draw a `...GateSprite`, add it to `gateOf`, and add a prop for it in `PROPS` (its 3rd element is the sprite function).
4. **Scenery that stands in the arena** (the Ridge's cliff walls): draw it as a world sprite in `drawRoad`, limited to the first ~2000 px, because you walk past it rather than it sliding behind you.
5. A map constant next to `HOLLOW_MAP`, `GROVE_MAP`, `RIDGE_MAP` in `art.js`. These must match the `MAPS` order in `sim.js`.

## 4. The road's own stretch

- **Into the next boss's land**: `jungle`, `woods` or `river` (`{ from, to }`) fades the backdrop into the next land's picture over that stretch. `gate` is the goal gate at the far end, the next boss's mark. `mossFrom` / `docksFrom` / `rockTo` / `slabs` pick how floors past an x are drawn (`floorSprite`).
- **The hero's life**: `story` lines at x, in order, short and dry. They're about the boss you just beat, and the first one crosses their name off the list. `events` are lines that answer what you did.
- **Built around the skill you just took**: Ken's net stops logs and lookouts, Emman's traps catch guards, Bourbon's wall is a step up (`climb` floors) and breaks boulders. Hazards: `logs`, `rollers`, `foes` (at most 3), `babies`, `traps`, `checks` (flags).
- **Rows**: 420, 345, 270, 195, 120. One jump reaches a row 75 up; a double jump reaches 156.

## 5. Tests (`node campaign-test.mjs`)

Add a block like Area 3's, 5's or 7's:

- `STOPS[k].road === road`, `STOPS[k].as` is the boss you just beat, and `road.arena === STOPS[k - 1].map`.
- `road.start` deep-equals `bodySpot(MAPS[arena].platforms)`.
- Every arena floor is in `road.platforms` with the same x, y and w.
- The gate prop sits exactly at `exit`, and `exit` stands on a floor that isn't `off`.
- Update the "later stops wait" and `canPlay` checks at the top, so the new area is open and the next one is locked.

The shared loops already check every hop, every prop and flag on a floor, the story order, and a whole run by a bot. A road that's meant to need the skill marks those floors `climb` and gets its own bot run, like Area 7.

## 6. Look at it

Serve `site/` on 8766, open `?campaign=1`, and run `__arena.startStop(i)` for the road. Then screenshot:

- the first screen, which should look like the end of the fight;
- the walk past the exit;
- the fade into the next land;
- the goal.

Also play the fight before it to the absorb and watch the gate rise. Shoot at 1280×720 and at a phone landscape size (844×390).

## 7. Write it down

Add a line to `CLAUDE.md` saying what's Adrian's call and what's yours (names, lines, numbers), and what nobody has played or seen on a phone yet.
