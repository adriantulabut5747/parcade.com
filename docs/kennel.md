# Area 13: The Kennel Block (the cell and its film)

Planned Dec 8, 2026; built the same day (cage.js, kennel.js; notes in docs/campaign.md). Replaces William's workshop (clockart.js, the cell) and the cell talk (cage.js, campaign.js `CAGE_ROAD.talk`). The catch
before it (catch.js) and the run after it (clockrun.js, station.js) stay. Read docs/cutscenes.md and docs/2.5d.md before building.

**Adrian's calls:** the Kennel Block (pick A of Kennel Block / Cold Store / Lockup); underground; lots of kennel cages, dogs on top of
them; a torture room: chairs, fresh and dried blood; people hanging upside down, some of them the Boss's men; The Boss here (Ken dragged
him in at Area 4), alive with many wounds, tortured for the Black Case's code, which he never knew; the hanging cage and the swing into
the gear kept (dropped Dec 8 for a water tank, his pick); you leave The Boss (no time, he isn't that important); no Parker in the film; every line picked one by one (below); lines
with actions while they talk, like Area 4's raid; nothing slow. **Story (his):** The Boss is a spy, a secret agent: that's why he won't give
either brother up. Parcademy knows Parker isn't dead (Kalpe's "Nobody kills Parker." in Area 19 stays).
**Mine, unseen:** the layout, props, light, every action and timing below.

## The room

Same footprint as the workshop (clockmap.js `ROOMS` cell, -560 to 640 from `CELL`, 250 high, bars on, floor to ceiling between them),
so the cage, `GEAR`, `FREE`, the doorways and the run keep their numbers.

- **Underground:** a dug vault, not a building. Bare rock showing between brick arches with iron straps, seep stains down the rock, a
  stone gutter along the floor into a big round drain. Flat painted, no noise (Areas 1-4's styling).
- **Left (-560 to -380):** ~~stone stairs down from the left doorway~~ (gone Dec 9, Adrian: no stair, no high doorway). The back wall
  bare there; Calli's ink doors open on the floor at -505 (in) and -540 (out), clear of the empty chair and the floor's own doorway at
  -575, which is the way out for Otto, William and you. The weapon rack on the pier: your pistol on it (no bag in the room since Dec 9).
- **The chair (-380 to -150):** white tile sloping to the drain. The Boss strapped in a steel chair bolted over it: jacket gone, shirt
  torn and bloody, tie loose, one eye swollen shut, cuts on his face and arms, his hat on the floor. A second chair, empty, straps open.
  The steel table: the Black Case shut, snapped drill bits round it, a stethoscope. A tool tray (pliers, a hammer, his rings in a dish).
  Hose on a wall reel, two buckets. One caged lamp on a cord over the chair: the room's only warm light. Fresh blood under the chair
  and in red runs to the drain; older dark stains on the tiles and a handprint on a cage. No gore: stains, runs, drips.
- **The back wall, end to end:** kennel cages stacked two high, some with dogs, some with men slumped inside (prisoners, still);
  dogs lie asleep on the top row, chained to it.
- **Under your cage:** one kennel cage at your left (-95), 40 tall, under the swing: the one Kalpe jumps onto to reach your bars.
  Your cage's bottom is 64 over the floor (chain 150, cage 90), so the swing clears it.
- **The hung men** (moved Dec 8 over the stair's foot and the chair's bay, where the shots are): three men hung upside down by the ankles: two of the Boss's men (suits,
  his crown pin), one in a work shirt. They sway; one groans now and then (alive).
- **The water tank** (Dec 8, replaces the gear): riveted iron on legs, fed by the hose reel's pipe; three hits dent it and spurt
  jets, the third bursts the cage against it, the seam splits and the floor floods to the drain.
- **Light:** the War Room's baked light map. The chair lamp warm, a cold bulb by the stairs, the rest dark. After the boom, a red alarm
  lamp on the wall turns and sweeps the room until you're out (the film's last minute is lit by it).
- **Sound:** dogs breathing and low growls, water to the drain, the chain's creak, the dial's clicks. After the boom: every dog barking,
  the alarm.

## The film

Every line plays over an action; no line waits for a walk to finish. The gap between lines is at most 0.4 s, except straight after the
boom (0.8 s of the room going mad). Each line keeps its full reading time (`readMs`). Talk shots are fixed; between shots the camera glides
on the spring (raid.js `follower`), never a cut. About 55 s from the first click to "Swing into the tank, kid." (Dec 8: the gear, then a rail, dropped; his pick: the water tank)

**Dec 9 rework (Adrian):** Shade out; Otto and Calli (Dusk) in. Mae and Calli come out of Calli's ink door (Area 4's, raid.js
`inkDoor`/`portalPut`) where the stair was, on Mae's old timing; no list, no bag (he called it over-acting). After the boom Calli orders
Otto and William to find who's inside, takes the case for Number One and leaves with Mae and Kalpe through a second door further left;
Otto and William run out the left doorway, where you go. **His:** all of that, the second door "more on the left", nothing blocked.
**Mine, unseen:** Calli's three lines and Otto's "That's my furnace.", every position, timing, shot and sound below.

**Dec 12 rewrite (Adrian: "too much character ... idk who's talking", the talk unclear, the portal bad).** The table below this one is
the old Dec 9 talk, kept for its history; this one plays now. cage.js `N` names each line's place in campaign.js `talk`.
**His:** Otto silent, a guard by the table (no lines; the hammer on his shoulder from the boom); the open: the blinks stay on you, then
the pan to The Boss, Kalpe walks to him slowly, and only then "For the last time, what is the code to the case!"; Calli out of her door
alone, the door shut, she walks over; "Where's Mae?" / "Oh, wait."; a door across the ceiling, Mae drops out, funny on a serious matter;
Mae talks on with the rest. **Mine, from drafts he took (rated 9 as words, unseen on screen):** William's cable house line, Mae's two
lines after the fall, the laugh moved before "So it was you.", Kalpe's shooter line, Calli's "go and find them", Mae taking Calli's
case line, "Floor, this time.", The Boss's "They're personal." (his "This is personal." changed). Mine, unseen: the fall (feet first,
tips back, flat on her back, up after 0.6 s), the ceiling door's look, every position, shot and sound.

| # | Who | Line | What's happening |
|---|-----|------|------------------|
| 0 | | | (beat) Blinks on you in the cage; 1.45 s after the last one opens a 1.8 s pan down to The Boss; Kalpe walks in from -470 to -300 at 55 px/s. 4.6 s. |
| 1 | Kalpe | For the last time, what is the code to the case! | Behind the chair, spinning the dial. Otto by the table, hammer head down, still the whole film till the boom. |
| 2 | The Boss | I’ve spent half my life trying to open that case, and I never could. | He spits blood into the drain. (Dec 12, later: his idea, my wording.) |
| 3 | Kalpe | Then I’m done asking. | The knife on his throat. |
| 4 | William | Number One still wants him alive, Kalpe. | Hosing; Kalpe takes the knife away. |
| 5-6 | | Tell me who sent the one in the cage. / Never seen him before in my life. | |
| 7 | William | He chased you all the way to the cable house. | Drops the hose, takes The Boss's jaw. |
| 8 | Calli | Has he talked yet? | Words wait 4.5 s: Calli's door opens at -505, stands empty 2 s, she steps out alone, it shuts, she walks to -435; Kalpe turns to her. (Dec 12, later, Adrian: Calli starts the talk once she's out.) |
| 9 | Kalpe | Only lies. | Two-shot. |
| 10 | Calli | Mae has been tracking whoever is hunting us. | Why Mae's coming: so her naming you means something (mine). |
| 11 | Kalpe | Where's Mae? | |
| 12 | Calli | Oh, wait. | Close on her. |
| 13 | | | (beat, 2.7 s) A flat ink door under the ceiling's beam (-276) over -380, a faint blue cone down from it; Mae drops out feet first, tips back, lands flat on her back at Otto's boots (thud, dust), lies there, gets up. |
| 14 | Mae | You forgot me again. | Facing Calli (Dec 12, later, Adrian: she jokes with Calli first). |
| 15 | Calli | You were very quiet in there. | |
| 16 | Mae | Next time, put the door on the floor. | |
| 17 | Mae | That's him, the one I've been tracking. | Wide, she turns up to you. |
| 18 | Mae | He beat Ken, Emman, Bourbon and Harry. | Kalpe walks to your cage. |
| 19 | | | (laugh) The Boss laughs; Kalpe hops onto the kennel under you. |
| 20 | Kalpe | So it was you. | At your bars. |
| 21 | Kalpe | Whoever shot our men at the cable house can't save you now. | Push in; the knife drawn back. |
| 22-24 | | (boom, Speaker x2) | |
| 25 | Calli | Otto, William, go and find them. | |
| 26 | Mae | If they came for the case, it can't stay here. | Kalpe takes the case. |
| 27 | Calli | We take it to Number One ourselves. | Her second door opens on the floor at -540. |
| 28 | Mae | Floor, this time. | She walks into it. |
| 29 | Kalpe | I'll finish you when I get back. | In with the case, Calli last. William to the rack, takes your pistol. |
| 30 | William | Greg, stay. | Then Otto and William out the doorway. |
| 31-35 | | (gone, then you and The Boss as Dec 9; his last now "That was business, kid. They're personal.") | |

Every open ink door lights what it faces, over the room's light (Dec 12, later, Adrian: "a subtle bluish glow, magical"; cage.js
`portalLight`): the ceiling one a faint cone down and a pool on the tiles; the standing ones a soft spill round them and a pool at their
foot. The case on the table is drawn before the people now (it was drawn over everyone at the table). Line 5 is now "Tell me who sent the
one in the cage." (mine).

The Dec 9 talk (superseded):

| # | Who | Line | What's happening |
|---|-----|------|------------------|
| 0 | | | Black: three clicks of the dial, a slap, a dog growls. 1.2 s. |
| 1 | Kalpe | What's the code to the case? | Two quick blinks open on the chair below you. Kalpe behind the chair, one hand in The Boss's hair, spinning the case's dial. Otto stands by the table, his hammer's head down on the tiles by the drill bits. |
| 2 | The Boss | I never had it, and I never opened it. | He spits blood into the drain. |
| 3 | Kalpe | Then you're no use to us. | The knife on The Boss's throat. |
| 4 | William | Number One wants him breathing, Kalpe. | William hoses the blood to the drain. Kalpe takes the knife away. |
| 5 | Kalpe | Tell me who sent this one after us. | Your cage creaks; every dog lifts its head; the knife points up at you. |
| 6 | The Boss | Never seen him before in my life. | He looks up at you, holds it, looks back. |
| 7 | **Otto** | He's lying. | Otto heaves the hammer up onto his shoulder. |
| 8 | William | He had a gun on you at the cable house. | William drops the hose and takes The Boss's jaw. |
| 9 | Mae | Four of our names are crossed off his list. | Ink drips gather on the left and open into Calli's door; the door stands open and empty about 2 s (Adrian, Dec 9), then Mae steps out, Calli behind her; the door shuts. Mae stands at -440, Calli at -485. |
| 10-12 | | | Kalpe on your bars; "So it was you."; the Boss only laughs (Dec 9, Adrian: his line cut); "your friend across the gorge". |
| | | | **The boom.** |
| 13-14 | Speaker | Fire in the furnace hall! / Somebody's inside! | Radio subtitles. The room up on its feet. |
| 15 | **Calli** | Otto, William, find out who's inside. | Otto and William turn to her. |
| 16 | **Calli** | If they're here for the case, it can't stay here. | Kalpe takes the case off the table. |
| 17 | **Calli** | We take it to Number One ourselves. | Her second door opens further left; Mae walks into it. |
| 18 | Kalpe | I'll finish you when I get back. | At the door, the knife up at you; he steps in with the case, Calli last; the door shuts. |
| 19 | **Otto** | That's my furnace. | Otto walks to the rack. William takes your pistol off it. |
| 20 | William | Greg, stay. | Turned to Greg under you. Then Otto and William run out the left doorway. |
| 21 | | | 1.5 s, no words: the camera drifts left after Otto and William as they run into the doorway's dark. |
| 22 | **Sniper** | Why did you cover for me? | Close on you in the cage; you shift and the cage sways. The Boss's head comes up. |
| 23 | **The Boss** | Because you can still hurt them, and I can’t. | Close on him, looking up at you. |
| 24 | **Sniper** | You tried to kill me at the Speakeasy. | Past your cage down at him; the cage sways; he looks off. |
| 25 | **The Boss** | That was business, kid. This is personal. | Out wide (him, you, the tank); up at you, then his head lolls. Into the swing. |
| | | | The swing: no hint on screen, ever. If the cage hasn't hit the tank 7 s after the talk (Dec 9: was 5) (or after Skip), The Boss says "Swing into the tank, kid." as a bubble from the chair, looking up (`swingTip`, `TIP_AFTER`). |
| 26 | The Boss | Go on, kid, I never saw you. | In play, as you pass his chair. |

**Dec 9, the window (Adrian):** after Otto and William leave, The Boss and you talk, two lines each (his pick B of three drafts),
A/D do nothing, J skips lines as usual; nobody tells you about the swing; 5 s after the talk with no hit on the tank The Boss tells you
(swinging without reaching it still gets the tip); the swing hint is never shown; Skip goes straight to the swing as before. Why: Otto
and William got away too fast, it felt like you could catch them. **Mine, unseen:** the 1.5 s beat before you speak, the shots, the
Boss's head moves, the cage swaying on your lines, the creak, cough and groan, the tip as a bubble, "Sniper" as your name (gold).
Rated 8.5 as film framing (stills): every speaker in frame, glides on the spring into the swing's wide; held back by your face being
dark inside the cage on your own lines, and a thin black strip at the left of the doorway beat.

**Dec 9, later (Adrian):** the Boss's answer to "So it was you." cut, he only laughs; the ink door stands open and empty about 2 s
before Mae and Calli step out; Greg by the tank reacts to every hit of the cage on it; the tip at 7 s; you face The Boss in the cage;
A/D walk the cage with real chain physics (a pendulum on the chain, you shifting your weight), and the break redone (the shackle parts,
the cage drops and tips). His picks: all of these. Mine, unseen: the reactions' poses and timing, the physics' numbers, the break's beats.

**Dec 9, fix (Adrian: "cage bugging, so hard to swing"):** the cage's front face was stamped half a cage below its back (two cages, the
front one sunk into the kennels), now both at its foot (cage.js). The rig let the cage tumble on its ring up to 85°, which ate the
swing; it now stays within 17° of the chain's line (cagegear.js `tipLimit`, `TIP`). Your push counts while you're against the bars too,
and it's a little stronger (`PUMP` 240): any pressing that goes with the swing, holding D included, gets the three hits in about 9 s,
the first in about 4. Hits count a second apart, so the bounce off the tank isn't a second hit. Numbers mine.

## Building notes

- Cost: The Boss in the chair, the hanging men and the sleeping dogs are stamped or baked (Kalpe, William, Mae, Calli and Greg are
  live bodies, Otto is stamped from clockart.js; one going through a door is drawn into a small layer first); measure with
  `browser-tests/film-perf.mjs`.
- `caseArt` (lastcall.js) for the case; the Boss's body is boss.js on sniper.js; your bag `drawBag` (clockfilm.js).
- William takes your pistol; the bag is not in the room (Dec 9): the trophy room's chest gives both back later (unchanged).
- Tests: `node browser-tests/cage-run.mjs`, `node --check` on the edited files, `node campaign-test.mjs` if the road changes.

## The armoury's lip (Dec 9 rework, knock.js, station.js, clockrun.js)

**Adrian's calls:** you jump to the lip on the left; Otto is running the gallery with William; he sees you (a beat first), jumps off
the gallery and swings his hammer once (the two dodges gone); it always throws you hard, right, onto the train: "survival instinct,
maybe a dash", and even if the head misses, its blast's wind pushes you; the blast is an area: the Parcademy men chasing you who are near
are thrown with you, and keep fighting on the train; the ones who aren't near go down on their own after you. William crosses alone.

**Mine, unseen:** no one stands on the lip in play now. Out of the right door, William first, Otto 0.26 s behind. Otto pulls up 150
left of the lip's edge and waits there, looking down, until you land on the lip (the beat takes him, from where he stands, `OTTO.gal`)
or go down the shaft (he runs on). The beat: you land (0.15 s), he spots you (to 0.46 s), leaps to 46 short of your reach (to 0.98 s),
the tell, the blow at 1.42 s; your dash (the game's own dive) at him from 1.04 s, 14 in, the head landing just short of you; pale wind
streaks off the strike. Rules: only men on the hall floor within a leap of the shaft (520) jump it; the blast throws whoever is on the
lip within 90 of you (`KNOCK.aoe`); one landing after it, or out of its reach, jumps down after you on his own (`jumpMan`, no tumble);
the katanas out of the shaft's mouth make up the rest of the two.

## Dec 12, later: the room comes alive (Adrian: the sword cheap, the blast unreal, only the lamp swung and too much, the radio from nowhere, no sfx)

**His calls:** a better katana; a real-feeling blast; everything hung sways, only slightly; a visible source for the radio lines; sound
through the whole film. **Mine, rated from stills (/rate):**
- **Katana** (cage.js `blade`): cord-wrapped hilt with a gold cap, his fist on it, an oval gold guard and collar, a curved blade (dark
  spine, flat steel, bright edge, soft temper line, angled point), to scale. 9.
  **Redone the same day** (Adrian: "doesn't feel like it belongs to the game ... overly sharp", "doesn't look like Kalpe is holding the
  sword", "make sure it's smooth"): now drawn as his own kit draws his blade (kalpe.js `heldBlade`: round ink strokes, dark hilt behind
  the fist, small gold guard, one smooth curved steel shape); Kalpe is drawn live (`drawHero` with `reach`) with both hands on the hilt,
  so it comes out of his fist; his back scabbard shows empty (heroes.js `kenLook` passes `drawn`); the hold eases between lines (`grip`,
  `stepGrip`, 0.17 s) instead of snapping. Stills: throat, up at you, held low, on the kennel: all read as held.
- **The blast** (far off, west): a warm flash through the left doorway; the lights cut, stutter and come back (`flick`, the room dims
  with the chair lamp); a smaller jolt (shake 7); everyone ducks a moment; thin grit streams sift from the ceiling with a few bits of
  mortar (`drawDust`, over the light). No smoke. 8.5.
- **Sway** (`kick`/`sway`): one shared set of shocks (the blast 0.07 rad, each tank hit 0.03-0.04), dying in about 2 s; the lamp, the
  three hung men and the chair bay's two hook chains (now live, not baked: clockart.js passes `hooks: []`) each on their own period and
  lag. The lamp's old swing was about 1.2 rad; now about 4°. Seen only in numbers, not in motion.
- **The speaker** (`drawSpeaker`, `speakerWaves`): a horn on a bracket high on the alarm lamp's pier, aimed down at the room; on the
  Speaker's lines it buzzes and cream rings go out of its mouth; it keys up with a relay clack and hum (audio.js `paon`), the squelch,
  the hiss. The first line's shot frames it. 9.
- **Sound:** a footstep per stride for everyone who walks (panned, each their own weight; silent in the dev jump), the room's own
  sounds every few seconds (dog snoring while they sleep, the drip, a groan, a rope creak while things sway), William's grab, the door
  shutting, Mae's whoosh and body fall, the blast's bulb pop, dust (audio.js `dustfall`), pebbles, rope creak, the pistol holstered.
  Unheard: rated 8 as a list, not by ear.

**Dec 12, later again (Adrian):** Mae's ceiling door now does what Calli's does: it opens behind (left of) Calli at -515, stands open
and empty a second, then Mae drops (`FALL.drop` 1450 ms; the beat 3.6 s); she lands facing Calli, gets up and walks over to her on "You
forgot me again.", Calli turned to her while they bicker, then steps forward past Calli on "That's him". The doors' light a little
brighter (still subtle). William's hose and its water gone ("looks like he is peeing"). Whoever talks moves (his rule for this film):
William walks over beside Kalpe on "Number One still wants him alive", Calli is still walking as she speaks first, Kalpe steps toward
Calli on "Where's Mae?". Mine: every place and timing. Stills: door open and empty, Mae mid-fall, down, William walked over.

**Dec 12, last pass (Adrian: the door "really too high", no portal sound, subtle music, Mae "stands up so fast", then /rate it all):**
the ceiling door down to 125 over the floor; Area 4's door sounds on every door (`whoomph` + `inkrise` open, `inkcrash` shut); The
Kennel (audio.js `kennel`, docs/music.md) in over 4 s from the talk; Mae lies winded, sits up leaning back, a breath, then rises off a
crouch (`FALL.sit/sat/rise/stood`, about 2.1 s from landing to standing, was 0.5 s); a cold fill light low on the left bay
(kennel.js `kennelLights`), where Calli and Mae stood in the dark. /rate from 26 stills (motion, sound and music not checkable from
stills): opening 8, staging 8, animation 7, doors 8.5, Mae's fall 8, katana 8.5, blast 8, speaker 9, sway unseen, camera 8, light 7.5,
sound 7.5 unheard, music unheard, subtitles 9; overall 7.5.

**Dec 12, casting (Adrian: Calli "should face behind when summoning the portal and should have casting animation too", "same with
leaving"; Otto "should look at Calli too like Kalpe did"):** on "Oh, wait." she turns round at 0.6 s and thrusts both hands out at chest
height toward the ceiling door (`castOf`, drawn live with `reach`), held while it opens and Mae drops, lowered once Mae's out; on "We take
it to Number One ourselves." she turns left and casts the way out, which opens 0.65 s in (`CAST.door`), then walks to it. Her hands glow
cold and ink motes drift off them to the door (`castLight`); a whisper as she starts each cast. Otto turns to Calli when her first door
opens and keeps watching that side. Mine: the poses, timings and effects. Stills: both casts and Otto's turn read.

**Dec 12, the game's own moves (Adrian: the film's jumps and moves "doesnt fit the one we have on the game"; fix the jumps (Kalpe onto
the kennel, Otto's leap at the lip, your roll out of the cage, all of them), the sword's physics, the portal effects, Mae's fall, the
sfx, then /rate; he dropped the "dropped and spotted" note):**
- Every hop is the game's jump: 480 px/s up (180 off a ledge), 1440 px/s² down (sim.js `JUMP_1`, `GRAVITY`), the sprite's own
  `launch` / `air` (by vy) / `land` (by fall speed) frames through `jumpState`, fx.js's `jump` and `land` bursts and sounds. Kalpe's
  hops in cage.js (`hopTo`/`hopAt`); Otto's leap off the gallery in knock.js (a real arc, clockart.js `OTTO_P.leap`/`land` on the
  game's frames, `LEAP_V`); your throw out of the burst cage (`THROW`, rig gravity: tumble, tip back and right before the floor, the
  game's hard landing, a crouch slide, up through the crouch frames).
- Bodies carry an `id` each (`'cage'+n`), so the shared body's memory (landings, turns, head lag) is theirs, not shared.
- Kalpe's katana: hand and blade on weighted springs (`grip`, 8 ms substeps, the blade trailing the hand with drag); drawn through
  hops and doors, up at you on the chase lines, low after the boom. The case rides in his far hand.
- Calli's casts are her gear's own (casts.js DUSK "Ink Tide"): palm flat to the floor, ink runs along the tiles to where the door
  rises (`castInk`); for the ceiling door a short slug of ink whips up the wall. (This replaces the earlier two-handed chest thrust.)
- Doors rise out of a floor pool and spring open (`doorShape`, `springOpen`, one ripple ring, the `whoomph` on the spring); the ceiling
  door spreads, springs and drips (`ceilShape`); the lamp cone under it went for soft glows.
- Mae's fall on real gravity (`FALL_T` from 125 px): the game's air frames out of the ink, lands on her seat, rocks back onto her
  elbows (spiral eyes), sits up holding her head, up off a crouch; the game's landing burst (no dirt dots).
- Dots gone: no ink drops thrown off the door crossings; debris that lands on the tiles fades in a third of a second.
- His: the asks above. Mine: every number, pose and effect; the seat-and-elbows pratfall; the case in Kalpe's far hand; the sword kept
  drawn to the end; the Ink Tide cast.
- /cutscene rating from slowed-clock bursts (sound unheard): story 8.5, camera 8.5, motion and bodies 8, effects 8, light 8.5;
  overall 8. Left: Calli's cast reads small and dark (the chair overlaps it), the ceiling slug barely shows, Kalpe's sword hand is
  behind his body, William's pistol is a plain dark block, the boom's duck squashes everyone 7%, the dazed stars in the cage are squares.

**Dec 13 (Adrian: "too fast and no pauses"; Mae "is running ... swaying her head so much"; the swing "weightless", 4 hits):**
- Pauses (his places): the boom holds 2.8 s before the speaker keys up (1.3 was); "gone" holds 2 s after Otto and William are out of the
  doorway before your first line (3.4 s, was 1.5). A and D stay locked till the talk ends, as before.
- Walks in the film are the game's walk frame by ground covered, never the fight's sprint-start lunge (it played on every start); Mae
  walks to the way out on "Floor, this time." (105 px/s; at 130 she was on the run frames, slowed). Mine how.
- The swing: 4 hits (5 was); the cage three times heavier (cagegear.js `M_CORNER` 6), the leg push 110 (240), drag 0.1 (0.06). In the
  film test, walking with the swing breaks it in 15 s (first hit about 7 s; it was 4), holding D in about 22. Mine: the numbers.
