# The Long Bay: Mech William's fight rebuilt (Dec 7, plan, not built)

Layout mockup to scale: https://claude.ai/artifact/6mu6VjGLbLR64mRvR4qb3m

**Adrian, Dec 7:** redo Mech William's area and kit; the most epic boss fight; big, the camera follows you (the first fight that does).
He turned down "The Stack" (three floors up a blast furnace): **keep the current bay, make it longer, no more height; his robot bigger.**
Everything else below is mine, unseen, until he says.

## Layout (world units; rows 420/345/270/195 as now; 2,400 wide; the molten pit under it)

| Piece | x | y | Hot |
|---|---|---|---|
| bay floor | 180-2220 | 420 | yes |
| left rack | 30-130 | 345, 270 | no |
| right rack | 2280-2380 / 2290-2370 | 345 / 270 | no |
| chain step | 380-480 | 345 | yes |
| west gantry | 520-790 | 270 | yes |
| chain step | 900-980 | 345 | yes |
| cab | 1080-1220 | 195 | yes |
| tool tower | 1290-1370 / 1310-1400 | 345 / 270 | no (Furnace Floor's refuge mid-bay) |
| east gantry | 1500-1820 | 270 | yes |
| chain steps | 1700-1780, 1960-2070 | 345 | yes |

No two pieces alike in width or gap; the cab is off centre.

## His size: 3x you (Adrian, Dec 7)

72 x 108: his head level with the chain steps; he still hops up onto hot pieces.

## Every ledge is something of his (Adrian, Dec 7: creative, not random platforms; the things are mine)

West: **Two**, his second mech half built, a skeleton in its scaffold (his last line "Should've... built two" stands there all fight):
the west gantry is its scaffold deck, the chain step its spare foot on chains; the hung boiler (900) a spare boiler core on chains.
Middle: the crane cab on the overhead crane; the tool tower is parts crates with Greg's bed on top (wood: never burns). East: the welding
loft (steel mesh deck, bench, hoses), gas bottles in a cradle under it (1700), a spare giant clamp hand on a stand, palm up (1960).
Racks: tools on the left, the shutter's on the right. Iron burns in Furnace Floor, wood and racks never do.

## Kit

Kept and scaled: arm cannon, Ground Slam (wave the whole floor), Core Beam (the bay's length, sweeps in stage 3), Magnet Core (drags you
down the bay, then the Slam), Greg's turrets, Furnace Floor (stage 2). New: **The Charge** (he runs the bay's length; get onto a ledge).
Cut: Gear Toss (open). Armour and stages as docs/mech.md (Adrian's).

## Camera

Follows you along the bay (no vertical move); pulls back to fit him in, to about 0.8x; a marker on the screen's edge points at him when
he's off it; leans toward him on a wind-up. Spring moves only.

## Code it needs

sim.js: the Mech Bay's platforms replaced (it's past `PVP_MAPS`: no Worker deploy) and a map `box` width for the out-of-bounds check in
place of `W`; the mech's body size by a number, not the giant's 2x. campaign.js: the stop's `start`, `spot`, `mechKit` (the Charge,
landing rules for 4x), `TOWN_ROAD`'s start (it copies the bay's platforms). client.js: a fight camera in the chain, the arena baked as a
world, the edge marker. art.js `mechBayArena` and `bakeHotLedges` redrawn at 2,400. mech.js: frames at the new size. Tests: sim-test
(box, size, hot list), campaign-test.

## Adrian's answers (Dec 7) and what's built

His calls: 3x size; the kit he picked: The Charge, Steam Vent, Stack Mortar (he plants, can't move or shoot, disc only, 3-5 shells),
rockets (he plants, four go up one by one, each locks on where you are the moment it locks, keep moving); a minigun arm and a grinder disc
arm (near him means a push, the biggest there is, never instant: it spins up first); every old move kept and revamped; destructible
pieces broken by his strong moves (wood cracks then drops, chains snap, nothing comes back), the bay floor permanent with a dent where a
blast lands; Greg out of the mech, hiding and watching, then to William at the knockout, crawling and howling at the absorb, and
following you later at the lift (not built); what he does to your gear: Shade's cloak 2.5 s then a scanner mast's red light finds you,
Rods' hook caught and you're pulled to him, Ken's net torn off in half a second, Emman's trap crushed, Bourbon's wall gone in one of his
blasts with an epic break. Mine: every number, look, line and sound below; Juno's grenades swatted back by the disc (same idea).

Built (sim.js, campaign.js `mechKit`/`bayFloors`, mechbody.js, mechfx.js, longbay.js, mech.js, client.js `bayCam`): all of the above but
the follow. Stage 1: Charge, Mortar, Slam, Beam, Full Spin; stage 2 adds Rockets, Magnet then Vent, Vent, Furnace Floor; stage 3 the
beam sweeps; always the disc, minigun bursts and turrets from a back hatch; his last life Two wakes (its arm sweeps the scaffold deck,
its chest cannon fires once along the floor). Lines in the stop's `lines`, mine but the first six. He stands only on the bay floor
(`big`). Dev `?campaign=1&mech=1&tp=x,y`.

Not done: "Suit Up" still shows the old body and Greg on the shoulder (reshoot, with the way in from Area 18's duct, another session's);
the art is rated about 7 (below); Greg's howl uses his bark frames (no howl pose yet); the follow at the lift.

/rate (Dec 7, first round, from stills): texture 7.5, 3D 7, shape 7.5, joins 7, light 7, fits 8: about 7. Flaws: the hall reads dim
and grey, the floor tops aren't the brightest line; the window band and columns repeat evenly; plank poles are spindly and meet floors on
a line; the back wall is one flat plate; Two's alcove barely reads; the mech's legs read as a jumble at fight distance.

## Dec 7, later: holes, narrower, brighter, William in the cockpit

Adrian: the Sniper never died (more and bigger holes), the bay narrower, too dark (brighter, better assets and light), the disc too big (a
wheel), no legs to see, William driving it at our head size, the camera fits both but follows only you once he's too far; the platforms
are the focus. Done: 1,760 wide; the bay floor in four pieces with three holes of 90-115 (you fall in them; he strides them, sim.js
`MECH_REACH` 62, bot.js `strideTo`); the pieces re-laid (planks over holes hang on chains, posts with brackets and foot plates, racks
bolted to their walls); the hall's light much brighter; the holes dark shafts down the wall's footing to the metal (docs/2.5d.md rule
12), darkest under the lips, the floor ends a built edge; the disc 16 (was 27); the legs in lit iron with brass pistons; the hood gone
for an open cockpit with William (drawHero, our size) on two levers and a lamp bar. Mine: every number and look.

/rate (platforms, round 2): texture 8, 3D 8, shape 8, joins 8, light 7.5, fits 8.5: about 8. Left: the roof band is a black strip; the
window row and columns repeat evenly; the rack shelves' tops read as stripes; the toolboards are flat panels; the vent mouth a dark box;
the scaffold under Two leans on the alcove's poles only.

## Dec 7, later still: no walking on air, jets, his armour, the props in 2.5D

Adrian: William looked goofy (sit him down, eyes only, protect him); he walked on the holes (stop it); the Charge ran edge to edge and
can't any more (fly it, a jet boost); no knockback in stages 1 and 2, half in stage 3 ("from there he is now killable"); the minigun's
tracers were level whatever the aim (lay them along it, as the turret's); the crates, floor ends, shelves and toolboards looked undone and
flat; /rate all of it.

Done (every number and look mine): sim.js `MECH_KNOCK` [-, 0, 0, 0.5]; the stride gone (`MECH_REACH`; a hole takes him as it takes you).
campaign.js `mechKit`: `lip` stops him with his front foot `JET_FOOT` 34 from a lip and asks for a hop; `jetOver`/`jetStep` light his
boot jets 0.35 s, then carry him on a 70-high arc to 48 onto the next piece (1.6 s before another); the Slam's hop goes straight up if it
would land in a hole; the Charge flies 30 over the floor end to end (sim.js hit band follows him up); his back-hatch turret drops at his
feet when a hole is behind him. mech.js: boot flames (`jets`, flat fills), 'air' pose in flight, 'crouch' while they light; events
`jetup`/`jetland` (mechfx.js). mechbody.js: William sunk to his eyes under a riveted hood, a raised cowl (team-colour lip), the pauldron's
spikes gone, the lamp set in a housing. fx.js: red tracers rotated to their flight (client.js slides their y). longbay.js: tops and ends
clipped to their true outline (the staircase edges gone everywhere), crates one a piece with battens, lid and plain sides (no mirrored
stencil), the toolboards stand off the wall (edge, thickness, shadow, peg holes, tool shadows), the shutter in a jambed frame, the clamp
hand's fingers jointed with claws and bolt heads on its palm, the roof a step lighter, the windows in uneven widths and gaps.
campaign-test: he's always over a piece when standing, jets over, never falls in by himself.

/rate (round 3, from stills): texture 8, 3D 8.5, shape 8, joins 8.5, light 7.5, fits 8.5: 8. Left: the clamp hand's fingers still read
as tubes at play distance; the roof above the trusses is still near black; the holes' shafts are plain dark; plank tops are fine stripes.

## Dec 7, /rate on the pieces' sides

Adrian: the crates still weren't one; every piece's 3D bad, no sides, "just a gap blank space". Found: every piece's side was baked with
its height from 0 and laid as if that were a world height, so all of them were drawn up at the roof, off screen (longbay.js `layEnd`
`dy`, since the first build). Fixed, plus: sides only a little darker than their fronts; whatever stands on another piece is drawn after
it (the crates' stack, and pieces standing on the floor), so the upper crate's foot covers the lid under it; crate sides plain slats
(no brace), the stencil up in the corner the brace leaves free. Mine, unseen.

/rate (three rounds): texture 8.5, 3D 8.5, shape 8.5, joins 8.5, light 8, fits 8.5: 8.5. Left: lid and side boards read a little busy
squeezed thin; the clamp hand's fingers still tube-like; the roof near black; the holes' shafts plain dark.
