// The music room (dev page, music.html): every song in audio.js by where it plays, to listen to on its own. Names are mine (Dec 6), the
// code keys are audio.js's SONGS. Keep in step with docs/music.md.
import { SONGS, setSong, unlockAudio, isMusicOn, setMusicOn, isMuted, setMusicRate, sting, songAt, seekSong } from './audio.js';

// [key, name, where]. A key listed twice plays the same song in two places.
const AREAS = [
  {
    title: 'Area 1 · The Drop',
    note: 'In play order. Finished, Adrian happy with all of it (Dec 6).',
    songs: [
      ['dropair', 'Engines', 'The plane before the beat: only the engines, no music.'],
      ['drop', 'Gear Up', 'The plane’s hip-hop track: the riff, the beat, the engines. Plays twice, around the quiet.'],
      ['dropquiet', 'Did You Hear Me', 'The beat drops out: a held low chord and a heartbeat. Also while you fall waiting for the altitude.'],
      ['dropfall', 'Free Fall', 'Out of the plane and under the canopy: the riff heavier, open chords, crashes. Stops on the knife landing.'],
      ['ridelow', 'Low Ride', 'The bare beat. On the Boss’s train till Parcademy’s comes up, then low through the get-off, the sewer and the manhole, then the depot road up to Juno.'],
      ['dropride', 'Side by Side', 'The plane’s beat without the engines, from Parcademy’s train coming up beside you to the get-off. Drops low under Harrow’s call.'],
      ['junoradio', 'Dust', 'Dec 11, “Face-Off”: his radio’s record, mixing in from a small speaker as the camera goes to it. A chopped string-and-horn stab, a round bass, a dark low piano, a dry kick and snare. Play Low Ride first to hear the 4.5 s mix.'],
      ['junobuild', 'The Card', 'One bar under Juno’s card: the drums gone, a snare roll and a riser into silence. Also when you retry his fight.'],
      ['juno', 'Big Juno', 'The chorus on FIGHT!: brass, choir, timpani, then the verse and a roll back into the chorus. His fight, and on through the run to the climb.'],
      ['junofire', 'Under Fire', '“The Rocket”: from the needle dragged off his record till the launcher fires. Also the climb film, when the door is kicked in.'],
      ['junoclimb', 'The Wall', 'The climb film: the climb up the hotel’s wall and the roof. Half time, chill, beat only.'],
      ['junohold', 'Held Breath', 'The climb film: under the window, and again at the detonator. The chords on the piano and a heartbeat.'],
      ['junowait', 'Two in the Room', 'The climb film: Euan and William shown, waiting. A low hit, a slow 808, a bell.'],
      ['junogun', 'Iron Chorus', 'The climb film: the men firing and Parcademy striking. The chorus on low brass over the plane’s guitar. The dodge plays it in slow motion (try the Slow motion switch).'],
    ],
    after: 'Then silence from the detonator’s click through “Let him come.”',
  },
  {
    title: 'Area 2 · The Grand Hotel',
    note: 'In play order (Dec 6). Low Ride from Area 1 carries the hotel; the cellar, the tally room and the vault stay silent.',
    songs: [
      ['ridelow', 'Low Ride', 'The War Room once the look to Seddy is back on you, the vent (silent under the slats’ talk), the lift, and again from the vent’s prompt over the two men to the winery.'],
      ['hotelshot', 'Across the Lobby', 'Parker’s rifle on the two men in the lift, from his first round till the vent’s prompt. No beat: a bell falling, a semitone that never settles.'],
      ['winelook', 'The Well', 'The winery: the look down the well floor by floor, the top floor, the tie and the rope. Quiet: no drums or bass, a low held fifth on G minor, a soft third, a bell every other bar.'],
      ['winecart', 'The Cart', 'The two men rolling the cart under you, and off the rope. A heavy step, the upright walking.'],
    ],
  },
  {
    title: 'Area 3 · The Boss',
    note: '“Behind the Wall” in the speakeasy: the plane’s riff made for the room (an upright bass, muted brass).',
    songs: [
      ['speakquiet', 'Back Room', 'Quiet under the talk, before the fire.'],
      ['speakbuild', 'The Deal', 'Two bars building on the cards.'],
      ['speakdrop', 'Fire', 'The beat drops on “Fire.”'],
      ['speakfall', 'Cards Down', 'The heavy one when the cards hit. Plays on through the case, the hat and the talk, fading out as he vanishes.'],
      ['bossfight', 'Last Round', 'His fight: the room’s record at full. Eight bars of verse (beat, walking bass, brass stabs), then a brass hook.'],
    ],
  },
  {
    title: 'Area 4 · The Cable House',
    songs: [
      ['cablerun', 'Cable Run', 'The chase from the door’s crash, out of the door onto the ledge, then again from the red dot in the standoff through the duel. The drop’s riff at 112: a galloping chug, the brass hook, the lift into G minor, a breakdown on low horns and a build back in (51 s).'],
      ['cablequiet', 'The Ledge', 'Small, like The Well: from the crates on the ledge, under the rifle, the lessons and the talk, into the mist till the red dot.'],
      ['raidtalk', 'Embers', 'The lower landing: in on OBTAINED, under the talk with the Boss; back under Harrow’s radio. A soft kick and 808, a rim, the low fifth.'],
      ['parcademy', 'Already Here', 'Parcademy out of Calli’s door: cold and low, a deep hit each bar, a low knock like a clock, low horns, the flat second rubbing. Lower under their lines.'],
      ['parker', 'Across the Gorge', 'Parker’s round: one huge hit and the brass held over a timpani roll, then the plane’s beat at its heaviest with a brass call. Dies as his window goes dark.'],
      ['tunnel', 'The Old Line', 'The tunnel with the lantern: a slow soft beat, the low fifth, a low pluck like a drip. Into Larchfall Lament at the mouth.'],
      ['larch', 'Larchfall Lament', 'From the tunnel’s mouth (crossfading in as you step out), and The Way Down.'],
    ],
  },
  {
    title: 'Area 5 · Larchfall',
    songs: [
      ['larch', 'Larchfall Lament', 'The village everywhere off the tavern: a low horn alone, a bowed drone, a lute.'],
      ['tavern', 'The Tavern Band', 'Near the tavern: two trumpets, a hurdy-gurdy, a sackbut, drums, a tambourine. Fades with distance in the game.'],
    ],
  },
  {
    title: 'Area 6 · Ken',
    note: 'Dec 6: Adrian asked for the western standoff vibe. Notes mine, unheard.',
    songs: [
      ['kenrise', 'Dawn Standoff', 'His entrance: a nylon guitar alone, a whistle, a low bell tolling, a heartbeat on the kettle drum, a horn over the standoff. Slowed with the slow motion.'],
      ['kenfight', 'Sun at His Back', 'His fight, from the card’s slam: the whistle’s tune on trumpets at a gallop, the guitar strummed, war drums; the whistle over a lighter beat at bar 9.'],
    ],
  },
  {
    title: 'Area 7 · Rootwater',
    note: 'Dec 6: Adrian picked “Black Water” from three pitches. Notes mine, unheard.',
    songs: [
      ['rootwater', 'Black Water', 'The road: log drums in 3+3+2, a damp hand drum, a low D held, a muted harp, a far horn calling. A breakdown at bar 17.'],
    ],
  },
  {
    title: 'Area 8 · The Kill Pit (Emman)',
    note: 'Dec 6: his entrance “Already There” and his fight. Notes mine, unheard.',
    songs: [
      ['pitstalk', 'The Pit', 'The walk in along the lip and the look across: a low hand drum like a heart, the low fifth, a low pluck. Fades out as your red dot finds him.'],
      ['pitchase', 'The Chase', 'Emman’s entrance, "The Wallow": from the croc waking under you to your landing on the bank. The kick on every beat, galloping low drums, a running pluck, horn stabs.'],
      ['pithunt', 'The Hunt', 'From his rise out of the ferns: the hunt drums, a shaker, low horns. On through his drop, the traps, the card and the face-off.'],
      ['poacher', 'The Poacher', 'His fight, on FIGHT!: the hunt drums at full, a galloping pluck, the hook on trumpets; a lift, a breakdown and a build.'],
    ],
  },
  {
    title: 'Area 10 · Bourbon',
    note: 'Dec 6: Adrian picked “Bedrock” from three pitches (earth, natural, epic, a tank). Notes mine, unheard. The film plays the first three; the fight picks up on the same beat.',
    songs: [
      ['bedrockquake', 'Bedrock: The Quake', 'From the floor breaking to his landing: his footsteps, the low strings digging, log drums, a low horn.'],
      ['bedrockwake', 'Bedrock: The Waking', 'As the boulder stirs: a wooden flute alone over the ground, a rain stick.'],
      ['bedrockrise', 'Bedrock: The Rise', 'His stand, the card and the face-off: footsteps, the ground, the horn hook.'],
      ['bedrock', 'Bedrock', 'His fight until Dec 6 (now Glass and Stone, below); kept. 16 bars, 55 s: the hook, a hush with flute and cello, the Dorian lift, a roll back in.'],
    ],
  },
  {
    title: 'Areas 9-11 · the big cave',
    note: 'Dec 6: Adrian picked “Mossglass” of three pitches (magical; one theme, calm and fight). Notes mine, unheard.',
    songs: [
      ['mossglass', 'Mossglass', 'Area 9 from the Mosscave on, Area 11 and its hidden cave up to the drains. Glass bells over a low drone, water drops; a far flute with the theme; a rubbed glass voice; the lift.'],
      ['temple', 'The Drowned Temple', 'Area 11’s hidden cave (Dec 7). Mossglass’s theme in an older mode (D Phrygian), Bedrock’s voices held as a chant, a lyre, a low bowl every four bars, the glass and drips; the flute, the rubbed glass, the answer on a far horn.'],
      ['mossfight', 'Glass and Stone', 'Bourbon’s fight, on FIGHT!. The theme on horns, no drums, strings running the glass’s arpeggio, the bells on top; a breakdown with the flute; the lift with his voices.'],
    ],
  },
  {
    title: 'Areas 11-13 · Rods',
    note: 'Dec 6: Adrian asked for two, “oceany”, one calm and one for the fight. One theme in E minor. Notes mine, unheard. Under the water in his film the calm song plays muffled.',
    songs: [
      ['rodscalm', 'Low Tide', 'Area 11 from the drains’ brick, the fall into the Fishery, under the water (muffled), Area 13 up to the cage. A harp rolling like a swell, surf, a bell buoy, the theme on a cello, a far horn, low voices under the answer.'],
      ['rodsfight', 'Riptide', 'From your coming up at your boat, his card, his fight, into Area 13. The sea’s 3+3+2 on drums, the hook on horns like a shanty, a ship’s bell; a breakdown with the calm theme on a far horn; the answer with voices.'],
      ['sprung', 'Sprung', 'Area 13’s catch: crossfaded in from Low Tide as the trap takes you, out under the cage’s slam. Low cellos, strings trembling and climbing E to B over a quickening heart, a glass F pressing on the E.'],
      ['caged', 'Iron', 'Area 13’s catch, from the lamps till the dart. A low E, an iron toll, a heart-slow pulse, a glass note rubbing over it; a cello walks in with William, low strings and a far drum under the talk.'],
      ['kennel', 'The Kennel', 'Area 13’s cell, under the talk till the cage bursts. Iron’s world with no drum: a felt-low E, a slow cello, a far bell, a soft heartbeat, a glass note now and then.'],
    ],
  },
  {
    title: 'Areas 14-15 · Shade',
    note: 'Dec 9: Adrian asked for the Drowned Way past her gate “very very spooky” and her fight “the spookiest but calmest”, the music gone while she’s invisible. One theme, her lullaby on a music box. Notes mine, unheard.',
    songs: [
      ['shadeway', 'Lanterns Out', 'The Drowned Way from her gate (its last), on under her face-off. No beat: a low D, two cold glass notes rubbing a semitone apart, breaths; a slow heartbeat and the lullaby far off; voices sliding down; the lullaby again, cut short, a far door.'],
      ['shadefight', 'The Shroud', 'Her fight, fading in on FIGHT!. A heartbeat twice a bar, her voices humming, the lullaby slowed on rubbed glass; the music box over a trembling string; the answer. In the fight it all but goes while she’s unseen.'],
    ],
  },
  {
    title: 'Areas 16-17 · William',
    note: 'Dec 9: Adrian asked for his house “very very techy” and his fight “a techy genius vibe”, the music changing with his kit. B minor, one idea (his blueprint, five notes). Notes mine, unheard. The fight’s layers (Greg, turret, laser) only play in the fight.',
    songs: [
      ['williamhouse', 'Clockwork House', 'Area 16 from his back door to his lift. No lead, no drums: an escapement ticking left and right, a soft pulse, a sequencer whose filter opens and shuts over eight bars, relays in the walls, his idea far off on glass; a cello under the second half.'],
      ['williamfight', 'Proof of Concept', 'His fight, from his turn in “The Smoke”. Hats, a plucked bass, the sequencer bright, strings; his idea on a bright pluck, then opened out on horns; a breakdown on glass and cello; a build. In the fight: Greg turns the bass into a gallop, a turret adds a radar ping from its side, a laser charging pulls the kick and rolls the snare.'],
    ],
  },
  {
    title: 'Area 6 on · fights and roads',
    note: 'Every fight and road without a song of its own plays Arena.',
    songs: [
      ['fight', 'Arena', 'Also PvP and Practice.'],
      ['cagerun', 'No Way Out', 'The run out of the cage (Area 13), Dec 9: 132 bpm, a string ostinato grinding on D and E flat, the chase line on horns, lifted a half step, half time, a build (58 s). In the game its layers follow the chase (war drums when they’re on you, brass shouts when they fire); here it plays the middle one.'],
      ['chase', 'Beasts Loose', 'The old run out of the cage; off since Dec 9.'],
      ['mechlift', 'Going Down', 'Mech William’s entrance up to his landing, Dec 17: a drone and a slow heart in the lift, the machine waking on the disc, strings and choir in the fall, the heart again in the dark. The film jumps it from part to part.'],
      ['mechfight', 'Iron Cathedral', 'Mech William, Dec 17: opens on its chorus as he lands, then the whole fight. 140 bpm, D minor, 1 min 50 s: a trumpet theme over running strings, a choir, down-tuned guitars, war drums and his anvil; the machine’s riff, a violin verse, the chorus a half step up, a half-time cathedral. In the fight it grows by stage; here it plays stage 1.'],
      ['mech1', 'Iron Procession I', 'Mech William, stage 1; off since Dec 10.'],
      ['mech2', 'Iron Procession II', 'Stage 2: heavier drums; off since Dec 10.'],
      ['mech3', 'Iron Procession III', 'Stage 3: faster, brass on top; off since Dec 10.'],
      ['mechend', 'Cooling Plates', 'The old knockout’s close; off since Dec 10 (the new ending to come).'],
      ['lantern', 'Lantern Row', 'Dec 11: the town at night and the stair. The rite (one theme for all four) on the festival flute, the zither takes it, a festival far off, water and wind bells. 72 bpm, 80 s.'],
      ['maefight', 'Five Eaves Dance', 'Dec 11: Mae’s fight. The rite in yo over her 3+3+2 twirl, fans on the backbeat; the glide floats at half speed (bar 9); the lanterns (bar 17). 120 bpm, 48 s.'],
      ['kalpefight', 'The Aura', 'Dec 11: Kalpe’s fight. The rite in in: one heavy drum and held space, the rope grinding on the half step, shakuhachi; his shadow (bar 17); the zipline into the Falling Hawk (bar 25). 138 bpm, 56 s.'],
      ['vowfight', 'The Vow', 'Dec 11: Mae & Kalpe. His half (1-8), both in canon (9), their vow (17), up a step into yo with the flute on the highest note of the four (25). 144 bpm, 53 s.'],
      ['lanternold', 'Lantern Row (old)', 'The town’s song until Dec 11, kept.'],
      ['roofs', 'The Roofs', 'Lantern Row’s roofs and the masked men: drums in front, a sharp lute.'],
      ['eaves', 'Five Eaves Night', 'Mae’s fight and Mae & Kalpe’s until Dec 11, kept.'],
      ['kalpe', 'Kalpe', 'His fight, “The Duel” after the freeze, and the rescue’s talk on the bridge.'],
      ['ashes', 'Ashes', 'After the crane falls, “The Duel” before the freeze, and the Hidden Valley road.'],
      ['vow', 'The Tea', '“The Tea’s Hot”: their tea under the cherry, and the walk to it.'],
    ],
  },
  {
    title: 'Menus',
    songs: [
      ['lobby1', 'Gold Hour', 'The Lobby, one of three (Dec 11): electric piano, upright bass, brushes, a vibraphone tune. 82 bpm, F, 94 s.'],
      ['lobby2', 'Long Table', 'The Lobby, one of three: a lute’s eighths, a frame drum, a horn on the tune, the cello after. 96 bpm, G, 80 s.'],
      ['lobby3', 'Lamplight', 'The Lobby, one of three: rubbed glass, a harp, the cello’s tune, then high glass. 70 bpm, E flat, 110 s.'],
    ],
  },
  {
    title: 'Written, not in the game',
    note: 'In audio.js but nothing plays them now.',
    songs: [
      ['sides', 'Brass on the Rails', 'Area 1’s side by side before Dec 6: a brass march. Side by Side replaced it.'],
      ['dropbuild', 'Gear Up Build', 'The plane’s old three-bar build into Gear Up.'],
      ['junoradioold', 'Juno’s Radio', 'His radio’s record until Dec 11: the electric piano’s riff, then the verse. Adrian: the first second bad, too fun. Kept.'],
      ['brute', 'Champion’s Walk', 'Juno’s first fight music (Nov 26): war drums and low brass. Big Juno replaced it.'],
      ['climb', 'The Old Climb', 'The climb film before Juno’s record.'],
      ['climbhold', 'The Old Climb, Held', 'Its pulse before the roof went.'],
      ['elegy', 'The Limp', 'William across the bridge, from an old Area 13 ending.'],
      ['intro', 'Nocturne', '“Let Him Come”, the old intro (intro.js, unhooked).'],
    ],
  },
];

const $ = (id) => document.getElementById(id);
// Song time at normal speed: a sixteenth is 60 / bpm / 4 s.
const stepSec = (key) => 60 / SONGS[key].bpm / 4;
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let cur = null; // { key, row }
let paused = false;
let pausedAt = 0;
let dragging = false;
let slow = false;

// Into the current song at `step`, at the speed the Slow switch says, with nothing of the old one booked ahead.
function go(step) {
  setSong('none');
  setMusicRate(slow ? 0.5 : 1);
  seekSong(step, cur.key);
}
const at = () => (paused ? pausedAt : songAt()?.step ?? 0);

function start(key, row) {
  unlockAudio();
  // Music off in the game's settings would keep this page silent too.
  if (!isMusicOn()) setMusicOn(true);
  cur?.row.classList.remove('on');
  // From the top on a cut (a song of the same family would carry on from the old one's step). Juno's Radio instead mixes in over 4.5 s
  // from a small speaker, the way "Face-Off" does: play Low Ride first to hear it as in the game.
  cur = { key, row };
  if (key === 'junoradio') setSong(key, 4.5), setMusicRate(slow ? 0.5 : 1);
  else go(0);
  paused = false;
  row.classList.add('on');
  const steps = SONGS[key].steps;
  $('seek').max = steps;
  $('seek').disabled = false;
  $('name').textContent = row.dataset.name;
  $('info').textContent = `${key} · ${SONGS[key].bpm} bpm · ${steps / 16} bars, loops`;
  $('muted').hidden = !isMuted();
  show();
}

function seek(step) {
  if (!cur) return;
  const steps = SONGS[cur.key].steps;
  step = ((Math.round(step) % steps) + steps) % steps;
  if (paused) pausedAt = step;
  else seekSong(step);
  show(step);
}

function pause(on) {
  if (!cur || on === paused) return;
  if (on) {
    pausedAt = at();
    setSong('none');
    paused = true;
  } else {
    unlockAudio();
    go(pausedAt);
    paused = false;
  }
  show();
}

function stop() {
  setSong('none');
  cur?.row.classList.remove('on');
  cur = null;
  paused = false;
  $('name').textContent = 'Nothing playing';
  $('info').textContent = 'Pick a song below';
  $('seek').value = 0;
  $('seek').disabled = true;
  $('time').textContent = '0:00 / 0:00';
  $('bar').textContent = '';
  $('pp').textContent = '▶';
}

// The bar and the clocks; `step` while dragging, else where the song is.
function show(step = at()) {
  if (!cur) return;
  const sec = stepSec(cur.key);
  const steps = SONGS[cur.key].steps;
  if (!dragging) $('seek').value = step;
  $('seek').style.setProperty('--fill', `${(step / steps) * 100}%`);
  $('time').textContent = `${clock(step * sec)} / ${clock(steps * sec)}`;
  $('bar').textContent = `bar ${Math.floor(step / 16) + 1} of ${steps / 16}`;
  $('pp').textContent = paused ? '▶' : '❚❚';
  cur.row.classList.toggle('paused', paused);
}
(function tick() {
  if (cur && !paused && !dragging) show();
  requestAnimationFrame(tick);
})();

const list = $('list');
for (const a of AREAS) {
  const sec = document.createElement('section');
  sec.innerHTML = `<h2>${a.title}</h2>${a.note ? `<p class="note">${a.note}</p>` : ''}`;
  for (const [key, name, where] of a.songs) {
    if (!SONGS[key]) throw new Error(`music.js: no song '${key}' in audio.js`);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'song';
    row.dataset.name = name;
    row.innerHTML = `<span class="play"></span><span class="name">${name}</span><code>${key}</code><span class="len">${clock(SONGS[key].steps * stepSec(key))}</span><span class="where">${where}</span>`;
    // The row playing: a click pauses or goes on; another row starts that song.
    row.addEventListener('click', () => (cur?.row === row ? pause(!paused) : start(key, row)));
    sec.append(row);
  }
  if (a.after) sec.insertAdjacentHTML('beforeend', `<p class="note">${a.after}</p>`);
  list.append(sec);
}

const skip = (s) => cur && seek(at() + s / stepSec(cur.key));
$('pp').addEventListener('click', () => (cur ? pause(!paused) : list.querySelector('.song').click()));
$('stop').addEventListener('click', stop);
$('top').addEventListener('click', () => seek(0));
$('back').addEventListener('click', () => skip(-5));
$('fwd').addEventListener('click', () => skip(5));
$('prevbar').addEventListener('click', () => cur && seek((Math.ceil(at() / 16) - 1) * 16));
$('nextbar').addEventListener('click', () => cur && seek((Math.floor(at() / 16) + 1) * 16));
// Dragging shows the time under the thumb; the song jumps there on letting go.
$('seek').addEventListener('input', (e) => ((dragging = true), show(Number(e.target.value))));
$('seek').addEventListener('change', (e) => ((dragging = false), seek(Number(e.target.value))));
$('slow').addEventListener('click', () => {
  slow = !slow;
  $('slow').classList.toggle('on', slow);
  if (cur && !paused) go(at());
});
// Only over Area 1's beat (Low Ride, Side by Side): the lift the game plays when the hotel is shown and on the depot's title.
$('sting').addEventListener('click', () => (unlockAudio(), sting()));

// Keys: Space play/pause, arrows 5 s (Shift: a bar), Home to the top, S stop.
addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' && e.key.startsWith('Arrow')) return;
  const k = e.key;
  if (k === ' ') $('pp').click();
  else if (k === 'ArrowLeft') e.shiftKey ? $('prevbar').click() : skip(-5);
  else if (k === 'ArrowRight') e.shiftKey ? $('nextbar').click() : skip(5);
  else if (k === 'Home') seek(0);
  else if (k === 's' || k === 'S') stop();
  else return;
  e.preventDefault();
});
// A focused button would take Space as a click of its own on the key's release.
addEventListener('keyup', (e) => e.key === ' ' && e.preventDefault());
stop();
