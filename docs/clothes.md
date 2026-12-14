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

## New pieces (Dec 14)

Adrian: "buff the vault ... make it look good with the rest of the current outfit, eg the black facemask and hat". Names (from my list),
looks, lines mine, unseen in play; his to check in the wardrobe artifact https://claude.ai/artifact/PCALAUhFH9NMLbYJEoSGv1.

| Piece | Id | Where | On him (sniper.js) |
| --- | --- | --- | --- |
| Cellar Coat | `top1` | Area 2's vault, with its 150 coins | `coatTails`, `coatFront`: matte black wool to the knee, wine lining at the opening and the split, collar up behind the scarf, wool sleeves |
| Courier's Satchel | `back1` | the same | `satchel`: dark leather at the back of the hip, deep flap, brass buckle, strap over the shoulder |

`setWearing` (from heroes.js `setWear`) passes `top`/`back`; `outfitKey` carries both so stamped sprites change. The vault draws both
inside (tally.js `hungCoat`, `hungSatchel`), gives them with its coins and shows a found card for each (client.js `foundQueue`). A save
that opened the vault before Dec 14 gets them on load (campaign.js `VAULT_CLOTHES`). Films that draw him with their own `LOOK` don't
show them yet. Icons: bake.py `coat`, `satchel` (`python tools/clothes/bake.py [outDir] [name ...]`).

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
