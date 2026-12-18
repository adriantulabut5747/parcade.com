# The story (rewritten Nov 9, planned, nothing built yet)

This replaces the old story ("you threw The Boss off a cliff and took his list"). The feel is a spy story in the spirit of MGS3 (missions
over the radio, a brute on top, a fight between people who love each other), but the plot, names and scenes are our own.

**In one line:** you're an agent sent to kill Parcademy, the people you were told killed your brother. Their leader, Number One, is your
brother, alive, and the man giving you your missions works for The Boss.

**Nov 17 (Adrian), Area 3's end ("Last Call", docs/hotel.md):** you know The Boss killed Parker and come for him (the rifle is a side job).
Parcademy wants the crown, Number One's, which the mafia took; Number One's name is a mystery (Henry is off the paper: it shows 20 to 11, 10
to 1 torn off). The Illusionist is Number 3. On the ledge The Boss says Parcademy killed Parker and gives you the list; the Illusionist says
"We did. He was one of us. Then he wasn't." (Parker turned rat). **Open, undecided (Adrian):** whether Parker is Number One, or the
Illusionist is lying because he was told to say Parker is dead. Where the text below disagrees, this wins.

## Two chapters: the Sniper, then Parker (Adrian, Nov 29; the frame for everything)

**His:** Chapter 1 is Areas 1-30, played as the Sniper; it ends at Area 30's fight, King Henry (first said Euan; changed the same day). Chapter 2 is Areas
31-60, played as **Parker, the legendary sniper**. Both chapters happen at the same time. Harrow's mission: wipe out Parcademy, the
Sniper taking Numbers 20-11, Parker taking 10-1. **Neither of them knows about the other. Only Harrow knows.**

Almost everything strange in Chapter 1 was Parker. Chapter 2 replays the same days from his side, so the player finally sees the cause of
what the Sniper only saw the result of. His examples:

- Area 1's train: right after the train separates, you play as Parker. That train scene is Area 31, the start of Chapter 2.
- Area 4's raid: the far station's shot that saves the netted Sniper on the cliff is Parker's (raid.js, already built).
- Area 9: the rock that falls and becomes the Sniper's step up is Parker's doing: he was fighting someone above, and a blast or a fall
  sent it down. While the Sniper opens the gates, Parker is above him the whole time, on his own mission.
- Area 10: Bourbon's boulder, the same: Parker's fault.
- It runs both ways: Parker sees what the Sniper left (the blasted roof in Area 1, the broken crane after Mae's fight).

**The rule for every area from now on:** when a set piece happens with no cause on screen (something already broken, opened, fallen,
cut or shot), ask whether it's Parker's. If it is, write it in the ledger below so Chapter 2 can play it. Chapter 1 never explains it.

**Decided (Adrian, Nov 29), over anything older in this file:**

- **Parker is not Number One** and not in Parcademy. **The Boss isn't either:** he's out of Parcademy, its enemy as before (first said
  he was Number One; changed the same day). Who Number One is stays open.
- **Euan stays Number 3** (Parker's half). **Area 30, Chapter 1's last fight, is King Henry**, the king of a big castle village later in
  the story. (So the Sniper does not kill Euan.)
- **Harrow has nothing to do with The Boss.** The "Harrow in The Boss's pay" idea (mine, Nov 9) is dropped.
- **Number One** (Adrian, Nov 29): a surprise, undecided even by him. Never shown, named or hinted anywhere until it's revealed.
- **Parker faked his death** (his, Nov 29). The rifle The Boss kept as a trophy is what he left behind.
- **The mission is the list, not the rifle** (Adrian, Dec 5): "we don't care about the rifle anymore, we're changing it". Harrow
  gives it on the radio from the depot hut's roof in Area 1 (depotcall.js): The Boss is probably at the Grand Hotel; kill him and take
  the Parcademy list. Dec 6 (his): the opening film's radio is the case now ("MISSION 1 · THE CASE"; Harrow: The Boss is on the train
  with a black case, bring it back, confirm he's aboard, don't open it; no list yet). The list comes in on the hut-roof call:
  The Boss is at the Grand Hotel tonight, the case with him, bring back the list too (no "kill him"). Dec 6 dialogue pass (docs/dialogue-case.md, his picks of my drafts): no line in play still makes the rifle or Parker's death the mission; the old ones live only in unhooked files (intro.js, `PASS_ROAD`, scene.js).
- **The old Area 23 meeting** (Parker throws you back down the road) is dropped for now; Adrian is finishing Area 23 himself later.
- **Kalpe's "I pushed."** is now "Nobody kills Parker." (duel.js `L_PUSHED`, Adrian asked for a replacement, the line mine). The
  Illusionist's "He was one of us" beat was already out of the game.

- **Why the brothers are kept apart** (Adrian picked my pitch B, Nov 29): it's Harrow's own plan. Two hunters who don't know about each
  other can't be traded against each other: if Parcademy catches one, he can't give up the other. So Harrow lets the Sniper believe
  Parker is dead. Harrow is clean but cold, and you can't fully forgive him.

- **King Henry is Number 11**, in Parcademy (Adrian, Nov 29): the last name in the Sniper's half, Area 30's fight. Kalpe's "Henry
  needs us in the valley." (campaign.js) stands. The Nov 17 note that Henry was "off the paper" is overridden: he's on it.
- **Henry's title is "the Cataract"** (Adrian, Dec 1). **Rods is Harry** from Dec 1 ("Harry the Angler"); older notes say Rods.
- **Parker is a girl** (Adrian, Dec 17, overrides every "he" and "brother" for Parker in these notes): "basically just sniper but girl
  version with a pony tail, same clothes". Her name may change. In play so far only as a shadow on Chapter 2's locked page (parker.js).
  Open: the lines in play that call her him or a brother (listed in docs/campaign.md, "Parker's shadow"), and whether the eyepatch and
  bandanna below still stand.
- **Parker's look** (Adrian, Nov 29): close to the Sniper's, a bit varied: no glasses, an eyepatch instead, and a bandanna. On
  sniper.js's body like every reworked hero; the rest (colours, coat, gear, which eye) undecided.

- **The crown, Area 13** (Adrian, Nov 30): in Area 13's cell film William hands the crown to Kalpe and orders him to take it to
  Number One. The crown has a special power. The whole film and its talk get rewritten to be entertaining ("I don't want people
  skipping my cutscenes"). Open: what the power is; how the crown got from the Illusionist (Area 3's end) to William; whether the
  line names Number One or only "him" (Number One is never shown or hinted, so the line can't say more than that).
- **The crown becomes The Black Case** (Adrian, Dec 6, over the crown note above). Black leather, gold corners, a plain brass dial
  lock. Both brothers' mission is to take the case and the Parcademy list; The Boss holds both at the start. It was Parcademy's and
  The Boss took it (as the crown was). Nobody has ever opened it; **only Number One knows the code** (his: "only the one knows it,
  which is currently no one": who Number One is is still undecided). It stays a mystery through Chapters 1 and 2; **a Chapter 3**
  opens it (new: first mention of a third chapter; who you play there, Parker or the Sniper, is open: "either").
  His picks of my pitches, all five:
  - **Always one area ahead.** At Area 3's end the Illusionist leaves holding it and the Sniper keeps the list (20 to 11). It passes
    through Parcademy's hands (the Illusionist, William, Kalpe in Area 13 on his way to Number One, and on); in Chapter 1 you only
    ever catch sight of it.
  - ~~**Cuffed courier.**~~ Dropped (Adrian, Dec 6, after seeing it: "I don't like the chain onto the hands of that briefcase"). It's
    carried by its handle like any case.
  - **The mystery rule**, like Number One's: no glow, hum or rattle, nobody guesses out loud; people only react to it. The Boss won't
    say what's inside; Harrow only says "Don't open it."
  - **Each brother holds it once and loses it.** The Sniper gets it at Area 30 (Henry), then it's gone again. Parker ends Chapter 2
    holding it: the bridge into Chapter 3.
  - **The one who knows the code is Chapter 3's hook.**
  The Boss's crown mark (crates, hotel relief, Calli's slash) **stays** as his sign. **Built Dec 6** (docs/campaign.md "Behind the
  Wall, Dec 6"; second pass the same day, his: on the table by the Boss, no chain, nothing floats): the Illusionist walks the table,
  takes it by the handle and leaves with it; the card knocks
  the Boss's own little crown off and it rolls down the drain (mine). Lines changed: lastcall.js `L3`/`L4`/`L10`, Through's `L6`,
  vent.js's "the case is ours". Dec 6, later: Area 13's cell film hands over the shut Black Case (cage.js), and Harrow's call names it.
- **The Boss is a spy, a secret agent** (Adrian, Dec 8). That's why, tortured in Area 13's Kennel Block for the Black Case's code
  he never knew, he won't give up either brother: he lies that he's never seen the Sniper (docs/kennel.md). Open: whose agent he is,
  and when it comes out. Parcademy knows Parker isn't dead (his, Dec 8; Kalpe's "Nobody kills Parker." stands); the Sniper still thinks
  he is. Parcademy took The Boss at Area 4's raid because Number One wants him alive (Calli's line).
- **Otto, the Foreman** (Adrian picked him, Nov 30, of my three: Otto, Silas the Warden, Marta the Sapper): a new hero, one of
  Numbers 10-1, Chapter 2's fight in Area 13's base (built as a body Dec 8, otto.js; first seen in Chapter 1 on the armoury's lip, Area 13,
  throwing you down the shaft with his hammer, then walking west after William and Shade). The man who dug the base: a slow, quiet giant, riveted iron apron, scorched
  gloves, welding visor up on a bald head, a sledgehammer with a furnace-hot head. His furnace hall is on the base's far west (left),
  not below. Kit (mine, unpicked): Ground Strike (a shockwave along the floor), Furnace Door (a wall of fire down the hall), Pillar
  (a roof prop smashed, rock down). Your shots knock him back but never stop him walking; Parker beats him by shooting the crucible's
  chain (the pour; mine). William and Shade fight beside him and live (Areas 14 and 15 are theirs).
- **Parker's road through Area 13's base** (Adrian, Nov 30): his fight is on the left; every hero runs there to guard. The Sniper
  can't go left (the barred gate, dogs, guards) and goes down; the camera stops at the gate. Parker's path is horizontal, left to
  right along the top: he passes the Sniper's broken cage and leaves by a door on the cell's right. Planned in the planner
  (https://claude.ai/artifact/LfxfCZUmaMRpFS6Z8b6hoT, Parker's route in cream).
- **By Area 13, Parker has already killed some of the higher Parcademians** (Adrian, Nov 30; Chapter 2, Numbers 10 and down).
  So Parcademy is losing people from both ends at once. And Parker is not buried: nobody in Parcademy should say he is (Kalpe's
  "Nobody kills Parker." in Area 19 stands). Open: how many are gone from the top by then, and whether Parcademy knows who's doing it.

**Open (ask Adrian):**

- Where the brothers meet, and the end (the old "two of you against The Boss" can stay).
- Parker's kit, the rest of his look, and how Chapter 2 opens up (after Area 30 only?).

### Area 31, Chapter 2's first area: the box, the train, the Illusionist (Adrian, Nov 29, ideas, nothing built)

**His:**

- **The drop-off:** a chopper (or a helipad) drops Parker at the train station's cargo yard.
- **The box:** he hides inside a cargo box and pretends to be one. After a few minutes a forklift picks him up, and the film cuts
  shot to shot (his "cuts cuts cuts"; done as slow moves or dissolves, never instant cuts, per the cutscene rule) until the box is set
  down inside the train: Parcademy's train, the car where Rods, Kalpe and the Illusionist sit in Area 1 (sidetrain.js).
- **The reveal and the fight:** he comes out of the box and fights the Illusionist there. It plays like a fight you can win.
- **Why:** the Illusionist is Number 3 and knows who Number One is. Parker's mission is to get to Number One and assassinate him, so
  he goes through Number 3 first.
- **He loses:** the Illusionist beats him and throws him off the train. Falling, he sees the hotel, gets in, goes through the vent,
  and finds The Boss (the stretch below).

**Open (ask Adrian):**

- The fight: a real fight with a scripted loss (say, at his last life, or a set time), or can the player lose it for real? And what
  does Area 31's "win" look like?
- Does the Illusionist recognise Parker? Parker faked his death, so this would be how the Illusionist knows he's alive (and fits
  "the Illusionist is lying because he was told to say Parker is dead", and "Euan found Parker"). Or is Parker masked?
- "Two chapters" above says Area 31 starts right after the train separates. It now starts earlier, at the station. Does the train coming apart
  happen during this fight (Parker's doing), or after he's thrown off?
- Chapter 1 traces (my pitches, unpicked): a cargo box in the Illusionist's car with its side split open; something falling from
  Parcademy's train that the Sniper sees and nobody comments on.

### Chapter 2's first stretch: the winery to the cable car (Adrian, Nov 29)

**His:** Parker reaches the winery's cellar before the Sniper does. He comes in through a vent on the left, into the tally room with the
vault and the two carts, before any of Chapter 1 happens there: no two guards, no Seddy, the vault still shut. On the right, under the
wall the Sniper later blows, there's a vent up high; Parker climbs on the cart (the one the two men push in Chapter 1) to reach it and
takes that vent up to The Boss. **Parker talks to The Boss before the Illusionist does.** He doesn't treat him as the enemy; he scares
him into saying who Number One is and who leads Parcademy. The Boss gives him **half the list, 10 to 1**, and Parker leaves. (This is
why the list the Boss presses on the Sniper on the ledge shows only 20 to 11, with 10 to 1 torn off: built, lastcall.js.) He fights his
way out through some big mafia men, and a mafia boss like Big Juno but much stronger (a Chapter 2 fight, new). In the chase's basement
he ties up two of The Boss's men (my pitch, his pick). He takes the cable car across the gorge, which puts him at the far station with
the view he needs when he saves the Sniper at the raid (Area 4, built).

**Settled (Adrian, Nov 29):**

- The Boss doesn't know Number One. He knows **Number 2**, who becomes a hero later (more from Adrian later).
- The cable car (my take, his OK): Parker rides it across, jumps off at the far station and cuts the ropes behind him; the empty car
  runs back down the slack and falls to the landing (the wreck).
- The black card in the lever: Euan found Parker and did things like the card (more from Adrian later).
- The two tied men: any two mafia men, in the basement after the laundry: the junk room (his screenshot: paintings, dress form,
  clock, the OLIVE crates).

### The ledger: what the Sniper sees, what Parker did

Adrian's rows are marked **his**; the rest are my pitches, unpicked. Keep both sides matching: if a Chapter 1 area changes a set piece,
fix its row.

| Area | The Sniper sees (Chapter 1) | Parker did it (Chapter 2) |
| --- | --- | --- |
| 1 | The train comes apart (**his**) | Area 31 starts there, as Parker (**his**; Nov 29: now starts earlier, at the station, see "Area 31") |
| 1 | Rods, Kalpe and the Illusionist in Parcademy's car (sidetrain.js, built) | **His:** Parker rode in as a cargo box, fought the Illusionist there, lost, thrown off |
| 1 | The scope glint on a far ridge as you land (built) | Parker watching the landing through his scope |
| 1 | The blasted roof (blast.js) | Parker walks past it afterwards and sees it (**his**) |
| 1 | The Old Drain (Dec 11, built): Harrow, of the cut grate, "The Boss's men use these drains."; later, "There's a man ahead of you." and no answer to "How do you know that?" (both cut Dec 12 with the smuggler) | **His (Dec 11, my lines):** Harrow knew it was Parker; Parker had radioed him from the drain ahead about the smuggler. Off screen since Dec 12 |
| 1 | The sewer's grate cut fresh (bright cut ends, filings, offcuts in the snow; sewer.js, built Dec 5; Dec 12, his: still in the arch, only the middle three bars cut, just enough for one man, olddrain.js) and, over the Boss's crates in the tunnel, a vent with its grille hanging off one screw (built Dec 5). Dec 6 (his: subtle, not obvious unless you know): wet prints out of the tunnel's big puddle that stop at the foot of the stack, and the top crate's lid prised a hair off true (built, mine). The Sniper walks past it all | **His (Dec 5):** Parker came first, cut the grate, climbed the crates and took the vent; the Sniper never thought of it |
| 2 | A War Room chair pulled out, the glass on the table still wet | Parker heard the briefing from the vent before you came |
| 2 | At the lobby the lift's two men are shot as they push the Boss's dinner out: one knocked back into the car, the other runs back in to go up and takes one through the head; both lie in the car, the shooter never seen (vent.js, built Dec 6) | **His (Dec 6):** Parker shot them |
| 2 | One of the tally room lock's five pins already set | Parker started the lock and was called away |
| 3 | The wall blows in (your charges) | Parker hears the boom from the street and changes route |
| 3 | The list on the ledge: 20 to 11, the top torn off (built) | **His:** The Boss gave Parker 10 to 1 first |
| 3 | The Boss beaten on the lip, your gun on him: the power dies from under the floor, not by his hand (built Dec 12) | Mine, unconfirmed (he said "looks good" to the plan): Parker threw the main breaker in the basement (he's down there: the tied men are his). Why he let the Boss run is Chapter 2's to decide |
| 4 | Two of The Boss's men tied up back to back in the chase's junk room (built Nov 29, chase.js FOLK 'tied') | **His pick:** Parker tied them on his way out |
| 4 | The cable car gone, ropes cut, its wreck on the landing (built) | **His:** Parker rode it across (the cut and fall mine, ask) |
| 4 | The far station's round, the third one ringing off the shield (built) | **His:** Parker's shots; you play them from the far station |
| 7 | The five cliffs (built Nov 30, unseen): a big cave mouth at cliff 3's left, fresh rubble a few steps in (gate or rubble still his call), Parcademy's banner cut down in the mud, one set of boot prints going in; a rope tied at cliff 1's lip hanging down to cliff 3; two cups on the cabin's table, one still warm. **Dec 1, later (Adrian): the cave and the cabin removed**; only the rope is left on screen | **His:** Parker leaves this area through that tunnel (no tunnel on screen now: his to place again or drop); the rest mine, his to keep or cut |
| 7 | The five cliffs (built Nov 30, unseen): a huge winged shadow glides past inside the cloud on cliff 3 and is gone | **His (Nov 30):** a dragon. Its rider is a fight Parker has in Chapter 2 (dragon or giant birds, undecided; for now only the dragon's shadow) |
| 8 | Emman's trap fails on the Sniper in his entrance (not built; how undecided) | **His:** Parker disabled it |
| 9 | The rock that falls and becomes your step (**his**, built) | Parker's fight on the shelf above, a blast knocks it loose (**his**) |
| 9 | Dust and pebbles falling from the cave roof while you open the gates; swiftlets scatter before you reach them | Parker crossing above you the whole time (**his**: he's above you) |
| 10 | Bourbon's boulder (**his**, built); his lines hint at it, never name him: "That plate was set for someone else.", "He put me through stone", last words "You're not... the only one." (**his** picks, Dec 5) | Parker's fault, the same fight or the next (**his**) |
| 11 | The statue's head already down; the surge; the cave-in on the way on | Parker toppled the head, opened a sluice upstream, blew the passage behind him |
| 13 | A boom off to the west ends the cell talk; William and Shade run to it; past the stair hole the west corridor ends at a barred gate, dogs and guards behind it, a red glow beyond; the camera stops there and you go down (**his**, Nov 30) | **His:** Parker fights Otto in the furnace hall, William and Shade with Otto; Parker beats Otto only, then walks the top corridor left to right, past your broken cage, out the door on its right. Dec 8 (**his**): in Chapter 1 you see the three of them heading there: William and Shade run the armoury's gallery west, Otto throws you off the lip and walks after them |
| Mae | The crane falls and makes a bridge (rescue.js) | Parker crosses it later and sees it broken (**his**) |
| 17 | The hangar's smoke and the orange flicker behind the ridge (workbench.js, Dec 5); in "The Smoke" William sits on his walkway watching it through a spyglass, doesn't know what it is (entrance.js, Dec 6, built) | **His:** Parker's fight at the hangar has just ended (the Ch 2 arena of Area 18's redo); nobody says so |
| 18 | The wreck at Every Blade's start (blades.js) | Parker's fight there, hours earlier |
| 4 | The list from the Boss's coat has its top ten names (10 to 1) torn off; in the tunnel: "Someone else is still holding those." (descent.js, Dec 6) | Mine, unconfirmed: Parker has the top half (his targets are 10 to 1); how he got it before the Boss's coat reached the Sniper is open |
| 18 | William's hangar wrecked (hangart.js, built Dec 9): the end wall into it torn open, a riveted plate driven through it; the lining ripped off the back wall to the rock, a plate wedged there; a strut bent at its knuckle, a snapped drive chain, a ribbed cowling, a burnt-out furnace drum, scorch, cut floors, the high gantry's end torn and hanging, a deck that gives way. Nobody, no body, nothing that reads as a dragon | Parker killed a Parcademy number there that night: the rider of a metal, mechanical dragon (**his**, Dec 5; number and power undecided). The hangar is Chapter 2's arena for that fight (**his**) |
| 18 | The store bay runs on past a rack wedged across it, boards nailed over it (storeroom.js, built Dec 9, unseen): a round hole cut through the ceiling slab, its plug in two on the floor, a knotted rope down from it, a lantern left lit on a crate, a coal sack split and boot prints through the dust going on left into the dark. Nobody there, no way past | **His (Dec 9):** Parker was there, the room is Chapter 2's (his pick of three, "his way in"). Mine: he came down the rope through the hole and went on left; what he came for, where the room leads and who barred it are open |

Dropped Nov 29 (his routes below): Big Juno's crate (Parker never takes the Sniper's long way in Area 1; the drain grate came back Dec 5, his: Parker cut it),
Larchfall's notice and blade, Rootwater's sprung trap (Parker isn't in Areas 4-9's places).

### Where the two routes run (Adrian, Nov 29)

- **Area 1:** Parker doesn't take the Sniper's long way round (the train's end, the cliff, the sewer, the depot, the bridges, the
  roof). He goes in by a vent and is suddenly inside the hotel. **Dec 5 (his):** that vent is the one over the Boss's crates in the
  sewer: Parker cut the drain's grate, went in ahead of the Sniper and up the vent; the Sniper takes the long way (ladder, depot, roof).
- **Areas 4-9:** Parker's Chapter 2 areas for this stretch are different places with different fights, not Larchfall, Ken's Rise,
  Rootwater or the Kill Pit. The two are near each other but apart, and **each chapter sees the other's land far off in its
  background:** from Chapter 1 you see Parker's mountain or a big building on the horizon; from Chapter 2 you see Larchfall far away.
  So for this stretch the cross-overs are landmarks, not traces. They meet again around Areas 9-10 (the rock, the boulder).

**Parked (Adrian, Nov 29: not now; he's finishing the story for Areas 1-30 first):**

- Emman's Kill Pit is Area 8, inside Areas 4-9, but his earlier example was Parker disabling Emman's trap. Does Parker pass through
  the Kill Pit, or does that go? If it stays, my pitches for the failed trap: A the snare's rope cut clean ("That rope was new."),
  B a jaw trap jammed with a wedge ("My traps don't break."), C (my pick) "Already There" kept, the peg already pulled with a spent
  brass case standing in its hole.
- Parker's landmark in Chapter 1's backgrounds of Areas 5-9 (my pitches): A (my pick) a huge dam across a far valley that breaks in
  Chapter 2, which could also be the cause of Area 11's surge; B a lone black peak with a ruined fire tower, its one light moving area
  to area; C a mafia fortress far off, its smoke growing area by area. Ask before touching any finished area's backdrop.
- More Chapter 1 traces (my pitches): the cellar's high right vent with its grille hanging by one screw (Parker's way up to The
  Boss; check the vent is drawn); The Boss's office shaken when the wall blows in (a glass over, a grille on the floor); Area 9's dust
  and pebbles from the cave roof while you open the gates.
- Chapter 2 radio (mine): Parker asks Harrow who did what the Sniper left behind; Harrow: "Not your concern."

**A mark of his (mine):** one spent brass case left standing on its end, at a few of these spots. In Chapter 1 nobody comments; in
Chapter 2 the player sees him set it down. Cheap to draw, and it makes the rows recognisable once you know.

## Who's who

| | Who | Wants |
| --- | --- | --- |
| **You** | Parker's brother, an agent. You take every mission willingly: you were told Parcademy killed Parker | The mission done |
| **General Harrow** | Your boss: head of your agency, the handler (name Adrian's, Nov 9). A voice on the radio who gives every mission. ~~Secretly in The Boss's pay~~ (Nov 29: not tied to The Boss at all). Sends both brothers | Parcademy dead |
| **Parker** | Your brother, the legendary sniper, the best soldier alive, and the best mind. ~~Parcademy's leader, Number One~~ (Nov 29: Chapter 2's hero, hunting Parcademy's 10-1; not in Parcademy) | To bring down The Boss |
| **Parcademy** | Parker's team, at war with The Boss's mafia (Adrian, Nov 9): every campaign boss (Ken, Emman, Bourbon, Rods, Shade, William, Mae, Kalpe, Dusk, Illusionist and the rest, more than ten) | War on The Boss's mafia |
| **The Boss** | Mafia boss, Parcademy's enemy. Fedora, mustache, rings, crown mark | Parcademy wiped out, and the world after |
| **His men** | The mafia: suits, hats, pistols | Whatever he pays for |

Parcademy and the mafia are two teams at war. Your agency looks like a third side. It isn't.

## What really happened (the player learns it late)

1. Parker spied on The Boss for years. When The Boss found out, Parker **staged his death on the cliff with his team's help**, so he could
   vanish and lead Parcademy from the shadows as Number One.
2. He left his rifle on the cliff so the death looked real. The Boss took it and kept it as a trophy, the proof Parker was dead.
3. The Boss bought your agency boss. Through him he sends you, Parker's brother, after Parcademy, with **a photo of all of them on the cliff
   the night Parker fell.** The photo is real. What it means is a lie.
4. Your first mission is to get Parker's rifle back from The Boss. He lets you beat him and **fakes his death too**, so the mission looks
   clean, you trust your agency fully, and nobody looks for him while you work.
5. You hunt Parcademy, and every one of them dies. They know who you are and who's really behind you, but you won't listen.
6. **Parker knows everything from the start.** It's his best mind: he knows the agent is his brother, and he knows who's behind the agency.
   That's why, when he finally stops you, he throws you instead of killing you.

## How it plays

### Intro: "Let Him Come" (~25 s, new, replaces the old opening)

**Built Nov 9 in `site/intro.js`, off by default:** `?campaign=1&intro=1` plays it on every load (a new save goes on to Area 1, an old
one back to the map). It runs ~45 s at full reading time, longer than planned. Twelve beats: black, the peak, the hall, the rifle, the
doors (the man is Vic, one of Area 1's five, hat off), "Let him come.", the ash, the cave, the file (typed, stamped EYES ONLY, the
window ringed on the photo, Harrow on the new radio card), "On my way.", the walk into the cave, the title "PARCADE / MISSION 1 · THE
RIFLE". Song `intro`. Everything past the seven beats below is mine, unconfirmed.

1. Black. A clock ticking, wind.
2. Wide: The Boss's lodge on the peak at night, one window lit, lava glow far below.
3. Inside: a long table, The Boss at the head with his back to us. Hat, rings, cigar ember.
4. Close: Parker's rifle on a stand behind him, lit like a trophy.
5. A man in a suit: "Someone's coming up the cave." The Boss doesn't look up: "Let him come."
6. Hard cut: you at the cave mouth at dusk, the mission file open: *"Mission 1: recover the legendary rifle. Holder: the mafia boss."*
   Your boss on the radio: "It's your brother's. Bring it home." You: "On my way."
7. Title, then you play.

Short on purpose: most players skipped the old one. The kill isn't in it anymore, it's the end of Area 2, which nobody can skip.

### Area 1, the road up (tutorial, rebuilt from The Pass)

- Starts at a cave mouth at the foot, a tunnel up (move, jump, shoot rocks), out onto the high pass (his men, the dash roofs), then his lodge.
- Same lessons as now. Foes are **The Boss's mafia men**, not Ken's boys: a new look (suit, hat, pistol, eyes only, original). Glen, Dale,
  Sam, Vic and Ron keep their jokes; Ron still lands in Ken's goat pen.
- The men slip up: "Boss wants him alive." / "Then why are we shooting?" (He needs you alive to do the killing.)
- The chest stands where the box is now, **locked**: "Brother's box. Locked." The rifle comes after the Boss fight.
- Lines that no longer fit get redrafted ("The boss doesn't say much anymore", "That's Ken's box", "Ken. First name on the list").

### Area 2, The Boss (the first fight, the easiest)

- On the cliff from the old opening. A slow brain, and one move: **he whistles and two of his men drop in.**
- You fight him with the pistol and dash only (the rifle isn't yours yet).
- Knocked out, the old cliff scene plays: he crawls, begs, you press Shoot, you throw him off. His lines change (no list, no "Who sent
  you?", since he arranged all of it). The key falls out of his coat.
- No absorb, no gear: he isn't dead.

### Area 3, the road to Ken (new)

- Opens at the chest: Parker's rifle and Parker's old letter. The rifle lesson and the five-men test move here (Ken's boys now).
- Your boss on the radio: mission complete. Then the next file, with the photo of Parcademy on the cliff: *"These are the people who
  killed your brother. Mission 2: Ken."* At the top of the file, **Number One**: no name, no photo.
- Down the mountain to Ken's village. The old opening's cave and stairs at dawn can be its first stretch.
- Ken's entrance has you leaping *up* into his arena; it needs a look if this road comes down to it.

### The missions (Ken onward, every Parcademy area)

- Ken becomes Area 4, and every area after moves up two (Mae 19). Old saves move up too (like the v3 move).
- **Every area is a mission.** The radio comes only in some of them (see Radio below). Harrow knows things he shouldn't, and he never
  says who he gets his orders from.
- Every Parcademy member dies in the end. Some get away first (William in 13, Mae in 17's rescue) and die later.
- **Last words** hint without lying: "You don't know who you work for." / "Number One will stop you." / "Ask your boss where he was that
  night."
- **The files in the bag:** the mission files, the cliff photo and Parker's letter can be reread there, so a player who skipped can catch
  up. Parker's letter ("If I'm not, put it down. I counted the bullets.") reads differently once you know he planned all of it.
- **Someone's watching:** a scope glint on far cliffs on a few roads, never named. It's Parker. He's known the whole time.
- "Defeated" and "Absorb the power" stay as they are. They turn sour once the truth is out.

### Number One (the road after Mae and Kalpe both fall)

**Adrian (Nov 9):** on the road after the Mae & Kalpe fight (the old "road as both", now Area 23), Parker is seen for the first time,
alive. He tells you to stop interfering, knocks you down and throws you somewhere, and you keep coming back. He already knows it's you.

The surprise is yours alone: Number One, the top of the file, is your brother.

**Why here (Adrian, Nov 9):** he isn't waiting for anything. He notices you're going too far, and this is where you are, so this is
where he steps in.

How it could go (mine, unconfirmed):

1. **First meeting.** He stands on the road ahead, still. You: "Parker?" Him, calm, as if he'd been waiting: "Stop interfering." You can
   shoot; he steps out of every bullet. He closes in and one hit throws you far back down the road. A short cut: you fly, land hard on a
   lower stretch.
2. **You climb back.** He's waiting further on. "I said stop." He's faster now. The second throw sends you off the road entirely, onto
   a lower path you have to climb up from.
3. **The third time** you barely stand. He lifts you by the collar over the drop, the same hold you used on The Boss in Area 2. He
   doesn't let go. He throws you onto a ledge instead: "Next time I let go." He walks away.
4. You get up and keep going. That's the point: you keep coming back.

How it plays (mine): you can't hurt him and can't lose a life to him, every throw is a short scripted cut, and the road goes on from
wherever you land, so the throws carry you through the road. He needs his own look: older, his own gear, eyes only, original.

**Why you keep going:** it's the mission, not revenge. Your boss on the radio, right after: "Number One is the last name on the file.
Finish it and you'll get your answers." You don't trust anyone anymore, but the only way to Parker is through the names.

### The end

1. **Parker comes to stop you for good.** You've reached the end of the file.
2. **You fight Parker.** No gear at all, pistol, dash, perfect aim, and still the hardest fight in the game. That's "the best soldier".
   Then **he tells you the truth himself, directly** (Adrian, Nov 9): the staged fall, Number One, who your general works for. No
   letter, no clue, him saying it to your face. (Mine: after the fight, not before, so the fight still happens.)
3. The radio goes quiet. **The Boss steps out:** "Good work, kid." His enemies are all dead, by Parker's own brother's hand. Your boss
   was his all along.
4. **The two of you against The Boss.**
5. The last scene is open, and so is what happens to your boss.

## Radio (Adrian, Nov 9: some areas, not every one; a new UI)

General Harrow talks on the radio at a few moments only, so each call counts. Which areas (mine, unconfirmed, Adrian picks):

1. The intro: "It's your brother's. Bring it home."
2. Area 3's start, after the chest: "Harrow. Mission complete. Good." Then the Number One file and Mission 2: Ken.
3. Area 15, when William gets away: "Let him run. He'll lead you to his works."
4. Area 20, the mafia-vs-ninjas road: "Ignore the suits. Stay on the target." He doesn't sound surprised.
5. Area 23, right after Parker throws you the last time: "Number One is the last name on the file. Finish it."
6. The end: the radio goes quiet, then The Boss's voice: "Good work, kid."

The UI (mine, unconfirmed; a mockup first, before game code):

- **The briefing, a modal,** at the start of an area that has one, before you move: the arena plaque panel (dark slate, bronze inlay,
  corner studs, gold rule under the title), "Mission 4 · Ken", Harrow's lines one by one with full reading time (`readMs`), a J keycap to
  go on. Stopping the game is fine here, nothing has started.
- **Calls mid-play, a small card that never stops the game:** top left, bronze edge, HARROW in Sora, the line under it, gone after its
  reading time. Smaller on phones, clear of the controls, no CSS transition.
- **No face for Harrow:** a radio-set icon with a signal meter that jumps while he talks. Faceless until the end suits the twist and keeps
  the eyes-only rule. No two portraits facing each other and no frequency number (MGS's codec look; original only).

## Next to build: the road after Mae (17's old plan, now 19 → 20)

**Nov 14 (Adrian): the mafia and the boat are gone; the road is rebuilt as Every Blade (docs/crossing.md), Kalpe's people only. The first sight of The Boss's men at war, and the hint he isn't dead, move to a later road.** Built Nov 10 as Area 18, The Crossing, with neutral lines. In from the list below: the two sides, the log bridge,
the boat, the end at the rig. Adrian changed "three sides" to: nobody touches you until you hit one of them. Not in: the megaphone,
"For The Boss!", the radio, the wounded ninja, the scope glint, the fan girls.

The road over the fallen crane (docs/mae-escape.md) to Kalpe. **Adrian (Nov 9): The Boss's soldiers fighting Mae's ninjas on it.**
It's the first time the player sees the two teams at war, and the first crack in the story: The Boss is "dead", so who sends his men?

Ideas (mine, unconfirmed, pick any):

- **Three sides.** Mafia men and Kalpe's people (masked men, fan girls) fight each other *and* you. Neither side hits its own (`crew`).
  Let them wear each other down, or wade in. A shove off a ledge works on anyone.
- **The same suits as Area 1.** The player knows them on sight. That's the clue: they should have no boss.
- **"For The Boss!"** A mafia man yells it in a charge. You: "The Boss is dead." Him: "Sure he is."
- **Your boss on the radio:** "Ignore the suits. Stay on the target." He doesn't sound surprised to see them.
- **The log bridge is the front line.** The fallen crane's logs and arm cross the water; the mafia comes over it from your side, the ninjas
  hold the far bank. Burning crane pieces still drift in the water.
- **Their tools against each other.** Mafia men with pistols and numbers; ninjas with smoke and speed (a smoke bomb hides a stretch,
  they vanish and come back). The two styles read apart at a glance.
- **A mafia boat** on the water with a gun on its bow, raking the logs. Shoot its pilot, or let the ninjas board it.
- **A lieutenant with a megaphone** on a rooftop, barking orders the player can hear ("Push the bridge!", "Leave the agent!"). That
  last one is the slip from Area 1 again: they're told not to touch you.
- **A wounded ninja** by the path who doesn't fight back: "Number One knows you're coming." Nothing more.
- **The scope glint** across the gorge.
- **The fan girls fall back** to Kalpe's gate while the masked men hold the bridge. Getting to the gate means getting past what's left.
- **It ends at The Gorge Rig** (Kalpe's arena, map 13), the mafia's push broken at its foot. Kalpe's entrance can open on the
  aftermath: his people beat the mafia back, and now there's you.

The six from the crane stay unclear (Adrian's call); none of them shows here.

## Building it (for the session that cleans up the story)

Nothing here is built. The game still tells the old story. Work in this order, and ask Adrian before each big piece (his rule).

### New order of stops (old number in brackets)

1 Road up, the tutorial (1, The Pass) · 2 The Boss (new) · 3 Road to Ken (new) · 4 Ken (2) · 5 road (3) · 6 Emman (4) · 7 road (5) ·
8 Bourbon (6) · 9 road (7) · 10 Rods (8) · 11 The Cage (9) · 12 The Drowned Way (10) · 13 Shade (11) · 14 Mechanic Cave (12) ·
15 William (13) · 16 The Search (14) · 17 Mech William (15) · 18 Lantern Row (16) · 19 Mae (17) · 20 road over the crane, mafia vs ninjas
(new, was planned as 18) · 21 Kalpe · 22 Mae & Kalpe · 23 road as both, Parker shows himself · then Dusk and the rest.

### Where the old story lives

- **`site/scene.js`:** the whole old opening (`beats`, `createOpening`): crawl, beg, shot, throw, list, then the cave and stairs walk.
  The crawl-to-throw part moves to the end of Area 2's fight; its beg lines need rewriting (he arranged it all, no "Who sent you?",
  no list from his coat, the key falls instead). The cave and stairs can become Area 3's opening stretch. `LIST` and `drawPaper`
  (the torn sheet, "MEMBERS OF PARCADEMY", ten names, his crown and blood) become the mission file with the cliff photo and Number One
  on top; Parcademy is more than ten now.
- **`site/client.js`:** `playOpening` (played once after you name yourself, `save.done === 0`) plays the new intro instead. `showEnd`
  and the banners print `Area ${stop.area}`, so they follow the new numbers by themselves.
- **`site/campaign.js`:**
  - `REGIONS`: add `fight(BOSS)` and the Ken road after `road(SNIPER)`; add the crane road after `fight(MAE)`.
  - `FIRST_ROAD`: becomes the road up. Foes become mafia men; `story`, `events`, `flights` and `tip` lines redrafted; the box becomes
    the locked chest; the rifle lesson, its two `on: 'box'` cards and the five-man `range` test move to Area 3. `LETTER` lines become
    Parker's letter in the chest.
  - `BUILT_FIGHTS`: a new entry for The Boss (easiest brain, the whistle move, his cliff as the map, `flees`-style: no absorb, then
    the crawl film). Ken's `intro`, `dodge` and `again` are fine; his `last` and every other boss's `last` get rewritten to the new hints.
  - Lines that point at the old story: `'Ken. First name on the list.'`, Rods `'Find the top... of the list.'`, Shade's set
    (she knew Parker and doubts the list: it fits, keep the idea), `'Ask who wanted us gone...'`, `'Greg has sense. You have a list.'`,
    Mae's `'Somebody gave him our list.'`, `'A voice'` `'Parker never looked back either.'` on a road. Grep `list`, `Parker`,
    `Parcademy` in campaign.js and fix each.
  - `CHESTS` is keyed by area number (`9`): it moves to `11`.
  - Saves: `SAVE_VERSION` 3 → 4, and old saves past Area 1 move up two in `loadSave` (like the v3 move). Ask Adrian whether an old
    player at done 1 skips The Boss or plays him.
- **`site/sim.js`:** two new non-pickable ids past `FAN_GUARD` (25): The Boss as a fighter (26) and his mafia men (27). The Boss is
  drawn today only as the cutscene puppet in scene.js (`C` colours, fedora, mustache, tuxedo, overcoat, rings, scarf); he needs a hero
  sprite for the fight in `heroes.js`. The mafia men need a new look (suit, hat, pistol, eyes only, original). Parker needs his own look
  too (Area 23).
- **`site/trail.js`:** the chooser and map follow `REGIONS`; check region names ("The High Pass") still fit a cave road and the lodge.
- **`site/entrance.js`:** a new entrance for The Boss; Ken's entrance (you leap *up* into his arena) needs a look now Area 3 comes down.
- **CLAUDE.md:** every "Area N" in the Campaign section moves up two, the Story line, the `REGIONS` line, hero ids. Docs too
  (search.md, mae-escape.md, mech.md, town.md, escape.md, roads.md say old numbers).
- **Tests:** `node campaign-test.mjs` (road layouts and order change) and `node sim-test.mjs` (new ids, the whistle).

### Suggested order of work

1. A mockup of the radio UI (briefing modal and mid-play card) for Adrian to approve.
2. Stop order, ids, save v4, area numbers in CLAUDE.md and docs. No new art yet.
3. Area 1's road up (mafia men, locked chest, lines), then Area 2 The Boss (fighter sprite, whistle, the crawl film moved from scene.js).
4. Area 3's road to Ken (chest, rifle lesson, the file).
5. The new intro "Let Him Come" in scene.js.
6. Boss last words and every old-story line.
7. Later: the crane road (20) and Parker's road (23).

## Whose calls

Adrian's (Nov 9): a new intro, idea "Let Him Come"; the road from the old Pass goes to The Boss, cave-ish, with mafia men; the first
mission is to get Parker's rifle back; The Boss is the first and easiest fight; the whistle; the rifle only after beating him, in the
same chest where the box is now; a new road for Ken; everything after moves up two; the men's slip-up, the files in the bag, the bosses'
last words; a mission, not revenge: you're sent, and you take it because you were told Parcademy killed Parker; the handler is your boss,
an agent, a general, General Harrow; radio in some areas only, with a new UI; Parcademy a team led by Parker, at war with the mafia boss; Parker steps in only because you've gone too far and
that's where you are; Parker tells you the truth directly; Parker alive, good, the best soldier and the best mind, Parcademy's Number One, against The Boss, and he knows it's you all along;
your surprise that Number One is your brother; both faked their deaths; Parcademy and the mafia two teams; every Parcademy member dies;
more than ten of them; the Parker fight; mafia soldiers fighting Mae's ninjas on the next road; Parker seen alive on the road after Mae
and Kalpe, telling you to stop interfering, knocking you down and throwing you, you coming back.

Mine, unconfirmed: every line and shot above; Harrow secretly in The Boss's pay; Harrow's radio lines; the staged cliff fall with his team and the rifle
left behind; the cliff photo; Number One unnamed at the top of the file; the chest locked and the key in his coat; which areas get the radio and its UI
(modal briefing, mid-play card, no face); the "finish the file" reason to keep going; Parker fighting with no gear; "Good work, kid" at the end and the brothers against
The Boss; the scope glint as the watcher; the order of reveals; all the next-road ideas.

## Open

- General Harrow: a look (or only a voice), and whether he's a fight of his own at the end.
- Who exactly is in Parcademy. The old list named Allam and Henry, who aren't heroes yet.
- How the Parker fight starts.
- Which areas get the radio (the list above is a draft), and the UI mockup.
- Whether old saves past Area 1 skip The Boss.
- The last scene.
