# Area 1, The Mine (built Nov 15, first art pass done; unseen by Adrian)

Adrian, Nov 15: a new tutorial replaces The Pass (kept for later). It starts where the intro "Let Him Come" ends: you walk into the cave
at dusk. Inside is The Boss's smuggling mine, run by his men. Fight mafia men all the way up, then fight The Boss on his cliff terrace
(Area 2); only after you beat him does the old crawl film (scene.js) play. Adrian's picks: idea A (the mine), the boss on the cliff
terrace, follow docs/art-upgrade.md, focus on texture, graphics and lots of details that make sense, **funny**, because this is the
first thing new players see. "The best area."

Everything below is a draft, mine, unconfirmed. Lines are suggestions (his wording is his).

## The joke that runs through it

The intro ends on The Boss's order: **"Let him come."** Vic phones it down the mine. Nobody down there knows what it means.

- Crank telephone at the mouth, ringing. A man answers: "Let him come? ... Come where?" Hangs up. "Shoot him a bit."
- Every group argues about it as you arrive: "Boss said let him come." / "So do we shoot?" / "A little."
- They try not to kill you (the story's slip-up, "Boss wants him alive"), so they're bad at this on purpose and very bad at it by accident.
- The end: the lift to the top has a sign, "LIFT: MANAGEMENT ONLY". You ride it anyway, to elevator music.

## The lessons (same order as The Pass, pistol and dash only)

Move, Jump, Shoot, Shots shove, You get shoved too, Double jump, How you win, Dash, then a last test without the rifle. The rifle lesson
moves to Area 3 (docs/story.md).

## The stretches (~7,000 long, like The Pass)

1. **The mouth (Move, Jump).** The timber portal from the intro, its lantern, a hand-painted sign "PRIVATE MINE. NO CAVE." A mailbox stuffed
   with unpaid bills. The crank telephone ringing on a post (the joke above). The first gap is a collapsed shaft: far down, a faint lava glow.
2. **The cut (Shoot).** Boarded-up rock falls stencilled "KEEP OUT" and "ALSO KEEP OUT". Shoot through two. A mine cart sits on a slope behind
   the second one; once it's free it rolls back down at you (reuses `rollers`, a cart instead of a boulder; jump it).
3. **The break room (shove, you get shoved).** The first three men: a card game on an upturned crate, one asleep on the sacks, a coffee pot
   steaming, a toaster. A board on the wall: **"DAYS WITHOUT AN ACCIDENT: 214"**. Every man you knock off flips it back to **0**, with a clack.
   The sleeper wakes at your first shot and falls over the table.
4. **The shaft (Double jump).** An ore chute up between timber sets: a bucket chain, ladders that stop halfway ("LADDER UNDER REPAIR"), a
   pigeon nest. Too high for one jump.
5. **The gold seam (How you win).** The vein that pays for all of it: a glittering wall, his crown carved over it, a wheelbarrow of nuggets,
   a scale, a ledger, a "NOT GUNS" crate and a "DEFINITELY OLIVE OIL" crate. Two men with picks, one on lookout up a scaffold.
6. **The drill (Dash).** The roof sags into the tunnel (cracked beams, a drilling rig jammed in the rock): too low to jump, dash under. A
   second one: "Let it charge."
7. **The cellar door (the test).** The lift's foot, the bottom of the lodge's wine cellar overhead. The last five men, Glen, Dale, Sam, Ron
   and a new one (Vic is upstairs, he's in the intro). The way to the lift opens when they're gone. Their flights keep the old jokes
   (Ron's a rock). No rifle: pistol, shove, edges.
8. **The lift.** J at the cage (like Area 16's lift): the ride up through rock to The Boss's terrace, elevator music, a short card. Then
   Area 2, the fight on his cliff terrace.

## How it should look (docs/art-upgrade.md)

- **Floors, `mineGround`** (own painter, prefixed `mine`): dark rock, uneven columns, timber walkways bolted on top with rail track and
  cross ties, the brightest line along the top, dark under the lip, posts and props running down into the rock, gravel and spilt ore,
  rope and cable hanging over the edge. Darker and more saturated than the backdrop.
- **Backdrop**: the cave in depth, pale and hazy against the dark floors: timber sets going back, strings of bulbs, distant galleries
  with tiny lanterns, gold glints in the walls, the lava's glow far below and behind (faint, behind the play plane only).
- **Props, each one with a contact shadow (`SHADOW_OF`)**: timber sets, carts (full, empty, tipped), rail switches, crates (stencilled), barrels,
  sacks, tool racks, pickaxes stuck in rock, a hard-hat rack with fedoras on it, a coat rack of pinstripe overalls, lamps, fuse boxes and
  warning signs, the crank phone, the accident board, card table, coffee pot, toaster, wheelbarrow, scale, the gold seam, the drill rig,
  the lift cage and its winch.
- **Live, small, over the play plane**: lamp flicker and swinging bulbs, dust falling from the roof when a shot hits near, drips, steam off
  the coffee, the canary (below), coal sparks from the drill, the accident board flipping.
- **Foreground strip** (under ~95 tall, with a rim): timber posts, hanging chains and hooks, a cart's silhouette, cable reels.
- **Life and gags in the scenery** (nothing you can stand on): a canary in a cage with a tiny gold crown, asleep (it wakes and sings when
  you shoot); rats in the rafters, one carrying a cigar stub; a wanted poster of you, badly drawn: "CAVE GUY. ALIVE. ONLY ALIVE."; a
  lost-and-found box overflowing with hats; a "SAFETY FIRST" poster with a man in a fedora and no helmet; a calendar with every day crossed
  out up to "payday".

## The men

The mafia men (`MAFIA` 26) are still drawn the old way. They move onto the reworked body with Vic's costume (boss.js): suit, hat, tie, eyes
only, one thing in the team colour. A few variants so groups don't look cloned: hat or no hat, sleeves rolled, overalls over the suit
(the miners). Same brain levels as The Pass's men.

## Built (Nov 15)

Adrian's answers: name "The Mine", the old jokes kept, the cart in, the accident board in, the five at the lift, build Area 1 now.
As built: the carts are the shoot lesson (shoot 2 as they roll at you, like The Pass's boulders); the five come out when you reach the
lift's bell; the cage rises once they're gone and reaching it ends the road. Not built yet: the lift ride film (elevator music), Area 2.
Art pass 1 fixed from screenshots: slab rock read as a plank fence (now packed lumps), an empty black roof (texture, duct, chains),
round foreground shapes read as holes in the lava (now crags and broken timber), gold veins read as lava cracks (now specks), the seam
read as tape on a tombstone (now an outcrop with nuggets), the phone read as an owl (bells moved on top), the fallen roofs read as
curtains (lumpy rock).

## Second look (Nov 15): the front business

Adrian on the first pass: the rock backdrop and the lava looked "so common", like every game; he wants the intro to set standards. He
picked "the front business" from three (gangster noir, ant-farm cutaway, front business). Now:

- No lava anywhere. The floors are plank decks on stilts over the dark; a fall goes down into black (no splash). The bottom of the screen
  fades to black under the floors.
- Outside at dusk: the CROWN OLIVE OIL CO.'s hanging sign, its delivery truck squashed flat at the back ("HONEST GOODS"), crates of
  OLIVE OIL and ALSO OIL. You start there; "Olive oil." / "In a mountain."
- The warehouse (to x 3470): trusses, green enamel pendant lamps, cream plaster, olive-green boards; OUR FOUNDER (The Boss with an olive
  branch), WE SELL OLIVE OIL / ONLY OLIVE OIL, a stopped clock, the front counter (BACK IN 5 MINUTES, cobwebbed), a plastic olive tree
  (DO NOT WATER), a SPECIAL OFFER tin pyramid, a sunny olive-grove mural ("PURE AS GOLD"), the bottling line with bottles riding it,
  pallets, EMPLOYEE OF THE MONTH: Ron, four times, a rock in a bow tie; TODAY: OLIVE OIL / TOMORROW: OLIVE OIL; the loading chute the
  drums come down; shelves of tins and bottles; the staff room's pinboard (DO NOT SAY GOLD ON THE PHONE, WHO TOOK MY HAT).
- Shot, the oil drums burst into gold: "That's not oil." / "Neither is that."
- The STAFF ONLY shelf swung open, the plaster broken round it, then the real business: hewn rock and timber in pools of caged-bulb
  light, the gold seam, gold bars under a tarp marked OLIVE OIL, the cellar and the lift.

## Questions for Adrian (answered)

1. Name: "The Mine", "Under the Lodge", or yours?
2. Keep the old flight jokes (Glen, Dale, Sam, Ron) with a fifth man, or new ones?
3. The cart that rolls back at you: in, or too much for the first area?
4. The accident board resetting to 0 each knock-off: in?
5. The last test: the five men at the lift (no rifle), or something else?
6. Area 2's terrace and The Boss's fight: plan it next, or build Area 1 first?

## Building it (when he says go)

1. Mafia men on the new body (boss.js costume, `stampSniper` like Ken's boys).
2. Stop order and save version (docs/story.md, "Building it"): new Area 1, Area 2 The Boss, the rest up two.
3. The road in campaign.js (layout, lessons, lines, the board, the phone), `node campaign-test.mjs`.
4. The art pass: research shots of The Pass's start for comparison, then `mineGround`, backdrop, props, live layer, foreground;
   `bake-check.mjs`, a few shots per pass, fix what reads wrong.
5. Tell Adrian what to look at.
