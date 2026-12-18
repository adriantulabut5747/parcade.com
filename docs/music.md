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
| Dust | `junoradio` | "Face-Off": his radio's record, mixing in over 4.5 s as the camera goes to it (Dec 11, replaced Juno's Radio) |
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
| Last Round | `bossfight` | On into the outro ("He Runs", Dec 12) at 80%, faded out over 1.6 s when the power dies; silent after |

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
| The Pit | `pitstalk` | "The Wallow" (Dec 9): in from Area 7's song (3 s), the walk along the lip, the look down, the way down; out over 1.4 s as you land in the mud |
| (silence) | | In the mud: the croc's eye opening, a heartbeat, a hiss |
| The Chase | `pitchase` | Dec 9, the run (in over 0.3 s): 140 bpm, D minor, kick on every beat, booms, a pluck ostinato, horn stabs, a crash every 4 bars; till just after the landing |
| The Hunt | `pithunt` | From the landing (2.6 s crossfade): the bush, his rise, the talk (0.8 under it), the throw, the rifle, the card |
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
| Sprung | `sprung` | Area 13's catch, crossfaded in from Low Tide over 1.6 s as the trap takes you, out over 0.8 s under the cage's slam. 100 bpm, 2 bars: low cellos on E and F, strings trembling in sixteenths and climbing a half step every eighth E to B over a quickening heart, a glass F over the E (Dec 9) |
| Iron | `caged` | From the hall's lamps snapping on till William's dart (out over 2.4 s); the cell is silent. 56 bpm, 8 bars (Dec 9, was 4): a low E, an iron toll every other bar, a slow pulse like a heart, a glass note rubbing a half step over it; a cello walk from bar 1 (William coming in), low strings in eighths and a far drum from bar 5 (the talk) |
| The Kennel | `kennel` | Area 13's cell (Dec 12, Adrian: "just subtle ones"): fades in over 4 s as the talk starts, on through the swing, cut by No Way Out as the cage bursts. 50 bpm, 12 bars (about 58 s): a felt-low E, a slow cello, a far bell every fourth bar, a soft double pulse, a glass note now and then; no drum. Mine, unheard |

## Areas 14-15 · Shade

Dec 9, Adrian: the Drowned Way after her gate "very very spooky", her fight "the spookiest but calmest", the music "silent, really muted"
while she's invisible, then back as she comes out with a sound that reveals her; good sounds for her kit. No pitches this time (he asked
straight for it). Every note, sound and level mine, unheard. D minor, one theme: her lullaby on a music box, its fourth note up the wrong
one (G sharp, the tritone off D); every sound of hers rings on the songs' two cold notes (high D and E flat).

| Name | Key | Where |
| --- | --- | --- |
| Lanterns Out | `shadeway` | The Drowned Way from her gate (its last, x 5650, client.js `caveSong`: a 3 s crossfade over the line), on through her entrance (lower under the dark) and her face-off (her fight's `song`), and again in Area 16 from her hall up to William's back door (Dec 9, his). 50 bpm, 16 bars, 77 s, no beat: a low D held, two cold glass notes a semitone apart rubbing, breaths left and right (1-4); a slow heartbeat, the lullaby far off on the music box (5-8); voices sliding down a semitone, a cello (9-12); the lullaby again stopping on its G sharp, a far door (13-16) |
| The Shroud | `shadefight` | Her fight: fades in over 2.5 s on FIGHT! (`goSong`, `goFade`). 60 bpm, 16 bars, 64 s: a heartbeat twice a bar, her voices humming the chord, a low bowl every four bars, the lullaby slowed to half on rubbed glass (1-8); the music box over a trembling string (9-12); the answer on the glass, a cello (13-16). In the fight shroud.js takes it down to 6% while she's unseen |

## Areas 16-17 · William

Dec 9, Adrian: his house "very very techy", his fight "a techy genius vibe", the music changing while Greg, his turret or his laser is
out. Every note mine, unheard. B minor, one idea: his blueprint, five notes (F sharp, B, C sharp, A, F sharp).

| Name | Key | Where |
| --- | --- | --- |
| Clockwork House | `williamhouse` | Area 16 from his back door (homemap.js `HOUSE`, a 3 s crossfade off Lanterns Out) to his lift, on up the lift, out over 2.5 s as "The Smoke" starts. 84 bpm, 16 bars, 46 s, no lead, no drums: an escapement ticking left and right on the eighths, a soft pulse on the beat, a sequencer cycling the chord with its filter opening and shutting over eight bars, relays clicking in the walls, two data blips, the idea far off on glass; a cello under 9-16 |
| Proof of Concept | `williamfight` | His fight, from his turn in "The Smoke" (campaign.js `song`). 128 bpm, 24 bars, 45 s: hats, a plucked bass, the sequencer bright, strings; the idea on a bright pluck (1-8), on horns opened out (9-16); a breakdown on glass and cello (17-20); a snare-roll build (21-24). **Layers** (williamsound.js → `setSongLayers`): Greg loose, the bass and two low drums gallop; a turret up, a radar ping and a counter-sequence from its side; a laser charging, the kick out, the bass on the root in sixteenths, the snare rolling up |

## Area 6 on

Every fight and road without its own song plays **Arena** (`fight`), as do PvP and Practice (Bourbon has his own since Dec 6; William since Dec 9; Areas 9 and 11 play Mossglass in the big cave; Areas 11-13 and Rods have Low Tide and Riptide; Shade has hers since Dec 9). With their own:

| Name | Key | Where |
| --- | --- | --- |
| No Way Out | `cagerun` | The run out of the cage (Area 13), Dec 9: 132 bpm, 32 bars (58 s), D with its flat second; a string ostinato, the chase line on horns, lifted a half step, half time and a build; layers by how close they are and who's firing, cued to the run's moments (docs/mix.md "Area 13's run") |
| Going Down | `mechlift` | Mech William's entrance "Freight" up to his landing, Dec 17: 140 bpm, parts cued by the film (`LIFT_CUE`): the ride, the disc, the fall, the dark |
| Iron Cathedral | `mechfight` | Mech William, Dec 17: from his landing in "Freight" to the knockout. 140 bpm, 64 bars (1 min 50 s), D minor: opens on the chorus; the machine's riff, the violins' verse, a build, the chorus a half step up, the half-time cathedral, a build. Grows by stage (`setMechTier`: war drums in 2; double kick, a second trumpet and brass shouts in 3). Replaced Iron Lungs (hip-hop, Dec 10), deleted |
| Iron Procession I, II, III | `mech1` `mech2` `mech3` | Off since Dec 10 (kept) |
| Cooling Plates | `mechend` | Off since Dec 10 with the old ending (kept) |
| Lantern Row | `lantern` | The town and the stair (Dec 11, "Lantern Row's four" below); a 3 s crossfade to and from The Roofs |
| The Roofs | `roofs` | Its roofs, the masked men |
| Five Eaves Dance | `maefight` | Mae's fight (Dec 11) |
| The Aura | `kalpefight` | Kalpe's fight (Dec 11) |
| The Vow | `vowfight` | Mae & Kalpe's fight (Dec 11) |
| Five Eaves Night | `eaves` | Mae's fight and Mae & Kalpe's until Dec 11; kept, off |
| Lantern Row (old) | `lanternold` | The town until Dec 11; kept, off |
| Kalpe | `kalpe` | "The Duel" after the freeze, the rescue's bridge talk (his fight until Dec 11) |
| Ashes | `ashes` | After the crane, "The Duel" before the freeze, the Hidden Valley road |
| The Tea | `vow` | "The Tea's Hot" |

## Lantern Row's four

Dec 11, Adrian: four songs, one theme: the town calm, Mae, Kalpe ("different but same theme"), and the two of them "the most epic one,
most highest note"; "analyze the map, their personality and skills". No pitches (he asked straight for it). Every note and level mine,
unheard. One eight-bar theme, **the rite** (a call and its answer), written in steps of a five-note scale (audio.js `RITE`, `riteLine`)
so each song sings it in its own: the town and Mae in **yo** (D E G A B, warm), Kalpe in **in** (D Eb G A Bb, cold: the half steps,
the tritone on the V), the pair in in until their last eight bars lift a whole step into yo. The chords are written the same way and
turn with the scale. Highest notes: the town and Mae E6, Kalpe Eb6, the pair F#6 (checked by script). Instruments from the Japanese
festival band and the old chamber trio (research, Dec 11): festival flute with graces (`fue`), shakuhachi bending up into each note
(`shaku`), shamisen slaps (`snap`), shime-daiko (`shime`), the zither, the big and middle drums, the voices.

| Name | Key | Where |
| --- | --- | --- |
| Lantern Row | `lantern` | The town and the stair. 72 bpm, 24 bars, 80 s, no beat: the rite on the flute, low, over the zither in quarters (1-8); the zither takes it, a festival a few streets off (its little drum and bell, far right) (9-16); the flute an octave up, a cello (17-24). Water every two bars, wind bells, the temple bell every eight |
| Five Eaves Dance | `maefight` | Mae's fight. 120 bpm, 24 bars, 48 s, yo: her 3+3+2 (the Twirl) on the bass, zither and little drum, her fans snapping on the backbeat, a zither run every fourth bar (1-8); the glide: drums away, the rite at half speed over held strings, a cello, glass bells drifting up, air under the umbrella (9-16); the lanterns: both big drums and a rush of air, the rite with a horn under it, a roll back (17-24) |
| The Aura | `kalpefight` | Kalpe's fight. 138 bpm in half time, 32 bars, 56 s, in: a low brass hit, then one heavy drum a bar and the rest held back (his ego, the space round him), his shadow steps (middle drums off the beat, either side), the rope in low sixteenths on the half step, shamisen slaps; the rite at half speed on the shakuhachi (1-8); the answer on horns, his men's voices (9-16); his shadow: a heartbeat, the rite at full speed on the shamisen, smoke (17-24); a zipline rise into the Falling Hawk: everything, the rite on shakuhachi and horns, a flute's cry diving (25-32) |
| The Vow | `vowfight` | Mae & Kalpe. 144 bpm, 32 bars, 53 s: his half, the rite on horns over his rope and the full drum section, the voices (1-8); both: her flute an octave up and his shakuhachi half a bar behind (a canon), her 3+3+2 over his rope (9-16); their vow: a heartbeat, the zither, the answer at half speed on his shakuhachi with her flute two steps over it, the drums gathering, a rise (17-24); up a whole step into yo, everyone, voices full, the flute to F#6 and ending held on the high E (25-32). The loop drops back a step to D under a brass hit |

## Menus

The Lobby's three songs (Dec 11, Adrian: calm, smooth, "kinda fun", not rocky; three so a visit doesn't hear the same one again and again). Mine, every note, unheard by him. Each is 32 bars: four bars of bed alone so a visit starts soft, the groove from bar 5, the tune from bar 9, the drums out again for the last four so the loop breathes. `lobbySong()` picks one that isn't the last visit's (localStorage `parcade-lobby-song`); after two plays the next crossfades in over 6 s (`lobbyTurn`). Back on the Lobby from anywhere it crossfades in over 4 s; pick and practice keep it.

| Name | Key | What |
| --- | --- | --- |
| Gold Hour | `lobby1` | 82 bpm, F, 94 s: electric piano comping, upright bass, brushes and a side stick, a vibraphone tune (bars 9-24), a cello line under the last eight. RMS -32.4 at the tune, trim 1.3 |
| Long Table | `lobby2` | 96 bpm, G, 80 s, the brighter one: a lute's running eighths, a frame drum and a soft clap, a horn on the tune, the cello an octave down after. -32.0, trim 1.3 |
| Lamplight | `lobby3` | 70 bpm, E flat, 110 s, the slowest: rubbed glass, a harp up each chord, a low drum on the one, the cello's tune, then high glass. -33.0, trim 1.35 |

Procession (`menu`): removed Dec 12 (Adrian: "I don't wanna hear this music again"). Screens between fights (results, the next-area hand-off, pick) now keep whatever song is playing, so a boss's song carries on until the next area's crossfades in; the cage room's lit part keeps Cage Run.

## Written, not in the game

`chase` Beasts Loose (the old run out of the cage, off Dec 9), `sides` Brass on the Rails (old side by side), `dropbuild` Gear Up Build, `junoradioold` Juno's Radio (his radio until Dec 11, Adrian: the first second bad, too fun; kept), `brute` Champion's Walk (Juno's first fight music), `climb` / `climbhold` The Old Climb, `elegy` The Limp, `intro` Nocturne (unhooked intro).
