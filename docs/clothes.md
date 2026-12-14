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

## The screen

Dec 15, Adrian: a simpler way to equip, the six slots side by side, a new piece below the one you started in. trail.js `fillClothes`: a
column a slot, name on top; landing on a piece tries it on him, one J, click or tap wears it; a cream tick (mine) marks what's on. The rack
scrolls when a column outgrows it.

## Finds waiting for a new piece

Adrian: keep the finds, revamp what's in them.

| Where | Held | Until then |
| --- | --- | --- |
| Area 9, the trappers' trunk in Emman's hide | Trapper's Hat | stands shut (`soon`) |
| Area 20, the black lacquer chest on the swordsmith's cabinet | Iron Shadow armour: plate and greaves | stands shut (`soon`) |
| Unhooked: the Counting House's coat check, the Lantern Basin's chest | Black Fedora; Iron Shadow armour | `soon` |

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
