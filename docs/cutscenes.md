# Making a cutscene

Adrian, Nov 14: every cutscene (entrances, endings, intros, lifts, anything with movie bars) should be as cinematic as Area 17's ending
(`site/rescue.js`, docs/mae-escape.md). That film is the reference: read its `shotAt` before writing a new camera.

## The camera

- **Never one shot type on repeat.** Cutting to whoever speaks and slowly zooming each time is the thing Adrian called redundant. Give
  every line or beat its own kind of shot, and don't use the same kind twice in a row:
  - **Two-shot**: both people in one frame, e.g. "Look at her." on Kalpe and Mae.
  - **Reaction shot**: the listener's face, not the speaker's.
  - **From behind one of them**: one person at the edge of the frame, the other across the space past them.
  - **Reveal**: pull back and up off a person to show what they're talking about.
  - **Still close-up**: no move at all, after moving shots.
  - **Push-in**: on a threat or a decision.
  - **Insert**: a hand, a hook biting, a cask.
  - **POV**: what someone sees (the scope).
- **Cut on action.** Change shots on a movement (a turn, a punch, a wall slamming up), not in the quiet between.
- **Let action enter the frame.** A still camera that a body flips or drops into hits harder than a camera chasing it.
- **Crosscut** two things happening at once (Mae falling / the hook flying in).
- **Hand-held in action, steady in calm.** `handheld(t, amount)` for drift, plus a knock on every impact (`jolted`). Calm scenes stay still.
- **Tilt the frame sparingly** (`roll`, at most ~0.04, only when things go wrong). The client turns the view by `cam.roll`. Keep the zoom
  at 1.6 or more when the view is tilted, or the corners show past the arena.
- **Impacts:** a punch-in on the hit, shake (`Fx.addShake`), and for the big ones a **hit-stop** (time stopped for ~130 ms) and a
  **speed ramp** (slow, easing back to full speed; `slowmo` in rescue.js scales the particle and debris time).
- **End on a long, slow move** that lands on what matters next (the new log bridge).

## Close-ups happen in the scene

- Never cut to a separate screen-space picture with its own background. Zoom the camera into the live scene and have the hero do it
  there, with the world still going on around him: the reload is drawn on the Sniper's own hands while rounds hit the wall beside him.
  The blurry far background at high zoom reads as depth of field. That's fine.
- Heroes stamped from sprites go soft past about 3.7x zoom. A hero the camera gets tighter on is drawn with `drawHero` (vector),
  and can move his hands with `reach` (`[[farX, farY], [nearX, nearY]]` arrays, not `{x, y}` objects).
- Physical moments get real motion: wind-up, contact, follow-through, recovery. A thing that breaks breaks into pieces that fly, bounce,
  settle or splash (the wall punch: `WALL_BITS`, `shatter`, `stepRubble`), not a sprite that sinks and fades.

## Rules that stay

- Movie bars (`drawBars`), skip asks first (`#skip-ask`), only the `now` you're given (`cineNow`), dialogue as film subtitles with full
  reading time, drawn with rescue.js `drawSubtitle`: over the picture just above the bottom bar, where films put them, not in the bar
  (Adrian, Nov 16). A voice on a radio is a subtitle too (`radio` true: "HARROW · RADIO", italic), never a card over the picture.
- Never an instant cut (Adrian, Nov 16: "everything should be smooth"). Change shots with a camera move, a cut on action covered by a
  whip pan, or a dissolve (drop.js `TRANS`, `WHIPS`, `porthole`). A montage cuts on the music's downbeats.
- No canvas `filter` or `shadowBlur`, no gradients made per frame (bake them into a `sprite`).
- One grade across a run of films (Adrian, Dec 6, Area 2: grain came and went, the picture brightened and darkened between parts): keep
  grain the same and pass `glide` to `K.post` so vignette and grain ease instead of stepping, and the next film starts from them. A film
  that follows another starts on the last one's camera (same clamp, no handheld at the end) and holds it through the page's 1.1 s dissolve
  before it moves; its first frame bakes nothing (warm the bakes in the film before). Check with `browser-tests/luma-probe.mjs`.
- Timings live in one table (`T`). Two moments with one name silently overwrite each other (it froze Area 17's camera once), so add
  names through a guard that throws on a taken name (`moreT` in rescue.js).
- Run the whole film headless after edits: a Node run on a stub canvas like `browser-tests/rescue-run.mjs` catches errors and NaN
  cameras in seconds.

## Whose calls

Adrian's: the rule itself, "learn how movies work", close-ups inside the scene, things breaking into pieces instead of vanishing.
Mine, unconfirmed: the list of shot kinds and techniques above, the numbers.

## The full cutscene rule (moved from CLAUDE.md, Nov 22)

- **Cutscenes:** as cinematic as Area 17's ending (Adrian, Nov 14): follow `docs/cutscenes.md` (varied shots, cuts on action, close-ups inside the live scene, real breaks). Movie bars (`drawBars`), film feel. Never an instant cut: camera moves, whip pans on the beat or dissolves (Adrian, Nov 16). Nov 20 (Adrian): busy camera moves are bad, above all on talk (no drift, handheld or zoom on dialogue); he tried hard cuts the same day and didn't like them either, so shot changes are slow, smooth moves (raid.js `follower`, a critically damped spring). Subtitles over the picture just above the bottom bar (rescue.js `drawSubtitle`); a radio voice is an italic subtitle marked "· RADIO", never a card (Adrian, Nov 16). Skip asks first (`#skip-ask`). J skips the line on screen in every film, never the film (Adrian, Nov 20): lines report what's left of them (paint.js `sawLine` from `drawSubtitle` and `drawBubble`, `takeLine`); lastcall.js `base` films jump their own clock (`S.talkSkip` false while J is yours, `S.skipMax` never past a freeze), other films give `skipLine(ms)` (client.js `drawScene`), entrances move cineNow (`skipLineJ`); films with their own J for lines keep it (drop, intro, vent, lift, cage, rescue, outfit). Entrances use only the `now` they're given (`cineNow`). Subtitles and bubbles type on (Adrian, Nov 17: quick, smooth; heroes.js `stampTyped`, `TYPE_MS` 17): `drawBubble` takes the line's age as its last argument, and J on a typing face-off line finishes it first. Bubbles are a plain slate card with one dark edge, gold name, cream words (art.js `bubbleShape`; look mine). An enemy's name, on bubbles and subtitles, is red (Adrian, Nov 18; heroes.js `nameInk`, its `FOES` list). Pause anywhere in a film (Adrian, Nov 17): the pause button top right (`#scene-pause`) or Esc opens the menu, which freezes `cineNow` and the sound (`syncFreeze`, audio.js `pauseAudio`); Back to map from there ends the film.

## Taps, skips and phones (Nov 23)

Adrian's calls: no bars over a phone's films; bigger subtitles on a phone; a tap never fires; Skip and pause hidden until a tap, then 3 s, a tap inside those 3 s skips the line (PC too); the first skip finishes the typing, the next goes on to the next line with no blank; fast-forward through whatever happens between lines rather than a jump (his pick of three); mouse move or click shows the buttons on a PC (his pick); film timing itself unchanged (he chose this over cutting every gap to Harrow's).

How: paint.js `sawLine(left, typing, text)` / `takeSkip` / `ffRate` / `stopFF`. client.js `revealCine` (body class `cine-ui`), `filmOn`, `filmWantsJ` (played, a prompt up in the last 250 ms via film.js `promptSeen`, an aim, or `holdShoot`: then a tap isn't J and the fire button shows, act `shoot`), the fast-forward moves `cineOff` in `frame` and stops at the next line, after 1.2 s real, when the film wants J, on pause or the skip ask. entrance.js `setNoBars` (a phone's films only; played parts keep their bars). rescue.js `SUB_S`.

Mine, unseen: the 5x rate and the 1.2 s cap; 1.45x subtitles at 62% of the width, 3% off the bottom; the standoff's phone prompt "Hold the fire button: rise and fire" and "Tap the fire button" for a film's aim (the old ones said to hold or tap the screen); the vent's own J (straight to the next line) kept as it was; Area 17's escape gets the fire button for its scope, a tap only moves its talk on.

## Posing the Sniper by hand (Dec 6, from "The Rocket"'s /rate)

- A turn is a quick flip with at most a slight narrowing (brutefilm.js `turning`); squeezing him edge-on to nothing reads as a paper card.
- His head is as wide as his shoulders: lean him only so far (about 0.35) and keep the hands at chest height or out past his face, or the head hides them. Check a close still of every hand beat.
- A roll turns as far as it travels and keeps its lowest point on the floor (brutefilm.js `ballLift`); never spin him in place.
- Never land him on a body or a prop he would stand on; the game's own dash, air dash and run frames beat hand poses for those moves.

## Making it a movie (Dec 6, from "Whiteout"; the `/cutscene` skill runs this)

Adrian, Dec 6: "Go all in... animations, camera movements, camera cuts, shakes, effects like film grain, lighting, shading, and good
texturing, plus vignette or any effects that make it feel like a mastery. Just don't overdo it, make it look professional, like a movie
scene. Everything should be smooth, that's the main rule. Realistic looking, but still following our design and theme."

**Smooth first.** Every camera change is a critically damped spring (raid.js `follower`; escape.js has a local copy); tau 1.2-2.6 s for
shot changes, 0.6 s only on a fall. Nothing pops: a pose that changes draw order (an arm over or under the head) changes where the hand
is outside the head; a hand-off between two drawings (a fall into a hang) ends the first exactly in the second's transform (escape.js
`rot2` works out where). Particles grow and fade, never appear at full size. Speed ramps ease (`mix(0.4, 1, span(...))`), hit-stops are
~130 ms and hold the body's clock, not the camera's.

**The lens** (filmfx.js `drawLens`, in `over`, eased in with the bars): a grade (multiply, a pale tint toward the scene's light: cool
`#d4dcea` at night, warm for lamps; 0.8-0.9), a vignette (0.7-0.85), grain 0.06-0.08. Past grain 0.12 it reads as noise; a grade
darker than about `#c8d0e0` muddies the art. That's all: no bloom passes, no chromatic aberration, no lens flares.

**Light.** Figures and props the room's light should fall on are drawn in the film's `back` (before the light map, so the hall's
"triple A" light multiplies over them). Things that give light (muzzle flashes, strikes, lamps blooming in steam or smoke) are drawn in
`front`, with `'lighter'` and one baked glow sprite stamped at a size (`stampGlow`); keep them small: a muzzle glow 14-30 world wide, a
lamp bloom 110-160 at 0.3. A glow that looks like a sun is too big or too strong.

**Atmosphere (steam, smoke, fog, dust).** Bake the mass once and move it; never paint a cloud per frame.
- A bank: rows of overlapping rounds painted in flat colour on a tiny canvas (one pixel per eight world units), each row shaded top to
  bottom as one piece through a scratch canvas (lit crest, shadowed foot) so the crease runs along the row, then scaled up twice: the
  scaling is the softness. Never a shadow or a highlight per round: per round reads as polka dots or fish scales.
- Puffs: a soft sprite with no bright core (stops .55/.36/.12/0), many overlapping, growing, fading. A jet is a stretched soft column
  under the puffs, with puffs spawned along the stretch they cover each frame; spawn by `rate * dt`, not per frame.
- Clearing it: one soft ramp (escape.js `drawBanks`: the solid part, the ramp through a small buffer cut by a baked fade with
  `destination-out`, the torn part). Strips with stepped alpha show as vertical bands, which is the "no ruled lines" rule broken.
- Things inside it are lost in it: fade what's drawn over the mass by its density, skip what's fully lost (saves pixels).
- A figure in it reads as a shape: the nearest one (the Sniper) as a dark tint over the lit mass, as thick as the mass round him
  (escape.js `shaded`, `drawYouVeil`); a far one only against a light behind it (move the light to where he crosses, not him to the light).

**Camera.** The shot list in a table of times (`S`), a goal per phase, one spring. Wide enough to read the action (Adrian, Dec 6: "zoom
out so we can see more"): 1.0-1.5 while things happen, 1.7-1.85 only for an insert. Handheld only in action (`hand` 0.2-1.2), a knock
on each shot (`jolt`), a roll only on a fall (≤ 0.022 here, zoom ≥ 1.6). The client clamps every film camera to the arena's view
(client.js `lv`): a goal past the edge won't be reached, so time the beat while it's still inside, or ask for `wide` and paint what's out
there. Keep everyone the shot is about fully in frame, nobody cut by a bar; check where the spring is at that moment, not just the goal.

**Bodies.** Read "Posing the Sniper by hand". The big round head hides any hand near it and an arm (16.5 units) can't lift a hand clear
of it: hanging is a forearm over the lip, chest to the edge, head above (escape.js); a hand that must rise above the head goes out to the
side, with `P.over` so it's drawn over the head. Check a close crop of every hand beat.

**Realism that doesn't break the story.** Every escape answers "why didn't he just shoot him?" on screen: no moment where the hero is
in the open with a clear line. Cause before effect (the remote's click before the dumps blow).

**Stills and /rate.** Give every film a dev start and a freeze (escape.js: `&esc=ms` starts that far in, `&hold` holds it), take
stills of every beat (`browser-tests/url-shot.mjs`), crop the bodies at 2-3x, mark every flaw, score it (story, camera, atmosphere,
bodies, light; overall no more than half a point over the lowest), fix the worst, again; at most three or four rounds, then tell
Adrian the score and what's left. Run the film's stub-canvas test after every edit. The budget: about 8 screens of pixels a frame
(`browser-tests/film-perf.mjs`).

**From "Behind the Wall" (Dec 6).** A dev start (`&at=ms&hold=1`) fires every earlier one-shot at once and piles old bursts over the
still: lastcall.js `base` takes `S.quiet` (the start's moment) and marks one-shots more than 600 ms before it fired without running them.
Check every talk still for the listener's face under the subtitle (they sit just over the bottom bar): a seated man's head is low, so
frame the speaker high. A prop that matters (the case) gets an insert of its own the first time it's named, and never hangs in front of
a face through a talk: set it down. A prop drawn with gold L corners reads as a selection bracket and a round dial as a power button:
corner caps are triangles folded round the corner, a combination lock is three little wheels.

**From "The Duel" (Dec 17): the fight's own bodies.** Adrian can tell a film body from a game body at once. Put people in a film with
`stampHero` and let the body work itself out from its path: duel.js `person` takes a function of time (where he is, his facing), reads his
speed off it 8 ms either side, and the fight's own walk, run, turn, jump, landing, skid, hit and cloth follow. Only what the fight never
does gets a pose, as a state in `STATES` (a table of frames on the same rig), picked with `cs` / `ci`. Give each one a number for `id`
(cloth and eyes are kept per id). What to check: two bodies closer than about 30 units overlap into one; a man behind another at a
different height stacks on his head like a totem; a straw hat needs its own `headBox`; a flash drawn in `over` greys the bars (draw it in
`front`); a blade's smear starts where the cut starts, not in the wind-up; a picture that ends inside another's sky must dissolve into it
or it rules a line. For stills of motion, run the page on a stepped clock (fake `performance.now` and `requestAnimationFrame`, 16.7 ms a
frame) and stop it on the moments wanted: the springs, cloth and particles are then the real ones, which `&hold` never shows.

**Light on stamped bodies, and motion checks (Dec 17, "The Duel", second pass).** A place's light on a body (duel.js `relit`): paint
the body on a buffer the size of its box (clamped to the picture), a night fill `source-atop`, then each light cut to the body's shape
and laid on with `'overlay'`. Never paint a light over the body `source-atop`: it turns the ink outline's soft edge pale, a halo round
everyone. A rim light is the body less itself moved sideways, moved in a little first so the band sits inside the outline; it can be
half size (it's soft and most of the pixels). That held the busiest shots under 8 screens. Camera: ease the goal itself (a short
low-pass ahead of the spring) and a change of shot never jolts; in a fall, aim where the bodies will be ~300 real ms on (`slowOf` for
the slow motion) or the spring trails them out of the frame. Before rating, walk every body frame by frame in node (scratch
`pops.mjs`: jumps, speed kicks, rotation jumps, facing flips with no turn, the camera's acceleration): a facing flip in the air is a
mirror pop; carry the rotation round (a backflip) and turn with the game's `turn` frames.

**Gunfights are 2D** (Adrian, Dec 6, the lift's lobby shootout): tracers fly and are gone where they hit; no bullet holes, splinters or dust on walls. A round's line never passes through a body it doesn't hit (aim misses over heads, keep shooters out of other lines). A body falls like a rod about its feet (vent.js `rodFall`), after a hit-stop. Where a clip opens onto more of the set, hide its edge behind a jamb or post so nobody is cut down a ruled line. Stills: `url-shot.mjs` needs `KEYS=q,1500` on a film, or the page waits for a key to unlock audio and shoots black.

**Darkness (Dec 6, "Lights Out", after Adrian threw out the steam).** A room going dark is its light map, not a black box over it:
bake a second map (night blue, the real light sources only) and mix the two by one number (workbench.js `setBenchDark`, blended in a
small buffer, never per pixel). Lights die with a stutter and a sound per pop. Lamps baked lit into the art must be drawn dead once off.
Being blind is your eyes, not the room: a short black over everything that gives no light, eased off as you adjust. A muzzle flash is
a light: one wide warm wash for a blink that reveals the scene, then gone. Shapes against a bright night are silhouettes (escape.js
`shaded`), lit fully by a flash. In the dark, sound carries the story (boots, a hop, a clank, a hum), so time each sound to a beat.
Adrian doesn't like big smoke or steam filling a scene.

**From "Already There" (Dec 6, Emman).** Make the logic visible with a cause the audience can catch: the sun glints on the scope, the hiding man's ferns shiver, and the lines pay it off. A laser in air is seen only where dust catches it: a faint line with a few twinkling motes moving along it, the dot trembling a hair with the shooter's breath. Particles and drifting leaves run on real time through a held talk, so the world doesn't freeze while they speak (hit-stops still hold them). A film can choose its music per moment in `tick` (song by story time, `setSong` is a no-op when unchanged), which survives a Skip or a dev start; hand the fight its own song on FIGHT! with the stop's `goSong`.

**From "Second Swing" (Dec 6).** "Why didn't he just shoot?" can be answered by the place: put the foe between you and the low sun as
your sights come onto him and let the glare (a bloom on the sun, a short warm wash over the picture, the chin dropping off the light)
take the shot. A weak glare doesn't read: it needs the wash. A talk glide across a wide gap should start on the last word of the line
before, so the next speaker is framed when he speaks. A prop flying into place lands on screen: hold a shot that has both the thrower's
side and where it lands, and hand off to the scene's own drawing of it with the same call, drawn in the same layer. A shell breaking off a body (Bourbon's, Dec 6): straight cuts from one middle read as a
pie chart and clean plates with ink read as paper; cut along jagged cracks that start a little off the middle, clip each piece twice
(its own outline, then the stone's, so no crack runs past the edge), ink only the cracks over a dark band of raw stone, and drop the
pieces under gravity onto the floor or past its end, never easing them to a rest in mid-air.

**From "Lights Out", reworked (Dec 7).** Slow motion is the world's clock, not the camera's: one piecewise-linear rate (`KNOTS`, eased
in and out, a zero stretch for the hit-stop) integrated into `wt(t)`, and everything in the world (bodies, the walkway, sparks) reads
`wt`; the round in flight and the camera run on real time, so the bullet crosses at a readable speed while the world crawls. Something
the camera must catch has to happen where the room lets the camera look (client.js clamps film cameras): slow whatever carries it.
Never tint figures toward a pale colour to show them in the dark: copies drawn one per body double where they overlap. Draw them as they
are under the dark light map, and composite any extra pass for several bodies into one buffer first.

- **Past a room's wall** (Dec 8, the Kennel Block): when a talk's shots need to look past the room's end and the next space is lit, cover
  it in `over` (screen space, before the lens) with black and a soft baked fade, placed with `at()`; drawn in `front` the floor's lip
  still shows over it. Give the camera `west`/`wide` too, or the page holds the lens inside the road's view round you.
- **Dev stills of a talk** (Dec 8, cage.js): `&line=N` steps the staging through every earlier line on a fake clock (so walks, hops and
  carried things are where they'd be), `&hold` freezes the line, `&age=ms` how far in. Any "has it happened" test must not assume the
  clock is positive (the fake clock runs below zero).

- A long chase across a place (Dec 9, "The Wallow"): build the runner's path as a table of runs and real arcs (`PATH`, `runAt`) and the
  chaser's run once, as a plain chase law stepped at 10 ms (`CHASE`), so a Skip, a dev start and a held still all land on the same
  frame. Frame it ahead of the runner, low enough for the floor he's on, and widen as the chase ends so the chaser's last try and the
  landing share one shot. Check stills against the bars: a camera target must leave the body's head under the top bar and the feet over
  the bottom one; a scene at an arena's bottom edge needs the page's `low` room (and nothing black under it).
- A film that holds all its talk itself needs the page to still run it: a stop with no face-off lines gets `filmTalk` (client.js).
- **From "Freight" (Dec 10, Mech William).** A film's `hero(g, o, id)` gets the client's one reused drawing object (client.js
  `heroLook`): copy it per id as it comes (`{ ...o }`) before drawing two bodies in one call, or one gets the other's look. Measure a
  giant against his drawing, not his hitbox (the mech's stacks stand 190 over his feet, twice his hitbox's 108 by eye). Stills on the
  shared headless Chrome (9333, or any port another session found) come out blank or at the wrong moment when other tabs starve it or
  steal focus (a held film's clock only absorbs 100 ms a frame): close only your own tabs after each still, wait 11 s, retry a blank.
- **Adrenaline over calm** (Dec 9, "The Wallow"): he called the chase childish, a calm rework (a silent wade, one strike, a short run,
  no chase cue) was built on a review's advice, and he threw it out: "this has no adrenaline". Fixing a film that reads childish keeps its
  speed and danger; ask which beats bother him before cutting any.
- **Played asks on one clock** (Dec 10, Emman's "feeding chute"): a film with asks keeps one story clock `u` that the asks drive: it
  freezes while a ring fills on real time (a lunge or a closing jaw holds mid-strike), runs at half speed for an ask you answer on the
  move, and stores where each ask was answered so the threat carries on from that exact point (no pop between the frozen frame and the
  run). A miss jumps the clock back to a restart point under a black dip; cues fired before it stay fired, later ones fire again.
  Put the ring ahead of the player on the side the threat isn't (a ring beside the player sat on the croc).
- **Moves that must look like the game's** (Dec 12, Emman's opening, after Adrian called hand-posed jumps "so bad"): record the path once
  with sim.js `movePlayer` on the scene's floors, keys pressed by position as a bot would, one row a game step (perch.js `REC`), and draw
  it with film.js `gameBody` given each row's `run`/`vy`/`ground`/`dash` and the table's clock as `t` (holds and hit-stops then hold the
  sprite). Read where things land from the record (`LAND`) instead of placing them. Its sounds are the game's (`hop`, `dash`). A still
  can't show the sprite's flips (it watches time pass); judge those live.

- **Bodies in a film move on the game's own body** (Dec 12, Area 13's cell, Adrian: "it should look the same"). Give each body an `id`
  (sniper.js's `watch` keeps landings, turns and head lag per id; films without one all share -1). Jumps use the game's numbers (480
  px/s up, 1440 px/s² down) and the sprite's own frames: force them with `cs`/`ci` on a stamped body (`launch` for `LAUNCH_MS`, `air` by
  vy, `land` by fall speed for `LAND_MS`; cage.js `jumpState`), or pass `pose: STATES[s][1](i)` to a live one; walking live needs
  `walkD`. Take-offs and landings fire fx.js `trigger({ k: 'jump' | 'land' })` for the game's dust and sound. A cast uses the gear's
  casts.js move (`cast: { g, u }`).
- **No loose particles left on a floor:** drops and debris that settle read as a row of dots; fade them the moment they land.
- **Stills of motion:** `INIT` in url-shot.mjs runs a script before the page loads; slow the clock with it (wrap `performance.now` and
  `requestAnimationFrame` by K) and take a `BURST` to see a jump or fall frame by frame. `EVAL` can press keys on a timer (A/D in time
  with a swing) to reach a played beat.
- **A match cut that hands off** (Dec 15, Area 1's roof into "Let him come."; roofblast.js `drawShard`, `drawGlint`): the thing that
  flies at the lens must be one of the event's own pieces, leaving with it (Adrian threw out a torn iron sheet arriving 3 s later as
  "so random"). Born the size of the other bits, its distance falls away exponentially so it grows steadily; push the camera in so it
  travels less. It flares into a glint and a white at a fixed point of the frame (`GLINT_AT`); the next film opens out of the white on
  its own glint at that same point (its first camera solved for it), so the dissolve can be short (client.js `nextScene(make, 120)`).
  Hold the white a beat in the second film: its first bakes land there.
- **A flat painted fireball** (Dec 15, roofblast.js `drawFireball`): one mass (lobes round a rim, one big filler in the middle), each
  hotter tone the same mass shrunk toward its hot base. Shrinking every lobe about its own middle gave each lobe its own rings (polka
  dots); grey haze puffs drawn over it greyed its heart; a stem left on the mouth as it cools reads as a black ball (burn it out bottom
  up). A slowed world clock (`bclock`) runs the fire, the pieces and the walk; the flash, sounds and camera stay on real time.
- **A film people skip** (Dec 15, Area 4's cable house, Adrian: "most people just skip it"): the fix was length and agency, not polish.
  Count the ms to the first ask (it was ~24 s of a man opening crates) and cut to the bone: enter late (he already has the rifle),
  leave early (no walk-up, no long talk). Leone's tension is stretch then release: a held breath, the music gone, then the crack. A POV through a scope was rejected (Adrian, Dec 15: "unreal, doesn't fit
  the 2D world"): stay side on. Give the why of a move on screen before it ("why not shoot from far?" his cover takes your round, his
  answer makes standing still a loss, the bolt's clack is the window), and draw the player on the game's own body (film.js `gameBody`)
  so a run, a shot or a dash looks as it plays. A timed ask (`timed`
  on a gate: the ring fills on real time, the world still) tells a second J ask apart from a frozen one.
- **Hanging the big-headed body**: a hand on a deck at head height or up over the head is hidden by the head or crosses the face.
  Cling to a rope at chest height (the rope down his front, both hands under the head) and let one hand go for the next beat.
- **Too fast to see** (Dec 17, "Already Done"; Adrian: "like you wont notice they even did it"; that film was then dropped, "too fast and too weird": one such beat inside a film, never the whole story): speed is read off what's round it. A
  countdown you can watch (one card falling, close, in silence), the act in about 60 ms on its touch (one impact frame: `difference`,
  then `saturation`, then a cream `multiply`, under 50 ms, once), the frame thrown after him (tau 85) to where he already is, a second of
  nothing with the guns still on the empty spot, then the results one at a time. Dark ink smears vanish on a dark room: give them a light
  edge and his own colour, and draw them over the light map. A cue, a staff, a long gun: place the thing first and the hands on it.
- **Bringing an old film up to the rules** (Dec 16, Mae's outro): keep its shot table and wrap it: the shot function's goal goes
  through one `follower`, its zoom mapped into range (`1 + (z - 1) * 0.5`, capped), and hand-held, knocks and kicks collected into
  an offset added after the spring (springing them smears them). An old wide bake drawn under a 2x camera blurs: bake it at 1.6x and
  keep it while it's at least as sharp. A hard disc for a flash reads as a polka dot: draw a soft glow `lighter`.

**Carrying someone, light and a film's own frame** (Dec 17, rescue.js; mine):

- Never turn a standing sprite on its side. Draw both bodies with `o.pose`: the carrier with `armOut`, then who's carried, then the near arm
  alone over them (kalpe.js `kalpeArm`, sniper.js `bodyArm`). Hair hangs by the world's down (`o.hang`).
- Light bodies with larchfall.js `litHero` and the arena's own sun, plus your film's blasts. Anyone holding still: lit once, stamped (`litStill`).
- A close-up of something the game stamps small: `doubled` (heroes.js). A film with its own arena bake says so with `ownWorld`.
- A spring camera needs about 1 s to arrive: two shots under a second apart mean it reaches neither. Give each its time, or frame both.

**From Mae's outro, second pass (Dec 17; mine).**

- **Start where the player stood.** A film that follows a fight takes the player's real spot from the first `hero` call and gets them to
  their mark by the game's rules: plan the path once with sim.js `movePlayer` on the arena's floors (keys by position, and for every jump
  try going on without it first by the same rules: jump only if that lands in the water), draw it with `stampHero`, and test the plan
  from every floor (rescue.js `planHome`, rescue-run.mjs). Open the camera on the fight's own frame (seed the spring with it).
- **Carrying a big-headed body**: lay her across him (one forearm under her waist, or both arms across his chest), never over the
  shoulder (her head hangs at his knees). Turn her whole body to the hold, then hang what's free by the world's gravity (convert the
  world's down into her turned frame), with a pendulum driven by the carrier's acceleration. A scalar passed to a vector blend gives NaN
  and the head draws in the wrong place silently: check a pose's numbers when a part ignores its frame.
- **Ropes**: a Verlet chain (18 points, 12 passes) pinned to what holds each end; slack on the throw, taut under weight, free after the
  let go, flicked off and falling. Step it from the film's own clock so a held still holds it.
- **Find scenery by measuring it**: draw a world grid over a held still (temporary, behind a URL flag) before placing anyone on a roof or a
  ledge that's only in the backdrop. A dark roof at night reads as sky: give it a faint moonlit edge, and a contact shadow under feet on it.
- **Glows**: a radial glow with a step in its stops (.22 at half radius) reads as a hard disc; four of them on a tower read as polka dots.
  Fall off smoothly to nothing, and keep the small blasts faint.
- **A laser is a story device**: stop it at the first thing on its line (circle tests against heads), and keep bystanders out of it.

**From Harry's pet (Dec 18, beast.js; mine).** Something huge waking: keep the player and its eye in one picture (a close-up of the eye alone
loses him). A thing that blocks the way must show what holds it up (a rock stack, roots from the roof), or it reads as floating. A played ride
as its own scene on the road's own art: hand over the camera and the player's x, and warm the next scene's bakes a few ms a frame while it
plays. **One place into another in one shot** (Dec 18, the dive into the canal): make the next scene up front and draw it in this film's camera
past a line, its back layers, then the bodies, then its front and light, and stand something solid over the line (rock, a gatepost). Hand over
the same body, camera and clock, and let the next scene draw that very frame.
