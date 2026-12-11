# The Grand Hotel (planned Nov 16, built Nov 16, unseen by Adrian)

Replaces THE CROWN (docs/club.md) as the inside of the building Area 1 ends at. Planned with Adrian over a long talk on Nov 16; he
rejected a nightclub, a stealth show, a ballroom, a barber shop, a long interrogation and many floor gags before settling on this. **Read
"What Adrian said no to" before adding anything.**

Legend: **(Adrian)** = his call, build it as written. **(mine)** = my suggestion he heard and didn't reject; build it, mark it
unconfirmed, tell him. **(open)** = ask him before building.

## The feel (Adrian)

- A **secret mission**, like a CIA / special forces operation, one man, alone. Think Call of Duty's infiltration missions and MGS3's
  mood, but our own: nothing from those games.
- **Midnight. Quiet. Nobody expects him.** Everyone he meets is **surprised** to see him. Only The Boss isn't, because he heard the
  explosion.
- The Sniper is **cold and professional**. He barely talks: actions, not words.
- It's the **first thing a new player plays**. They don't know the characters or how the game works, so it must set things up and keep
  them curious, and something should always be happening. No 3-minute limit: make it as long as it needs to be entertaining.
- Teasers of future bosses, but **no faces on a board**, and no fights with them here.

## The flow

```
The Drop (snow road)                     existing, DROP_ROAD
  → the climb up the wall on the rope    existing film, climb.js createClimb (kept, Adrian liked it)
  → the roof glass blown                 climb.js's blast, retargeted at a glass roof
  → [The Boss hears it]                  intro.js short mode, kept but set in the vault, counting gold; Vic's line reworded (Adrian)
  → THE WAR ROOM: upside down, slow motion, five captains, cut the rope
  → title card "Area 2 · The Grand Hotel"
  → THE INTERROGATION: the sixth man, J fire / K let go
  → THE VENT: ~10 s crawl, the fan, the 5 s cutscene (Illusionist, William, Dusk)
  → THE LIFT SHAFT: ride the car's roof down, two men get in below
  → THE VAULT: The Boss, "Jackpot", the Illusionist's copies, The Boss killed   (open: not designed yet)
```

### 0. The outside and the climb

- The building is now **The Grand Hotel** (Adrian picked the name and place over The Keep and an opera house). factory.js's building is
  redressed as a hotel, or replaced. It stays the climb film's height (Adrian, Nov 16): nobody says "thirty floors", and the lift ride
  passes only a few floors.
- The climb film stays (Adrian: "i like that you climb up using the rope and get to the roof and explode some glass"). Its roof blast
  becomes **the glass roof over the War Room** instead of the hoist hatch. The Way Down film (`createRopeIn`) is redone to end with him
  going in through the broken glass head first.
- No midnight clock (Adrian, Nov 16: no). The glass just blows. No clock at the vault either.
- Second pass (Adrian, Nov 16, built the same day, unseen): the climb is bounds (kick out, pull the rope, boots back on the wall); the
  man at the window is gone; fourth pass (Adrian): a cutaway of the long corner room in place; William, Greg and the Illusionist wait
  far from the window, his men kick the door in and talk (fifth pass: fedoras and shades, front row kneeling with drum guns, a
  rain of fire on William's unfolding shield, a panicked reload, William's whistle, Greg first; sixth pass: no curtain, the shield throw in slow
  motion with the camera riding the puck, then its slow transformation), a montage throws them back to the door, the Illusionist's telekinesis
  flings the last one out of the side window past you into the yard (moves, lines, timings mine); his
  gloves land on the roof first, then the pull up; the roof is played ("the working roof", his pick from three: motor house, cowls,
  tank, crates, neon, mast, chimney, extractor); J anywhere and he walks to the glass and sets three charges with no cuts; a tip to
  stand back; past 300 from the glass the controls lock and only J detonates; the big blast kept, on the glass (his pick).

### 1. The War Room (Adrian: this replaces the ballroom)

**The room:** The Boss's war room on the top floor, under the glass roof. A long table, papers, ashtrays, a wall board of **numbered
cards on red string, no faces and no names** (Adrian). The numbers count down **20 to 1** like the hit list (scene.js `LIST`, Ken 20);
card **1** at the top is only a **?** (mine). The Boss's chair at the head is empty (mine).

**The captains (Adrian: five, "make them look like real captains"):** on the reworked body (boss.js `mafiaBody` is the base). My looks,
unconfirmed:
- **The Accountant:** grey hair, glasses, ledger, sleeves rolled up, waistcoat.
- **The Enforcer:** huge, broken nose, jacket off, shoulder holster.
- **The Old Man:** white hair, cane, a medal on the lapel.
- **The Smoker:** a scar through one brow, cigar, his hat on the table.
- **The Young One:** slick hair, gold watch, the first to stand.
Plus **the Messenger** (sixth man): younger, sweating, unarmed, no hat. Eyes-only face rules apply except the reworked body's ink eyes,
brows and tiny mouth when reacting (CLAUDE.md "Hero rework").

**What happens (Adrian):**
1. The glass breaks. He comes through **upside down** on the rope.
2. **Slow motion.** Playable: he hangs head down and clears the five (aim, the rope turns him slowly, shoot). Captains caught mid-move:
   cups and a cigar in the air, papers flying, one halfway out of his chair reaching for his gun (mine: the details). About 10 s (mine).
3. The last captain down, he **cuts the rope** and drops, landing crouched (sniper.js has `cutrope`, `crouch`, `invert` poses from the
   club; club.js has the `cut` state and `CRASH`'s slow motion. Reuse them).
4. **Title card: "Area 2 · The Grand Hotel"** (Adrian: "then the area begins"). **The hotel replaces The Mine as Area 2** (Adrian,
   Nov 16): no renumbering of the areas after it. The Mine (mine.js, `FIRST_ROAD`'s mine layout) is unhooked, not deleted (open: cut, or
   kept for later (Adrian, Nov 16: keep it for later; unhook, don't delete).

Everyone here is surprised, never waiting: they're mid-meeting at midnight, nobody expected anyone through the roof.

### 2. The interrogation (Adrian: the Messenger isn't killed in the clear; you interrogate him; a story-mode choice he loves)

Film-style, in the live room, movie bars, subtitles or bubbles at full reading time (`readMs`; one clear full sentence per bubble). The
Sniper says **two words** in all of it (Adrian: "cold, not talking, more on actions, barely talks"). The Messenger begs and crawls
**backwards** through the glass until he reaches **the edge** (the broken window, snow blowing in, the drop below).

Approved shape (Adrian picked this short version over a longer one):

1. The Sniper walks up. The Messenger crawls back through the glass.
   Messenger: "I don't know anything. I swear."
2. **J:** one shot into the floor by his hand.
   Messenger: "He left! His car took him down the mountain!"
3. The Sniper doesn't answer. **He looks out of the window.** Cut: The Boss's car is still in the snow below. Cut back: he looks at him.
4. **J:** a step forward. The Messenger slides onto the window ledge, wind, snow, the glass cracking under his hand.
   Messenger: "The vault! Under the hotel. One o'clock, he counts it himself."
5. Sniper: **"Way down."**
   Messenger: "The lifts are locked..." **His eyes go to the vent.** (That's how the player finds the vent.)
6. **The choice: "K Kill · L Spare."** (Adrian, Dec 8; was J Fire · K Let him go.) No timer, no music, only the wind.
   - **J:** the shot, a cut to black, back on the empty window.
   - **K:** he lowers the gun. The Messenger runs. He says nothing.

Lines are mine except the shape; Adrian's wording is his to change.

**The choice is saved and matters later (Adrian: "yes i like the consequences"; details "let's talk more later").** Save it now (a field
in the campaign save, e.g. `spared: true/false`; a new field needs no version bump if `loadSave` defaults it). My idea he liked but
wants to discuss: spared, he turns up later and opens a gate for you without a word; killed, that gate stays shut and you take a longer
way with a fight. **Don't build the payoff yet.**

**Watch out:** K is Back and "skip film" everywhere (`BACK`, `menuKey`, `#skip-ask`). In this choice K must mean "let him go", never
skip. While the choice is up, the skip ask must not open.

### 3. The vent (Adrian)

- J at the vent: **cut to black, and he's inside**: an all-black world, only the duct, a straight run with some **rises and drops** so
  there's a little climbing (Adrian).
- **A new crawl animation**, and the player moves him (Adrian). Crawl speed mine (about half the run speed). Rises: mine to work out
  (a low hop under the duct's ceiling, or crawling up a short step).
- **Length ~10 s (Adrian):** about **6 s** of crawling, then **the cutscene ~5 s**, then **about 4 s** more to the end.
- **A slow fan** in the first stretch (Adrian picked it): time it and pass between the blades. Getting hit: mine (shoved back a little,
  no life lost; a life lost is too harsh in a 10 s vent).
- Thin slats of light from below; the duct's hum. (The slat glimpses and the creaking panel I suggested are **not** picked; leave them
  out.)

### 4. The cutscene under the vent (Adrian: ~5 s, show their faces, it adds curiosity)

- The camera drops through the slats to the room below, framed so **you can see yourself** frozen in the vent above them (Adrian).
- **The Illusionist (euan.js), William (william.js) and Dusk (dusk.js)** talking. **No sound of their voices**, only the duct's hum
  (Adrian: you can't hear them). Mine: William turns a gear in his fingers, Dusk writes in a book, the Illusionist shuffles cards.
- ~~They get up and leave; Dusk looks up at the vent.~~ **Replaced Nov 16 (Adrian: the leaving was unclear and cheap; you stay
  hidden, no look up):** they stay and plan, in bubbles (vent.js `TALK`, his lines): Illusionist "The Boss is down in his vault
  tonight." / William "Someone blew in his roof, so his men are all upstairs." / Dusk "Then nobody is guarding the vault but him." /
  Illusionist "When he falls, the crown is ours." / William "And the rifle in his glass case?" / Illusionist "Leave it. Nobody here
  came for a rifle." Then the camera rises back to you; they're still sitting there. **They want The Boss dead for his crown, not
  the rifle** (Adrian); the boss fight and its outro will change for it later. Shots, names on the bubbles, timings mine.
- No names, no cards, no captions (mine: their faces are the curiosity).
- The room itself: mine to design (a small private sitting room fits).
- Story fit (Adrian, Nov 16): **spies in disguise.** They're Parcademy, at war with The Boss (docs/story.md), in his hotel spying on
  him. The Illusionist takes the body because Parcademy wants The Boss for themselves. The player is never told any of this here.
- Follow docs/cutscenes.md: varied shots, cuts on action, close-ups in the live scene, movie bars, only the `now` it's given.

### 5. The lift shaft (Adrian picked it from three)

- The vent opens into **The Boss's private lift shaft**. The doors are locked ("The lifts are locked"), the shaft isn't.
- He drops onto **the roof of the lift car** and rides it down in the dark, the floors flashing past through the door gaps (floor
  numbers painted on the shaft wall, mine).
- **Halfway, it stops. Two of his men get in below him.** He hears them through the roof joking about the noise upstairs (lines mine,
  his men may be funny, he isn't). **One looks up at the hatch.** He holds still. The car moves on.
- **A film, not playable** (Adrian, Nov 16). Follow docs/cutscenes.md. Later Nov 16 (Adrian): **the drop onto the roof is played**
  (vent.js `drop`: crawl out of the duct's mouth in the shaft's left wall, a tucked front flip, a low landing; the flip and numbers
  mine), then the film; the two men stay inside the car's box, so stepping out through its doors they're gone.

### 6. The vault (Adrian: The Boss is there and we kill him; nothing else designed)

What Adrian said along the way, to keep:
- The mission is **the rifle**; if The Boss is there, kill him. He is. The Sniper says **"Jackpot."** (Adrian's line.)
- **The Illusionist defends The Boss, in a cutscene only, never a fight.** He becomes **five of himself, then ten** (Adrian liked this).
- **The Boss is killed** (Adrian: yes).
Picked Nov 16 (Adrian, "Fight, then the cards"):
1. The lift doors open on the vault: gold, one lamp, The Boss counting. **Parker's rifle in a glass case behind him** (Adrian).
2. Sniper: **"Jackpot."** The Boss isn't surprised (he heard the blast). Card.
3. **A real 1v1 boss fight** (Adrian), so a new player learns the fight rules on the first boss. Mine: 5 lives, stacks of gold as
   ledges, a chute pit into the dark (no lava).
4. The knockout. Film: the Illusionist steps out of the dark, five of him, then ten, round the body.
5. The cards burst. They're gone, **and so is the body** (fits docs/story.md's fake death without saying it).
6. He breaks the case and takes **the rifle: the K skill unlocks here** (Adrian). It stays hidden through Areas 1 and 2 until then.
7. Then Area 3 (Ken).

**The Boss's kit (Adrian picked two, Nov 16; follow docs/boss-kits.md, learning stage: 1.5 s warnings, one move at a time):**
- **Call the Lift** (Summon). He presses the button on his desk, the lift bell dings, the doors open and the two men from the lift
  film step out. One life each, easy to knock off; shoot them or push them into the chute. About every 30 s (mine).
- **The Typewriter** (Lane). He pulls a drum-fed gun from the desk and sweeps one row with fire, left to right. Cream chevrons on the
  row and the drum's rattle warn. Jump to another row or dash through.
- Timings, numbers, art, sounds and barks mine, unconfirmed. His men: The Boss's `MAFIA` (26) look from boss.js.

Still open: the vault's layout (mine to draw up and show him).

## What Adrian said no to (don't bring these back)

- THE CROWN nightclub and riding the rope down floor after floor ("boring and unrealistic").
- The Boss staging the night as a show for his guests; the odds board.
- A storyboard where he wall-crawls, swings out of searchlights, hangs over desks: "looks like Spider-Man".
- The ballroom as the room under the glass.
- A wall of the bosses' faces, or telling the player The Boss is at war with them.
- The barber shop.
- A long interrogation with many lines (denial, threat, lie, bribe): too much. Keep the short one above.
- Floor-by-floor gags (towel guy, fridge, pool, newspaper, laundry sheets, security monitors). He disliked them; don't put them in.
- The vent's slat glimpses and creaking panel weren't picked.

## What the old club leaves behind

- **Reuse:** sniper.js's rig and club poses (`setRig`, `invert`, `cutrope`, `crouch`, `kneel`), club.js's surprised-men rules (`act`,
  `see`, `STARTLE`, `SURPRISE`, `fear`, `KO_HITS`), the far-apart bands so rooms never see each other (`BANDS`) and the room camera
  (crown.js `camera`), crownrooms.js's `mood` dark sheet, the slow motion in `CRASH`.
- **Replace:** the club's floors, rooms, crowd and the cellar film (club.js `BANDS` content, crownrooms.js, clubfolk.js, crownblast.js),
  FIRST_ROAD's layout, factory.js's THE CROWN dressing.
- **Don't delete the old files** until Adrian has seen the new one working; unhook them instead.
- Where it's wired: client.js `playClimb` chains `createClimb` → `createIntro(short)` → `createRopeIn` → `startStop(i, 1)`; campaign.js
  `FIRST_ROAD` (`club: true`), `createClub` in `createRoad`, `DROP_ROAD`, `REGIONS` line 44; client.js `createBlast` for the cellar.

## Building order (suggested)

1. (Answered Nov 16: the hotel replaces The Mine as Area 2; the hotel keeps the climb's height.)
2. The War Room: the room art, the board, the five captains and the Messenger (costumes), the upside-down slow-motion clear, the cut,
   the title card. A sim-test check for every new rule (CLAUDE.md "Testing").
3. The interrogation film and the J/K choice, saved.
4. The vent: the black duct, the crawl state and animation, the fan, then the cutscene.
5. The lift shaft ride.
6. The vault: draw up its layout and show Adrian, then the fight, The Boss's kit, the cards film, the rifle unlock.
7. Update CLAUDE.md (Files table, the Campaign section's Area 1 lines) and docs/story.md for the new place The Boss dies.

Testing stays light (CLAUDE.md): `node --check` on edited files, `node sim-test.mjs` / `node campaign-test.mjs` when rules or road
layouts change, `node sniper-test.mjs` after sniper.js edits. Then tell Adrian exactly what to look at.

## Built (Nov 16)

Adrian confirmed my looks, lines, layout and timings before the build ("all this are now confirmed"). What went in:

- **Stop:** Area 2 is `fight(MAFIA, { name: 'The Grand Hotel' })` (campaign.js `NAMED_FIGHTS`), Ken Area 3, save v7. The climb clears
  Area 1 and plays `createHears` (vault.js, the intro's short beat in the vault: the boom, Vic "Someone just blew in the War Room’s roof.",
  "Let him come."), then `playHotel` (client.js): warroom.js → vent.js → the fight room.
- **War Room** (warroom.js): ~3.7 s cold open (shards, the drop, slow motion, five cuts on the captains), the clear you play upside
  down (A/D turn on the rope, J fire, a lock-on cone, the rope turns you to the next man after a hit; a phone tap fires at the next
  man; a man who gets his gun up fires a slow shot past your head), the Enforcer through the glass wall, the cut and the drop on the
  table, the card, the interrogation as planned. Skip jumps to the choice. Lines: the Messenger's four, your "Way down.".
- **Vent** (vent.js): ~1500 long, a rise and a drop, the fan (2 blades, one turn in 2.6 s, shut while a blade is down, a shove back),
  the cutscene at the slats (~6.8 s with the drop through), then the lift film (~35 s): onto the roof, down, two men get in at floor 3
  ("Did you hear that upstairs?" / "The kitchen dropped a tray." / "On the roof?" / "It’s a big kitchen."), one looks up at the hatch,
  "What?" / "Nothing. I thought I heard something.", they get out at the lobby, down to V, through the hatch, the doors open on him.
- **Vault fight:** map The Vault (sim.js), art hotel.js `bakeVault` + `drawVaultLive`; face-off "Jackpot." / "I heard you on the roof."
  / "Let him come, I told them. So come."; kit `bossKit` (Call the Lift 12 s then every 32 s, only while none of his men are left; The
  Typewriter 20 s then every 26 s; `apart` 6). No rifle (`noSkill`).
- **Cards** (vault.js `createCards`, ~20 s): as planned, then the "Parker’s Rifle" plaque (Long Shot on K), then the map.
- **Outside:** factory.js's building now reads GRAND HOTEL (sign and neon), its roof hatch is a glass skylight.
- Not built: the Messenger choice's payoff (Adrian: later). The Mine and THE CROWN are unhooked, files kept.

## Second pass (Nov 16, Adrian; unseen by him, everything below but his asks is mine)

- **The room** is the factory loft you climbed (factory.js): bare brick, riveted steel in the facade's olive (columns, a roof girder with
  knee braces), steel windows with stone lintels and sills, a flat roof with the wired-glass lantern in the middle (`WR.lantern`), the
  motor house on the roof over his lift. His: walnut wainscot, velvet, brass. Size unchanged; the left end added for **his private lift**
  (`WR.lift`, dial and call plate `LIFT_DIAL`/`LIFT_PLATE`). Lift, door and vent sized just over his height (`liftH`, `doorH`, `ventY`).
- **Entry:** nobody holds a gun; they're busy (ledger, drink, cigar, cash, paper), look up and draw from the waist in very slow motion;
  whip pans between them. **Clear:** no aiming; J fires as fast as you like, auto-aimed at the head of the nearest-to-firing man, a red
  laser on him. **Cut:** knife at his boots, backflip, landing on the table, the card.
- **Roam:** A D walk, Space jump (a phone: hold left or right half, `holdDir`). J at the Messenger starts the talk. Then J at the lift:
  locked. Only then the vent's marker and "Find another way down." J at the vent: (Nov 16, third pass, Adrian) he rips the grille off in one pull, no screws or tools, a look in, black;
  vent.js fades up from that black into the crawl you play (Adrian), then the room below, the crawl on, the lift.
- **Talk** (lines mine but "Way down."): the window is shut until your J shot takes the low pane by his head; cold and snow only then,
  he shivers. Fire: he goes out through the pane and the camera follows the fall. Spare: the gun comes down, you walk off, he stays sat.

## The Counting House (Nov 17, Adrian; built the same day, unseen by him)

Between the vent and the vault fight. The lift film stays as it was (Adrian, Nov 17: the two men and their talk back): the car now stops
for good at the lobby, a vent in the shaft's wall by its roof, J rips it open like the War Room's (kneel, one pull, the grille flung down
the shaft, a look in), then a short duct you crawl (vent.js `rip`, `duct2`), and you come out low in the room's left wall. The vent's spot,
the rip's timing and the duct are mine.

**Adrian's:** the room after the vent; the vent bottom left, a door right by it, the rest of the room past it (his sketch); the door
**locked** and marked **WINERY**; **4 guards**, there to practise on before The Boss, **surprised** like everyone in the hotel; beating all
four gives the **key**; the **pneumatic tube** (more interactions like it later); the **two finds** (coin drawer, coat check fedora); the
**black card** teaser; **no** counting voice; **no** vault door here; Dusk's line stays ("the vault" is empty; this isn't the vault).

**Later (his):** behind the WINERY door is the wine cellar and the C4 film; its wall opens into The Boss's room, which becomes **an office**
instead of the vault. The lift men in his kit need a new setup. The winery is built (below); past its wall it still goes to the vault fight.

**Built (all mine, unconfirmed):** `site/bank.js` (rules), `site/counting.js` (art), `BANK_ROAD` in campaign.js (the hotel stop's part 1;
the fight is part 2; dev `?campaign=1&bank=1`). The room is 2560 long, floor 420, ceiling 235 up, camera zoom 1.45, bars on. Two coin
chutes in the floor (pits into the dark), 190 wide since Adrian asked for much bigger gaps (a single jump carries ~137, a
double ~255, so each needs a double; campaign-test checks it), the counting gallery (a deck on brass posts, 70 up), the cash cage's roof (76 up). His four:
on the phone past the first chute, counting on the gallery, at the card table, asleep by the deposit boxes (club.js's busy / surprised /
fighting rules, `KO_HITS` out cold, or down a chute). The last drops the key at his spot (at the chute's lip if he went down one). J: the
door (locked: "Locked."; with the key: it opens, black, the fight), the canister (a note: "Roof. War Room. One man."), the card (a
close-up: black, gold edge, one gold eye), the drawer (100 coins), the coat check (the **Black Fedora**, `cap5`, sniper.js `fedoraHat`).
Objective line: "Knock out his men (n/4)", "Take the key", "Unlock the winery door". The men's shout: "It's the one from the roof! He's
down here!". Art: green-black marble, walnut, brass, pendant green lamps with faint cones and dark between them, a polished near-black
floor, teller grilles, sorting machines with a live coin belt, a split-flap board of the night's takings, the cash cage, a wall of
deposit boxes, dust in the light, smoke off the card table, slim foreground columns, a vignette.

## The winery (Nov 17, Adrian; built the same day, unseen by him)

**Adrian's:** a rope down must make sense after a door you unlock, so the door opens on the hotel's **service stair** and you rope down
its well past **his men on the landings** (my pitch A, his pick); **nobody at the bottom**, no fight; **stealth**; **you play the cellar**
after it; THE CROWN's cellar **kept and made better** ("triple A": research what's lacking, add anything); the films "a mastery": camera
moves, cuts, shakes, vignette, smooth, realistic in our style.

**Built (all mine, unconfirmed):** `site/winery.js` (the film and the part you play), `site/cellar.js` (the art). Bank's goal → black →
`playWinery` (client.js) → the fight (part 2). Dev `?campaign=1&winery=1` (`&at=ms&hold=1` holds a moment of the stair film).
`node browser-tests/winery-run.mjs` runs it all headless; `winery-shots.mjs` takes stills.
- **The stair** (~37 s, slow motion stretches it to ~41; Skip lands in the cellar): the door opens from the Counting House side, he eases it
  shut, to the rail; a crane down the well past two smoking on B2 (under a NO SMOKING plate) and one reading on B3; their talk ("He never
  comes down here." / "He said, 'Let him come.'" / "Let who come?" / "He didn't say."); a still close-up of him listening; inserts:
  carabiner on the rail's post, the rope through his descender, a tug, his face; over the rail, a fast slide; a stop just under B2's
  landing; the smoker flicks his butt over the rail without looking and it tumbles past his face in slow motion; on, turning on the rope;
  the descender creaks over B3, the reader lowers his paper and looks up, a still on him, "Rats.", the paper goes back up; down into a
  still wide of the bottom; the butt glowing by his boot, he puts it out, unclips, leaves the rope; the WINERY door, warm light, a
  dissolve into the cellar.
- **The cellar** (played, bars on, War Room height and camera): brick barrel vaults on piers with stone imposts, the stillage of casks
  (stand on its top beam), two diamond bins, the tasting table and its candles, the 1921 tun, the press, DO NOT TOUCH by the patched end
  wall with light in its cracks; hanging bulbs (two off, one dying), drips into puddles, dust in the light, your breath, a rat that runs
  when you pass the table, two slim foreground piers. J at the end wall: three charges, an insert on each slap; then get clear behind the
  second bin (you can't go further back than `COVER_L`), J fires.
- **The blast:** his face with the red lights on it, the detonator, a still wide on the beeps, the boom (a held white frame, slow motion,
  the fireball and ring, bricks, bottles, wine, the bulbs swinging), dust hanging in his light through the hole; you walk in. Past the
  wall: a glimpse of his side (dark green silk, walnut wainscot, a gold frame), the office to come.
- **Since "Last Call" (below):** once the charges are on, the film cuts to the other side of the wall and back; the blast hands over on
  its white frame (`away` in `createWinery`), no walk into the hole.

## Last Call: The Boss's speakeasy (Nov 17, Adrian; built the same day, unseen by him)

**Adrian's:** past the winery's wall, The Boss's speakeasy (his pick C of my three), in brick to match the winery. His sketch for the layout:
the wall you blow on the left, his men's door, a gap with a short bridge over it, the long table where all the talk happens, the door he
runs out of, a second gap; two layers at most. No "Jackpot." Everyone in the room killed by the Illusionist before you come through; he
takes the crown (it was Number One's, the mafia took it; Number One's name is a mystery). The Boss has no idea who you are and is confused
when the wall blows in. The two men come through the door during the talk, walk onto the bridge with guns up, you shoot them, they fall into
the gap. The face-off is cold and short. The chase is played: a winery corridor, dodging what he throws. On the ledge you hold him over the
drop; he says he didn't kill Parker, Parcademy did, and hands you the list (20 to 11 only; 10 to 1 are torn off). Back inside the chair turns
on the Illusionist (Number 3; 1 and 2 unknown); two questions; he says they killed Parker, who was one of them and turned rat. The rifle is
in a chest hidden behind the gin. Subtitles, not bubbles. Parker's real fate stays open (Number One or not, or the Illusionist lying).

**The script as built** (lines Adrian approved in the pitch, mine to reword where he says): see the header of `site/lastcall.js`.
1. Behind the wall (`createBehind`, third pass Nov 17, Adrian's script and staging): the Boss seated on the right (`SP.bossChair` 628) with
   three men by him (not eight; the fight and the later films show three bodies), the Illusionist standing alone on the left (`EU_X` 446).
   His men laughing until one sees him in the dark. "You've got a death wish, coming here." / "One more step and you're dead." (guns up) /
   "Give us the crown back." / "What crown?" / "We don't forgive thieves." / "Tell your boss he should've kept it safe." / "He sent me to
   collect it." / "He sent you here to die." / "Last chance. Hand it over." / "It looks better on me." (taps the crown) / the cards out of
   his sleeve / "Fire." on two fingers / every round stopped in a wall of cards / the rounds rain out / the empty click / the cards cut the
   three down in slow motion / he walks the table over the dinner (a glass kicked, the candles bending) and crouches over him / the crown
   held out without a word and floated across / a card set on the Boss's hat / "There. That fits you better." / "Nobody does this to me!"
   (fist on the chair) / "I just did." / "I'll find you. And I'll kill you!" / "Someone found you first." / gone in cards / the charges beep
   through the wall / straight into the boom: no cut back to you, no J (winery.js `away` ends the winery). Adrian's: the script, the
   staging, the extras (him already there, two fingers, the rain, the click, slow motion, the table walk; not the dropped cigar). Every
   shot, timing, pose and number mine.
2. Through the wall (`createThrough`): slow-motion blast from his side, "Who are you?", the two men off the bridge, "Parker's brother.",
   the drum gun, the card "The Boss". The fight starts you at the bridge's end, him by the table.
3. The fight: map The Speakeasy (sim.js, map 16, campaign only, `pit` dark), `bossKit` as before: Call brings two men through his door
   (fx `liftout` now plays a door), The Typewriter. No face-off lines (`intro: null`). The Boss has no crown from here on (boss.js `bare`).
4. Last Call (`createRunOut`, Nov 27, Adrian's pick, replaced "One Shot"; ~27 s): up out of the drain, he walks to the table and takes
   up his own glass while you hold the pistol on him; "You want the rifle." / "I kept it where nobody would look." / "Where." / "Last
   call, kid."; he drinks, throws the brandy decanter into the candelabrum, the linen goes up between you; he backs to his door, tips his
   hat, it slams on your round; you dash through the fire and kick it in. docs/campaign.md (Nov 27) has his calls and mine.
5. The chase (`createChase`, second pass Nov 17, later, Adrian: tighter, 15-20 s, lose him and it starts over, J moments wait for J): the
   tunnel nearly twice as long (`TN`); he never stops (faster while you're close); casks across the way, two cask stacks (double jump),
   an open hatch; his kicked cask, rack, iron gate (dash through it as it drops) and lamp fire (dash through); three throws at your face
   (two bottles, a lit lantern) stop time until J shoots them. Hit: knocked back. Too far behind (`LOSE_GAP`), down the hatch or shut
   behind the gate: "Lost him." and back to the start. Layout, order, numbers and words mine.
   **Since Nov 18 (Adrian) 5 to 7 are Area 4, "The Cable House"**: Area 3 ends on 4 (his door kicked in), and Area 4 starts straight
   from it with the chase (campaign.js `CABLE_FILMS`, client.js `playFilms`).
6. The cable house (`createLedge`, Nov 18, replaces the old ledge; art `site/cablehouse.js`; ~2 min with the slow motion). Adrian's: pick
   B (his private cable car at the end of the hotel's service ledge, the hotel on the left), him tired, a dead end, a look back, the gun
   shot out of his hand, him giving up, Parcademy blamed, the list, a reason to believe it, thrown off the cliff, the talk in the
   speakeasy's voice, a throw that looks real, cinematic and smooth, the War Room's light. The film: out of the basement's door, he runs
   the ledge (slips on the ice), yanks the dead lever twice, the black card in it, the cut ropes over the gorge, the card read ("Last
   call."), crushed; the door creaks, you come out; "First my crown, then my men, and now my ride home." / "And now Parker's little
   brother."; his derringer up, two still close-ups, you fire first (hit-stop, speed ramp), the derringer skids off the lip; "Your brother
   never missed either."; he sits in the snow against the lever's pedestal: "Take the night, kid. You earned it." / "You killed him." /
   "If I'd killed Parker, everyone would know. I'd have made sure of it." / "You kept his rifle." / "I found it on that cliff with one of
   these on it." (the crushed card) / "There was no body, kid. Only the rifle and the card." / "Whose card." / "The man who took my crown
   tonight. Parcademy." / "Slow." / "Twenty names. Twelve years to get this far." (the list, the insert) / "Ten are missing." / "Those ten
   cost me every man I sent after them." / "Go on. Finish what I couldn't."; you walk past him to the lip; he rises behind you, a blade
   from his sleeve: "I told you, kid. I've still got my hands."; on "hands" you duck, take his wrist and throw him over your back (his own
   lunge carries him) into the gorge: "Use them."; the lower rope snaps taut in the mist a beat, then swings slack (he may have caught
   it: his faked death stays open); the crushed card in the snow, the slow pull back. Light: the light map baked into the world's pieces
   and multiplied over each body on a layer of its own (so the sky is never darkened), their shadows on the snow from the door, the lamp
   post and the swinging station lamp, and up the station's boards. Mine, unseen by Adrian: every line (pitched to him, he asked for
   them redone in this voice and then said build), shot, pose, timing, number, sound, "Last call." on the card, the twelve years.
7. **The lower landing's end** (`site/raid.js`, Nov 18, Adrian's script; the chair film and the gin's chest are cut). From the
   standoff's last frame: you pick up Parker's rifle (OBTAINED, Long Shot) and put it on the Boss. "End of the road, Boss." (Nov 22, was "This is for Parker.") / "You've got
   the wrong man, kid." / "You had his rifle." / "I picked it up. I never pushed him." / "The ones who did cut my ropes tonight." / "And
   they don't leave a job half done." Parcademy come down from above (his pick B): Ken swings in and his net hangs you upside down (his
   call), William on a grapple line with Greg, Dusk on a stroke of ink, the Illusionist on a column of cards; a freeze and a name card for
   each. "Took you long enough." / "I told you. Someone wants your head."; his card; a black card on the Boss's chest. Face to face: "He
   told you he never pushed him." / "For once, he was telling the truth." The Memory (his pick 1) ends on a match cut to Ken coiling his
   net. Ken's hand on the rifle; "Leave it, Ken. Number One wants him alive."; Dusk's ink door; Ken last: "Do you know how long I've
   waited to hold this?" / "Keep waiting." / "Bring it down to my valley." / "I'll take it off your body there." / "Ken." You shoot the
   line and drop. Harrow on the Boss's radio: "...is it done?" / "It's done." / "...Agent. Report your status." / "The Boss is dead.
   Parcademy got to him first." / "Is the rifle secured?" / "Secured." / "Copy. Mission complete. Prepare for exfil." / "A bird lands
   at the pass in two hours." / (the list) "They're the ones who killed Parker." / "...Copy that. Exfil is cancelled." / "New orders.
   Every name on that list is a target." / "Your first target is Ken, Number Twenty. The valley below you is his." / "The tunnel behind
   you comes out above his village." / "You have until nightfall. After that, they're gone." / "Harrow out." You kick the winch house
   door in. Lines Adrian's (approved Nov 18); every shot, pose, timing and effect mine, unseen.
8. **The way down** (`site/descent.js`): the old opening's cave and stairs kept and rebuilt (Adrian): the tunnel behind the winch house
   by the house's lantern, then the stairs into the morning over Ken's valley. Your lines are Adrian's old ones, two fixed: "Twenty names.
   Ten of them torn off." (was "Ten names. Ten of his people.") and "The Boss is dead. The rest are on this paper." (was "The Boss went
   first."). At the foot, five of Ken's boys in a row: "That's far enough." / "This is Ken's valley." / "Go back up the way you came."
   (mine); the freeze waits on K; one round through all five (the rifle pierces in the campaign, sim.js). Then the map, Ken next.

**Mine, unconfirmed:** every shot, timing, pose, prop, colour and number; the room's dressing (green silk bay, gold frames, the mirrored
back bar with THE CROWN, the gin, the gramophone, the cask beam with two green lamps, the gallery, the cistern with black water, the drain,
his contraband casks); the eight men's spots; the crown's look; the tunnel; the ledge and the hotel's lights up the rock; the barks
("Downstairs. Now."); the hazards and their order. `createCards` (the old Illusionist-copies ending) is gone.

Dev: `?campaign=1&lastcall=behind|through|out|chase|ledge|cover|raid|descent` (through goes on into the fight). Practice `?bots=1&level=easy&map=16`.
`node browser-tests/lastcall-run.mjs` runs every film headless; `lastcall-shots.mjs` takes stills.

