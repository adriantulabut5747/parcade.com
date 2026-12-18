# Area 17's ending: Mae escapes (built Nov 8, `site/rescue.js`)

Mae doesn't die. When her last life goes, Kalpe saves her, his agents pin you down, and you blow up the crane. The fallen crane becomes the bridge a new road (17 → 18) crosses later.

About 67 s, movie bars, full every time (Skip asks first). Like Area 13: no absorb, no strike, no medal here; her gear comes in a later area.

## Shots

1. **Knockout.** Her last life goes; she falls toward the water. Everything slows.
2. **The grapple.** Camera stays close on her. A hook shoots in from off screen and bites the hall's eave; Kalpe swings down low over the water, catches her mid-fall, the swing carries them up, he lets go at the top and they land on the middle bridge. Camera follows the whole swing.
3. **The six land.** As he lands, 3 masked men (Area 16's, revealed as Kalpe's agents) and 3 fan girls drop onto the crane's decks and arm. Pull back wide: you on the left rock, Kalpe and Mae on the bridge, the six on the crane. Kalpe shown fully. Nov 13 (Adrian): four more masked men guard him on the bridge (one left, two right, one crouched on the gate's beam, `BRIDGE` in rescue.js), and every one of the ten stands in a pose (`stampPose` in heroes.js: crouch, blade, star, arms, reverse, fanup, fanfront, fanlow) until the guns come up. Mae is carried at his waist so his face shows.
4. **The talk** (Adrian picked set A; Nov 13 he called "She came at me first" schoolyard and the bubbles childish). Shown as film subtitles in the bottom bar, no bubbles. Lines 2, 4, 6, 7 reworded by me, unconfirmed:
   - Kalpe: "Look at her."
   - You: "She stood in front of you. Her choice."
   - Kalpe: "In our home. On my bridge. Over our water."
   - You: "Your name is on the same list."
   - Kalpe: "Then come and cross it out. Every blade I own will be waiting."
   - Mae (weak): "Kalpe. Leave him."
   - Kalpe: "I won't touch him. They will." (looks up at the crane) "Fire."
5. **Gone.** A smoke bomb on the deck; when it clears, both are gone, and his bridge guard with them. Six guns come up together.
6. **The wall.** The volley starts; you throw up Bourbon's wall (always, whatever your slots). Bullets thud, chips fly, cracks spread, but it stays whole (Adrian, Nov 14: no hole). Hand-held camera from here.
7. **The idea.** No words. You lean out past the wall's edge with the pistol; the camera whips across the water to the oil cask on the crane's bottom deck; a round hits the wall by your head and you pull back in. Your eye.
8. **The rifle.** Your back to the wall, the rifle out, and the camera right on your hands in the scene (Adrian, Nov 14: no separate picture): bolt up and back, your hand to your belt for a round, pressed in, bolt home and down, a sheen down the barrel, every round on the wall knocking the camera; then up to your face.
9. **The aim.** You swing out round the wall again, the rifle level; the laser is on the cask at once (Adrian, Nov 14). The dot on the cask, up to the man over it looking down, the six stopping one by one. Down the scope: the cross drifting with your breath, then still. Shot.
10. **The blast.** Fireball, the base splinters, explosions chain up the tower (lantern oil), all six thrown off into the water.
11. **The fall.** The crane tips right, away from you, slow and creaking, breaks into logs on the way down, and lands across the water past it as a rough log bridge, parts of the crane (arm, a deck, the tower top) still clear to see. Burning pieces hiss in the water. The six splash in among the logs; nobody knows if they made it.
12. **Quiet.** Smoke, moon. You put the rifle away, square up and punch your wall (Adrian, Nov 14: not sinking away): a held beat as cracks race out from your fist, then it bursts into pieces in slow motion that tumble onto the rock and into the pond (`shatter`, `stepRubble`, `slowmo`). The camera backs off over the rubble to the new bridge. Fade to black, then the campaign map.

## How it's built

- `site/rescue.js`, wired like Area 13's escape: Mae's fight has `flees: 'rescue'`, so her last life sends the room to `flee` and the page plays
  `createRescue` over the frozen room, then `fled()` (cleared, nothing unlocked, on to the map). K / Skip asks first; J moves the talk on.
- About 67 s. The scene bakes its own arena with no crane (`bakeArena(..., true)`, wider by `EXTRA` 560 so the camera can follow the crane past
  the right edge; the camera's `wide` makes the client clamp and draw the water that far too). It draws the crane live from art.js's parts:
  `eavesTowerArt` (cut into sections by height), `eavesArmArt`, `eavesHoistArt` (the hanging platform, dropped on its own when the stays snap),
  `eavesBarrel`, the lanterns. `setEavesCrane(false)` takes the lanterns' light off the water once they burst; every fight start turns it back on.
- The fall is precomputed (`PIECES`, `LOGS`): the tower turns about its right foot, sections and logs fly off with its spin and settle in the
  water at x ~900-1200, the arm lands flat on top of them (~860-1350), right side up, king post and stays still showing.
- Bourbon's wall is `Fx.drawWall`, cracking but whole. Leaning out (`stance`), you're drawn in front of it. You're drawn with `drawHero` (not sprites) so you stay sharp close up; the rifle is the old close-up's picture at half size in your hands (`drawRifle`), your hands placed by `reach` (`reloadHands`), the working arm drawn again over it (`sniperReach`, heroes.js). The laser and shot go from the muzzle as drawn (`muzzle`).
- The camera (`shotAt`, Nov 14, Adrian: "learn how movies work"): a different kind of shot for each line of the talk, cuts on action, hand-held in the fire fight (`handheld`, plus a knock per round on the wall), a tilted frame now and then (`roll`, which the client turns the view by), the scope (`drawScope`), a long last move to the bridge. Kalpe and Mae are sprites, so their shots stay under about 3.7x.
- Sounds in audio.js (`hookfly`, `grapplebite`, `ropetaut`, `gunsup`, `thunk`, `boltup/back/shut`, `roundin`, `laseron`, `barrelboom`,
  `chainboom`, `timbersplit`, `cranegroan`, `cranesplash`, `crackle`...), songs `kalpe` (under the talk) and `ashes` (after).

## Changes it brings

- The cask stands on the crane's bottom deck, at its left end, in the fight too, from the first second; shots pass it, nothing happens.
- The fight map keeps the crane standing; the fallen-crane version is new art for the road.
- A new road stop 17 → 18 starts in this arena and crosses the crane (Adrian: OK to make 18 a road). Kalpe and everything after move up
  one (save migration like v3). Built Nov 10 as Area 18, The Crossing (docs/crossing.md). It draws the wreck from numbers copied out of this
  film's flights (`site/crossing.js`), so a piece moved here has to be moved there too.

## The Dec 16 pass (fitted to the rebuilt Five Eaves)

Adrian: "lets fix outro of mae now" (Dec 15 he'd said leave it while the arena was redone). Shots, talk and timings unchanged. Mine:
- The camera moves between shots on a spring (`follower`, as raid.js), no cuts; the old zooms (to 5.8) halved toward 1 and held at
  2.2 (3 for your eye and the reload); hand-held, knocks and the rifle's kick go on after the spring; `low: SHAKE_ROOM` so the
  waterline clears the bottom bar; the last move lands on the felled crane before the fade.
- The arena baked at 1.6x the screen's sharpness (it was 1x, blurred in every close shot), rebaked only if quality rises.
- The blast's flashes are soft light (`GLOW`, lighter), not hard cream discs; the rings fainter.
- Mae's ponytail rests on the deck while he carries her (it hung through the boards).
- The lens (filmfx.js `drawLens`): cool grade, light vignette, grain, in with the bars.
- Dev `?campaign=1&mae=1&win=1&resc=ms&hold`; a dev start marks one-shots fired over 600 ms before it without running them.

## The Dec 17 pass (the revamp)

Adrian: "continue revamping the cutscene". His talk and beats unchanged; all of this mine, unseen by him:
- **The carry.** Kalpe and Mae are drawn whole in real poses (`drawCarry`, `drawFalling`): she lies across his arms, knees over his near
  arm, hair and arm hanging; on the rope they stream. She was her standing sprite turned on its side. She wakes and lifts her head for
  "Kalpe. Leave him.", and he bends his to her. `kalpeArm` (kalpe.js) draws his near arm over her; `o.hang` (mae.js) hangs her hair.
- **Light.** Everyone and the wall take the arena's light (`lit`, the fight's `litHero` on `eavesSun`), plus each blast's and the fire's.
  People holding a pose in the talk are lit once and stamped (`litStill`).
- **The wall** rises whole: its age was held at 4 steps, so since the casts (Dec 12) it stood half risen all film. `doubled` (heroes.js)
  bakes it and the men at twice the size for the close shots.
- **Camera.** The bake reaches 260 further left (`WEST`), so your close shots centre on you. Nearer on "Look at her.", Mae's line and
  "Fire." (2.7 to 3.3). Guns and smoke share one frame. The laser shot runs from you down the line to the cask. The blast pulls back to
  the whole pond, you at the left of it. Then in on the wreck. From the wreck on, all 1.2 s sooner.
- **Effects.** Soft rings of air, tapered splashes, tracer streaks, cool dust, a smoke bomb gone in about a second, the grapple line
  whipped away as he lets go. On touch the fire button itself pulses (`cueKey`).
- eaves.js `range`: the hills' lit side changed over on a hard step under the moon; it eases now (the fight too).

Rated 8 from stills: story 8.5, camera 8, motion and bodies 7.5, effects 8, light 8. Left: the guards stand still through the talk; the
men's heads are cut by the frame on the closest lines; the wreck's shot is quiet. Speed: 60 fps at 1080p, the talk about 7 screens of pixels.

## Whose calls

Adrian's: Mae doesn't die, Kalpe saves her with a grapple swing, they land on the bridge, talk, smoke out; the masked men + 3 fan girls; Kalpe threatens then orders fire; you on the left rock, Bourbon's wall, the idea, rifle close-up and reload, laser on a barrel at the crane's foot, the crane blown up with fire and many explosions, breaking into logs with parts still visible, falling right into a bridge for a later road; Kalpe shown fully; set A of the talk (lines drafted by me, picked by him); barrel visible in the fight; no reward here; full every time; the six's fate unclear; quiet fade ending.

Mine, unconfirmed: the exact shot order and timings, every camera move (Nov 14), leaning out with the pistol first and the near miss, the reload's hand moves, the scope, slow-motion knockout, the hook biting the crane's arm, the masked men dashing in and the
fan girls dropping, Kalpe's front flip onto the bridge, the camera on each line, the hole in the wall the rifle goes through, the agents
noticing the dot and stopping, lantern oil for the chain, the arm's stays snapping and the hoist dropping, the arm as the bridge, the songs,
the art and sounds. Kalpe is the Ninja hero's picture.

## The Dec 17 second pass ("revamp everything")

Adrian's notes and his four picks, then what's built. **His:** missing grapple and body physics and the six reacting to the crane
falling; the wall "buggin on the film" (check it; fix only if the film is wrong); you teleported onto the rock ("fix both"); you "just
standing there" while Kalpe talks, his pick **Rifle on him**; the carry's physics and anatomy; the ninjas' idles; the hanging platform
on real physics in the fight and the film, his pick **Real, but fair**; camera, transitions and effects; the game's own running and
jumping in films; **no J and no scope**; Kalpe's exit, his pick **Over the roof**.

**Mine, unseen by him:**
- **The wall** was the film's bug: it laid the night's light over the wall (stone lilac, grass grey). It's drawn exactly as a fight draws
  it now, and so are its pieces when you punch it.
- **You** start where you stood when Mae lost: `planHome` plays the game's own rules (sim.js `movePlayer`) on the arena's floors, keys
  pressed as a bot would (a run-up when too near an edge, a jump at the edge, the second jump or the dash only when going on as you are
  would land you in the water, tried ahead by the same rules, one dash down a long clear run). `rescue-run.mjs` checks 456 starts, every
  floor and the air over them. Drawn on the game's own body (`stampHero`): its run, jumps, flips, dash and landing, with their sounds and
  dust. Then a short walk onto your spot, a turn, and down on one knee (the game's kneel) with the rifle up at the shoulder (the game's
  hold), its laser on his head, stopped by the first thing on its line: Mae's head, once he has her up in his arms. After "Kalpe. Leave
  him." you stand and lower it. At the volley you cast Bourbon's wall with the game's own cast (casts.js).
- **The carry** is two holds on her own body (`drawCarry`, `HOLDS`): one arm under her waist (the swing, the landing, the run; his other
  hand free for the rope) and across his chest in both arms (the talk: her head in front of his, which is why you have no shot). Her lower
  legs, arms, head and hair hang by the world's gravity however his frame turns, swaying on a pendulum driven by how he speeds up and slows.
  Over his shoulder was tried first: with these big heads hers hung at his knees.
- **Kalpe's exit**: "Fire." as he turns; he shifts her onto one arm, runs the bridge (the game's run), leaps off its end, throws a hook
  into the great hall's upper roof (its hip, measured on the arena's picture with a world grid), is hauled up the line and flips over the
  eave onto the slope, walks up to the ridge, looks back at you, and runs away along it behind the crane's tower. His guard goes first,
  each on a line onto the crane's arm, out over the water and gone. The six hold their guns on you until he's gone, then open up. A faint
  moonlit edge along the hip and ridge, so the roof reads at night.
- **Ropes** (`makeRope`, `stepRope`): every grapple line is a Verlet rope, thrown with slack, biting, hauled taut, swinging after the let
  go, flicked off the arm and falling.
- **The six and his guard** stand on the fight's own idle (breathing, cloth), land with the game's landing; at the blast each flinches
  when it reaches them, then crouches braced until it throws them on a real arc into the pond. His guard stands right of him (one stood in
  your laser's line).
- **The hanging platform** sways in the film: where the fight left it (`hoistLast`), then the fan girl's landing dips it and swings it,
  then the blast pushes it, then the stays snap.
- **The shot**: no scope and no J. Side on, close on you behind the rifle, a breath (heartbeat); it fires, the frame goes after the
  round as it crosses the water (`BOOM` is 340 ms after the shot now, so the round is seen), the cask goes.
- **The camera** opens on the fight's own frame and moves off it. The blasts' glow and the fire puffs fall off with no edge (they sat
  there as round orbs).

Rated **7.5** from stills (story 8, camera 7.5, motion and bodies 7.5, effects 7.5, light 8). Flaws left: on the roof he still reads a
little as standing on the night (the hall's upper roof is near black, tight under the crane's arm); the hold changes are blends, not
animated hand moves; her hair is cut straight where it leaves the body's outline box in a few poses; the six stand upright as their tower
tips; the reload and the leans behind the wall are still the film's own posed body. Speed: 44-60 fps in headless Chrome at 1080p, about 4
screens of pixels a frame (11.5 on the first frame's bake). Not seen at full speed by me: the run home, the ropes and the sway.

**Later the same day (Adrian: "it blocks his face ... the crane blocks their faces"):** in his arms she lies lower and further out, across
his chest with her head forward under his chin, so his face shows; your rifle aims at his chest, where she is, so the "no shot" holds. Awake
for her line, she lifts her head in front of him and looks at him, not over his face. On the roof he looks back from the slope where he
lands, in front of the crane and clear of its tower and arm; then up to the ridge and over its far side, sinking out of sight behind the
ridge before the tower could cover him. Mine, from stills.

**Then (Adrian: "put her down instead, like on the floor, not carrying anymore ... he will carry her when he exits only"; "bring back the
smokes when exiting"):** he lands with her on one arm, kneels and lays her on her back on the deck in front of him (`lay`, `T.LAY`),
stays down by her through "Look at her." and your answer, stands for the rest. Awake for her line she comes up on an elbow. With her on
the deck she's no longer a shield, so the "why not shoot" is the six (mine): their guns come up on you the moment your laser is on his
head, and you have him while they have you. On "Fire." a smoke bomb at his feet (`T.SMOKE`), thick for a moment; in it he kneels, takes
her up on one arm and turns (`T.PICK`), and runs out of it along the bridge; each of his guard drops a smoke as he goes. The pick-up is
judged from code and one live still; the held stills can't show the smoke.
