# Clothes

Started over on Dec 14 (Adrian: "we will delete all clothes except for the current ones"). Code: `SLOTS`, `LOCKED_SLOT`, `CLOTHES`,
`clothesIcon` in `site/heroes.js`; the screen is trail.js `fillClothes`, the pre-fight's box `popItems`; what you've found is the save's
`closet` (v17: an older save's pieces are dropped).

## The six slots

| Slot | Key | What he wears now |
| --- | --- | --- |
| Headgear | `cap` | Watch Cap |
| Mask | `mask` | Face Cloth |
| Jacket | `top` | Field Jacket |
| Trousers | `bot` | Night Trousers |
| Pack | `back` | Field Pack |
| Gun Finish | `gun` | locked for now |

Slot names Adrian's pick of mine; piece names and lines mine, unseen. Not slots, never off: his eyepiece (Adrian: "that's his
personality") and the red scarf (mine).

## New pieces (Dec 15)

In Area 2's vault with its 150 coins. Adrian, on the first two (a long black wool coat, a satchel at the hip): "i dont like that mafia
coat", and the pack "should always be up, like upper back, not low". Both redrawn, same ids. Names, looks and lines mine, unseen by him.

| Piece | Id | On him (sniper.js) |
| --- | --- | --- |
| Storm Shell | `top1` | `JACKETS[1]`, `jacketSleeve`, `jacketBody`: black hooded shell, a red taped seam down the sleeve, the hood behind his neck |
| Courier's Pack | `back1` | `courierPack`: brown leather, high between the shoulders, brass buckle |

Two more jackets are drawn (2 the Breach Rig, armour plates; 3 the Ridge Bomber, quilted) but aren't in `CLOTHES`: he picks in the wardrobe
artifact https://claude.ai/artifact/DM6SQUzHEg4muP6sFXeVvq, then the losers get deleted from sniper.js, or go into other finds.

`setWearing` (from heroes.js `setWear`) passes `top`/`back`; `outfitKey` carries both so stamped sprites change; films draw the same body,
so they show them too. The vault draws both inside (tally.js `hungShell`, `hungPack`), gives them and shows a found card for each
(client.js `foundQueue`). A save that opened the vault before gets them on load (campaign.js `VAULT_CLOTHES`). Icons: bake.py `shell`,
`courier` (`python tools/clothes/bake.py [outDir] [name ...]`).

## The sets (Dec 15, for wg003)

**Dec 16, Adrian: one set a boss, a piece a difficulty.** He kept the Warden (Bourbon), the Breacher (Harry) and the Mourner (Shade)
from the three bosses that had two; the Wraith and the Barrow King are gone (wardrobe.js drawing, heroes.js entries, tiles and sets.py
all deleted; their ids, cap10/cap14 and the rest, stay `null` in `CLOTHES` so every later piece keeps its id, and an old save just loses
them). The Deep Diver stays drawn with no find: "were putting the deepdiver somewhere else later". A boss win now gives the piece of that
difficulty and every easier one's (campaign.js `PIECE_TIER`, `earnSets`): Easy the trousers, Medium the pack, Hard the jacket, Extreme the
mask, Legend the headgear (the order mine, his "sounds good"). A save already holding a medal there gets every piece up to it on load.
The card after a win names the new pieces and "3 of 5 of The Outlaw" (or "The whole set is yours."); in the closet a locked boss piece
wears its own difficulty's gem and says "Beat Ken on Hard to earn the Outlaw's jacket." (wording mine).

wg003 on the first Don and Ronin: "theyre not that intimidating and looks funny, fix both, upgrade and revamp", then "2 more sets ...
more intimidating ... a cowboy one, and something jungly ... make it look like they fit on the game and specially on parker". Pieces,
names, lines and looks mine, unseen by Adrian in play. All drawn in `site/wardrobe.js` on sniper.js's own body through a few hooks
(`drawHead`, `drawTorso`, `paintBack`, `paintFront`, `backpack`, the live `under` layer); `setWearing` hands it the save's `wear`, and
`outfitKey` carries `wardrobeKey()` so stamped sprites change. A set's jacket brings its own gear in place of his harness and pouches.

| Set | Headgear | Mask | Jacket | Trousers | Pack | Found |
| --- | --- | --- | --- | --- | --- | --- |
| The Don | `cap1` Undertaker Fedora | `mask1` Black Silk | `top2` Pallbearer Double | `bot1` Wake Pinstripes | `back2` Widow's Cape | Beat The Boss (Area 3) |
| The Ronin | `cap2` Split Kasa | `mask2` Oni Menpo | `top3` Ash Haori | `bot2` Ash Hakama | `back3` Nodachi | Beat Kalpe (Area 23 or 24) |
| The Outlaw | `cap3` Dead Man's Brim | `mask3` Dust Rag | `top4` Long Ride Duster | `bot3` Rattler Chaps | `back4` Trail Roll | Beat Ken (Area 6) |
| The Stalker | `cap4` Croc Jaw | `mask4` Mud Veil | `top5` Ghillie Mantle | `bot4` Swamp Wraps | `back5` Croc Hide Pack | Beat Emman (Area 8) |
| The Plague Doctor | `cap5` Physician's Hat | `mask5` Bone Beak | `top6` Waxed Gown | `bot5` Tarred Boots | `back6` Censer Bag | Area 14, the Drowned Way's side shelf |
| The Berserker | `cap6` Horned Helm | `mask6` Mail Veil | `top7` Wolf Pelt | `bot6` Bound Wraps | `back7` Bearded Axe | Area 22, on Every Blade's pillar |
| The Raider | `cap7` Sun Wrap | `mask7` Grin Veil | `top8` Sand Robe | `bot7` Dune Wraps | `back8` Sun Lance | Area 16, the cave's ash ledge |
| The Machine | `cap8` Dead Signal Helm | `mask8` Vent Jaw | `top9` Reactor Cuirass | `bot8` Servo Greaves | `back9` Grasp Rig | Beat Mech William (Area 19) |
| The Leviathan | `cap9` Angler Hood | `mask9` Needle Maw | `top10` Barnacle Hide | `bot9` Reef Talons | `back10` Abyss Spine | Area 11, the high deck over the surge channel |
| The Breacher | `cap11` Boarding Helm | `mask11` Breach Mask | `top12` Boarding Smock | `bot11` Hobnail Puttees | `back12` Grapnel | Beat Harry (Rods) (Area 12) |
| The Warden | `cap12` Warden's Sallet | `mask12` Warden's Bevor | `top13` Fluted Plate | `bot12` Warden's Greaves | `back13` Stone Flail | Beat Bourbon (Mossback) (Area 10) |
| The Mourner | `cap13` Snuffer Cowl | `mask13` Sewn Hush | `top14` Grave Lames | `bot13` Mourning Wraps | `back14` Tattered Shroud | Beat Shade (Area 15) |
| The Deep Diver | `cap15` Drowned Helm | `mask15` Breather | `top16` Diving Dress | `bot15` Lead Boots | `back16` Air Tank | No find yet (Dec 16, Adrian: it goes somewhere else later) |
| The Handler | `cap16` K9 Cap | `mask16` Handler's Mask | `top17` Bite Coat | `bot16` Kennel Cargos | `back17` Tug Pack | Beat William (Area 17) |

- The Don keeps Adrian's earlier calls: no fiddle case, no hair, a black mask, the hat low with no forehead or bald back of the head, and no
  long coat ("i dont like that mafia coat"), so his back piece is a hip-length opera cape with an oxblood lining that kicks out as he runs.
- Long parts hang on springs in fights and in films that pass `tail` (the cape, the duster's split tails, the mantle's strips, the
  nodachi's red cord, the canteen); portraits draw them at rest (`behind`). The spur rowels spin as he runs.
- All five of the Don gives him a gold signet; all five of the Stalker, a croc-tooth necklace.
- The last three (Dec 15, wg003: "generate me another 3"; pieces, names, lines and looks mine). References: the 17th-century plague
  physician's waxed gown, beaked mask and wide hat; Norse mail, horned and spectacle-less iron helms, wolf pelts and the Dane axe; desert
  raiders' wound head cloths, veils, bandoliers and long lances. Original takes, not anyone's character: the Raider has no eye goggles worn
  down, no mouth grille and no hooked staff; the goggles ride up on the wrap and the veil is painted with a grin. All five of the Plague
  Doctor tucks a herb sprig at his collar and brightens the censer's embers; of the Berserker, a gold glint in the wolf's eye and a bright
  edge on the axe; of the Raider, a curved dagger in the sash and a black mark in the pennant's sun. The helm's horns and the beak reach past
  the head's picture box, so `headBox` widens it for those pieces (sniper.js).
- Two more (Dec 15, wg003: "a robotic vibe techy one and a monster looking one"; pieces, names, lines, spots and looks mine).
  References: industrial robot arms and exosuit frames, riot and bomb-squad helmets, hazard striping, power armour plating; the deep
  sea anglerfish's lure and needle teeth, barnacled whale hide, lionfish and frill-shark spines, kraken arms. Original takes, not anyone's
  character. The Machine's Grasp Rig is a servo arm over his shoulder and the Leviathan's Abyss Spine trails three tentacles; both hang on
  springs (wardrobe.js `rigid`, drawn in the body frame so they turn with him), and the Barnacle Hide's dorsal fin sways too. All five of
  the Machine brightens its red lights and the claw; of the Leviathan, its lights and a wider halo round the lure. A film's spring id is
  a string, so `rigid` guards its NaN phase. Both helmets reach past the head's box: `headBox` widens it.
- The Wraith (Dec 15, wg003: "something that will look similar to shade"; pieces, names, lines and looks mine). Shade's own slate and pale
  colours and his peaked hood with its gold seam; inside the hood, nothing but the dark and two pale eyes that blink, squint and swirl with
  his face (sniper.js `drawHead` tells wardrobe.js `seeFace`), his gold eyepiece ring floating round one. Under the hood any mask is drawn
  over the dark, not his face. The Night Lames carry two throwing knives on a chest strap and vials on the belt, one glowing; the Hush Wraps
  a thigh knife; the Ragged Pall is torn to points above the boots (`toAnkle`), a short blade under it. All five lets shadow wisps rise off
  the pall's hem in fights and brightens the eyes. Not a copy of Shade: her silver turns to gold, Parker gains throwing knives, and his red scarf and eyepiece stay.
- The Breacher (Dec 16, wg003 on the first try, the Lamplighter: "they look like the boss enemythemslef, it shlhld be differet!!";
  pieces, names, lines and looks mine). Rods' reward, not Rods: the gear of whoever boards his boat. A steel helmet with a flared skirt
  under a torn green rag cover tied on with cord, chalk tallies on its front and a shark's tooth on the back lug; a black rubber gas mask
  with a brass grille and two olive filter cans; an olive quilted smock under a crossed leather rig with three pouches, a trench knife and a
  brass buckle; dark trousers, leather knee pads, khaki puttees and hobnailed boots; a four-pronged grapnel over the shoulder with its rope's
  knotted end swinging (wardrobe.js `breachLive`). The one nod to Rods is his gaff, taken and hung off the back of the belt on a chain. His
  scarf and eyepiece stay. All five hangs three teeth off the lug and puffs vapour from the grille. The mask's grille and the helmet's
  skirt reach past the plain head box, so `headBox` grows for both.
- The Warden (Dec 16, wg003 on the first try, the Elder: "they look like the boss enemythemslef, it shlhld be differet!!"; pieces, names,
  lines and looks mine). Mossback's reward, not Mossback: a knight who kept him. A dark sallet with a keel, a long tail over a red lining
  and the visor raised on its pivot; a steel bevor with two rows of breath holes; a fluted breastplate and gorget over a black coat, three
  lames of fauld over red cloth, a lamed pauldron; steel cuisses, knee cops with side fans, greaves and sabatons. The nod to Mossback is
  the flail: an iron-shod haft over the shoulder and, on a short chain, a broken lump of his carved stone ringed with iron spikes, swinging on
  a spring (wardrobe.js `flailHead`). His scarf and eyepiece stay. All five lights the stone's spiral green. The sallet's tail and the
  bevor reach past the plain head box, so `headBox` grows for both.
- The Mourner and the Barrow King (Dec 16, wg003: "Push bot those clothes alright? Cuz u made 2 clothes for shade and mossback"). Both were
  drawn in the other version of this work (branch clothes/mossback, where the Mourner was called the Wraith); here they're second sets for
  Shade and Bourbon, so one Legend win over either gave both of that boss's sets (Dec 16: Adrian kept the Mourner and the Warden, the Wraith and Barrow King are gone). Ported as drawn: wardrobe.js `mo*` functions and `MOURN`
  for the Mourner (renamed from that branch's `WRAITH` and `lames*`, since this build has its own Wraith), `BARROW` and `hengeCrown` on
  for the Barrow King; their tiles from sets.py come out the same as that branch's. The Mourner's cowl smoke, live on a spring there, is
  drawn at rest here (this build has no live hook over the head), and the Hush Wraps are renamed Mourning Wraps (the Wraith has Hush Wraps).
- The Deep Diver (Dec 16, wg003 said yes to it as a second set for Rods). Ported the same way from that branch: a brass helm with a cracked,
  green-lit glass, a rubber breather, a canvas diving dress under a brass corselet, lead boots and an air tank with a gutting hook on a
  spring (wardrobe.js `drownedHelm`, `DIVER`). Its bubbles from the helm are drawn at rest, so `headBox` grows for the full set.
- The Handler (Dec 16, wg003: "lets do william next, which is a handler vibe, the one robot we did is for mech william"; reworked the same
  day on "Doenst look like a dog handler, fix that more"; pieces, names, lines and looks mine). William's reward, not William: the man who
  runs his dogs. A black ball cap, brim low, K9 big on the crown, a paw patch on the front and a headset cup over the ear with a red
  light; a plain black half mask over the nose and mouth with a round vent (a snarling dog's muzzle came first; wg003: "Love all except on the
  mask, give me a simplier human one"); a dark olive padded bite coat
  with a paw patch on the shoulder, a webbing strap with a brass whistle, a tan treat pouch, a brown leather lead coiled on the belt with
  its loose end swinging, and a jute bite sleeve scored with teeth on the near forearm; black cargos with a thigh pouch, hard knee caps
  and laced boots; an olive pack with a K9 patch, a leather long line coiled on top, a choke chain over its side and a jute bite tug
  swinging off its foot (wardrobe.js `handlerLive`). The one nod to William is his remote, clipped to the strap, its light on. His
  scarf and eyepiece stay. All five brightens both red lights. The cap's brim and the mask's front reach past the plain head box, so
  `headBox` grows for both. The K9 on the cap and pack is the first lettering on clothes: the hero's sprites are painted facing right and
  turned, so sniper.js tells the wardrobe which way he faces while painting (wardrobe.js `facingLeft`) and keys the lettered sprites by
  it (`lettered`), and the letters read the right way round both ways. The Machine moved to Mech William (Area 19) the same day.
- Boss sets (superseded Dec 16 by a piece a difficulty and one set a boss, at the top of this section; the Legend-only rule below is history.) (Dec 15, wg003: "this rewards will unlock only if u defeat a boss with the higest difficulty, the mafia for hoss, cowboy for
  ken, croc trap thingy for emman, none for mossback and rods yet and were workin on shade, william is that robot gear! Kalpe is the
  ronin", then "let rods finish then mossback": the Breacher is Rods', the Warden Mossback's). campaign.js `BOSS_SETS`: a win over that boss on Legend (`TOP_TIER`, the top difficulty) gives all five at once and shows the set
  card; a fight where the boss flees still counts, since the stop is done. William's fight gives the Handler and Mech William's the
  Machine (Dec 16, wg003); Kalpe's set comes from either the duel or the fight with Mae. A save that already holds a Legend medal at that stop gets the set on load. Their chests are gone
  (Area 1's two, Area 18's dock) or shut (Area 9's trunk, Area 20's lacquer chest, kept as `soon` so the other chests' indices hold). In the
  closet a locked boss piece shows a Legend medal and "Beat Ken on Legend to earn The Outlaw." The other four sets (Plague Doctor, Berserker,
  Raider, Leviathan) stay in their chests on any difficulty (mine; wg003 named bosses only for these eight). Pieces found in a chest before
  Dec 15 stay yours.
- Area 13 got no find: Adrian dropped its chest on Dec 5.
- A chest with a set (`cloth: [...]`, `name`) gives all five and shows one card (client.js).
- Tiles: hand-modelled in relief like bake.py's, front-on as objects, in `tools/clothes/sets.py` (`python tools/clothes/sets.py [outDir]
  [cap1 ...]`; needs numpy, scipy, Pillow). Colours are wardrobe.js's palettes: change one there, change it here. (Dec 15 second round, for
  wg003's ask that the tiles match the originals' hand-made look; the first round's side-on lit game drawings are gone, and with them
  wardrobe.js `drawPiece` and sniper.js `restRig`.)
- Dec 15, readability round (mine): every set checked at fight size on dark, light and night ground; the blacks lifted to charcoal, the
  Outlaw's leather warmed, the Stalker's olive lightened, and a thin rim light down the back edge of the Don's cape and the duster's tail
  (wardrobe.js `drawCloth` `rim`). Then a crow's feather in the Don's hat band (`CROW`), swept up and back, so his outline isn't a plain
  fedora's, and a rattlesnake's rattle on a thong from the back of the Outlaw's brim (`HAT.rattle`); both mine, for uniqueness.
- Dec 15, wg003: the Ronin's kasa and the Stalker's croc jaw were cut flat at the front (and the kasa a little at the back) while he
  ran. The head sprite's box (sniper.js `HEAD`) was narrower than both hats; wardrobe.js `headBox` now gives the Don, Ronin, Outlaw and
  Stalker caps a box of -30..32 by -28..22, measured from each hat's drawn edge plus room for the ink outline.
- Try-on pages: the Don https://claude.ai/artifact/HD1Zq5fy3Y1192NV4Lc1kV, the Ronin
  https://claude.ai/artifact/4rdqVpaMPSiyN6c9nsbuyN, the Outlaw https://claude.ai/artifact/U31fvS3zHs5GGztKCJMRpy, the Stalker https://claude.ai/artifact/RUywZXTTXsaWQzHxmq3mNg, the Plague Doctor
  https://claude.ai/artifact/X42Jxw6zr2FFTvPeWukx1C, the Berserker https://claude.ai/artifact/SWZgGSdjkajjnAhMXZ9H6S, the Raider
  https://claude.ai/artifact/RwwdP8dt9WMW8WHfWM3edB, the Machine https://claude.ai/artifact/4tGWZzDLfSLN9JmzJoGdmb, the Leviathan
  https://claude.ai/artifact/LuNechgDsP3W1emdBwRc9Y, the Wraith https://claude.ai/artifact/X5hSVzCZXs2UTW9PLkZFzu, the Breacher https://claude.ai/artifact/31mzHnBxvDU7xonU8nYJYx, the Warden https://claude.ai/artifact/BnDvos96oC2248iRCeid3g, the Handler
  https://claude.ai/artifact/Q611EiCiHjkahLtYNc22LW.

## The screen

Dec 16, Adrian's pick A of three mockups: the Play areas screen (Spotlight) shows a boss's set. Beside "You won", the set ("Harry's
set · 3 of 5", its headgear for a picture); the difficulty track becomes five cards, each the piece that difficulty wins with its gem in
the corner and its name under it, a tick on the ones you have, a lock and the piece dimmed (still readable) on the rest; the line under
says "· wins the Boarding Helm" or "· Boarding Helm is yours". Only on fights with a set; roads and the pre-fight keep the plain gems.
trail.js `makeTrack(host, pieces)`, `setHere`, `fillTrack`; index.html `#as-set`, `#ac-diff-hint`; ink.css `.ac-track.pieces`. The
wording, the dimmed (not hidden) locked pieces here and the phone sizes are mine; the Clothes screen still hides a locked piece's name.
Later that day (Adrian: "a lil bit more smaller, and make it look like a reward, like gift icons ... upgrade the whole ui page"): the
slots smaller (62u, 50 px floor; 42u on touch) on a plate lit from below in the difficulty's colour, the gem pinned to the top left
corner, the tick or lock top right, the names under; the line split in two, the medal ("Legend · Crimson medal · +2 pts") then the piece
by a gift box ("Wins the Boarding Helm", "Boarding Helm · yours"); facts "Gear · yours" and "Set · 3 of 5"; the hint "Beat Harry on each
for a piece". The column now sits centred between the head and the strip (it ran into the tabs on a laptop). Phone: the boss's line
hides while the slots show and the medal and piece share a row. Tablet: words and the boss a size up. All mine, from stills at 1920,
1366, a 1180 x 820 tablet and an 844 x 390 phone.

Dec 15, Adrian: a simpler way to equip, the six slots side by side, a new piece below the one you started in. trail.js `fillClothes`: a
column a slot, name on top; landing on a piece tries it on him, one J, click or tap wears it; a cream tick (mine) marks what's on. The rack
scrolls when a column outgrows it.

## Finds waiting for a new piece

Adrian: keep the finds, revamp what's in them. Area 9's trunk and Area 20's lacquer chest held the Stalker and the Ronin on Dec 15; since
those sets moved to their bosses on Legend the two stand shut again.

| Where | Held | Until then |
| --- | --- | --- |
| Unhooked: the Counting House's coat check, the Lantern Basin's chest | Black Fedora; Iron Shadow armour | `soon` |
| Area 9, the trappers' trunk; Area 20, the swordsmith's lacquer chest | The Stalker; the Ronin (now boss sets) | `soon` |

Deleted with no find in play: Leather Duster, Ghost Mask, Short Cape, Ragged Cloak, Range Cap, Field Beret, Ember Scope, Eyepatch, Flight
Jacket, Dune Shirt, Camo Smock, Camo Trousers, Sand Cargos, Night Fatigues. All of it is in git before Dec 14 (`28292a8`).

## Adding a piece

1. Add `{ name, line }` after item 0 of its slot in `CLOTHES`; its closet id is the slot's key and its index, `cap1`. Its tile is a picture,
   `site/clothes/cap1.webp` (slot and index): the piece alone, as a real object, in the exact shape and blacks he wears (Adrian, Dec 14: no
   picture of him wearing it, no drawn cartoon, never lighter than on him). Add a function for it in `tools/clothes/bake.py` and run that.
2. Draw it in sniper.js off what `setWear` passes (today only the pack's on and off, `setBag`), and put it in `outfitKey`, or the stamped
   sprites won't change. Films draw him with their own `LOOK` (climb.js, drop.js): give them the piece too.
3. Put it in a find: `cloth: 'cap1'` in place of `soon: true` (campaign.js `CHESTS`); the vault is client.js `wineryRoom`.

Dec 14, Adrian, on the same treatment for the gear (ability) icons, all 21 tried: "revert it back, i dont like them, theyre too real looking, i prefer the old one". Never in the game; the gear keeps its flat Ink Stamp icons (inkicons.js). Don't redo them as renders.
