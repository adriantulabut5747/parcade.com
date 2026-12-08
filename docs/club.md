# Area 1's second half, The Crown (planned and built Nov 16; unseen by Adrian)

Adrian, Nov 16: the olive oil factory's inside goes. The Boss's hideout is a nightclub, **The Crown**. Keep the outside building's
structure (factory.js: five storeys, the roof, the tank, the chimney), redressed as a club. Keep the wall climb and the roof blast
(climb.js). Keep the rope, made cooler. Inside: lots of heights, no floor visible from the one above or below, every floor decorated and
unique, some floors empty, dark like a real club with lights blinking, men busy doing things who get surprised when they see you, girls
and guests who run off when shooting starts, characters bigger (camera closer).

Adrian's answers (Nov 16): top down; the rope is the spine; bounding rappel, upside-down firing, crash through glass, cut and drop; the
Sniper pro moves, fewer words, men fear him, tactical gear here; funny men, serious him; girls as dancers, singer, bar and coat check,
croupier (none fight); girls and guests flee, the men fight; 7 levels (roof, 5 floors, basement); knock-outs into the shaft, out the
windows, through holes in the floor, and knocked out cold; zoom 1.3; the name The Crown.

Everything below that isn't in those answers is mine, unconfirmed.

## The shape

One rope shaft down the whole club at its back (the old hoist tower, now the club's service shaft). The rope stops at every floor.
Some floors you clear from the rope, at others you swing in through the glass, fight through the room on foot, and clip back on at the
room's far end, where a second opening into the shaft is, to drop to the next.

- **Floors never show each other.** A storey is taller than the view at 1.3x (about 500 world units apart instead of 110), with a thick
  slab between. Between stops the camera rides down the shaft with you; at a stop it frames that floor.
- **The camera** is locked to the room you're in at 1.3x (Jen's shop does this at 1.5, `SHOP_ZOOM`, `shopCam`, `hiSprite`).
- **Dark:** one dark sheet over each room with holes cut for the lamps (the Mine's `paintSecret` does this), and live bulbs that blink,
  buzz or die. The dance floor's lights are red, amber, gold and teal (no purple anywhere).

## The floors, top down

| Level | Room | How | What happens | Lesson |
| --- | --- | --- | --- | --- |
| Roof | The roof | Film | The climb and the blast, kept. A dead neon crown on the roof, THE CROWN. The way-down film redone: harness, descender, he steps off backwards | |
| 5 | The office and counting room | Rope, upside down | The phone rings: "Let him come? Come where?" Two men count money at a desk under a green lamp. He flips head-down outside the glass and shoots in | Rope: turn, shoot, you get shoved |
| 4 | The casino | On foot, crashes in | Boots first through the glass, a crouched landing. Roulette, card tables, chips, a chandelier. A croupier and gamblers flee at the first shot | Move, jump, double jump |
| 3 | Closed for renovation | Rope, slow | **Empty.** Dust sheets, scaffolding, paint tins, one bulb blinking, a radio playing to nobody. A breather | |
| 2 | The lounge | On foot | A singer at the mic, a piano player, velvet booths, cigarette smoke. She stops mid-song when he crashes in and runs | How you win |
| 1 | The dance floor | On foot | The biggest room: a mirror ball, a stage with dancers, the bar, the coat check by the street door. A lighting truss came down: dash under. Stage trapdoors | Dash |
| Basement | Cellar and the lift | Cut and drop | He cuts the rope and drops the last floor, landing hard. Kegs roll at you off the delivery ramp. The staff room's accident board (214, then 0). The bell, the five, the lift up to his lodge | The last test |

Each on-foot room ends at its second shaft opening; J there clips you back on (like the TAKE LIFT tag).

## The men

- **Busy until they see you.** Each one is doing something (`act`): cards, drinking at the bar, counting money, mopping, dancing badly,
  asleep in a booth, fixing a jukebox, on the phone. Seeing you (`see`, as now): a "!" pop, they jump and drop what they hold (cards fly,
  a glass breaks), fumble the pistol out (~0.6 s), then fight.
- **They fear him.** Some freeze and back off a step: "It's him." Then they fight anyway.
- **Funny men, serious him.** "Let him come." stays the running joke. Glen, Dale, Sam, Lou and Ron stay at the lift.
- **Knock-outs:** into the shaft (every floor opens onto it), out through the windows into the snow, through holes in the floor (stage
  trapdoors, the renovation floor's broken boards, a laundry chute), or knocked out cold on the floor like a road foe.

## The girls and guests

They never fight and bullets pass them. At the first shot on their floor they scream and run out a side door, gone for good. All on the
reworked body, tasteful:

- Dancers on the stage: fringe dresses, feather headbands.
- The singer: a long gown, gloves, at a stand mic.
- The bartender, the coat check girl, the cigarette girl with her tray.
- The croupier: a waistcoat and visor at the roulette.
- Guests: men and women in evening clothes at tables.

## The Sniper here

- **Tactical gear for this area only:** a harness, rope gloves, a descender on his hip (on the reworked body, sniper.js).
- **The rope:** boots on the wall, he kicks off and drops in big bounds with the descender hissing, a hard brake at each stop (rope
  stretch, dust), upside down to fire into the office, swings out and smashes through the glass, cuts the rope over the basement.
- **Pro moves:** calm, straight-armed aim, no flinching, a quick reload, a corner check on landing.
- **Fewer words:** his lines in here go ("Not for me.", "Jump it."...). The lesson cards stay.

## The outside (factory.js redressed)

The same building and climb. The faded olive oil sign becomes THE CROWN in dead neon with one letter flickering. The chained back door
gets a velvet rope and a STAFF ONLY plate. Crates of empty bottles under the snow, a muffled bass from inside, coloured light flickering
in two windows. The climb's lit-window beat: a man with a drink instead of a man wiping the frost.

## What goes

mine.js's warehouse, olive oil, bottling line, the gold seam, the plank decks on stilts. The rope's current play (the stops at 5, 4, 3
and the swing onto floor 2) is redone as above. FIRST_ROAD's layout and the tower's numbers are rebuilt.

## Still open (to ask Adrian)

1. The kegs: what's in them when shot? The olive oil gag was "That's not oil." (suggestion: money, "That's not beer.")
2. Music in the club: the singer's song as the area's music (a slow jazz ballad, still elegant), or the usual?
3. Where does the lift go: up to the lodge as now (intro.js short mode)?
4. Do the guests need to be on every floor, or only the casino, lounge and dance floor?

## Building it (when he says go)

1. The men's busy acts, the surprise and fear beats (sim.js state + art), with a sim-test check.
2. The girls and guests (new costumes on the reworked body), fleeing.
3. The Sniper's harness and the new rope (bounds, inverted, glass crash, cut and drop), and the way-down film.
4. The road: the shaft, the seven levels, storey heights, the 1.3 room camera, J to clip on, lessons, knock-outs; `node campaign-test.mjs`.
5. The art per room, to docs/art-upgrade.md, then the outside's redress.
6. Tell Adrian what to look at.

## Built (Nov 16)

Adrian, after the plan: the basement is the wine cellar, dark; you set charges in its wall, it blows, and you're in the mine (the old
Mine's real business, past SECRET in mine.js). "Go crazy" on the design, the animations, camera moves, cuts, shakes, vignette, smooth,
realistic in our style. So the four open questions went: casks burst in wine (no line, he says almost nothing); music unchanged; the lift
still goes up to his lodge; guests on the casino, lounge and dance floor only.

- `site/club.js`: the rules (`createClub`, called by campaign.js's `createRoad` for a road with `club`). `BANDS` are the floors, each its
  own band of the world far apart (office -9400, casino -7700, refit -5400, lounge -3700, dance floor -1600, cellar 900); the camera stays
  inside the band you're in, so no floor ever shows another. Your states: `down` (bounding down the shaft, `BOUND`), `hold` (at a floor's
  glass; upside down at the office, `invert`), `flip`, `crash` (`CRASH`: plant on the wall, the kick, the glass in slow motion, a tuck,
  the landing), `foot`, `clip` (J at a hatch with the room clear, `CLIP`), `cut` (over the cellar, `CUT`), `fall`, `done` (after the
  blast). His men (`CLUB_MEN`, kind `club`): busy (`act`) until they see you (`see`), then `STARTLE` and `SURPRISE` with no shots, a
  frightened one (`fear`) backing off, then they keep their distance and fire when level. Out: past the outer wall (the window), down the
  shaft or a hole, or `KO_HITS` hits (out cold, drawn where he dropped). After a fall his men hold fire `FLAG_GRACE`. The cellar's wall
  (`BLAST_X`) is hidden walls until the blast; J at `BLAST_AT` with the cellar clear puts the room in phase `blast`; the page's film sends
  `blasted`.
- `site/crownrooms.js`: the rooms painted (shaft with the floor's number, the plenum and slabs in section, the office, casino with its
  gallery and bar, the refit floor under dust sheets, the lounge with its stage and piano, the dance floor with its proscenium and mirror
  panels, the vaulted wine cellar), `mood` (a room taken down dark, light added back in pools), `backBar`, `LIGHTS`.
- `site/crown.js`: tiles at the zoom (only the current floor kept), the camera (`camera`, `roadView`), the live layer (crowd, mirror ball
  and sparks, spots, roulette, chandelier, slots, candles, dying bulbs, the fan, the phone, snow past the windows, the hole), the over
  layer (dust, shards, a short foreground strip, a faint vignette, the dip into a new floor), your moves drawn between steps (`drawHero`),
  the rope through your descender, effects (`FX`, `trigger`), the cellar's casks.
- `site/clubfolk.js`: the girls and guests (`LOOKS`, `POSES`, `CROWD`; they run for the floor's door at the first shot) and his men's
  busy poses (`ACT_POSES`), the startle and fumble, the man out cold.
- `site/crownblast.js`: the film "Through the Wall" (shot list in its header, ~14.4 s, K asks).
- sniper.js: the club poses (`bound`, `plant`, `flyin`, `crouch`, `kneel`, `cutrope`, `invert`), `setRig` (harness, descender, rope
  gloves; on for this road and the climb films), `clubJoints`.
- factory.js: the outside redressed (THE CROWN painted sign, a neon THE CROWN on the roof with a failing O); snow.js's signs.
- Tests: campaign-test's club block; `node browser-tests/crown-check.mjs` draws every floor, move and the film against a fake canvas.

Everything in this section is mine, unconfirmed, except what's listed as Adrian's at the top.
