# Area 18 redo: the build plan (approved Dec 5)

**Dec 7 (Adrian): a new start, built.** After the Workbench you go left into a store bay: a trolley you push (J holds, A/D walk it, J
lets go) under a high vent, the only way out, the yellow arrow on it the whole time; J at the vent climbs in (ventin.js). What comes
after the vent is still to talk about; for now Mech William follows. This replaces "the Foundry Hall" stretch below; the rest waits.

**Dec 7, later (Adrian's picks):** the vent is a played crawl (ductrun.js, built) that breaks loose and drops you into **the Drive
Room** (driveroom.js): the steam engine room under his hall, gears, belts, cut cables, a flywheel and a beam engine, all moving, lit by
the boiler's fire. **It replaces the Press Hall (place 2)** and the second vent in place 3; the order is now store bay, duct, Drive Room
(a parkour road on the moving machines, next pass), Torn Balcony, Hangar, Down to the Bay. Its loot: coins on a dead-end gear.

**Dec 8, later (Adrian: the peek and "the whole vent formation" too like Area 2's; he loves the slide):** no vent and no crawl. The
store bay's high opening is a **coal door** (its flap falls in), and the way down is a **coal chute**: one long ride on your boots out of
the Drive Room's end wall, high over the whole room, then the break, the flip and the landing as before. The slab, the grate and the
cam shaft are gone; the room is open to its roof end to end. Details in docs/campaign.md "Area 18: the coal chute".

**Dec 8 (Adrian):** the Drive Room has **no soldiers**, the machines only. Its route is being picked from three drawn options (A down the
pit and up a paternoster, out the roof; B up the flywheel and beam, back left on the shaft, down the gears, out low; C the runaway engine,
fetch the stop valve's wheel): https://claude.ai/artifact/T35FMycgbLSrXiXQqQCFkc (the routes and their pieces are mine).
**Dec 8, later (Adrian):** route B was built and rejected (no standing on gears; he wants hands-on rooms like the trolley). **The Crane**
is built instead as the store bay's part 1 (campaign.js `DRIVE_ROAD`). Dec 8, latest, his layout: land on the deck with two castings,
jump the gap to the control platform, work the overhead crane from its pendant, stack the castings by the exit ledge on the coal floor,
climb out the loading door far right. Dec 8, last (his): one crate and two control platforms: hang the crate in mid-gap, jump across on
it, take the crane again from platform B, the same over the last gap to the door; then Mech William until the Torn Balcony is built. Details in docs/campaign.md "the Drive Room's road, The Crane".

**Dec 9 (Adrian): the Hangar comes straight after the Sorting Line.** The Torn Balcony is dropped. No hatch exit and no drop
entrance: the two are joined. His pick of three ways (A torn wall, B up the crate feed, C a jammed shutter): **A, the torn wall**. The
night's fight punched a riveted plate through the Sorting Line's end wall; you climb over it and walk out onto the Hangar's low floor,
with camera, light and music carried straight through. Layout: **A, the crane tower** (the Dec 5 plan below: in low on the left, up the
fuel gantry to the crane tower, hard back left along the high gantry, down through the broken floor). Mine: the three connections, the
plate's look.
**Dec 9, later (Adrian):** holes in the low floor so it reads as an arena (falls back to the flag), one flag only, the cracked deck a hole;
no drop exit: the tool loft raised so only a jump off the high gantry reaches it (in sight of Parker's locked fight camera), an elevator
door there to the boss fight (his to build; for now the loft ends the road). Details in docs/campaign.md.
**Dec 9, latest (Adrian: "that doesn't look like an arena at all"):** rebuilt as an arena, his pick A "Hung freight" of three: a main floor
between a big drop either side, two holes, the floors over it loads the crane left hanging, the crane's bridge across the top to the tower
outside the mouth, the loft a jump off the bridge's end. docs/campaign.md has the numbers.

Adrian approved this plan on Dec 5. **Nothing is built yet.** Build it room by room, one stretch per pass: show it, `/rate` it, then do the next.
Visual plan, with the route map and a still for each place: https://claude.ai/artifact/FJq21F2nqZ5MMSgmy8uuyh
Dated notes are in docs/campaign.md, "Area 18 redo planned (Dec 5)".

## What it replaces

Area 18 is the road stop between William's fight (Area 17, the Workbench) and Mech William (Area 19):
`road(SNIPER, { own: true })` in `REGIONS`, data `SEARCH_ROAD` in campaign.js (~line 2152), art in art.js ("Area 14's road, 'The Search'",
~line 17628), old notes in docs/search.md. **Adrian: a full redo, nothing kept** (no work roofs, steam vents that throw you, tin, belts,
broken bridge, wind, ore buckets, foundry roof or skylight). Things that stay:
- It starts on the Workbench where William ran (the shutter, x 425, after "The Shutter", escape.js).
- It ends with a fall into the Mech bay, so "Suit Up" (entrance.js `mechEntrance`) still opens mid-fall. Keep `drop` / `dropShake`
  or the same black-then-`startStop` hand-off.
- Your own gear (`own`), road cooldowns.
- The summit over the night cloud sea (`SUMMIT_THEME`, a fall is a mist fall).

## The idea

You follow William through his works. Someone got there first: tonight **Parker killed a Parcademy number** in William's hangar
(Chapter 2's boss: number and power undecided; Adrian's idea, a rider of a **metal, mechanical dragon**). You never see the fight or
anyone in it, only what it left: torn walls, scorch, hot wreckage, a broken floor. **The wreckage never reads as a dragon** (no head, wing
outline, scales, claws or teeth): riveted plate with a glowing torn edge, a jointed strut bent at the knuckle, a snapped drive chain, a
ribbed cowling panel, a burnt-out furnace drum.

## Foes

Parcademy soldiers like Area 13's (soldier body, raid.js). About 12 in all, at most 3 at once, each with a drop or the pit behind him
(docs/campaign.md "foes need a drop"). Flags are always safe (none within 720 level with a flag, grace after respawn).

## The five places (~9,000)

The path is never a plain run left to right. **No climbing in the vents** (Adrian).

| # | Place | Length | Path | Contents |
|---|---|---|---|---|
| 1 | **Foundry Hall** | 1.5k | Starts on the Workbench, goes **left** across the floors, out **low through a door on the left wall** | **Adrian: looks like Area 17**: the same foundry style, size and light (brick, iron columns, night windows, runway beam and trolley, the grinder bed (Dec 6, was a molten pit)), played as a normal road, **not** a lock-in fight. 2 soldiers, the pit behind them. No loot (the familiar room) |
| 2 | **Press Hall** | 1.8k | Down from the hall, **left** under the hammers, then the **hook chain carries you back right** (the first U-turn) | Steam drop hammers, each slamming on its own beat; cross under them in time. An overhead hook chain over a quench pit: let go early and you land on the catwalk ambush. 3 soldiers (one on a catwalk). **Loot:** the foreman's locker behind the first hammer (coins). Sits **higher** than the balcony |
| 3 | **The Vents, then the Torn Balcony** | 1.6k | Vents: **short, down and across only** (Adrian): in at the top of the press hall's far wall, along a duct with a fan pushing you, **one drop** down a shaft, along again, **out low** onto the balcony. Then **right** along the balcony | Ducts drawn thin (`DUCT_DZ`). Two grates in the lower duct's floor; one drops you into a **sealed drafting office with a chest** (clothes or coins: open), whose door lets out onto the same balcony (no climbing back). Balcony: **the view**: the cloud sea just below (not too high), peaks across the valley, a thin dawn band. Torn away mid-span (the first damage: scorch, a plate wedged in the rock, embers), crossed by a bent crane jib. 2 soldiers on the far landing |
| 4 | **The Hangar: Chapter 2's arena** | 2.4k | In **low on the left**, up the gantry to the crane tower, **hard back left** along the high gantry, **down through the broken floor** | William's machine hangar cut into the cliff, open on one side to the clouds. **Adrian: not an arena look**: like the Workbench, a working place that only reads as a fight floor once someone fights in it. A loading runway out over the drop, a crane tower, a fuel gantry, iron floors around a pit. Lay the floors out as a real fight map so Chapter 2 can add his fight **without moving a floor**. Tonight: scorched and cut floors, a gouged pit edge, smoke, the wreckage kit scattered and glowing, one floor broken clean through. A still moment on entry (line or silence: open). **Side quest hatch** (J) on the back wall. Chest at the runway's end past the last soldier (coins). 3 soldiers |
| 5 | **Down to the Bay** | 1.7k | Down through the broken floor, **right** under the hangar, round the rock, then the final drop | The damage carries on: a wall torn open onto bare rock, a burst steam pipe roaring across the way, a snapped chain hanging. A hole with the Mech bay's orange light below: the fall into "Suit Up". Last flag before the drop. 1-2 soldiers |

Flags (5): end of the Foundry Hall, after the hook chain, on the balcony, the hangar's entrance, under the hangar.

## Side quest 2

J at the hangar's back-wall hatch, shown as a second branch on the trail (like Area 11's hidden cave: `HIDDEN_ROAD`, a road's `then`,
the trail.js spur; a side stop outside `STOPS`' order, so no save bump). Adrian's rule (Nov 26): side quests give only a gun or a
cosmetic. **Not picked yet:**
- **A. The Scrapyard** (my pick): down a chute into William's junk pile of failed machine parts. Parkour over rusted heaps, an old press
  that still slams, a crane grab that swings. No dragon shapes. Prize: a cosmetic.
- B. The Rookery: up the peak above the hangar to where the machine was kept, a climb up a windy spire. Prize: a cosmetic.
- C. The Fire Range: his test tunnel, timed flame jets and moving targets. Prize: the second new handgun.

## Decided Dec 6 (Adrian)

- Side quest: **A, the Scrapyard.**
- The hangar's entry: **silence** (a held beat on the wreck and smoke, no words).
- The Foundry Hall's pit: **a grinder bed like Area 17's** since Dec 6 (no molten iron). A fall is a lost life; no blood take
  (that's his fight only).
- Order: **Area 17's outro "The Shutter" is reworked first**, then Area 18 starts from wherever it leaves you.

## Still open (ask Adrian)

0. **The start (Dec 6):** Area 17's outro "Lights Out" sends William off the right on the crane walkway; you don't follow him there.
   Adrian, Dec 6: **the Workbench's lights never come back, Area 18 included**: the Foundry Hall is played dark (workbench.js
   `setBenchDark(1)` after startStop, which sets 0), the night sky the light, plus "some lights on the left area, which is our exit"
   (workbench.js `EXIT_LAMPS`, by the shutter at x 395 and on the left wall). So the road still goes left to the exit; still open:
   whether the way out is the shutter itself or the low door on the left wall the plan has.

1. Lantern Row's lights far off in the balcony view, as a teaser for Area 20?
2. The office chest: clothes (a William piece, his name for it) or coins? The Scrapyard gives a cosmetic, so coins is better.
3. The hangar still climbs (gantry, crane tower): fine, or flatten it too?
4. The rider: number and power later.

## When building

- Read docs/2.5d.md, docs/art-upgrade.md, docs/files.md first. Floors are 2.5D. Rooms use bars and fit between them (War Room measure).
  The camera is `roadCam` / `holdY`. Area art is flat painted, War Room light.
- The Foundry Hall can reuse workbench.js's look and pieces (`setArenaBake` / art.js `workHallSprite` still draw the old hall at the
  start today).
- Story: add a ledger row in docs/story.md "Two chapters" on build: "Area 18: William's hangar wrecked, the rider dead, its floor
  broken through: Parker's." Never show, name or hint Number One.
- Credit in docs/campaign.md: Adrian's calls (above, marked "Adrian") vs mine (everything else: layout, counts, loot spots, the wreckage
  kit, the hangar's pieces, falling through its floor, the side quest options).
- After rules or layout change: `node sim-test.mjs`, `node campaign-test.mjs`. After each place's art: stills and `/rate`.
