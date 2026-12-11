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
