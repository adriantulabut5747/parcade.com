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
Rods' hook caught and you're pulled to him (Dec 9: a tug of war, campaign.js `tugStep`), Ken's net torn off in half a second (Dec 9: 1.5 s, cut out with the disc, mechnet.js), Emman's trap crushed, Bourbon's wall gone in one of his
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

## Dec 9: the bay revamped (bugs, light, texture, a hall that moves)

Adrian: lots of bugs; not a fan of the map's lighting and texture; a wide check, the map first; the map manipulated when he moves
(particles falling when he jumps, lamps swaying, more); triple A; shaders, shadows and light like the War Room's. Everything below
(every look, number and choice) is mine, unseen.

Bugs fixed: his fight lines ("Too close.") were laid in world units with no camera, so once the camera followed you the bubble floated
somewhere else (client.js `drawBark`, now through `lastLens` like the face-off); his visor and core glow stayed lit where he was last drawn
(after the knockout too: mech.js `drawMechGlow` clears it each frame); the edge marker pointed at him through the whole face-off talk; the
slam's falling dust spawned at the unzoomed view's top (gone, the roof grit replaces it); the window light lay over Two's alcove and the end
walls (pale strips).

Why it looked bad (stills): one flat vertical light gradient, everything mid-grey, no dark between lamps, no warm against cool; glows on
the wall with no lamp under them; the pit lit nothing; one even sheet of plates for a wall, the roof painted too dark for any light to
bring back; a bright blue blueprint off the palette; Two a pale ghost; no shadows at all; nothing reacting.

Done: the light rebuilt as the War Room's and the Workbench's (cool deep base, cones, pools on every top, a bright band along each top,
shadow wedges cast away from every lamp, the night cold through the windows and in three faint shafts, the metal orange from below and
up the holes); real lamps on cords, swinging, their beams and dust (hotel.js `lampBeam`), halos and a floor sheen that slides with the
swing, a stutter on heavy blows, a buzz now and then; his shadow on the floor (none over a hole, smaller in the air) and thrown on the
wall by the lamps near him; contact shadows for everyone else; the wall as roof sheeting, lit truss chords, plates, a belt girder, sooted
firebrick, I-beam columns on corbels under a deep runway girder; his drawing as a yellowed drafting sheet; Two dark iron; two crane hooks
on the runway over holes; the lens (vignette and grain, Area 17's). On every blow (`hallShock`, power per event in mech.js `SHOCK`, his
steps too): lamps and hooks kicked away from it, the hanging pieces' chains bow, grit and paint flakes off the trusses over it (a shower on
a slam), dust puffs, sparks off the nearest lamp, embers up a nearby hole. Embers rise out of the holes all the time.

/rate (from stills, harsh): texture 8, 3D 8.5, shape 8, joins 8, light 8.5, fits 8.5: about 8.2. Left: the lava band at the bottom is the
generic flat one and too bright against the new dark; the firebrick still reads a little as wallpaper in the lamp pools; his body
(the cockpit, the hood) wasn't touched; "Suit Up" still shows the old body.

## Dec 9, later: the mech's body, its transforms, the scanner

Adrian: he still looked bad and cheap; nothing changed when he cast; animate every move (the grinder turning into the beam, the mortars,
rockets, minigun); the scanner on Shade's cloak not catching you fast: you stay hidden but outlined while inside its reach (he knows, you
know he knows), far off the outline goes, it lasts until it finds you, and everyone can see you're being scanned. His picks (asked): keep
the body and upgrade it; the lock meter; my plan for the transforms.

Rules (campaign.js `mechKit`): `SCAN_R` 380 round his chest (`SCAN_Y` 60 up). The mast is up 1 s after you vanish (`scanAt`), 0.8 s to
rise. Inside the reach you're `lit`: the lock fills over 4 s (`T.lock`); outside it drains twice as fast and he's blind (no moves, no
bursts; he walks to where he last saw you, `seenX`). Full: FOUND, the cloak strips. The mast stays up while you're hidden. Camp `mc.lk`,
`mc.lt`, `mc.fr` (shots fired this move). Events `scanlit`, `scanlost`. campaign-test checks it (out of reach stays hidden, in reach lit
but hidden, out again lost, 5 s in reach found).

Looks (all mine, unseen): mechparts.js, each part on its own spring toward what the move wants (cut short, it folds back the way it
came). The beam: the grinder slows and its blades fold into the hub, a barrel runs out of it (housing, tube, three coils lighting in turn,
fins, lens going white), the beam comes out of the muzzle to the bay's end wall (was the screen edge, wrong under the camera), the barrel
glows after and folds away. The mortar: a hatch on his back opens, three tubes rise leaning back, each kicks and flashes on its shell.
The rockets: two hazard-banded pods lift off his back and swing up, lids drop, a gold nose in each tube until it leaves. The minigun:
barrels run out of the housing before they spin, glow from the muzzle back as they heat. The Charge: a wedge ram plate drops over his
front. The vent and magnet: chest louvres open, glowing. The scanner: a mast telescopes out of his back in three sections, a dish turns on
it, its red lamp; over the bay's light (mech.js `drawScanGlow`) the reach is a red ring round his chest with a sweep turning in it; while
it has you: a line from the dish to you, your outline in red (client.js `scanGrab` keeps your cloaked picture as a mask), a lock ring
round you filling, brackets closing in, white flashes past three quarters; pings out to the reach, quicker as it fills; SCANNED, lost,
FOUND shouts and sounds.

The body (mechbody.js, his design kept): chrome shin rams, hazard bands (thigh, hood, pauldron, pods), bevels on the chest and thigh,
the chest's side carried round its corner (darker, a lit edge, its top a lighter strip), the arm's ribbed hydraulic hose, two cream
chevrons (no letters: the frame mirrors), the core a hot disc behind its grille (was a fuzzy blob). Over the bay's light: the body and
every live part are composed on one canvas each frame (mech.js `compStart`), stamped, then over the light a little of his own colour back
and a cream rim on every top edge and an orange one on every underside (`rimOf`), so he reads in the dark.

Dev: `?campaign=1&mech=1&mv=beam` (or mortar, rockets, charge, spin, slam, vent, magnet) makes that his only move.

/rate (2x stills, three rounds, harsh): 7 → 7.5 → 7.5. Texture 8, 3D 7.5, shape 7, joins 8, light 8, fits 8.5. What's in the way: his
silhouette is still a box chest on short legs; that's the design he asked me to keep, so the next step up is a reshape (bigger shoulders,
a tapered waist, longer visible legs), his call. The scanner's look is unseen in stills (the bot kills you before the cloak in a headless
run). The pods overlap the stacks a little when they're out.

Later Dec 9 (Adrian: still not a fan of his texture and glow; he looks out of place): the rim light and the second faint stamp of him
over the bay's light are gone; the light map lights him like every other fighter and prop. His iron is the bay's neutral grey (no
blue), his shading flat hard-edged bands like the heroes' fills (mechbody.js `fade`, was a smooth airbrushed ramp), the soft body-wide
light wash gone. Only what burns is drawn over the light: the visor, and the core, now amber behind its grille (was a pale coin). The old
chest lens glow (the beam came from there before the arm cannon) is gone. Mine, unseen.

Later still, Dec 9 (Adrian: "he is standing on the wall of the box ... fix those boxes"; "make him 2.5D, he looks cheap, dark and bad,
needs a real revamp"; his pick of three: a new body, 2.5D):

- The boxes: a block standing on another piece (the crate stack, the bottle cage, the clamp) had its front on the near edge of the piece
  under it, nearer than the fighters standing on that piece but drawn behind them, so anyone beside it looked to stand on its wall. Now
  set back one DZ (longbay.js `piecesFor` `dz`/`sb`/`sh`, `layTop`/`layEnd` take the shift): its front's foot on the fighters' line
  of the piece under it, its top's middle line still its standing line, its front painted that much shorter (scaled, not cropped).
- His body (mechbody.js, new): broad chest up behind and out past the cockpit, the hood sunk into it, William's eyes in the slot; a big
  near pauldron with a hazard foot; the reactor pack on his back with its stacks, fins and a gauge; the narrow furnace waist with
  glowing louvres and the core's grille; long reverse-jointed legs on polished rams, knee caps, wedge feet with claws. Every plate a
  block with its top seen (`block`), every limb an armoured segment with its upper side lit (`seg`), the far side a step darker. The
  iron lifted to light warm greys (he read near black under the bay's light). The anchors the rules and live parts use are unchanged
  (core, gun line, visor, disc hub); the rocket pods moved onto the pack. Mine, unseen; not yet rated.

Later, Dec 9 (Adrian: the 2.5D blocks "too cartoony, too common, the textures bad"; triple A, our theme): his body repainted with the
bay's own materials (mechbody.js "the painted body"). Why it looked cheap: thick ink outlines and flat light-grey bands while every machine
round him is painted (workbench.js: steel lit from above, a worn crest on every top edge, engraved seams, soft-lit rivets, rust runs,
soot, brass), and a box with a head is every robot. Now William's own crucible on legs: a riveted boiler drum chest seen a little from
above (domed lid with a hatch, hoops bowing down, lit across its round), one armoured helm cast in a piece (crown, chamfered nose, cheek
plates round the slot, chin box with the visor housing; only his eyes show), a tender tank with heat-blued stacks, a cast-iron firebox
waist glowing through its grate, hydraulic legs with cast greaves and heavy shoes. Thin dark edges, no ink. His live parts (mechparts.js)
in the same steel with the same thin edge; the pods ride behind him. All mine, unseen.

/rate, three rounds from 2x stills: 7 -> 8 -> 8 (texture 8, 3D 8, shape 7.5, joins 8, light 8, fits 8.5). In the way of 9: his
proportions. The helm has to hold William's head at a fighter's size (Adrian, Dec 7) and the rules fix where his core, gun and beam are
(sim.js MECH_CORE_Y 51, MECH_GUN_Y 45, MECH_BEAM_Y 26), so the head is big over short legs. Moving those heights (taller legs, a smaller
helm with William lower in the drum) is his call.

## Dec 9, latest: the Genshin pass (break windows, the bay as a weapon, the hoist, Meltdown, the mend)

Adrian: more skills and more entertainment, the most epic fight; research Genshin's bosses and take what works in 2D. Pitched eight,
he picked: 1 overheat, 2 shoot the lens, 3 shoot his shells, 4 + 5 explosive oil barrels ("booms hard", 5 bullets' worth of armour,
in stage 3 it can throw him into a hole; nothing comes back; one look for all, placed creatively), 5 + 7 the shield phase at **both**
stage changes, cables pulled out by hand with J, 6 + 8 Meltdown right as stage 3 starts; plus his own: stage 2 mends two bars after 5 s
without a hit. Dropped: the Break meter (he didn't want it), the grab, The Pour. Question 9 (a Meltdown hit) went unanswered: I took my
vote, a sure lost life. Everything else below (numbers, places, looks, lines, sounds) is mine, unseen.

Rules (sim.js, campaign.js `mechKit`):
- **Overheat** (`oh`): after the beam, the Charge and the minigun spin, 2.2 s on his haunches, vents open; hits wear 3x
  (`MECH_HOT_WEAR`), in stage 3 he takes them in full. 3 s after a backfire, 4.5 s after Meltdown.
- **The lens**: while the beam charges, `LENS_HITS` 3 shots from the front at his lens's height (`MECH_LENS_Y` 28, band 16) make it
  backfire: no beam, 5 armour, overheated. A gold reticle with three pips marks the lens.
- **His shells and rockets**: your shot bursts one where it is (`mechPop`); its blast throws everyone near, him too (3 armour).
- **Barrels** (`barrels` on the stop: [x, bottom, hung]): six (Dec 10: four, the two hung ones gone, see the hooks below), 150 reach, 60 force, 5 armour, full knockback in stage 3; a barrel in
  another's blast goes 5 steps later. Places: under the plank on the left floor, hung over the first hole, on the boiler, on the floor by
  the crates, hung over the third hole, on the clamp hand's palm. Hung ones hang on their own chain on the play line (the bay's crane
  hooks are on the wall's plane). Look: oxide-red drum, two hoops, a cream diamond with an ink flame, brass bung.
- **The hoist** (`ms` shield, `startHoist`): at each stage change he's shielded at once and hoisted as soon as he's on his feet: hook
  down 0.8 s, up 1.4 s to feet 228. Hung, he still fires bursts and two rockets every 4.5 s; turrets keep coming. Cables run to
  sockets (`sockets`: two into stage 2 on the scaffold and the loft; three into stage 3 on both racks and the cab); stand by one and J
  pulls it (never fires there; a keycap shows; gold arrows over the others). The last one out drops him hard (a slam wave). Stage 2's
  moves count from the landing.
- **Meltdown** (`melt`, stage 3, after the second hoist): he jets to the end of the bay away from you, hovers (feet 190), warns 3 s, burns
  4 s. Anyone whose middle his chest can see is gone (`shaded`, a slab test). Only thick pieces stop it (`MELT_THICK` 40: crates,
  hand, bottles, boiler, cab, floor); it burns through planks, scaffold, loft, racks. Measured: with every piece blocking, two thirds of
  the bay was shade; thick only, about half, behind the stacks. After the burn every breakable piece takes a blow; he drops, overheated
  4.5 s. A shield (Aquilles) blocks it like any push.
- **The mend** (stage 2 only): no armour lost for 5 s, he welds 14 back on (two of the bar's ten), never past half; the torch shows
  from 3.5 s. Not while hoisted or shielded. Dec 9, Adrian: the cables are his repairs, so once every cable is pulled he never mends
  again (`unplugged`). Every stage 2 starts with the hoist, so in play the mend no longer happens.
- **The hand shield** (`hs`): 3 hits inside 2.5 s raise it for 3 s at his front, 20 s gap. Dec 9, found invisible (the rule ran,
  nothing drew it): now William's shield.js shield scaled to him, opening in HAND_OPEN; clank and hum up, ricochets off it. Mine, unseen.
- **The beam's turn** (Dec 9, mine): he takes the heaviest ready move, so on Very hard / Extreme the beam (weight 3) almost never won;
  a move kept waiting gains a point per 6 s past ready, up to 3.

Looks (mechfx.js `drawRigBack`/`drawRigFront`/`drawRigGlow`/`rigTrigger`, mech.js): the hoist's trolley, chain and hook; sagging
cables with gold beads running to him; iron junction boxes with brass plugs; a gold and cream shield rim; Meltdown's light is the
visibility polygon from his chest round the same blocks as the rule (drawn and rule agree at all 635 standing spots checked), faint and
breathing through the warning so the dark reads as a place, white-hot through the burn, a white flash as it starts; the hall's lamps
die (longbay.js `setBayOut`); the camera pulls back to 0.62. Shouts: OVERHEATED, BACKFIRE, MELTDOWN, REPAIRED. The armour bar's plates
drop back in white-hot on a mend (style.css `plate-on`). Lines (stop `lines`): hoist "Hold still. Rewiring.", unplug "Leave those.",
lens "Not the glass.", mend "Patched.", melt "Find something thick."

Dev: `?campaign=1&mech=1&ar=35` starts him at the first hoist, `&ar=0` the second and then Meltdown. Tests: sim-test (overheat wear,
shield, barrels and their chain, a shell shot over his back, the shade), campaign-test (both hoists, J at a socket, the mend, Meltdown's
shade and light, down overheated).

Not done: no new sounds (all reused); unrated (no stills); Meltdown's cover is the 2D front of each block, so a block's 2.5D top may
look like it covers a little more than it does.

## Dec 9, last: the blasts, the falling light, the laser, the red stage, the pit

Adrian: the mortar's ring "looks so common and bad"; the rocket and the mortar shell not even visible; after they explode it should be
epic, triple A; when the core breaks (stage 3) every light red, not too red, with subtle tiny blinks; shaders, shadows and light like the
War Room's; fix the textures. His picks (asked): the **falling light** for the mortar, the **red laser** for the rockets, the blast lights
the room, scorch that stays, a stage 3 klaxon; /rate it all. Everything else (looks, numbers, sounds) is mine, unseen.

Why they were invisible: the shells, rockets and every blast were drawn before the hall's light map, which multiplied them as dark as the
floor. Now what burns is drawn over the light (mech.js `drawMechGlow`): marks first, then the blasts, then the shells and rockets.

- **Falling light** (mechfx.js `shellGlow`): an amber pool on the target's top face (mechblast.js `onTop` lays it in the bay's 2.5D,
  `clipTops` keeps it off the holes), filling as the shell falls and lighting whoever stands in it; the shell's shadow in it going from
  soft to small and black; an iron-and-amber L at each front corner of the reach (the back of a top is where props stand), blinking
  faster near the end. No rings. The shell is a finned mortar bomb turned along its arc with a burning tracer and a fuse glow.
- **Red laser** (`rocketGlow`): from about halfway up its climb a stuttering laser from each rocket's nose to you; on the lock it goes
  solid on that spot, a red dot beating faster as the rocket comes down the beam, the reach ticked on the top's front edge. Rockets are
  42 long with a hazard band, brass nose, fins, a long flame that lights round it, smoke trailing (`rocketAt`, the sim's arcs).
- **Blasts** (mechblast.js, new): a white flash, a fireball of flat three-tone puffs (outer ones cool first: white core in red), a soot
  hull and smoke as soft masses, a dust skirt along the top, shrapnel cooling orange to dark, sparks, embers, torn plate chunks; its light
  floods the hall (a rimless falloff, `soft`) and joins the lamps for his wall shadow (longbay.js `lampSpots`). sim.js's generic
  `blast` fx is swallowed for his blasts (its rings doubled them). Scorch on every top that doesn't break: blackened lobes and soot rays,
  a hot rim cooling over 8 s, a few licks of flame; kept for the fight (22 at most). Barrels, shot shells, the backfire and the gas
  bottles go through it too. Sound `debris` after each.
- **Stage 3 red** (longbay.js `REDS`, bayhall.js `EMERGENCY`): a second light map, the same lamps on emergency red, the hall's base only
  warmed; switched in the stage break's blackout, never faded. Every 4.8 s a low klaxon (audio.js `klaxon`, well under the music) and a
  short dip running down the lamps one after another (`hallBeat`), the hall dipping 6%.
- **The molten pit** (longbay.js `drawPit`, client.js `bayPit`): the generic lava band replaced by dark cooling metal with a sparse net of
  wandering veins and hot spots in six drifting bands, a wavy far edge, heat licking up the footings; baked strips, added again faintly
  over the light so only the veins burn.

/rate (2x stills, four rounds): 7 -> 7.5 -> 8 -> 8.5. Texture 8.5, 3D 8.5, shape 8, joins 8.5, light 9, fits 8.5. Fixed on the way: the
fireball's even orange balloons, hard grey smoke discs, a shell's shadow over the blast, brackets drawn over props, a ring round every blast
(from the doubled generic fx and a linear glow's rim), the pit as a brick wall, its band seams and tile seam, white shrapnel quills. In the
way of 9: the fireball is still a cluster of round puffs (flat style; a hand-shaped silhouette per frame would be the next step); his body
proportions (above, his call).

Later Dec 9, Adrian: "not a fan of those lasers ... bring the circle radius back, both mortar and missiles, better and cleaner". The
laser, the falling light and the brackets are gone; both marks are the ring again (mechfx.js `floorMark`: faint fill, ink and cream
edge, a gold ring closing in for shells, red with side ticks for rockets, from the lock), now drawn over the hall's light so it reads
clean. The shells, rockets, blasts, scorch, red stage 3 and the pit stay.

## Dec 10: the crane hooks (swing on them)

Adrian: remove the barrels on the hooks; swing on the hooks instead, J to catch, J to let go, physics like Area 13's Garage (room 6).
His picks (asked): only the two hung barrels go (the four standing ones stay); three hooks; J lets go, Space jumps off, no gun, skill or
dash while you hang; J catches only in the air, near the chain. Mine, unseen: where they hang and how long (mechhook.js `HOOKS`: x 520
over the scaffold, feet 251; 915 and 1210 low over holes 2 and 3, feet 326; all from the runway at y -10 like the old barrel chains),
the reach (30 from hands, chest or knees to the chain), a hit knocks you off with its own push, a lost life or his tug lets go, a J
keycap over the hook in reach, a clank on the catch.

Rules: site/mechhook.js `createHooks` (garagerun.js's pendulum on clockmap.js `SWING`: A/D pump, slide down the chain to the hook),
wired in campaign.js `mechKit` (`you` before the step, `step` after; you hang with `ro: 2`, the Garage's hands-up pose). Drawn in
mechfx.js `drawRigBack` (chain and hook turned with the swing) and `drawRigFront` (the J). Test: campaign-test "the hung barrels gone".

### Dec 10, later: the swing redone (physics, chain, hook, pose), rated

Adrian: "the physics of the ropes are bad, swinging is hard and bad, the chain is just a straight line, no animations, no physics, looks
cheap"; research how swinging works, then /rate until it's right. All below mine, unseen by him.

- Rules (mechhook.js, own pendulum, `SW`): held A/D pushes along the arc, hardest at the bottom (pump × cos of the angle), and works from
  a standstill; held against the swing it brakes; pumping stops adding at `amax` 1.0 rad, nothing passes `cap` 1.25; no key, it slowly
  settles. A J pressed up to 6 steps early still catches (`buffer`), reach 40. Letting go flings you on along the arc ×1.12 (most 16 a
  step) with a small lift; Space adds a jump. The hook swings on, lighter, without you. A creak at the top of a big swing.
- Places (moved after the stills): 1 from the runway over the scaffold; 2 on a short chain from a hoist bolted under William's cab, low
  over hole 2 (it hung in front of the cab); 3 from the runway over the loft between the two high planks (its chain ran through a
  plank over hole 3). `HOOKS` is [x, top, length].
- Look (hookart.js): each chain a Verlet rope (14 points, 24 relaxation passes, drawn taut toward its ends: hard while loaded, a
  little when free), pinned to its trolley, pulled to where the room has its hook, pinned at your hands while you hang; real links,
  face-on rings and edge-on bars, lit from above; the hook the wall hooks' make (sheave block, brass pin, swivel, forged C with its
  latch) but safety yellow with black hazard bars, so the hooks you can take aren't mistaken for the grey ones on the wall; the C's near
  side drawn over your fists; a hoist drum under the cab for hook 2; a faint chain shadow on the wall. Your body hangs from your hands
  along the hook's line and trails it on a spring (at most 0.22 rad off), so the legs swing through at each turn. Angles eased between
  room steps. Dev `?campaign=1&mech=1&hook=N` hangs you on hook N, swinging.
- /rate, three rounds: 1) hook too small next to the wall hooks, grey like them, hook 2 over the cab, hook 3 through a plank; 2) the
  chain sagged in a U, the hook turned sideways off your hands, the body near flat at the top; 3) fists hid the hook, hazard bars
  unreadable. All fixed. Scores: texture 9, 3D 8.5, natural shape 9, joins 9, light 9, fits 9: **8.5** overall (honest; the stills
  can't show the feel). In the way of 9: the hooks are flat 2D pieces on the play line (as every prop there is); the trolleys sit at
  y -10, above the play camera, so chains run up out of frame; the wall shadow barely shows; the swing's feel is numbers only, unplayed;
  his minigun knocks you off almost at once, and over a hole that's a lost life.

## Dec 10: the Charge made real

Adrian: the Charge "flies from hard left to hard right, unreal, kinda corny"; wants realism, a tilt, a little jet boost on his back.
Built: he no longer hits full speed in one step. campaign.js `mechKit` builds speed off the brace (`CHARGE_ACC`, to 1.25x
`CHARGE_SPEED`) and brakes into the stop (`CHARGE_BRAKE`, a square-root brake curve); the snapshot carries `cv` (speed / CHARGE_SPEED)
and `cb` (braking). mech.js tilts him on a damped spring round his middle (`TILT_Y`): nose down hard while the burst bites, easing at
cruise, flared back to brake, a settling rock once down; the glow points turn with him. Two thruster bells under his back tank
(`backJets`, `BACK_JETS`): cold when idle, coughing through the brace, full flame while he builds speed and brakes, less at cruise,
soot and sparks behind. His calls: tilt, back jets, realism. Mine, unseen: every number, the bells' look and place, the spring.
campaign-test checks the speed curve.

## Dec 10: his skills (the turret out, every skill's look, /rate)

Adrian: "removing the sentry gun that he spawns ... too op"; enhance the visuals of all his skills and movements, a rating for each.
Done: campaign.js `mechKit` no longer throws turrets (the hatch cue, `turretAt`, the stop's `turret`/`turretFirst` gone; campaign-test
checks none come). mech.js: one damped tilt spring for all his body language (the Charge; leaning the way his jets carry him in the air;
back on the beam and the minigun; into a stride; kicked by his blows, `KICK`: a rock as he lands); the beam drawn over the bay's light
(`drawMechGlow`) with rippling edges (`beamEdge`), knots of charge running out, a muzzle bloom, a flare and star where it strikes; the
minigun spills brass (`mini` casings, quieter), a wisp off the barrels, its flash lit over the light (`live.flash`); the slam's crouch
and the vent fire low steam jets sideways, not puffs; jetland skids dust both ways; the back jets (`BACK_JETS`, moved out to show their
bells) help any flight; the magnet's field is curved lines swirling into the core, not dashed rings. mechfx.js: the vent ring a pressure
front with shaded steam lumps riding it, gaps in it, dust skidding where it cuts his floor.
/rate (three rounds, stills of each move with `?mv=`): Charge 8, jet hop 7, Slam 7, Core Beam 8.5, minigun 7.5, Steam Vent 7.5,
Mortar 7.5, Rockets 7.5, Walk 7, Magnet not seen after the change (6 before). Under 9 everywhere but the beam; in the way: one stiff
'air' pose for every flight (legs hang the same through the arc, no tuck or stretch); flames are flat layered cones, alike foot to foot;
the minigun's rounds are red dashes; the vent ring crosses floors in front as if they weren't there; the walk is six frames with a 9 px
foot lift for a 3x machine. Not checked: the disc swing, Furnace Floor, the hoist, Meltdown, Two.
Later Dec 10, Adrian: the beam didn't come out of the barrel. Cause: the muzzle, the hook point and the lens were worked out before his
tilt (and the stage 3 sweep's turn), so they missed the barrel as drawn, worst at the beam's recoil. mech.js `W2` now carries both turns
and every live point goes through it. Checked on stills of the shot's first frames.

## Dec 11: "Freight" made real (physics, not tweens)

Adrian: unreal, cheap physics and animation; his picks B (on the roof from the start), A (keep the ram, clearly an extension), the fall
as pitched. docs/campaign.md "Freight made real" has whose calls. Built in site/hoistfilm.js (mech.js: `mc.pose`, `mc.lean`, `mc.glowK`,
`mc.noDisc`; mechbody.js poses `pace`, `stamp` 0/1, `drop`, `land` 1):
- **The rig** (`rig`, `rigStep`, `rigAt`): stepped every 4 ms of story time from 0, redone when an ask is passed. The car bounces on its
  cables (2.5 Hz, slow to settle) at every brake slip and blow and lists in its guides under his load. The disc hangs off his arm's hub
  (`hubOf`, turned with his lean the way mech.js turns him) on a ram: angle on a damped spring about where he aims it (`aimAt`), reach
  at a ram's speed (0.9 a ms) between `LMIN` 52 and `LMAX` 190; the posts, floor plate, roof underside and the cut's rim stop it
  (blows in `imp`: sparks, sound, a kick into him and the car). Spin up on REV, bogged in contact, dead in the jam. The duck's strike
  carries on through where you were and bites the floor; the sweep's bite into the right post is the jam (`jamT`).
- **The ram** (`drawBoom`): barrel `[-22, 40]` on a trunnion pin at his arm's end (his own disc off, `noDisc`), three stages of 46 that
  run out biggest first, gland nuts with brass wipers, chrome with an oil film, two hoses; the disc's teeth blur at speed.
- **The fall** (`fall`, `fallAt`): world time, the game's gravity `G`; the safeties bite at 430, 950, 1480 ms (3 g, 140 ms); his kick at
  floor 20 adds 0.75 down. You, the plate and nine chips float with the car's fall: a push off the floor at the snap and each bite's
  release, slammed down by each bite (`slams`), thrown up by the kick (you grab the rim at 94; chips under the hole fly out).
- **The swing** (`lineOf`): a pendulum off the yellow hook (now `CX + 110`), 80% of your speed lost in the line's stretch (a jolt),
  let go the moment your fall lands you on the loft (correction under 1 px). The world's slow motion ends over `H.RAMP` after the bite,
  so you swing at full speed while the cage hits the floor under you. His beats run from `AFTER()` (cage down and you landed).
- **His descent** (`DESC`): low thrust till fast, braking on full to meet the floor at 0.25 a ms, deep landing frame, rise.
- **The plate** (`PLATE_PATH`): hinged on the cut's last tab, tears at 66°, keeps a third of its swing, walls stop it, flat by 1.2 s.
- Dev: `debug()` on the entrance gives the rig, fall and line (node probes). Test: `node browser-tests/freight-run.mjs`.

## Dec 10, latest: "Freight" in the dark, the car 1.5x

Adrian: the elevator bigger, "a deep deep vignette" on it, "we don't know it's a mech" till the end: curiosity. His answers: 1.5x;
only lit pieces of him; the reveal when he lands, with his card; outside the car nearly black (the tower barely there). Built
(hoistfilm.js; everything below past those picks is mine, unseen by him):
- The car: `CW` 84 (half width), `CH` 138, `HOLE` 42, `COL` 102; every position tied to its walls x1.5 (yours, his disc's paths, the
  deaths, the camera's x), heights tied to your body kept. Redressed: two back rails, stiffeners, top gussets, a hazard kick plate, a
  pendant control on its cable (amber lamp while it runs). Gate lattice nine cells. The yellow hook at `CX + 150`.
- The dark (front pass, before what burns): `drawShade` blacks out everything over the roof until he kicks off it, a ramp up out of
  the cut hole so what's right over it shows dimly, and it thins for a beat in a near flash (his landing, the cut, the ram); his visor
  and core burn over it (drawMechGlow). `drawDark` a 160 px buffer, black with a soft hole (`bake().hole`) on the car, opening to the
  yellow hook in the slow motion, riding with you to the loft, wide for the wreck's fire; 0.975 for his jets up the bay; gone over
  350 ms from his landing. `drawJetsLit` his jets the only light of him; his body isn't drawn from the kick-off till the jets show.
  The shaft's light darker (ambient, the tower's lamps 0.35, the pit's orange low). Dust, smoke, chips, oil under the dark.
- The wreck in the bay: sim.js `{ x: 984, w: 168 }` (was 1012, 112), still 75 tall (`CRUSH` 70); longbay.js `cageTop`'s hole 33.
- Checked: freight-run (every ask, miss, skip), sim-test; four stills (ride, cut, jets, landing). campaign-test stops on William's
  turret ("first turret about 10 s in"), the same without this change.

## Dec 10, later: "Freight" rebuilt

Adrian hated the first cut (below): he flew with you, sawed hovering, rammed from below. His beat list and my parts are in
docs/campaign.md "Freight rebuilt". Built (site/hoistfilm.js, the whole file new; exports kept: `freightEntrance`, `drawJam`,
`FREIGHT_START`):
- The place: the same shaft and tower, now over x 1068 (`CX`), so the cage falls onto the floor piece 975-1180 and stays there: sim.js
  Mech Bay `{ x: 1012, y: 345, w: 112, k: 'cage' }` in the two crates' place, `BAY_TH.cage` 75; longbay.js `cageFront`/`cageSide`/
  `cageTop` paint it crushed and sooted (cut hole and cable coil on its top); `setCageDown(false)` hides it while the film's own cage
  falls, true under the crash's flash (and on a skip or `leave`).
- Two clocks: the story clock (`ft`, slowed by asks) and, from the cables going, the world's (`wOf`: knots slow it to 0.15 from 2.0 s
  into the fall, 0.06 on the line, back to 1 once you land; `sOfW` inverts it). The cage falls on the world's (`GS` 0.0007).
- Asks (`SAY`, 0.8 s each in real time, `askReal`): S duck (`key`), Shift dive (`dash`), W jump (`key`), J x12 in 3 s (`grab`), L hook
  (`key`, client.js passes S, W and L in via `run.entrance.key`). Phones: `need` 'hide', 'dodge', 'up', 'grab', 'hook' (the last shows
  Skill 2, body.hook-now). A miss plays its death (`drawDeath`, `halves`: two clipped stamps of your body, a glowing cut), dips to
  black at 2.6 s (the fall's after the crash), then `retry` from `restart(k)`.
- The yellow hook: x 1168 (`YHX`), off the runway at -10 on a 44 chain; drawn in the film and in the fight (`drawJam`, with the tower's
  foot). Out of reach in play (Adrian).
- Times (instant answers): asks at 7.7, 9.0, 10.2, 10.9, 16.4 s (the hook ask with the cage's floor at y 200, measured from where
  the cables really go, `yBreak`); crash 18.0, 140 ms after you land; done 23.4 story, about 25 s real (26-27 s at human reaction);
  each death adds about 3 s. Stills checked Dec 10 (mine): the disc stops 6 over your back on the duck, pulls back off the body in
  every cut death; you stand left of the jammed disc for the J ask. Test: `node browser-tests/freight-run.mjs` (every ask played, missed, late, skipped; ends where the fight starts).
- Known: the Furnace Floor cradle (mech spot 1078) is now under the cage's roof; the old crates covered it too, but they broke.

## Dec 17: "Freight" fixed (Adrian: "cringe", his three complaints)

His: clothes stuck out of the car; the ram ran out too far ("a subtle would do", the disc needn't reach the floor); your fall looked
unrealistic. How each was fixed is mine, unseen by him:
- You're clipped to the car (`clipCage`; open above the roof once the hole is cut), and stand far enough off the wall for a kasa.
- The ram's longest is 140 (was 190, `LMAX`); every blow stops at head or shin height, 8 or more over the plate. A swing creeps while it
  asks and lets go on your press (`strokeU`), so a late dodge clears the disc like an early one. Your dive ends at `YR`.
- The fall: braced low, a hand on the back rail, feet lifting 4 at most (no more floating); his kick throws you up through the hole to
  the chest (`HANG`, `RX`), one arm on its edge, the near hand throws the line and holds it (`GRIP`). The camera rides the car till the
  hook (it fell behind and lost you).
- Also: the roof's glow and soot no longer cross the hole; the heat on the mesh is a ramp; a cut death's halves were swapped (the body
  hung in the air) and its sparks froze.
- `freight-run.mjs` checks the disc against you and the floor.

## Dec 10: "Freight", his new entrance (and the old ending cut)

Adrian: "Suit Up" and the wreck film didn't fit; delete both, plan the coolest intro (Iron Man, mech films), three pitches rated first.
He picked "Freight": you take the Hangar's tool-loft elevator down and he attacks it from below: his disc coming up through the floor,
survival instinct, more action until the lift breaks, he flies past you and lands. His calls: the disc through the floor; three played
asks like Harry's film (Shift, J three times, J; not overdone); the crane hook within reach as if by accident, a survival grab; about
30 s; the music from the disc on, one hip-hop theme like Juno's that builds by stage; my face-off lines (his to change); on a retry Skip
goes to the fight; the old ending cut now (a new one to pitch). Everything else is mine, unseen by him.

Built (site/hoistfilm.js; entrance.js `createEntrance` uses it for `stop.mech`; the old `mechEntrance` is kept, unused):
- The place: the hoist's steel tower in a dark rock shaft (its own world, `ownWorld`, until the cage falls past y -560 under a whip),
  then out of a throat in the bay's roof at x 1316, where the rails end. Far rock in parallax, the tower's back bracing, the
  counterweight going up, the loft's landing above the start, a pipe and a cable tray on the rock, lamps on the columns; its own light
  (a small buffer multiplied over the world: the cage's swinging bulb, the lamps, the pit's orange from below, his core and jets, sparks).
- The beats (`T`, then `A2` from your third shot, `J` from the jam, `C` from the catch): the ride (you lean on the wall, then a step in
  and a crouch at the whine; he waits far below, only his visor); the grinder up through the floor on a two-stage boom from his raised
  arm, sawing toward you (ask 1, Shift: you dive clear); a second cut in the middle, the floor's halves swing and sag, the hoist stops,
  you hold the mesh; down through the hole onto him; his minigun comes round (ask 2, J x3 into his visor; he flinches, the burst goes
  into the wall; "Not the glass."); he rams the floor from below twice, the cable snaps, the cage falls, the safeties bite on the last
  of the rail and it jams crooked, the bulb bursts, the gate tears open, you're thrown out (ask 3, J: you catch hook 3's chain, slide
  down it); he rises past you, stops at your eye level, boosts up and left, drops onto the floor piece at 1077 on three points; you let
  go onto the loft at 1400; his card; the face-off. A miss shows the red card and goes back to try again (fishfilm.js's way).
- His size matters: 190 to the top of his stacks, visor at 100 (mechbody.js); under the floor his feet stay 206 below it
  (`UNDER`), so only the grinder comes through (`drawBoom`, `BLADE_K` 1.35).
- Hook 3 is driven by the film (hookart.js `setFilmHook`) while it plays. The cage stays jammed for the fight (`drawJam`, client.js).
- The fight's spots moved to where the film leaves you: you [1400, 270] (the loft), him [1077, 420].
- Music, until Dec 17 ("Iron Lungs", replaced, see the end): in on the disc; `setMechTier` from mech.js `mechMusic` by stage. Measured (song-meter):
  stage 1 -28.8 dB RMS, 2 and 3 -27.2 (Juno -24.7, old mech1 -31.7).
- The old ending: campaign.js `wrecked` now ends in the usual knockout (William thrown to the bay floor piece nearest where he went
  down), then the hit list and the absorb. Mine, temporary.
- Lines: his "Not the glass." in the film (also his fight line on a lens backfire); face-off (mine): "That was my lift." / "You cut the
  floor out of it." / his "Six years of nights on her. Greg held the bolts." (his old line, "on her" added) / his "Then I'll take her apart."
- Dev: `?campaign=1&mech=1&fr=ms&hold` starts that far in (earlier asks passed on time) and holds.

## Dec 17: the music, "Going Down" and "Iron Cathedral"

- **Adrian:** the old music from the intro to the end of the fight "so bad and boring"; make it elegant, the chorus starting when Mech
  William is revealed, "a really epic battlefight, mech type music", adrenaline.
- **Mine, unheard by him:** every note, sound and level; 140 bpm in D minor; two songs, because the film's length is the player's: `mechlift`
  holds the tension (parts jumped by the film, `LIFT_CUE`: ride 0 s, disc, fall, dark; a retry goes back to the part with the guitars, or to
  the fall) and `mechfight` opens on its chorus, started by the film's `hland` (his landing, 1.3 s before his card). A Skip starts it there
  too. The ride has quiet music now (it was silent). The rise under his jets is timed to end on the landing (`musicRise`).
- The fight's song: chorus 16 bars, machine 8, verse 8, build 4, chorus a half step up 16, cathedral 8 (half time), build 4: 1 min 50 s.
  Stage 1 is already the full band; 2 adds war drums, 3 a double kick, a second trumpet and brass shouts. No snare rolls.
- Measured with `song-meter.mjs` (`#tier=3` holds a stage): the fight -25 to -27 dB RMS by section at stage 1, -24.3 in the chorus at
  stage 3 (Juno -24.6); the film's ride -32, disc -27, fall -30. Played live once through: the chorus starts on the landing and runs on
  through the card, the talk and FIGHT!.
