# Area 15: Lantern Row (Mech Bay to the Hidden Valley)

Planned with Adrian on Nov 7, built Nov 8, rebuilt bigger on Nov 8 (second pass). **Adrian** = his call, build as written. *mine* = a starting pick, tune it and tell him.

Read `CLAUDE.md` and `docs/roads.md` first. The Look, Words, Bots, Keeping it fast and Testing rules all apply.

## Where it sits

- `TOWN_ROAD` in `site/campaign.js`, the `road(HANDLER)` after Mech William (Area 14). You play William; Greg comes **only when you press the skill** (Adrian). Skills cool `ROAD_COOL` times faster, as on every road.
- It opens in the Mech Bay (`arena: MECH_BAY`), standing where the mech went down (`bodySpot`). You leave by a steel shutter (`gate: 'shutter'`, *mine*) on the right rack. Its `exit` is what Area 14's absorb raises.
- The bay is drawn as a world sprite (`bayHallSprite`, `bayWorldSprite` in `art.js`), not as the usual first screen of the background.
- **The lift (Adrian, Nov 9):** you don't walk out of the bay into the town (the bay is on the summit). A cage stands in the shutter (`lift`), J plays `site/lift.js` (the ride down with Harrow on the radio card and Greg growling at him), and you step out at the lift's foot in the yard at 1,190. The yard's scrap props moved right of it. See CLAUDE.md, "Area 16's opening".
- The canals use Mae's dark pond water (`map: EAVES`, `CANAL_THEME`).
- **14,070 long** (Adrian, Dec 7: cut from 18,320 to about 14k, the roof fight kept last; was 18k from Nov 8, 12k before). Ends at the Hidden Valley's gate (`gate: 'valley'`, *mine*).
- **The Dec 7 cut (Adrian picked which):** 3990-8240 is gone (the dyer, brewery, potter, theatre, the square with the ginkgo, watchtower, well, shrine and bench, the temple lane with its wall, gate, monk and stone lanterns); everything past it moved 4250 left. The market's first half runs straight into the canals. Lost lines: the potter's (his), the old man's, the monk's and "The whole town is out." (mine). The pagoda in the back row now centres over the teahouse (3600), the castle keep over the canals (5150), *mine*. Sections below still give the old x's.

## The second pass (Adrian, Nov 8)

His asks: "more more more bigger", as much life as possible, trees and plants, a market place, buildings tall enough that you don't look like a giant, variety in the buildings, a crowd that reacts, all three landmarks, the street going empty at the end, a cherry tree at the end of the street, and a Japanese song. Everything below is *mine* unless marked.

## The third pass: colour, lots, heights (Nov 9)

His asks: alive and colourful, colourful tents like his market pictures, flowers on top, signs with shop logos, icons, banners, gaps and empty spaces ("not all buildings"), some raised stretches of street, lots of variety, a real old-town feel. No fireworks (Adrian). Everything below is *mine* unless marked.

- **Heights** (`TOWN_GROUND` in campaign.js): the street steps up past the lantern maker (382), again to the dyer and brewery (344), down two to the potter, up to the square (382), up to the temple on its hill (344), down to the canals, up a step at Inn Row's far end, down to the empty end. Each change is a stone stair of 38 high, 30 deep steps (`STEP`, `townSteps`): solid walls (`risers`) you hop onto, so you can't walk under a raised stretch. `townStreets` builds the floors between them; `townGround(x)` is the height anywhere, and vendors, props and line bubbles are raised by it after the road is written. Houses carry `dy`. town.js draws the steps (`stepSprite`) and a raised stretch over the low one (`drawStreet`).
- **Open lots** (`LOTS` in town.js): a festival tent past the Lantern Gate, a garden (trellis of blue and pink flowers, a blue hydrangea, beds) between the teahouse and the dyer's steps, the dyer's drying yard (five long cloths swaying, two vats) at the foot of his steps, a small garden on Inn Row's step, and a half-struck tent with the cherry at the empty end. The first `home`, the market's last noodle shop were dropped for them; the noodle seller who stood there is gone, the dyer and potter vendors moved with their shops.
- **Colour** lives on cloth, paper, flowers and goods; the wood stays dark lacquer (Adrian's Nov 7 call). `DYE`: red, persimmon, saffron, cream, indigo, teal, moss, rose, sky. No purple.
- **Shop identity** (`SHOPS`): a colour and a picture per shop (bowl, fish, lantern, cup, robe, dango, vase, blade, steam, house, bottle, fan; `shopIcon`, no writing). It's on the board over the door (`signboard`), the curtain's crest, a tall flag by the door (`flagSprite`, sways), and a sign on an iron arm at the house's corner (`plaqueSprite`) that swings when you pass under it or shoot near it. Fish, sweets and the potter have striped awnings instead of curtains.
- **Stalls**: striped roofs in two dyes with a peaked top, the stall's picture, a red lantern.
- **Flowers**: window boxes and pots in bloom (`blooms`), flower boxes along every shop's eave.
- **Pennants** (`buntingSprite`): strings across each stretch of the market, the square and Inn Row, over the lantern cords; none at the empty end.
- **Lanterns**: red at places that eat and drink (`RED_SHOPS`) and every third on the cords.
- **Goods** (`pileSprite`): baskets of persimmons and greens, rice sacks, crates of fruit, buckets of flowers, a barrel and melons, out front of shops and stalls.
- **Crowd**: a bold robe each for the passers-by and stall keepers (`FOLK` in heroes.js).
- Not looked at in a browser yet; a stub-canvas draw of the whole town runs clean.

## Where it's drawn

- `site/town.js` draws the town: houses, landmarks, trees, stalls, crowd, animals, lanterns, steam, leaves, fireflies, boats and the front layer. `art.js` still has the floors (street tiles, bridges, roof houses, stair), the backdrop, the moon, and the painters town.js borrows (`tiledRoof`, `townShoji`, `upstairs`, `shopGoods`, `NOREN`...).
- `drawTownBack` (back row, pagoda) runs before the bay sprite; `drawTownWorld` after it; `drawTownFront` from `drawTownOver` in client.js, after the players.
- The crowd only gets drawn, so client.js tells it what's there each frame: `townSees(x, y, dashing, gregX, bullets)`. `resetTown` on each new run (shutters back up, cats home, bells unrung).

## The scale

- A person is 36 px (`PH`). The shop storey is now **110** (`GROUND` 310, three people high), each storey above **90**, and houses have 2 to 6 storeys, so most roofs run off the top of the screen.
- The first storey's walkway is at 310 (`WALK_Y`, `off`, a double jump). The storehouse at the end keeps the old squat size (walkway 345) because the climb starts there.
- The roofs stretch is the lower town: those houses stand far below, so their ridges are at your height.

## The districts (`TOWN_DISTRICTS`)

| x | District | What's there |
| --- | --- | --- |
| 0 – 1,030 | The Mech Bay | Where you beat him |
| 1,030 – 1,800 | William's yard | Scrap, a big pine, the **Lantern Gate** at 1,760 (two great posts, a roof, a lantern 2.5 people tall that sways) |
| 1,800 – 5,500 | Night Market | 11 houses, stalls, lantern cords across the street, the densest crowd |
| 5,500 – 6,800 | Market Square | Open: the **gold ginkgo** (shrine, rope, falling leaves), the **watchtower** with a bell, a well, a bench, a musician, a teahouse |
| 6,800 – 8,200 | Temple Lane | The long temple wall, the **temple gate** at 7,450 with its lantern, the **pagoda** behind it on the back row, bamboo, maples, stone lanterns |
| 8,200 – 10,260 | Canal Quarter | The 3 canals, willows, boats, the two watchmen, the one town flag (8,380) |
| 10,260 – 12,040 | Inn Row | Inns up to 6 storeys with guests behind the paper, the bathhouse and its chimney |
| 12,040 – 12,990 | The empty end | No crowd, dark lanterns, shutters come down as you come, the **cherry tree** (Adrian), the storehouse climb |
| 12,990 – 17,030 | The rooftops | As before, 6,000 further on |
| 17,030 – 18,320 | The stair | As before, a cherry by the valley gate |

- The **castle keep** is on a hill in the long picture (`townCastle`, baked into `townBackdrop`), centred around the canals.
- Canals: 8,600–8,800, 9,250–9,450, 9,900–10,100. Bridges as before.

## The buildings (`TOWN_HOUSES`, `terrace`)

- Each house is `[shop, width, upstairs, storeys, kind, shut]`, drawn as a shop storey + storeys + a roof, each its own sprite cached by kind and width, so houses share them.
- **Kinds:** `machiya` (lattice townhouse), `merchant` (balconies), `inn` (balconies, guests' shadows, double roof), `tea` (round window, curved gable), `bath` (boards, tall chimney with live steam), `brewery` (cedar ball, barrels, slit windows), `theatre` (banners, drum, ticket window, drum tower on the roof), `kura` (white storehouse, diamond tile skirt, iron window, ivy).
- Variety: storeys alternate between two looks; a tile eave over every joint; window boxes, paper blinds, laundry on merchants' balconies, pots by doors and on balconies; on roofs, fire buckets, potted pines, drying decks, crows, moss.
- Curtains are their own sprites and swing when you walk through them.

## Life

- **Crowd** (`life()` builds it once per run, `CROWD_KINDS`/`CROWD_GAP`): about 70 townsfolk who don't talk, plus the 12 who do. New kinds in `heroes.js` (`FOLK`): griller, fruit, toyman, scoop, masker, fortune (stall keepers), porter, elder, monk, musician, fisher, lady, kid2, kid3, drunk, guest, mother, sweeper. Poses: stand, walk, sit, cower (`folkSprite(k, fr, f, pose)`).
- **Reactions:** standing ones turn to you (or to Greg if he's close); kids go after Greg and come back; a shot within 200 px and they cower 1.2–1.8 s; a dash within 110 and they step back and duck.
- **Stalls** (`STALLS`): skewers (smoke), fruit, toys (spinning windmills), goldfish, masks, fortunes. 13 of them.
- **Animals:** pigeon flocks that burst up when you run through, dash, shoot or bring Greg (back when you're gone); cats that run from Greg, a dash or a shot; a dog asleep outside the potter's that wakes and barks at Greg; boats bobbing in the canals.
- **Trees:** the ginkgo, willows (swaying fronds), plum (cream), maple (rust), cherry (pink, Adrian), bamboo (swaying), big pines. Leaves and petals fall from the leafy ones.
- **Light:** lanterns on every eave and on cords across the market and the inn row, a warm pool under each; fireflies over the canals and the temple; rings where fish rise.
- **Back row:** a parallax row of tall dark houses with lit windows (55% of camera speed), ends at the stair.
- **Front layer:** dark grass, fences, stone lanterns at the bottom edge; branches and lantern strings from the top; 28% faster than the street; never over the street you stand on.

## The rooftops, the masked men, the teases

Unchanged except their x, which is 6,000 further on:

- Roofs 12,990–17,030. Flags at 13,980, 15,330, 16,470 (Adrian's three, as far into the roofs as before), plus one on the storehouse at 12,800 (Nov 13).
- `masked`: from 12,990 to 16,990, groups at 13,000, 13,980, 15,330, 16,470, 3 each. All the rules from the first pass stand (one jump, a crew, at most 3, given back on a fall, gone past `to`).
- Teases: decoy 13,600 → 14,260, moon at 15,020, star at 15,520, brolly 16,000 → 16,380.

## Nov 13 fixes (Adrian, from his playthrough screenshots)

- A flag on the storehouse walkway (12,800) before the climb. Its crates are steps (`crate` floors from `paintClimb`'s tops) up onto the storehouse roof (226), all `off` the way: the first roof is still one jump from the walkway.
- Roofs: where the second and third groups drop in, the roof ahead is higher with wider gaps (14,840 at 120; 15,740 and 16,110 at 195), like the first group's, so a man shot off your roof goes under the next one and down.
- The valley stair's steps are solid (`stairSteps`, 25 high, one wall wide, the last one the terrace's face). Before, walking right slid you under a terrace into the water. The maple on the stair stands on its terrace now.
- The far pagoda at the valley end stands on its own hill with pines and mist (`townBackdrop`), and mist drifts live along the hills near the end (`drawValleyMist`). The front-layer pine at the stair (flat blobs across the top at the gate) is gone.
- Mae and Kalpe's crest (`clanCrest` in art.js: her war fan over his grapple, in a ring; mine): on the valley gate's plaque, a boundary board at the stair's foot (`CLAN_SIGN`), four banners up the terraces (`CLAN_BANNERS`, cloth stirs), and in Area 17 on the bridge gate and two banners at the bridge's ends. Meant for later areas of theirs too.

## Music (Adrian, Nov 8: a Japanese one)

- `lantern` (town and stair) and `roofs` (rooftops) in `audio.js`. Original, *mine*.
- Five notes only, D Eb G A Bb, so it sits in the game's D.
- Instruments, all synthesised: a bamboo flute (`flute`: slides into each note, growing vibrato, breath), a plucked zither (`pluck`), a soft drone, deep drums (`boom`), a little bell (`kane`), wooden clappers (`knock`), a temple bell every eighth bar.
- `lantern`: 76 bpm, 24 bars: the flute low, then high over a busier zither, then the zither takes the tune (`KOTO_LINE`).
- `roofs`: 116 bpm, 16 bars, drums in front, a short sharp plucked lute, the flute biting.
- Songs can now have their own `lead` instrument (the engine used trumpets for every melody).
- Town sounds: murmur in the busy districts, wind chimes, water by the canals, the temple bell entering the lane and again at its gate, doors as the shutters come down, the flock, the dog.

## Lines

- All the old lines stand, at their new places.
- New ones, marked `mine: true` in `story`: suggestions, Adrian writes the final ones.
  - "He lit this gate too." (the Lantern Gate)
  - "The whole town is out." (the square)
  - Old man: "That tree was old when the town was young." (the ginkgo)
  - Monk: "Greg. Without him. Bad sign." (the temple gate)
  - "Shutters. All at once." / "They knew before I did." (the empty end)

## Tests

- `campaign-test.mjs`, the Lantern Row block: 18k; the roof flags as far into the roofs as before; every house clear of the canals and in a district; the districts end to end and ending at the roofs; every vendor on the street; the lines in order; plus all the old checks (bay floors, shutter, only canals break the street, bridges, the masked men).

## Not done yet

- **Nobody has played it.** One headless look on Nov 8: no errors, 60 fps in every district on a phone-sized view with the CPU slowed 4x.
- Shadows moving behind lit windows: not built.
- On phones the objective line ("Reach the end") sits over the speech bubble in the top-left corner. That's the new fight HUD's layout, not this road's.
