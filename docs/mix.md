# Music and sound: the mix

How loud the music sits, when it changes and how, scene by scene. Read it before adding a song to a scene, changing one, or touching how
loud anything is. The songs themselves (names, keys, where each plays) are in `docs/music.md`; this is how they're placed.

Written Dec 6 after Area 2's music pass. Adrian's calls are marked **his**; the levels are mine, judged from the code, unheard by him
until he says otherwise.

## Adrian's rules

- **Elegant, a Roman tournament, not chiptune, well under the gunshots** (his, CLAUDE.md).
- **Never a cut** (his, Dec 6): a song rises and falls; changing songs is a fade, never a hard switch. "They should slowly rise and
  unrise."
- **Quieter when you sneak** (his, Dec 6, the vents: "rate it ... or should we go quieter", then "do what you must"): sneaking and
  listening scenes sit low; the scene's own sounds carry it.
- **Simple and quiet beats** for walking and sneaking (his, Area 1 and Area 2): no chorus, no lead, nothing "epic". Epic is for fights.
- **Mysterious, not epic** for something unseen happening (his, Parker's attack in the lift).
- **No stray sounds** (his, Dec 6: "random sfx" in the sewer; a "cart sound" on the winery's top floor that was the stair's murmur): every
  sound has a visible cause on screen, or it goes.
- **No cart, step or thud sounds that repeat on a timer** where nothing moves.
- **Keep what's working** (his, Dec 6, Area 2's end: after the Illusionist's kill the music was "so cool and high ... entertaining", then
  "just dropped into something boring" as he picked up the case; "it should slowly shift or just maintain the music and change the
  scene"; "mark this down"). When a big cue lands and the action after it calms, **don't drop to a quiet loop**. Keep the cue playing
  through the scene change (dip it to about 0.8 under talk if it must sit lower), or crossfade slowly (3 s or more) into something with the
  same energy. A film's music goes quiet only where the story goes quiet (a reveal, a death, a held breath), and then it fades.
- **Carry the music across a hand-off** (his, Dec 6: Bourbon's fight into Area 11, "I want the bg music to kinda continue without cut
  ... mark this down cuz I might do it on all scenes, do it on Ken and Emman too"). When a boss's fight hands straight on to the next
  area, the boss's song keeps playing and the next area's song comes in under it over a long crossfade (client.js `carrySong`,
  `CARRY_FADE` 8 s: set it right before `startStop`). Done for Ken into Rootwater, Emman into Area 9, Bourbon into Area 11. Expect him
  to ask for it on every scene change; any new hand-off between areas or films should carry its music the same way.
- **Low from a boss's defeat until the absorb** (his, Dec 6: "fade the background music every time I defeat a boss ... until I absorbed
  the body", then "don't make it too silent, just lower the volume by a lot"). client.js: `setSongLevel(0.2, 0.7)` on `settle`/`death`,
  back to 1 on `absorb`. The song keeps running underneath,
  so `carrySong` hand-offs still work. Stage mixes that set a level every frame must hold off in those phases (shroud.js does).
- A deliberate hush on action is allowed: silence for a slow-motion beat, then a hit on the impact (the Illusionist's cards: `mhush`,
  `mfall`). That's a cut on action, not a drop.

## Levels

The song's level (`setSongLevel`, 0 to 1 over the song as written). Pick the row that matches the scene:

| Scene | Level | Examples |
| --- | --- | --- |
| A fight, a road you run, a room you roam with nothing hidden | 1 | Every fight; Area 1's train; the War Room once you're down |
| A big cue still playing over talk after its action | 0.8 | Cards Down under the Illusionist's lines to the Boss (lastcall.js `createBehind`); Bedrock: The Rise under Bourbon's face-off (mossrise.js) |
| Talk you play through, an interrogation | 0.6 | The War Room's talk with Seddy and the walk to the vent |
| Sneaking, crawling, listening in | 0.45 | Area 1's get-off, sewer and manhole (`dropBeat 'low'`); Area 2's vents, the lift ride, the shaft and the duct |
| Something sudden and unseen, its own cue | 0.8 | Parker's rifle in the lift (`hotelshot`) |
| A radio call over the music | 0.15 | Harrow's call on Area 1's train (`calling`) |
| Story talk that matters, a reveal | silent | Under the slats' talk (Parcademy), the cellar, the tally room, the vault |

A song written quiet (no drums, like `winelook` since Dec 6) plays at 1; don't stack a low level on a quiet song.

Distance mixes (Larchfall's tavern band, `setSongLevel` by distance) and stage mixes (Bourbon's hall, Shade's Shroud Hall) set their own
levels every frame; leave them as they are.

## How to change it

- **A song change inside an area:** `setSong(name, 0, 2.5)`: the old song keeps playing while it fades out over 2.5 s, the new one fades
  in over the same. To silence: `setSong('none', 0, 2.5)`. A plain `setSong(name)` cuts; only use it on a beat the film cuts on (Area 1's
  drop) or for a song of the same `family` (Area 1's beat: the new one picks up on the old one's step, so nothing restarts).
- **A level change:** `setSongLevel(k, 0.7)`, about 2 s to settle. The default (0.12) is a near snap, for distance mixes only.
- **Order in a frame:** level first, then song, so a song fading in rises to the right level.
- **Films that follow each other** (Area 2: the War Room, the vent, the winery): the song carries across. Don't call `setSong('none')` when
  a film starts or finishes if the next one keeps the music; each film sets what it wants every frame (`setSong` and `setSongLevel` do
  nothing when nothing changed).
- **Who resets:** `setScreen` (client.js) sets level 1 and a screen's song on every screen change. A film that changes the level sets it
  back where its run of films ends (the winery sets 1 as its own songs come in).
- **Slow motion** (his, the climb's dodge, Dec 6): a film's slow-motion beat slows the music with it, `setMusicRate(0.5)` while the world
  is under half speed, back to 1 after (climb.js, standoff.js's dive and cable). Not in a fight whose slow motion comes every few seconds
  (the standoff's duel): it would stutter.
- **A long fight needs a long loop:** at least about 50 s before it repeats, in sections (Cable Run: A, B, a breakdown and build).
- **The fade of a radio** (Juno's record): `setSong(name, mix)` without the third argument: the new song comes in through a small
  speaker's band and opens up.

## Sound effects

- **Menus** (his, Dec 11: "tiny sfx sounds, just subtle", every screen, in game too): `tick` as the highlight moves, `pick` on a
  press, `back` on Back and Close, all from client.js's one listener; peaks about -25 dBFS. A new screen needs nothing: any button gets them.
- Every sound is synthesised in audio.js `SOUNDS` (`play(name)`, `playAt(name, pan, vol)`); a sound's loudness is in its own line there.
  Change it there, never by calling it twice.
- Gunshots, hits and impacts sit over everything; music goes under them.
- Footsteps come from distance walked on the ground (every 26 to 34 px), never from a clock, and none during a dash.
- Ambient loops (the duct's `hum` every 3 s, the fan's `fanchop` on its blades, `wind` through a broken pane) only where their cause is on
  screen, and they stop when you leave it.
- Under talk, keep sound sparse: one sound per beat of action, not a bed of noises.
- A machine that runs on (Area 18's hall, Dec 9) is a bed: audio.js `setBeds({ name: level })` every frame, built once, fading out by
  itself when no frame asks (so a screen change needs no clear). Its one-shots come from what makes them, by distance (sortart.js `earOf`).

## Area 2, as built (the worked example)

| Part | Song | Level |
| --- | --- | --- |
| War Room: the drop, the clear, the cut, the card | silent | |
| War Room: once the look to Seddy is back on you, roaming | Low Ride, fades in | 1 |
| War Room: the talk with Seddy, the walk to the vent | Low Ride | 0.6 |
| Vent: the crawl to the slats | Low Ride | 0.45 |
| Vent: under the slats' talk | fades to silent | |
| Vent: on past the slats, the drop, the lift ride | Low Ride, fades back | 0.45 |
| Lift: Parker's first round till the vent's prompt | Across the Lobby (`hotelshot`), crossfade | 0.8 |
| Lift: the rip, the shaft, the second duct, the grille, the fall | Low Ride, crossfade | 0.45 |
| Winery: the look down the well, the top floor, the tie, the rope | The Well (`winelook`), crossfade | 1 |
| Winery: the cart, off the rope | The Cart (`winecart`), crossfade | 1 |
| Cellar, tally room, vault | fades to silent | |
| Behind the wall (Dec 17): the Boss at his shot | Back Room (`speakquiet`), the room's own gramophone | 1 |
| The lights blink and he's there | the needle's scratch, 0.2 s out (the record stopping, on purpose) | |
| The talk | Back Room again, in over 3 s from the first line | 0.7 |
| Five seconds before the guns | The Deal (`speakbuild`), crossfade | 1 |
| "Fire." | Fire (`speakdrop`) | 1 |
| The cards cross the room in slow motion | silent (a hush on action) | |
| The first man hit, on through the case and the talk | Cards Down (`speakfall`); 0.8 from "You will regret this!" | 1, then 0.8 |
| He's gone; the crushed card, the thumps | 1.8 s out, then quiet into the boom | |

Code: warroom.js (the `ridelow` line in `roam`, the level by `K.post`), vent.js (the `shot` lines at the top of `frame`), winery.js (the
`setSongLevel(1, 0.7)` line before its `setSong`).

## Area 4, as built

| Part | Song | Level |
| --- | --- | --- |
| The chase, from the door's crash | Cable Run (`cablerun`), in on the crash | 1 |
| The ledge: out of the door, the stumble, the walk to the crates | Cable Run, carried on (lastcall.js `base(..., keepSong)`) | 1 |
| The ledge: from the crates (`ARRIVE`): the rifle, the lessons, the talk, the kick | The Ledge (`cablequiet`), 4 s crossfade | 1 |
| The standoff: up out of the mist, the list | The Ledge, carried on | 1 |
| His red dot (`DOT`), the dive, the run, the cable | Cable Run, 1.6 s crossfade | 1 |
| Into cover, his lines (`INCOVER`) | Cable Run | 0.8 |
| The duel | Cable Run | 1 |
| Knocked off the landing | Cable Run, dipped (it used to stop and restart) | 0.35 |
| The last hit's slow shot | fades to silent over 1.2 s | |
| The raid: the walk to the rifle, the kneel | silent (wind) | |
| OBTAINED, the talk with the Boss (Dec 6, his: subtle, simple) | Embers (`raidtalk`), fades in 2.5 s | 1 |
| Her door opens (`HEAR`), Parcademy walks out, Ken's swing, the net | Already Here (`parcademy`), 2 s crossfade | 1 |
| Their lines (the Illusionist, Calli, William, the soldier) | Already Here | 0.55 |
| The far glint (`PSHOT` - 520) | fades to silent over 0.8 s (a hush on action) | |
| Parker's round lands (`HIT`), the chaos, the portal, the escape | Across the Gorge (`parker`), cut in on the hit | 1 |
| His window goes dark (`DARK`) | fades to silent over 3.5 s from 1.5 s before | |
| The rifle out of the snow (`WALKR`) | Embers, fades in 3 s | 1 |
| Harrow's radio (`H1` on) | Embers | 0.5 |
| The raid's fade to black | fades out over 1.6 s | |
| The tunnel, up out of the black, the lantern walk | The Old Line (`tunnel`), fades in 3 s | 1 |
| Into the day at the mouth (`EXIT` - 600), The Way Down | Larchfall Lament (`larch`), 4 s crossfade; the road keeps it | 1 |

Code: chase.js (the door's crash), lastcall.js `createLedge` (the `ARRIVE` line), standoff.js (the music lines at the top of `frame`),
raid.js (the "Music" block after the `wind` cue), descent.js (the `tunnel`/`larch` line).

## Areas 11-13, as built (Dec 6)

| Part | Song | Level |
| --- | --- | --- |
| Area 11 up to the drains' brick | Mossglass | 1 |
| The drains | Low Tide (`rodscalm`), 3 s crossfade at the brick | 1 |
| The floor caving in | stopped over 0.5 s as it cracks (Adrian, Dec 6: "stop the music there"); the cave-in's own sounds alone (client.js `CAVE_SOUNDS`) | |
| The gear chooser, Rods' film down the shaft and the fall | silent (client.js `seaCarry`) | |
| The plunge to the gasp at your boat | Low Tide in over 3 s from just after the plunge, **under water**: closed to 420 Hz, swaying, 2.5 dB down; sounds closed to 1.7 kHz; the water's hum swelling and falling every 8 s; strokes, kicks and bubbles off you | 1 |
| Up at your boat, the snap, the drain | Riptide (`rodsfight`), 2.5 s crossfade, the water opening over 0.9 s | 1 |
| His card, the face-off | Riptide | 0.8 |
| His fight | Riptide (FIGHT!: 1.5 s fade if a Skip went past) | 1 |
| Area 13's walk | Riptide carried, Low Tide in over 8 s (`carrySong`); the shark's leaps on top, from their side and back (`playAt`: `sharkbreach` 0.7, `sharksnap` 0.9, `sharkreentry` 0.55, Dec 9) | 1 |
| The trap taking you (Dec 9, his: "when the cage trap triggers, music should change"; then "feels like a cut ... no cuts or stutters") | Low Tide crossfades into Sprung (`sprung`) over 1.6 s from the film's first frame; no slow-down on the dash beat (re-booking at half speed stumbled) | 1 |
| The cage's slam | Sprung out over 0.8 s under the slam (was a dead cut); the bars ring on (`cagering`) | |
| The lamps to William's dart | Iron (`caged`), in over 1.2 s, out over 2.4 s; 8 bars, so it never loops in the scene | 1 |
| The cell | The Kennel (`kennel`), in over 4 s from the talk's start (Dec 12, Adrian: subtle bg music; was silent) | |
| Out of the cage: the run, the hall, Otto's lip, the train, room 6 (Dec 9, his: first "Cable Run's beats, synced"; then "so repetitive ... enemies are mad I escaped ... I really need to get out", his pick of my three: Pursuit layers) | No Way Out (`cagerun`), cut in as the cage bursts; its layers follow the chase, the run's moments jump it or hit on top (below) | 1 |

Area 13's run, No Way Out (Dec 9; every note, number and cue mine, unheard). Layers (client.js `cageHeat`, every frame, `setSongLayers`):
`near` 2 a dog or a man within 280 or the Garage's forklift awake (war drums, a stab every bar, the strings an octave up), 1 within 760,
on the train or the rocket man up (kick and snare driving), 0 nobody close (a lighter beat, still running); it rises at once and falls
only after 2 s. `fire` a rocket out or a round in the last half second (brass shouts on the offbeats). Measured (`song-meter.mjs`,
`cagerun#near=2,fire`): near 2 with fire -25.7 dB, near 1 -26.0 (Cable Run -25.9), near 0 -31.5 (was -34.6 with the drums out: /rate,
"don't drop into something boring"), the half time -27.5, the build -26.6; 2-7% over 1 kHz.

Moments: `cueSong(step, now)` jumps it (`now` at once under a hit, else on the next bar line); `musicHit()` a braam now (a huge low brass
chord blooming open on D, a deep war drum, the choir's breath); `musicRise(sec)` strings and air rising from now, `sec` long, cut at its
end. Dec 9, his: the snare rolls and the boom-crash-honk hits were "childish", "no epicness, no adrenaline"; keep the song. So: no snare
rolls or fills anywhere, the backbeat a war drum under a softer snare, the build war drums and swelling brass with a rise over its last
two bars, a braam into each section, low brass under the chase, the choir in the lifted part, the shouts a power chord. Measured: the
hit over the song -20.0 loudest 5% (the song -22.9; Juno, the fight ceiling, -21.3; the sniper -15.8), the build -26.2.

| Moment | What | Where |
| --- | --- | --- |
| The first rocket leaves the tube | a rise over its flight (0.97 s) | client.js `cageCues` |
| It blows the hall's west wall | the hit, the song lifted a half step (C, bar 16) | client.js `cageCues` |
| You land on Otto's lip | the half time (D, bar 24) | knock.js |
| His heave | the music to 0.1: the slam plays on its own | knock.js |
| The slam throws you | level back, a 1 s rise over the fall | knock.js |
| Onto the train's roof | the hit, the chase line on horns (B, bar 8) | client.js `cageCues` |
| The horn (`WINDOW.warn`) | the build's last two bars, on the next bar line | client.js `cageCues` |
| Through room 6's window | the hit, lifted again (C) | client.js `cageCues` |

Left alone on purpose: the slammed door, the later rockets (the `fire` layer has them), Otto's two swings, the Garage's machines. The wall's
slow motion doesn't slow the music (re-booking at half speed would kill the hit just played).

Sounds measured Dec 6 (`!name`, loudest 5%): the swim's `stroke` -44.5, `kick` -47.7 (was -54.4, lost under everything), `lap` -49.9,
`bubble` -45.3; the cave-in's `stonegroan` -37.5, `pebbles` -48 (was -51.8), `stonesplit` -19.4, `cavein` -12.3 (the music is out by
then); the flood's `pour` -39.3, `floodrush` -17.7; `bigsplash` -12.7 on its own, so the shark's leaps play it at 0.32-0.4.

Area 11's smithy and surge (Dec 6, played by distance, `playAt`): `smithtap` -37.6 alone, at most 0.55 (Vador's `anvil` is -26.6);
`triphammer` -29.5 at 0.39; `surgewave` -26.1 at 0.6; `spill` -38.7 at 0.5.

Area 13's catch and shark, sounds (Dec 9, his ask: the leap "looks so unreal", "all the ... sfx that would fit"; every sound mine, unheard).
All in audio.js's "Area 13" block, most through `inHall` (a share sent into a small brick echo, carried by playAt's gain). Loudest 5%
alone, the shot -15.6: `sharkbreach` -20.1 (×0.7 in play, was `bigsplash` -12.5 ×0.32), `sharksnap` -29.9 (was `jaws` -18.1: a take
with a splash, wrong in the air), `sharkreentry` -15.7 (×0.55, the loudest of the three); the catch: `ropecreak` -32.5 (was `creak`
-37.5, a sawtooth), `leverthrow` -25.7, `cageswing` -33.3 (was `whip`), `ropecut` -30.8 (was `chop` + `snap`), `cagering` -20.6 under
`slam` -11.4, `lampon` -28.9 (was `tick` + `clank`), `rack` for the rifles (was `equip`'s ding), `bootstep` -35.4 (was `step` -40.5),
`barsrattle` -32.1 (was `chain`), `holster` for the draw, `padlockping` -27.3 (was `gearhit`), `dartfire` -28.3 (was `whip`),
`knockout` -34.5 (the shock's crackle as long as its arcs, then the heart slowing; was `laser`). Songs: Sprung -30.8 (Low Tide -34.4),
Iron -28.6 at the lamps, -30.9 under the talk (was -32.8).

Code: fishfilm.js (the music lines after `lastT = t` in `tick`), catch.js (the `m-` cues, always fired, even past a Skip), client.js
(`caveSong`, `playSong`, `seaCarry`, `setScreen` clears the water).

## Areas 14-15, Shade, as built (Dec 9)

| Part | Song | Level |
| --- | --- | --- |
| The Drowned Way up to her gate (g3, x 5650) | Arena, as before | 1 |
| Past her gate, her dark, the goal | Lanterns Out (`shadeway`), 3 s crossfade on the line | 1 |
| Her entrance (entrance.js `shadeEntrance`; Dec 9, his: "it should be all this one") | Lanterns Out, carried; was silence, then Arena from the bats | 0.55 under the candles and heartbeats, 1 from the bat burst |
| Her face-off | Lanterns Out, carried (her fight's `song` is the same, so nothing restarts) | 1 |
| FIGHT! | The Shroud (`shadefight`), 2.5 s crossfade | 1, thinner as she loses lives (shroud.js `AMB`: 1 to 0.52) |
| **She's unseen** (Adrian: "silent, really muted"): her vanish and its flickers between bolts (`iv` or `vr`) | The Shroud | 0.06 of the above, down in about 0.4 s; only her steps (`hushstep`, panned), her landing grit and your heart are left |
| She shows | The Shroud, back up over about 1.5 s under `shadeout` (not when she comes out of a curl or a figure: those have `shadelunge` and her Procession's own) | as above |
| Her body down to the absorb | as every boss (client.js), shroud.js holds off | 0.2 |
| Mech William: "Freight" up to his landing (Dec 17) | Going Down (`mechlift`), in over 2 s; jumps on the disc, the fall and the crash | 1 |
| His landing, the card, the talk, the fight (Dec 17, his: the chorus on the reveal) | Iron Cathedral (`mechfight`), cut in on the landing | 1 (0.8 after a Skip, till FIGHT!) |
| Into Area 16, her hall (Dec 9, his: the same in the Mechanic Cave before William's house) | The Shroud carried, Lanterns Out in over 8 s (`carrySong`) | 1 |
| Area 16 from William's back door (homemap.js `HOUSE`, x 1500) on (Dec 9, his: "very very techy") | Clockwork House (`williamhouse`), 3 s crossfade at the door, carried up his lift | 1 |
| "The Smoke" (William's entrance) | silence over 2.5 s (was a cut), Proof of Concept (`williamfight`) from his turn | 1 |
| His fight (Dec 9, his: changing with his kit) | Proof of Concept; layers by williamsound.js `noteBench` (Greg, turret, laser charging) | 1 |

Code: client.js `caveSong` (the `drown` and `factory` lines), the crossing in `drawWorld` and the `carrySong` into Area 16; entrance.js `shadeEntrance`; campaign.js her fight's `song`/`goSong`/`goFade`; shroud.js
`note` (the `fought` lines).

Her sounds (fx.js, shroud.js). Measured Dec 9, loudest 5% / peak, the sniper shot -15.6 / -1.6, `hitbig` -23.0 / -6.7:

| Sound | When | Loudest 5% / peak | Was |
| --- | --- | --- | --- |
| `shadegone` | Her vanish (fx `vanish` when its owner is Shade; everyone else's keeps `smokebomb`) | -20.5 / -11.0 | `smokebomb`, the masked men's bomb |
| `shadeout` | She shows (shroud.js) and steps out of her figure (`procout`) | -21.1 / -9.6 | nothing; `vanish` for the figure |
| `snuffbolt` | Her bolt | -27.6 / -12.8 | the candle's `snuff`: the bolt's own sound had the same name and was overwritten since Nov 30 |
| `shadebehind` | Behind You marks you (`lurkmark`) | -19.4 / -11.9 | `whisper` + `dread` (-15.1, louder than the shot's body; dread stays for Rods' film) |
| `shadelunge` | Out of the curl (`lurkout`) | -24.1 / -11.8 | `vanish` + `swoosh` |
| `shadecaught` | Shot in her curl (`lurkbreak`) | -24.2 / -7.2 | the candle's `snuff`, -41.6 |
| `veilcut` / `veilfall` | The Veils cut, then down | -31.7 / -14, -28.5 / -15.5 | `tear` (78% hiss), `flap` |
| `snuffcall` / `darkfall` | Snuff's call, the dark | -30.3 / -17.9, -22.8 / -12.8 | `drone` (49 Hz, -69, unheard on a laptop) / `snuff` |
| `procrise` | The Procession's call, with `shroudfall` and `whisper` | -21.0 / -14.5 | `drone` |
| `hushstep` | Her unseen steps | -42 / -25, centre 62 to about 130 Hz | all under 400 Hz: nothing on a phone |

## Measuring

`node browser-tests/song-meter.mjs 10 name1 name2 ...` (`name@256` from that sixteenth, `name~` under water) plays each song alone at level 1 and prints its loudness at the speakers (RMS dBFS
and the loudest 5%), peak, brightness (spectral centroid) and the share above 1 kHz; `!snipe` measures a sound. A song too loud against
the rest gets a `trim` on its `SONGS` entry (a fixed gain on its own bus), never a scene level. Dec 6, every song 10-20 s from its start:

| Song | RMS | Loudest 5% | Centroid | Note |
| --- | --- | --- | --- | --- |
| The sniper shot (`!snipe`) | -23.2 | -15.7 | 850 Hz | the reference: music stays under it |
| Big Juno (`juno`) | -24.5 | -21.3 | 491 Hz | Adrian happy with it: the ceiling for a fight |
| Bedrock (`bedrock`) | -25.3 | -21.2 | 328 Hz | was -32.6 (no drum section, no voices): `trim` 1.35. Rise -25.8 (1.2), Quake -26.1 (1.1), Waking -33.7 |
| Last Round (`bossfight`) | -24.1 | -20.6 | 170 Hz | was -21.8 (louder than Juno): `trim` 0.7 |
| Across the Gorge (`parker`) | -23.5 | -20.4 | 308 Hz | was -22.0: `trim` 0.75 |
| Cable Run (`cablerun`) | -25.9 | -22.3 | 322 Hz | |
| Already Here (`parcademy`) | -33.2 | -24.8 | 263 Hz | was -44.9 and 55% over 1 kHz (a woodblock knock, a hissing band-pass): a low tick, a low-pass rumble, a sub |
| The Old Line (`tunnel`) | -33.8 | -28.9 | 171 Hz | level with the Lament it crossfades into |
| Larchfall Lament (`larch`) | -33.7 | -30.3 | 333 Hz | |
| Embers (`raidtalk`) | -36.1 | -30.2 | 208 Hz | |
| The Ledge (`cablequiet`) | -41.1 | -33.0 | 242 Hz | |
| Riptide (`rodsfight`) | -26.1 | -21.3 | 342 Hz | trim 1.25. Was -25.7 with its loudest 5% at -19.9 (over Juno: the drums spiking, nothing held under them): big drum down, voices under part A, strings up. Breakdown (`@256`) -29.7; last part (`@384`) -25.2 / -21.4 |
| Low Tide (`rodscalm`) | -36.3 | -34.7 | 398 Hz | trim 1.25. Was -30.2 at 147 Hz (the deep swell and the drone swamping the harp): swell down to a third, the harp an octave up and brighter. Bars 5-8 (`@64`) -33.4; under water (`@64~`) -35.3 at 242 Hz, nothing over 1 kHz |
| Iron (`caged`) | -36.6 | -32.8 | 311 Hz | trim 1.2 |
| The Drowned Temple (`temple`) | -37.8 | -35.1 | 343 Hz | Dec 7, trim 0.95. Was -34.6 at the start and -30.3 at the answer (peak -16.6, near the shot) with trim 1.3: trim down, the full-chord voices, horn and cello lowered. Mossglass beside it -37.9 at the start; bar 9 (`@128`) -34.4, the answer (`@200`) -35.7, peak -21.8 |

| Lanterns Out (`shadeway`) | -37.6 | -34.4 | 461 Hz | Dec 9, trim 1.5. Was -31.8 at 86 Hz (a sine an octave under the drone swamping it): sub cut to under a third. Bars 9-12 (`@128`) -35.6, the lullaby's return (`@200`) -36.7, peak -20.4 |
| The Shroud (`shadefight`) | -33.9 | -31.9 | 639 Hz | Dec 9, trim 1.3: a calm fight, under every other fight and over Low Tide. Same sub fix (was -30.3 at 166 Hz) |

William (Dec 9, mine, unheard). Songs (`song-meter.mjs`, layers held on with a copy that calls `setSongLayers` every 100 ms):

| Song | RMS | Loudest 5% | Centroid | Note |
| --- | --- | --- | --- | --- |
| Clockwork House (`williamhouse`) | -37.9 | -34.2 | 326 Hz | trim 1.6, level with Lanterns Out (-38.4) |
| Proof of Concept (`williamfight`) | -26.8 | -21.5 | 490 Hz | trim 3.2 (was -37.2). Horns (`@128`) -23.9 / -21.1; breakdown (`@256`) -25.1 (was -48 before its cello, glass and sequencer went up) |
| + Greg / + turret / + laser | -24.5 / -23.6 / -25.5 | -20.8 / -20.9 / -21.3 | 549 / 618 / 509 Hz | measured before the turret's ping and Greg's drums were trimmed |

Lantern Row's four (Dec 11, mine, unheard; docs/music.md). Three rounds: the town 1.5 dB over the other calm songs (trim 0.85);
Mae's big drum spiking 6.3 dB over her RMS (drums down, pads up, trim 1.4) and her lantern hit peaking -8.1 (down); Kalpe 1% over 1 kHz
(the shakuhachi opened, shamisen and rope brighter, his answer's horns up an octave out of the mud).

| Song | RMS | Loudest 5% | Peak | Centroid | Note |
| --- | --- | --- | --- | --- | --- |
| Lantern Row (`lantern`) | -36.0 | -32.9 | -20.2 | 430 Hz | trim 0.85, level with Low Tide (-36.2). Bar 17 (`@256`) -35.1 |
| Five Eaves Dance (`maefight`) | -27.9 | -22.8 | -11.1 | 564 Hz | trim 1.4. The glide (`@128`) -29.9; the lanterns (`@256`) -26.4 / peak -9.2 |
| The Aura (`kalpefight`) | -27.9 | -21.8 | -11.8 | 302 Hz | trim 1. The answer (`@128`) -26.7 at 343 Hz; the shadow (`@256`) -31.0; the hawk (`@384`) -25.0 |
| The Vow (`vowfight`) | -24.6 | -21.1 | -10.0 | 314 Hz | trim 1, the loudest of the four, level with Bedrock (-24.2). Both (`@128`) -24.5; the vow (`@256`) -27.7; the lift (`@384`) -23.6 / peak -9.1 |

His sounds, loudest 5% / peak (the shot -15.6 / -1.9, the pistol -26.5 / -8.6, `hitbig` -23.6 / -7.9): `gregcall` -27.3 / -10.7,
`gregbite` -27.3 / -5.9, `gregout` -33.2, `turretdeploy` -25.6, `turretlock` -32.8 (96% over 1 kHz: a tell over the music; was -43.8),
`turretfire` -26.9, `turretding` -32.1, `turretdie` -22.8, `wremote` -33.1 (was -43.9), `lasercharge` -28.9 (was -21.4, mostly 62 Hz),
`laserbeam` -20.1 / -4.9, 10% over 1 kHz (was -16.3 / -1.2 and 2%: level with the shot and all sub), `lasersear` -32, `dogbark` -27.0.
The house's one-shots (then scaled by distance, earOf): `camfocus` -32.5, `camservo` -36.5, `beamon` -40.7, `pant` -41, `claws` -45.9,
`dogsnore` -42.5 (18% over 1 kHz; the old `snore` 5%), `sawup` -35.1, `sawcut` -36.2, `moltenpour` -32.7. Beds at level 1 (setBeds,
then scaled): `relaybank` -45 (×0.8), `fall` -36.4 (×0.4, so about -44: "subtle only"), `furnace` -41.2 (×0.7), `chainline` -42.9 (×0.6),
`lasers` -42.4 (×0.8), `housemotor` -42.5 (×0.7). Later Dec 9: `liftgo` -32.0, `liftstop` -28.2 (was -23.6), `elevator` bed -39.8 (×0.9, 27% over 1 kHz), `laserout` -43.2 and `laserin` -44.5 (was -50: lost under the hum).

Dec 9, Mech William's molten pit (longbay.js, unheard, not measured): the `lava` bed at 0.7 while the pit is drawn; `lavapop` (min gap 0.15 s) per bubble that bursts on screen, panned to its side, 0.35 to 0.8 by nearness.

## Checking it

- Hear a song alone: `music.html` (dev name: the campaign map's Music button). Its levels there are always 1.
- In a scene: play it with the dev URL from `docs/files.md`. Nothing in a headless test hears anything; say what's unheard.
- When Adrian rates the mix, put his words and the new numbers in this file.

## The map and the Lobby keep the song (Dec 11, his)

**His:** quitting to the map or the Lobby never switches the song: "when I'm on Area 5 and quit back to the map, the song continues".
Mine: the Lobby's own song (`menu`) comes in only out of silence (a film's 'none'), over 2.5 s; the next stop's song fades in over whatever
plays there over 2 s (client.js `setScreen`, `leftLobby`, which carries through the road's blink of 'wait'). Unheard by him.

## The Lobby's own songs (Dec 11, later, his)

**His:** the area's song carrying into the Lobby (above) is dropped: "I didn't like it". The Lobby plays one of three calm songs of its own
(docs/music.md, Menus), a different one from the last visit, the next after two plays. **Mine, unheard:** back on the Lobby or the map the
Lobby song crossfades in over 4 s over whatever plays; pick and practice keep it (client.js `setScreen`); a stop fades in over it over 2 s
as before. Levels -32 to -33 RMS at their tunes, -40 over their first four bars.

## No split second of the wrong song (Dec 11)

**His:** "when I join an area there's a split second of audio that isn't the area's theme, same after a cutscene's intro". Found with the
song log (audio.js `__songs`, browser-tests/stop-sweep.mjs): a fight with an entrance started the fight's song on 'play', then the
entrance's first frame replaced it 55 ms later (Ken's `kenfight` under `kenrise`, Bourbon's `mossfight` before his silence), and the 3 s
of notes booked ahead while loading rang on under the fade. Now `setScreen` leaves the music to the entrance (fades to 'none'), and a film
starting fades the last song over 1.5 s instead of cutting it (Juno's record into the climb was a cut). Measured on Ken, Emman, Bourbon:
no other song between the Lobby's and the entrance's. Mine, unheard.
