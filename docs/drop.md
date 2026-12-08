# The Drop (built Nov 15; unseen by Adrian)

The new opening of the story (docs/story.md): a film, then Area 1, then "Let Him Come" at the lodge, then Area 2, The Mine.

## Adrian's calls

- It starts on a military plane at night, the plane moving; the Sniper's face in the first second; good camera moves and lighting.
- Harrow tells him he can drop, in a cool military way; the lights turn red and flash; he stands and kits up, explosives included.
- The mission: eliminate The Boss and recover the legendary rifle. "One way only, no turning back." "A one-man army, no backup."
- He wants revenge for his brother. He says nothing (picked from three); Harrow: "Did you hear me?"
- An empty plane. A hip-hop gear-up track, for this film only. About 40-45 s was asked for (see Length).
- He falls with the music; the academy's castle far off, only a shadow; night.
- He lands in the snow, unnoticed. Area 1 is snow, named The Drop.
- Lessons: move, jump, shoot only (double jump and dash still work). Two or three mafia men.
- The road ends at The Mine's olive oil warehouse; he blows its wall to get in.
- Lines: one clear full sentence per bubble, Harrow professional ("Then kill him." was rejected). See the memory note on bubbles.

## The film (site/drop.js, ~71 s, K asks to skip, J moves a radio line on)

Shots in its header. 960x540 frame like intro.js; stills baked while it's black; the Sniper drawn live on his own body in a jump-rig
costume (pack, harness, chest pouch that fills with three charges, detonator, altimeter, goggles, oxygen mask, a drop-leg holster).
Colour grade by multiply (cool blue, then pulsing red), lamp cones and the beacon as baked wedges, the open ramp left out of the grade,
a moonlight slab, lightning, vignette, grain, bars, hand-held drift, engine shiver, a punch-in on every snare in the gear-up, hit kicks.
The last frame fades into play (client.js `handoff`).

### Second pass (Nov 16, Adrian watched it)

His notes: the cuts were instant and weird, Harrow's card covered the Sniper's face, the gear-up wasn't a montage (him sitting picking
things up), the pistol vanished into the holster, the jump and the red/green cuts weren't smooth, Harrow's lines unclear. His calls:

- Long camera moves, few cuts, nothing instant. Shots now change by a camera move, a porthole's glass (`porthole`), a whip pan on the
  beat (`WHIPS`, smeared by `smear`) or a dissolve (`TRANS`). The opening has no cuts at all: eyes, up the moonbeam and out through a
  porthole, the flyby, back in through one of the plane's portholes, the hold.
- Harrow's lines as subtitles over the picture above the bar, marked as a radio (`HARROW · RADIO`, italic). Every film's subtitles moved
  there (rescue.js `drawSubtitle`), and the lift ride's radio card became subtitles too.
- Line set A: "Two minutes to the drop zone." / "Your target is The Boss." / "He has your brother’s rifle, and you are bringing it back." /
  "You go in alone, with no team and no backup." / "Did you hear me?" / "Ramp is down. Ready when you are." / "Good hunting."
- The montage hybrid: seated for the build, he stands on the drop. His example kept: a pistol lying in the case, a hand comes in and takes
  it, then third person holstering it. Cuts on the beat. Longer is fine.
- The pistol stays visible: a thigh holster (`rigHolster`). The film's pistol is drawn at `GS` 0.55 of the game's so a holster fits.
- The jump panel: the camera on the red/green panel, a hand presses it, then third person him walking to the door while it opens, then
  on the green he jumps with a front flip.

Mine, unconfirmed: the montage's 13 shots and their order (`MONTAGE`), every camera, the panel's place and look (`PANEL`, on the wall past
the case, a guard that flips up), the arm in the inserts (`loneArm`, drawn alone; his body is off frame), the pack lying on the seat until
he swings it on, the build track (`dropbuild`: three bars, a snare roll into the drop on his stand), the whip swooshes, the silhouette
fading in as he walks into the ramp's light, the goggles snapping down on the green, the run and the flip's path (`flipBody`), the
outside shot mirrored so he keeps moving right, the dissolves' lengths.

Music: `dropair`, then `dropbuild` (seated bars), `drop` on his stand, `dropquiet` for "Did you hear me?", `drop` again on the red, silence
on the leap, `dropfall` with the title. Songs now start on the frame they're asked for (audio.js `setSong` resets the step clock and
schedules at once), and the film asks 50 ms early, so the montage's cuts land on the bars.

It is the opening (Adrian, Nov 15: "replace the current intro and area one with this"): a new save names itself, plays it, and goes into
Area 1. The old cliff opening (scene.js `createOpening`) and the full "Let Him Come" no longer play; its crawl and throw are for the end
of The Boss's fight when that's built. Preview: `?campaign=1&drop=1` (every load), `&at=<ms>&hold=1` freezes one moment.
`node browser-tests/drop-run.mjs` runs it headless; `node browser-tests/drop-shots.mjs <dir> EYES+1200 GEAR+3200 ...` takes stills.

## Area 1, The Drop (campaign.js `DROP_ROAD`, art site/snow.js)

~4.7k. The landing field (the canopy stuffed under a rock), a PRIVATE sign, the OLIVE GROVE sign pointing at a snowy summit, gaps and
steps, the guard hut (one man, `see` 300), the campfire (two men at cards), NO VISITORS, the truck and the warehouse's front (mine.js
`paintStorefront`, shared with The Mine). `clear`: the door is the goal only once his men are out. `noSkill`: no rifle. Falls go
into the clouds (mist). Flags never level with one of his men within 720. His men wear winter coats here (boss.js `setMafiaCold`).
Backdrop: night, the moon, the range, the castle black on its peak with a cold band behind it, The Boss's peak with his lodge's lit
window. Live: footprints behind you, breath, snow in two depths, powder off the edges in gusts, the fire, the hut's window and smoke,
a dark foreground strip.

At the goal, blast.js (~7 s over the frozen room): walk to the door, the charge on, it beeps, back off, the detonator, click, the boom
(flash, hit-stop, shake, boards and plaster bouncing on the snow, smoke), push in on the hole, black. Then intro.js's short mode (the lodge
only, Vic: "Someone just blew a hole in the warehouse.", "Let him come."), then Area 2.

The Mine changed with it: outside is night and snow, and its doorway is the blown hole.

## Numbering

Area 1 is The Drop; The Mine is Area 2; every area after moved up one (save v5 moves old saves up one; chests' area keys moved).
CLAUDE.md's older area numbers are noted there.

## Mine, unconfirmed

Every shot, timing, picture, colour, sound, line wording (Harrow's and the road's), the plane's design, the kit, the layout, the hut,
the campfire, the signs, the blast, Vic's new line, the length.

### Third pass (Nov 16, Adrian watched it)

He loved the opening seconds and the jump. His calls:

- The montage cuts hard on the beat (no whip pans, no swoosh on every cut). The walk's whip is kept. Everywhere else still never cuts.
- Not shorter (at most 5 s less), more to watch: 40 beats now (was 44). The detonator, altimeter, goggles, leg-strap and slow-motion
  shots are gone; the pistol is twirled twice round his finger before the holster; the last 8 beats are Parker's coin (a gold coin with a
  P): flicked up, turning slowly, caught without a look, slapped on his other hand, pocketed unread (`coinAt`, `drawCoin`).
- The oxygen mask sat at eye height with its strap across the monocle: now over his mouth, the strap along the jaw (`rigHead`).
- A longer fall past the academy (8.5 s, was 3) under two credits, his words: "PARCHROME STUDIOS", then "DIRECTED BY PARCORE"
  (`drawCredits`). He dropped the Parker shot idea.
- The music cutting out: the scheduler now queues 0.5 s ahead (audio.js `scheduleMusic`, was 0.2), my guess at the cause (a long frame).

Mine, unconfirmed: the coin's path, timing, sounds (`coinflick`, `coinslap`) and look; the twirl; the credits' type, place and timing.

### Fourth pass (Nov 16, his notes)

- No squint: the harness yank's `grit` face read as a wink (now `focus`, the canopy flare too).
- Credits plain and on the right, low (Sora, no gold rule, no shadow): "PARCHROME STUDIOS" over the academy; "DIRECTED BY" / "PARCORE".
- The fall in more views: the academy (`shotCastle`, 5 s, credit 1), close beside him with the range rushing up (`shotChase`, 4.8 s,
  credit 2), then wide, tilting down with him into the range (`shotDescent`, 4.2 s), so he isn't high and then suddenly low.
- The music plays on under the canopy and ends on the touch (`setSong('none')` and a `sting` at `T.TOUCH`).
- The landing didn't fit Area 1: the guard, his hut and the old snowfield are gone. The glide is over Area 1's own night (snow.js
  `snowBackdrop`) with slate shoulders over the cloud sea. The landing is drawn in Area 1 itself with the game's art (art.js `bakeRoad`,
  `drawRoadBack`, `drawRoad`, the cloud sea, snow.js `drawSnowOver`) at world scale: down onto the start's floor, a run to the road's
  start, the canopy settling onto the road's own chute (`snow.chute`, the road drawn without it until then), rig and mask off, pistol out.
  The camera eases out to the game's own start camera (`roadCamera`), and bars, vignette and grain go over the last second, so the last
  frame is the game's first; the page keeps its camera still under the fade (client.js `handoff`). The road's backdrop and sprites are
  made while it's black at the start (`landReady`).

Mine, unconfirmed: the three fall shots' framing and timing, the credits' size and place, the islands in the glide, the landing's path,
the draw of the pistol. ~81 s.

### Fifth pass (Nov 16, his notes)

- The parachute was missing as he came down in the landing (not drawn before the touch); it's there the whole way now.
- The coin, richer: baked once at 160 px (`coinFaces`: old gold, beaded rim, brushed field, an embossed P, a star on the back, a sheen),
  a milled edge as it turns, darker edge on, a flash when its face meets the light, a smear while it's fast. Its clock runs fast off his
  thumb, slow over the top and fast down into his hand (`coinPath`, 7 turns); the thumb cocks before the flick; over the top the camera
  pushes in close, the hold dims round it and a warm light finds it (`coinShot`), with a high shimmer (`coinglint`).
- The walk to the door: about a third the speed (`WALK_V` 22), chin down, the camera low and closing in; he stretches as he goes
  (`stretchAt`: an arm across his chest, the neck rolled both ways, knuckles cracked as he reaches the light; `crack`). sniper.js
  `walkPose` gives films the walk's pose so the head and hands can change.
- Tricks in the descent after "Directed by" (`stunt`, the shot 5.6 s now): a tucked backflip, a barrel roll (squashed through edge on and
  over), a laid-out front flip, then spread wide and back into the dive; a whoosh on each.

Mine, unconfirmed: all of the above's look and timing. ~83 s.

### Sixth pass (Nov 16, his notes)

- No camera hits on the beats in the plane: the snare punch-ins (`punch`) and the shake on every gear sound are gone. Shakes left (the
  bump, the leap, the fall, the canopy, the touch) and the engine shiver are smooth sways now, never a random jump per frame. The coin's
  push-in over the top is gentler (+1.1 zoom, was +3) and the snap-in on the slap is gone.
- The tricks: no barrel roll, no front flip, no spread. Two backflips back to back in one tucked roll (`FLIPS`), then the cut to the
  wrist. The descent is 2.9 s (was 5.6), so the film is ~2.7 s shorter.
- The landing's trees now match play: the film hid the road's chute by moving it off the map, which reshuffled the seeded forest
  (snow.js `dressOf` skips spots near props). Now it's hidden in place (`hideChute`), and the forest is cached by the road's floors.
- The ranges: the shadow faces were boxes with straight up-and-down ends and the rock ribs straight vertical slivers. Now each shadow is
  a wedge from the valley to the peak with a slanting edge, tiny runs stay lit, and the ribs are faint streaks down the fall line.
  drop.js paints with snow.js `range` (its own copy is gone), so Area 1's backdrop got the same fix.

### The anthem (Nov 28)

Adrian: "a good music for this, epic ones", the vibe of a stadium hip-hop anthem. `drop` (on his feet) and `dropfall` (the fall) rebuilt
in audio.js on one kit (`anthem`: stomp kicks, clap stacked on the snare, a chord hit with a crash on every bar's downbeat so the montage's
cuts land on it, a low string ostinato in 3-3-2, a held "ahh", trap hat rolls, a riser into the loop, toms in the fall); `drop` has a dark
piano hook (`piano`), `dropfall` a brass line that climbs. Same 96 BPM and D minor, so drop.js's cuts are untouched; `dropbuild`,
`dropquiet`, `dropair` unchanged. Mine, unconfirmed: every note, pattern and level; the melodies are original. The old track is gone.

### Cut A (Nov 28): the rebuild for skippers

Adrian: 17 of 20 testers skipped the film; "so boring and long", every second should hook. He picked cut A (keep the plane, cut it
down) from three, then asked for "more entertaining and more cinematic", no coin, the fall a little shorter but still long with the
credits in it, and a better gear-up than picking a gun up off the floor. Built: ~56 s, was 80 (drop.js header and `T`).

The thread: the Boss's train hunts the sky with a searchlight from the first second; the lookout seen far below from the plane is the
man the knife finds at the end. Shots: the beam across his eyes (`SWEEP`); the plane running dark, the beam sliding under its belly
(`MISS`), the camera tilting down the beam to the train (`DOWN`, `TRAIN`, `trainThread`, `beam`) and back up through a porthole; the
gear-up on his feet, 12 beats, hard cuts (`MONTAGE`: tags, the kick-up, load, holster, charges, harness and mask); the red, he walks
for the door at a plain walk and slaps the panel in passing (`SLAP`), the ramp, lightning showing the train far below (`LIGHTNING`,
in `aft`); the still close-up, "Did you hear me?", the goggles down as his answer (`GOGGLES`); green, the run, the front flip, slowed
to 18% at its top under the tail (`flipA`, `SLOW_*`); the title; the academy and "PARCHROME STUDIOS"; beside him, two backflips and
"DIRECTED BY PARCORE"; threading the train's two beams (`shotBeams`); the late pull (`shotAlti` waits on the needle); the lookout's
eyes, hands over the brazier, the canopy across the moon (`shotLookup`); the knife drop as it was.

His: cut A, the eyes, the hard-cut hip-hop gear-up, the front flip, the long fall with both credits, the backflips, the knife drop, no
coin, his five lines word for word. "Ramp is down. Ready when you are." is gone (I proposed it; he didn't object). Mine, unseen: the
searchlight thread, the beam ride, the kick-up (stamp on the case's lip, the pistol turning up into his hand: `KICK_*`, `CATCH`,
`kickedPistol`), the slap, the lightning, the goggles answer, the slow flip, the beams, the late pull, the lookout's shot, every
number and camera. Removed: the seated build, the bump, the coin, the pack swing, the panel insert and its guard flick, the slow
stretching walk, the descent shot.
Still to do (his "all in" brief): the art pass (hold, plane, sky, fall) with the War Room's light, then /rate.

### Cut A's art pass (Nov 28, his "triple A, War Room light" brief, then /rate)

Research (stills before): the hold was one flat wall; its quilting read as chain-link; the seats a red tiled band; the light map so mild
everything sat at one value, and the red phase a flat multiply that erased every shape; no shadow under or behind him; the plane a flat
grey cut-out; the cloud sea soft noise; the ramp a stick; the lookout's hands two black worms; the far train black boxes.
Done (mine, unseen): the hold rebuilt (`paintHold`: the hull curving overhead with the ribs carried round it, padded blankets in bays,
stringers with shadows, seats in depth, tread plate and roller tracks); `holdMap` darker with lamp cones and pools (the War Room's
multiply over the hold and him); the red now tints the light map instead of replacing it; his contact shadow and the work lamp's cast
shadow of him up the wall (`holdScene`); the plane's moon rim on every top edge; `cloudHeaps` (flat three-tone heaps) for the cloud
sea and between the fall's ranges; the ramp's top face; the far train with snowed roofs, wheels, an engine and spilled window light;
the lookout's brazier and gloves; cloud wisps tearing past in the fall; the close-up at the lip a full silhouette.
/rate, three rounds: 7, then 8, then 8 (hold 8, plane and clouds 8.5, ramp 8, beams 8, fall 8, the lookout 7.5). Under 9; what's in the
way: the round-head body drawn huge in the hold's close shots (its ink edges dominate; the hero style itself), the fall's mountains
from snow.js `range` (generic triangles, shared with Area 1's backdrop, not changed without asking), the lookout's gloves still simple,
the red webbing busy in the closest shots.

### /rate (Dec 5, Adrian asked: rate the plane-to-train film, flaws, ideas)

Rated 7 (texture 7, 3D 6.5, shape 7, joins 6.5, light 7.5, fit 8). Fixed (mine): the panel's "RAMP · JUMP" ran past its plate and read
"AMP · JUM" (`fillText` maxWidth). Left, unseen by him: rectangle notches in `cloudHeaps`; the work lamp's shadow of him cast onto the
open sky at the ramp; his eyes and monocle showing through the silhouette at the lip; closed "^ ^" eyes on the charges and the walk; the
six montage shots all one framing (jump cuts); the flyby plane a flat tube with props painted on its side; the ramp a plank, the opening
a ruled seam; under the tail the plane is a wall; the freefall body a ball; the castle and chase shots the same framing; rain falling
down in a fall; flat saucer clouds; canopy lines going off frame at the pull; the title over the moon and "MISSION 1" through him; the
lookout at the brazier in close but a different man in the wide; searchlights on the train in the film, on the hotel in play; the three
at the brazier a clone clump; a "COUNTING HOUSE" crate on the train (dropped Nov 28). `drop-shots.mjs` takes `WAIT=ms` (late marks
need ~5 s to load).

### Dec 5 build: his picks 1, 2, 3 and 8 from the /rate list (all mine, unseen)

1. Fixes: `cloudHeaps`' base spans its end lobes (no square notches); the lamp's shadow of him is clipped off the open sky; the lip
   silhouette is solid, the goggles read by a sliver of moon on the lens's front edge; the fall's sky sits 100 right (the moon clear of
   the title) and he dives lower (clear of "MISSION 1"); the canopy shot starts at z 1.9 so the canopy blooms in frame. Not flaws after
   all: the "^ ^" eyes were his 130 ms blink caught by two stills; the fall's streaks already rise.
2. The montage: one size per cut, never two alike in a row: the tags close, wide and low on the hold for the kick-up, the magazine close,
   low from the floor for the holster, the charges close, a push from his chest into his eyes for the mask.
3. The fall's body: a skydiver's track (`arch(1)`, `SPREAD_H`: legs straight back, arms to the hips). A spread box can't read side on (his
   head hides raised hands): he asked for "spread", this is my swap, his call. The chase: he's 5.2 (was 3.6) in the middle, the range
   rushes up, two searchlight sweeps from the train cross his goggles before and after the flips (`bodyPt`; the flash is drawn after the
   night grade: `night()` takes a shot's returned highlight draw). 9.6 screens a frame, 60 fps.
4. (his 8) The lookout's close-up: his own gloves cupping a lighter (the brazier warm off to the left), the canopy's gust bends and snuffs
   the flame, he looks up. The three at the brazier: one leaning in on its near side, two across it (`MEN`).

/rate after: 1 at 8.5, 2 at 8.5, 3 at 7.5, 8 at 8.5. The film stays 7: the plane, ramp and under-tail (3D 6.5) are the next pass.
