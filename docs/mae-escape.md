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

## Whose calls

Adrian's: Mae doesn't die, Kalpe saves her with a grapple swing, they land on the bridge, talk, smoke out; the masked men + 3 fan girls; Kalpe threatens then orders fire; you on the left rock, Bourbon's wall, the idea, rifle close-up and reload, laser on a barrel at the crane's foot, the crane blown up with fire and many explosions, breaking into logs with parts still visible, falling right into a bridge for a later road; Kalpe shown fully; set A of the talk (lines drafted by me, picked by him); barrel visible in the fight; no reward here; full every time; the six's fate unclear; quiet fade ending.

Mine, unconfirmed: the exact shot order and timings, every camera move (Nov 14), leaning out with the pistol first and the near miss, the reload's hand moves, the scope, slow-motion knockout, the hook biting the crane's arm, the masked men dashing in and the
fan girls dropping, Kalpe's front flip onto the bridge, the camera on each line, the hole in the wall the rifle goes through, the agents
noticing the dot and stopping, lantern oil for the chain, the arm's stays snapping and the hoist dropping, the arm as the bridge, the songs,
the art and sounds. Kalpe is the Ninja hero's picture.
