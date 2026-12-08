# Music

Every song in `site/audio.js` (`SONGS`), by where it plays. Listen to them on the dev page **music.html** (the campaign map's **Music** button, top right, dev name only; or `http://192.168.254.114:8766/music.html`). The page's list is `site/music.js`; keep the two in step. Its player: play/pause, a bar to drag anywhere in the song (it jumps there on letting go), the time against the song's length (every song loops), the bar number, ±5 s and ±1 bar, Slow motion, Sting. Keys: Space, Left/Right (Shift: a bar), Home, S. It uses audio.js `songAt` / `seekSong`.

Names: mine, Dec 6, so the songs can be talked about. Rename any. The code key is what `setSong` takes.

## Area 1 · The Drop (finished, Adrian happy with all of it, Dec 6)

In play order.

| Name | Key | Where |
| --- | --- | --- |
| Engines | `dropair` | The plane before the beat: only the engines |
| Gear Up | `drop` | The plane's hip-hop track (riff, beat, engines), twice, around the quiet |
| Did You Hear Me | `dropquiet` | The beat drops out: low chord, heartbeat. Also the fall waiting for the altitude |
| Free Fall | `dropfall` | Out of the plane, under the canopy. Stops on the knife landing |
| Low Ride | `ridelow` | The bare beat: the Boss's train till Parcademy's comes up; low through the get-off, sewer, manhole; the depot road to Juno |
| Side by Side | `dropride` | The plane's beat without engines, from Parcademy's train coming up to the get-off; low under Harrow's call |
| (Sting) | `sting()` | Not a song: horns lifting over Low Ride / Side by Side when the hotel is shown and on the depot's title |
| Juno's Radio | `junoradio` | "Face-Off": the verse out of his radio, mixing in over 4.5 s |
| The Card | `junobuild` | One bar under Juno's card, snare roll into silence. Also on a retry |
| **Big Juno** (the chorus) | `juno` | On FIGHT!: chorus, verse, back to the chorus. His fight and the run to the climb |
| Under Fire | `junofire` | "The Rocket": from the needle off his record till the launcher. Also the climb film's door kick |
| The Wall | `junoclimb` | Climb film: the climb and the roof |
| Held Breath | `junohold` | Climb film: under the window, at the detonator |
| Two in the Room | `junowait` | Climb film: Euan and William waiting |
| Iron Chorus | `junogun` | Climb film: the men firing, Parcademy striking; the dodge plays it at half speed (`setMusicRate(0.5)`) |

Silent from the detonator's click through "Let him come."

## Area 2 · The Grand Hotel

Dec 6, Adrian's cues (where each plays and the brief); the three new songs' notes are mine, unheard by him.

| Name | Key | Where |
| --- | --- | --- |
| Low Ride | `ridelow` | War Room once the look to Seddy is back on you (warroom.js), the vent crawl, silent under the slats' talk, on through the lift (vent.js) |
| Across the Lobby | `hotelshot` | Parker's rifle in the lift: from his first round (`LT.F0`) till the vent's prompt (`LT.ASK`). Mysterious, no beat |
| Low Ride | `ridelow` | Again from the vent's prompt through the shaft and the second duct to the winery |
| The Well | `winelook` | The look down the winery's well, the top floor, the tie, the rope (winery.js) |
| The Cart | `winecart` | The two men rolling the cart, and off the rope |

The cellar, the tally room and the vault stay silent (`'none'`). Levels (Low Ride at 45% in the vents, 60% under Seddy's talk, Parker's at 80%) and how every change fades: `docs/mix.md`.

## Area 3 · The Boss

| Name | Key | Where |
| --- | --- | --- |
| Back Room | `speakquiet` | Under the talk before the fire |
| The Deal | `speakbuild` | Two bars building on the cards |
| Fire | `speakdrop` | The beat on "Fire." |
| Cards Down | `speakfall` | When the cards hit, on through the case, the hat and the talk (Dec 6, his: keep it, don't drop to Back Room); fades out as he vanishes |
| Last Round | `bossfight` | His fight (Dec 6, his: beats like Areas 1 and 2, was Arena). Verse, then a brass hook; notes mine, unheard |
| Last Round | `bossfight` | On into the outro ("The Turning Shelf") at 80%, bending down and out when he pulls the lever; silent after |

## Area 4 · The Cable House

Dec 6, Adrian's brief: the chase and the duel "epic, fun and adrenaline" but Area 1 and 2's music; the ledge film between "small", like
The Well. Notes and levels mine, unheard.

| Name | Key | Where |
| --- | --- | --- |
| Cable Run | `cablerun` | The chase, in on the door's crash; carried out of the door onto the ledge. 24 bars (51 s): the riff, the lift, a breakdown and build |
| The Ledge | `cablequiet` | From the crates (`ARRIVE`), crossfading over 4 s: the rifle, the lessons, the talk, into the mist (standoff.js) |
| Cable Run | `cablerun` | Again from his red dot (`DOT`) through the dive, the cable, the cover talk (0.8) and the duel; dips to 0.35 when you're knocked off; fades on the last hit |

| Embers | `raidtalk` | The raid: in on OBTAINED under the talk with the Boss; back under Harrow's radio (Dec 6, his: subtle, simple) |
| Already Here | `parcademy` | The raid: Parcademy out of Calli's door, cold and low; quieter under their lines (Dec 6, his brief) |
| Across the Gorge | `parker` | The raid: cut in when Parker's round lands, the legendary one; dies as his window goes dark (Dec 6, his brief) |
| The Old Line | `tunnel` | The tunnel with the lantern (Dec 6, his: the tunnel its own); crossfades into Larchfall Lament at the mouth |
| Larchfall Lament | `larch` | From the tunnel's mouth and on The Way Down |

Notes mine, unheard; measured against each other (`docs/mix.md` "Measuring"). Levels and fades: `docs/mix.md`.

## Area 5 · Larchfall

| Name | Key | Where |
| --- | --- | --- |
| Larchfall Lament | `larch` | The village off the tavern's stretch |
| The Tavern Band | `tavern` | Near the tavern, fading with distance |

## Area 8 · The Kill Pit (Emman)

Dec 6, Adrian: revamp his entrance, "add audios". Notes and levels mine, unheard. perch.js picks the song from the film's moment every
frame; client.js `endTalk` hands over to the fight's song on FIGHT! (the stop's `goSong`).

| Name | Key | Where |
| --- | --- | --- |
| The Pit | `pitstalk` | "Already There": cut in from black, the walk along the lip, the look across, the way down; fades out over 2.2 s as your dot comes |
| (silence) | | The dot on him and both talks: a held breath (heartbeats, his breath) |
| The Hunt | `pithunt` | From his rise out of the ferns (1.6 s fade in): his drop, the cord, the traps, the card; 0.8 under his last line and the face-off |
| The Poacher | `poacher` | His fight, on FIGHT!. 24 bars, 50 s: the hook, a lift, a breakdown and build |

## Area 7 · Rootwater

| Name | Key | Where |
| --- | --- | --- |
| Black Water | `rootwater` | The road, at level 1 (Dec 6, **his** pick of three pitches; notes mine, unheard). D minor, 84 bpm, 24 bars, 69 s: log drums 3+3+2, a damp hand drum, a low D held, a muted harp, a far horn calling; drone and harp alone in bars 17-20, a kettle swell back in |

## Area 6 · Ken

Dec 6, Adrian: "good music, I like the western standoff vibe". Notes and levels mine, unheard.

| Name | Key | Where |
| --- | --- | --- |
| Dawn Standoff | `kenrise` | His entrance (rise.js): in at 75% under the walk, full as he shows, half speed through the slow motion, 80% under the talk |
| Sun at His Back | `kenfight` | His fight, from the card's slam (a cut on action), and on a retry (`song`, `goSong` on his fight) |

## Area 10 · Bourbon

Dec 6, Adrian: revamp his entrance, "add audios", a song that feels like earth, natural and epic, for a tank. He picked **Bedrock**
from my three pitches (Bedrock 9, Old Growth 7.5, Titan's March 7: my scores of the ideas, not of the sound). Every note and level mine,
unheard. D minor, 70 bpm. mossrise.js picks the part from the film's moment every frame; client.js `endTalk` hands over on FIGHT!
(`goSong`), and the rise and the fight are one `family`, so the fight picks up on the same beat.

| Name | Key | Where |
| --- | --- | --- |
| (silence) | | From your trap on the plate through the quake |
| Bedrock: The Quake | `bedrockquake` | Cut in on the floor's break (its first hit is the break): his footsteps (two low hits a bar, then nothing), low strings digging in fifths, log drums, a low horn. Cut on his landing (0.35 s) |
| (drips) | | The boulder lying still, 1.9 s |
| Bedrock: The Waking | `bedrockwake` | As it stirs (1.2 s fade in): a wooden flute alone over the ground (the chord's open fifth, low), a rain stick |
| Bedrock: The Rise | `bedrockrise` | On his stand (the last heave is its first beat): footsteps, the ground, the horn hook; the card; 0.8 under the face-off |
| Bedrock | `bedrock` | His fight until Dec 6, later; unused since, kept. 16 bars, 55 s: the hook on horns (bars 1-8) over the strings and log drums, a hush with flute answers and a cello (9-12), the Dorian lift on G (13-16), a roll back to the top |
| Glass and Stone | `mossfight` | His fight since Dec 6, later: crossfades in over 0.8 s on FIGHT! (`goFade`), and a retry. See "Areas 9-11" |

Second pass, Dec 6 (Adrian: "it lacks something", rate it): measured 8 dB under the other fights, no punch (peak -18), dull; I rated
it 6. Added: a drum section (the big drum on his two steps, middle drums driving the rest of the bar from both sides, a roll every fourth
bar), low men's voices on "oh" carrying every chord (formant-filtered, `choir`), low brass an octave under the horn hook, the strings
doubled an octave up, everything panned. Levelled with `trim` to Big Juno (fight 1.35, rise 1.2, quake 1.1). The voices are synthesized:
if they sound like an organ, they're the part to change.

## Areas 9-11 · the big cave (Mossglass)

Dec 6, later, Adrian: the big cave's music, "kinda magical", one calm song for Area 9's last half and Area 11 up to the sewers, and one
for his fight, "themed and kinda sounds the same, but different uses". He picked **Mossglass** of my three pitches (Mossglass 9, Old
Grove Hymn 8.5, Lantern Moss 8: my scores of the ideas) and kept Bedrock's entrance. Every note and level mine, unheard. D, his key; one
theme (four bars) and its answer over a Dorian lift on G.

| Name | Key | Where |
| --- | --- | --- |
| Mossglass | `mossglass` | Area 9 from the Mosscave on (mossmap.js `CAVE_X`), and Area 11 up to the drains' brick (sunkmap.js `SEAM`); not the hidden cave since Dec 7. 72 bpm, 16 bars, 53 s: glass bells climbing each chord in eighths over a low drone, water drops (1-4); a far wooden flute with the theme (5-8); a rubbed glass voice takes it, the bells thin to quarters (9-12); the answer on the flute over the lift, a cello (13-16) |
| The Drowned Temple | `temple` | Area 11's hidden cave (Dec 7, Adrian: "ancient vibe", related to Bourbon's and Mossglass; client.js `caveSong`, `road.hidden`). Notes and levels mine, unheard. The temple is older than his cave, so it's the cave's song in an older mode: Mossglass's theme and answer in D Phrygian (E to E flat, the Eb-to-D close), Bedrock's voices held as a chant, his low horn on the answer. 60 bpm, 16 bars, 64 s: a lyre in slow fifths, the chant on the open fifth, a low bowl every four bars, the glass twice a bar, drips (1-4); the flute with the theme (5-8); the rubbed glass takes it, the chant opens to the full chord (9-12); the answer on a far horn and a cello (13-16). No drums |
| Glass and Stone | `mossfight` | His fight. 144 bpm, 32 bars, 53 s: the theme low on horns at half speed with low brass under, low strings running the glass's arpeggio in sixteenths, the bells on top (1-8); the theme where it was written, his voices under (9-16); a breakdown, the bells out front, a rain stick, the flute with the calm song's theme (17-24); the answer over the lift, voices and horns at full (25-32) |

Crossing either edge of the cave is a 3 s crossfade (client.js `caveSong`, checked in `drawWorld` on the crossing only, so films keep
their own songs); a respawn picks the right one (`playSong`). Out of his absorb into Area 11 the fight's song carries into Mossglass
(`CARRY_FADE`). Dec 6, later (Adrian: "kinda messy", "beats are bad", remove them): every drum gone from both. Measured (song-meter, 20 s): Glass
and Stone rms -26.6 with trim 1.8 (Bedrock -24.2: 2.4 dB under, no drums to stand up to the guns); Mossglass -35.9 with trim 1.3
(Black Water -34.2).

## Areas 11-13 · Rods

Dec 6, Adrian: two songs for Rods, "oceany", one calm and one for the fight; the calm one from Area 11's drains through the fall into his
Fishery and Area 13 up to the cage, muffled under the water, the fight's as you come up; the cage cut or something better. Every note
mine, unheard. E minor; one theme (four bars) and its answer.

| Name | Key | Where |
| --- | --- | --- |
| Low Tide | `rodscalm` | Area 11 from the drains' brick (sunkmap.js `SEAM`, 3 s crossfade off Mossglass) until the floor cracks (stopped there; silent through the gear chooser and down the shaft, Dec 6); back in over 3 s just after the plunge, **under the water muffled** (audio.js `setUnderwater`) until the gasp at your boat; Area 13's walk up to the cage. 64 bpm, 16 bars, 60 s: a harp rolling up and down the chord like a swell, surf washing in every two bars, a bell buoy, deep water under it (1-4); the theme on a cello (5-8); a far horn calling and sinking, a rubbed glass (9-12); the answer on the cello over low voices (13-16). No drums |
| Riptide | `rodsfight` | From your coming up at your boat (2.5 s crossfade), the drain, his card (0.8 under the face-off), his fight (FIGHT! brings it in over 1.5 s after a Skip), carried into Area 13 under Low Tide. 132 bpm, 32 bars, 58 s: the sea's 3+3+2 on a big drum and two middle drums, low strings running it, a ship's bell on each part; the hook on horns like a shanty (1-8), into A minor with the voices (9-16); a breakdown, the harp rolling, the calm theme on a far horn at the calm song's pace (17-22), a build (23-24); the answer on horns and voices (25-32) |
| (cut) | | Area 13's catch: Low Tide dips at the creak and dies on the cage's slam |
| Iron | `caged` | From the hall's lamps snapping on till William's dart (out over 2.4 s); the cell is silent. 56 bpm, 4 bars: a low E, an iron toll every other bar, a slow pulse like a heart, a glass note rubbing a half step over it |

## Area 6 on

Every fight and road without its own song plays **Arena** (`fight`), as do PvP and Practice (Bourbon has his own since Dec 6; Areas 9 and 11 play Mossglass in the big cave; Areas 11-13 and Rods have Low Tide and Riptide). With their own:

| Name | Key | Where |
| --- | --- | --- |
| Beasts Loose | `chase` | The run out of the cage (Area 13) |
| Iron Procession I, II, III | `mech1` `mech2` `mech3` | Mech William by stage |
| Cooling Plates | `mechend` | After his knockout |
| Lantern Row | `lantern` | The town and the stair |
| The Roofs | `roofs` | Its roofs, the masked men |
| Five Eaves Night | `eaves` | Mae's fight, Mae & Kalpe's |
| Kalpe | `kalpe` | His fight, "The Duel" after the freeze, the rescue's bridge talk |
| Ashes | `ashes` | After the crane, "The Duel" before the freeze, the Hidden Valley road |
| The Tea | `vow` | "The Tea's Hot" |

## Menus

Procession (`menu`): title, menus, campaign map, the cage room's lit part.

## Written, not in the game

`sides` Brass on the Rails (old side by side), `dropbuild` Gear Up Build, `brute` Champion's Walk (Juno's first fight music), `climb` / `climbhold` The Old Climb, `elegy` The Limp, `intro` Nocturne (unhooked intro).
