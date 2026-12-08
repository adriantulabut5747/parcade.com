# Area 18: Every Blade (Mae's pond to the foot of Kalpe's rig)

Rebuilt Nov 14 (the Nov 10 version, The Crossing, had the mafia and a boat; Adrian removed both). **Adrian** = his call. *mine* = a
starting pick, unconfirmed: tune it and tell him. Nobody has played or seen it yet.

Read `CLAUDE.md` and `docs/roads.md` first.

## The idea (**Adrian**, Nov 14: picked "Every Blade" from three pitches, with bits of the other two)

Kalpe told you on the bridge: "Every blade I own will be waiting." The road keeps that promise. Each stretch is one kind of his people with
one trick, taught in four steps (show it safe, make it harder, twist it, pay off). Kalpe carrying Mae is always ahead of you: you see
him at the end of a stretch, never reach him, never fight him.

## Where it sits

- `CROSSING_ROAD` in `site/campaign.js`, the `road(SNIPER, { own: true, song: 'ashes' })` between Mae (17) and Kalpe (19). Your own K and
  L with road cooldowns (**Adrian**).
- It starts on the left rock in Mae's arena with the crane in the water (`arena: EAVES`, no exit gate, no `bodySpot`) and ends on the cliff
  under Kalpe's rig (`gate: null`).
- Rules: `site/blades.js` (`createBlades`, called by `createRoad`: `before` the step, `after` it, `keys` for his people, `fell`, `camp`).
  Drawing: `site/crossing.js`.

## The road, about 13,400 long (**Adrian**: longer is fine; the stretches and every number *mine*)

| Stretch | x | Show | Harder | Twist | Payoff |
| --- | --- | --- | --- | --- | --- |
| 1 The Sinking Bridge | -700 - 1790 | The jam dips under you and comes back (`jam`) | The crane's arm in six pieces: once you're on it they go under one after another from behind, about your running pace (`arm`, `ARM_LEAD`, `ARM_GAP`) | Three logs that go under a moment after you land (`log`, `LOG_WAIT`), back 4 s later | Dry stone; Kalpe walks up the garden with Mae, looks back at you, smoke |
| 2 The Fans (the garden) | 1790 - 5630 | One of Mae's girls on a stone post in the pond | Two on two posts | Two on posts at the end of a walk hung with paper lanterns: a fan through a lantern cuts it down and it burns where it lands, on anyone | Her hairpin on the path; Kalpe on the valley's first rock |
| 3 Smoke (the valley) | 5630 - 9850 | One masked man on a rock pillar drops a smoke bomb when you're close, and steps out of a new cloud off to one side of you | Two men, two bombs each | Two `swap` men: your first hit lands on a log, and he's behind you | Up to the dawn rock: the river pours off into the gorge, Kalpe runs past over the walks |
| 4 The Bell (the gorge) | 9850 - 13400 | On the first tower the bell rings and the walk in front of you is cut, swings down and falls away; two low beams are the way round | Each next tower rings as you land: dash and you're over before the rope goes; on it, you go down with it | The long last walk to the cliff is cut under you past its middle: jump for the cliff's ledge as it goes; two men shoot from two pinnacles between it and his rig, nothing under them | The foot of his rig |

## The rules (all numbers *mine*)

- **The wreck** (`sink` floors; the room moves its own copies, so the road's floors never change): the jam dips `JAM_DIP` and comes back;
  arm piece n goes down from `ARM_LEAD + n * ARM_GAP` after you first stand on the arm, gone `UNDER` down; a log goes `LOG_WAIT` after you
  land and floats back `BACK` later. Back at a flag behind them, they're whole again.
- **Her girls** (**Adrian**: curving war fans): `FAN_GUARD`, light, one life, Kalpe's side (`crew`), hold their spot, never fire a gun.
  Every ~2.4 s, within 560, one throws a fan (`cv` fans in `sim.js`'s `moveFans`): out to past you and back to her hand, at your chest
  on the way out and `FAN_UP` higher on the way back, so jump it out and stay down for it back. A shot cuts it down (`fancut`). Mae's own
  straight fans are unchanged.
- **The lanterns' frame** (**Adrian**, Nov 14): its posts stand on the walk under it, and its top beam is a floor (`pergola`, off the
  way through), a double jump up.
- **The lanterns** (`lanterns` on the road): hanging until a fan passes through one or you shoot it. It drops as one of Mae's (`hy`, sim's
  lanterns and fire), owner -1, so the fire throws anyone, her girls too.
- **His men** (**Adrian**: smoke, not dark): Lantern Row's masked men (one jump, a dash, the Hard brain moved by difficulty). Within
  `SMOKE_AT` one drops a bomb and is gone `SMOKE_GONE`, then steps out of a new cloud 220-400 from you, every second one behind you. Clouds
  last `CLOUD_LIFE` and are drawn over whoever is in them (crossing.js `drawCrossingOver`); shots still land in them. A `swap` man's first
  hit leaves a log (`swaplog`) and puts him `SWAP_BEHIND` behind you, still for `SWAP_HOLD`.
- **The walks** (**Adrian**: the one you're on swings and you keep playing; Nov 14 second pass: no climbing, it falls): planks `PLANK`
  wide, room floors, not the road's. The bell tolls (`toll`) when you stand on the tower before a walk (`at`), or on the walk past `at`
  (`on`); `warn` later the near rope goes (`ropesnap`) and the walk swings on its far post like a rod falling from level, about 0.8 s,
  whoever stands on a plank going with it, then tears off and drops into the clouds (`walkdrop`, drawn for `DROP`). Two low beams under each
  walk but the last are the way round. Off the last one you jump for the cliff as it goes. Back at a flag before it, a walk is whole again.
  The bot brain's floor map (`navFor`) is rebuilt whenever a floor comes or goes.
- **Flags are safe** (**Adrian**, Nov 14, for every road): none of his people stands level with a flag within a pistol's reach, and for
  `FLAG_SAFE` (2.5 s) after you come back to one they turn to you and hold: no shots, fans or smoke. For it the valley's swap men's pillars
  and the end's pinnacles went a row down, and the valley flag after the smoke moved to its floor's far end.
- **The low beams** (**Adrian**, Nov 14): anyone standing on one, you or his men, starts it going; `wait` (1.2 s) later it drops whoever is
  on it, and it's gone for good (**Adrian**: no refill), until a fall puts you back at a flag before it (`crumble` floors), so nobody
  stays on one for long.
- **Kalpe runs past** (`glimpses`; **Adrian**, Nov 14: really fast, jumping, never popping up): when you reach `at` he comes from `from`,
  off the screen behind you, and runs to `to`, off it ahead, at `KALPE_RUN` (three times your pace). His line is the road's floors and walks
  (crossing.js `runOf`): a hop on long floors, each gap in one jump, a double or a triple by width, a flip on the last kick. His people stop
  and watch while he's within `KALPE_NEAR` of them.
- **Open water round his people** (**Adrian**, Nov 14: a hit sends them in, not onto another floor): the girls stand on stone posts
  (`perch`), the valley's men on rock pillars (`pillar`), the last two on pinnacles before the rig, each with 170 of water either side
  (Adrian: 200+ was too hard to jump) and nothing under: past a single jump, so nobody hops back. A shot slides a man about 220, a girl
  about 440; you clear about 255 at a run.
- People you leave standing `BEHIND` (1,400) behind you are gone for good; flags only move on. A fall puts the rest back home.

## How it looks (all *mine*)

- **The start** (**Adrian**: no island, nothing cut off): the arena picture now reaches the camera's left edge, and the rock stands off a
  shore (`shore` floor, -700 to the rock) that runs off the screen, with a shrine and a stone lantern; an unseen wall at -300 (`blocks`).
- **The waterfall** (**Adrian**: no water suddenly turning into clouds): the river runs under the dawn rock and pours off the gorge's lip
  (`crossing.gorge`). art.js draws the water left of it and the cloud sea right of it (`bothSides`, `split`), crossing.js the fall and its
  spray (`drawWaterfall`: two seamless sheets at two speeds, soft sides, a curl over the lip, white mist below), so the screen never swaps
  one for the other.
- **Their land** (**Adrian**: ninja houses like Area 17's, more decoration): clan houses with paper windows and sweeping roofs (two with a
  lookout) on a dark far bank behind the low floors, so no floor's stone covers them (the garden's walls went for the same reason), two
  torii, bamboo, two cherries shedding petals, clan banners, straw dummies with kunai in them, a watchtower on the dawn rock, a waterwheel by
  the valley house, fireflies. All night blue and dark, so none reads as a floor (`drawDressing`). The far rope bridges went (Adrian: they
  floated).
- **Sunrise** (**Adrian**, Nov 14: still night, a touch of sun): the gorge's sky (rig.js `sky`, `hour` 0, about 5:15) is navy with stars
  and an orange band low down, the far peaks dark with orange snow, the cloud sea dark and lit orange on top (`dawn` clouds in art.js).
  Kalpe's own arena is the same, a little later (`hour` 1, about 6:00).

## Lines

Every line is *mine* and carries `mine: true` for Adrian to rewrite. Events: `tl` (first toll) "He's ringing for me.", `sw` (first log)
"A log." The mafia's "The Boss isn't dead" hint is gone from this road (**Adrian**: it goes on a later
road).

## Not done

- No one has looked at it. `node campaign-test.mjs` covers each rule, the open water round his people, a cut walk falling with you on it,
  the jump off the last one onto the cliff, and runs a bot firing straight ahead from her rock to the dawn on Easy. Nothing runs the gorge end
  to end.
- Kalpe's fight (Area 19) isn't built; the road ends on his cliff.
- A fall in the gorge plays the night cloud fall, not a grey one.
- The rig's own `bell` sound in audio.js is shadowed by a later `bell` key (a high chime), so Kalpe's arena bell plays the chime. The tolls
  here use their own `toll`. Not fixed: not this road's.
