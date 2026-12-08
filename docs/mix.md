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

- Every sound is synthesised in audio.js `SOUNDS` (`play(name)`, `playAt(name, pan, vol)`); a sound's loudness is in its own line there.
  Change it there, never by calling it twice.
- Gunshots, hits and impacts sit over everything; music goes under them.
- Footsteps come from distance walked on the ground (every 26 to 34 px), never from a clock, and none during a dash.
- Ambient loops (the duct's `hum` every 3 s, the fan's `fanchop` on its blades, `wind` through a broken pane) only where their cause is on
  screen, and they stop when you leave it.
- Under talk, keep sound sparse: one sound per beat of action, not a bed of noises.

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
| Behind the wall: the walk in, the cards, the build, the fire | Back Room, The Deal, Fire (`speakquiet`, `speakbuild`, `speakdrop`) | 1 |
| The cards cross the room in slow motion | silent (a hush on action) | |
| The first hit, the Boss down, the case, the hat, the talk | Cards Down (`speakfall`), kept; 0.8 from the first line | 1, then 0.8 |
| He vanishes, the Boss glares, the wall blows in (Area 3) | fades to silent over 1.8 s | |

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
| Area 13's walk | Riptide carried, Low Tide in over 8 s (`carrySong`); the shark's two leaps on top, from their side and back (`playAt`, 0.32-0.45) | 1 |
| The creak over the catch | Low Tide | 0.55 |
| The cage's slam | cut dead (a cut on action) | |
| The lamps to William's dart | Iron (`caged`), in over 1.2 s, out over 2.4 s | 1 |
| The cell | silent | |

Sounds measured Dec 6 (`!name`, loudest 5%): the swim's `stroke` -44.5, `kick` -47.7 (was -54.4, lost under everything), `lap` -49.9,
`bubble` -45.3; the cave-in's `stonegroan` -37.5, `pebbles` -48 (was -51.8), `stonesplit` -19.4, `cavein` -12.3 (the music is out by
then); the flood's `pour` -39.3, `floodrush` -17.7; `bigsplash` -12.7 on its own, so the shark's leaps play it at 0.32-0.4.

Area 11's smithy and surge (Dec 6, played by distance, `playAt`): `smithtap` -37.6 alone, at most 0.55 (Vador's `anvil` is -26.6);
`triphammer` -29.5 at 0.39; `surgewave` -26.1 at 0.6; `spill` -38.7 at 0.5.

Code: fishfilm.js (the music lines after `lastT = t` in `tick`), catch.js (the `m-` cues, always fired, even past a Skip), client.js
(`caveSong`, `playSong`, `seaCarry`, `setScreen` clears the water).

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

## Checking it

- Hear a song alone: `music.html` (dev name: the campaign map's Music button). Its levels there are always 1.
- In a scene: play it with the dev URL from `docs/files.md`. Nothing in a headless test hears anything; say what's unheard.
- When Adrian rates the mix, put his words and the new numbers in this file.
