# Building Mech William (Area 14's boss)

Adrian designed this with Claude on Nov 7. Everything marked **Adrian** is his call: build it as written. Everything marked *mine* is a starting number: tune it, and tell him what you picked.

Read `CLAUDE.md` first. The Look, Hero art, Words, Bots, Keeping it fast and Testing rules all apply.

## Scope: what this session builds, and what it doesn't

**Builds:**
- the mech's look and its sprite frames
- the armour and its three stages
- the knockback rules
- the attacks and Furnace Floor's rule
- its brain
- the HUD armour bar
- its fight lines
- the knockout, leading into the usual absorb
- the Area 14 stop's fight data
- tests

**Doesn't build, because other sessions own these:**
- **The Mech Bay map (map 11)**, in `docs/mech-bay.md`. You use its `MECH_BAY`, `MECH_SPOT` and `hot` ledges.
- **The Area 13 escape** ("The Shutter"). It also moves William's unlock out of Area 13 (stops marked `flees` don't unlock).
- **The search** at the start of Area 14, from the Workbench to the bay.
- **The tarp reveal entrance** in `entrance.js`. It ends with the card "Mech William", then the face-off lines, then the fight.

Five sessions edit `sim.js`, `campaign.js`, `art.js` and `client.js` at once. Keep your changes **additive**: new functions, appended entries, and no reformatting or moving of code you didn't write.

## The bar: the most legendary boss fight in the game (Adrian)

Adrian, Nov 7: "this is the most legendary boss fight and I want users to experience the best one. Go crazy on designing. Add animation, add effects, add everything."

So this isn't a normal boss. Every move gets wind-up, impact and aftermath. Every hit shows on the machine. Every stage change is an event. Spend the detail budget here. The list below is **approved by Adrian, so build all of it.** If you think of more in the same spirit, add it and tell him what you added. Don't stop to ask about polish.

Two things still win over "everything":
- **CLAUDE.md's look:**
  - black and gold
  - no purple
  - no coloured glows (bright cores and hot metal are fine, haloes of coloured light aren't)
  - no thick accent stripes
  - eyes-only faces
  - original design
- **CLAUDE.md's speed rules:**
  - sprites stamped, not drawn per frame
  - no gradient creation per frame
  - no canvas `filter`/`shadowBlur`
  - particles capped through `maxParticles` (fewer on `low` quality)
  - honour `setNoShake`
  - HUD 10× a second
  - measure with `browser-tests/perf.mjs` and keep phones smooth

  Legendary that stutters on a phone isn't legendary. Bake more frames instead of drawing more per frame.

### Animation (all baked as sprite frames, per stage)

- **Idle:**
  - pistons breathe in and out
  - the core pulses slowly
  - the stacks puff now and then
  - the eye-lamps sweep side to side, looking for you
  - William shifts on his levers
  - Greg's ears twitch and his tail thumps the basket
- **Walk:** a heavy, weighty cycle (4–6 frames). The body dips on each footfall, the arms swing out of step with the legs, and the knees take the weight.
  - **Each footstep:** a dust burst at the foot, a small screen shake, a deep clang, a stack puff, and loose bolts on the floor hop.
- **Ground Slam:**
  - **Wind-up:** a deep crouch (squash) with the legs hissing steam.
  - **The hop:** it stretches as it leaves the ground, the stacks blast black smoke, and its shadow grows on the landing spot.
  - **Landing:** squash again, a shockwave ring running along the row both ways, chunks of debris and sparks thrown up, dust from the ceiling girders, a big shake, and cracked-floor marks that fade over 2 s.
- **Core Beam:**
  - **Charge:** the chest plates slide open, the core's iris dilates, sparks and embers are sucked inward, and the core brightens from gold to white over 1.5 s. A whine rises.
  - **Fire:** a beam with a white-hot centre and a gold edge, wobbling slightly. Sparks shower where it hits the far wall, and scorch marks are left on the ledges it crossed.
  - **Stage 3 sweep:** the whole torso turns, dragging the beam.
  - **After:** the core vents steam and the plates clank shut.
- **Magnet Core:**
  - The core turns with a hum.
  - Field lines crawl inward: stamped dashed arcs, animated by offset.
  - Loose bolts and shell casings slide toward the mech.
  - The pulled player leans against it with dust streaking off their boots.
  - It ends with the mech raising both clamps and going into the Slam.
- **Gear Toss:**
  - It reaches behind its back and pulls a toothed gear off its own back.
  - The throw: a wind-up, and a release with recoil.
  - The gear spins with motion-blurred teeth (baked frames), throws sparks where it rolls on metal, hops at ledge seams, and goes off the edge into the molten metal with a splash and a hiss.
- **Arm cannon:**
  - The arm recoils on every shot, with a muzzle flash.
  - A brass shell casing ejects and bounces on the floor (and can be magnet-pulled later).
  - The bullets are red tracers with a short trail.
- **Being hit:**
  - **Every hit:** sparks at the exact hit point, a metallic ping (pitch varies), and a quick white flash on the plate.
  - **Armour loss:** dents and scratches pile up as the armour drops (2–3 damage states inside each stage, baked).
  - **Stage 3:** hits on the bare core throw extra embers.
- **Stage changes, a moment each:**
  - A short **hit-stop** (everything freezes about 150 ms), then the plates **burst off with physics**: they spin, bounce off ledges and fall into the pit.
  - Sparks spray, the shake is big, the hall's lamps flicker, William's line plays, and the music shifts (below).
  - **Stage 3 also** cracks the glass dome (a baked crack overlay) and starts steam leaking from every seam.
- **William in the cockpit:**
  - He pulls a lever for each attack and leans into the slam.
  - He flinches on hits, and his goggles glint when the beam charges.
  - **Stage 3:** he's hunched over, and a cracked goggle lens shows.
  - Eyes only, as always.
- **Greg in the basket:**
  - He braces before a slam and barks before a turret drop.
  - His ears blow back in the beam's wind.
  - He hunkers down in stage 3.
- **The knockout, its own little film (movie bars, `drawBars`):**
  1. **Slow motion** as it tips over the edge, with explosions popping along its seams.
  2. **The dome blows off and spins away.**
  3. **The fall into the molten metal**, with a huge splash and a column of steam rising and filling the screen.
  4. **Then quiet:** William crawls out onto the floor coughing, and Greg leaps out and runs to him.
  5. The `last` line, then the usual claim and absorb.

### Furnace Floor, made big

- **Warning, 2 s:**
  - The mech **plants its feet in the docking cradle**, and cables snake out of its legs and clamp into the floor.
  - The core opens.
  - The baked glowing ledges (map session's `bakeHotLedges`) fade in red, then orange.
  - Heat ripple: a few stamped wavy strips rising over the pyramid. No `filter`.
  - Embers start rising.
  - The tools on the racks rattle.
  - The molten pit brightens.
- **Burn, 4 s:**
  - The ledges glow white-hot, with embers streaming up everywhere over the pyramid.
  - The racks stay dark and cool by contrast. That contrast is the whole read.
- **The bounce:** a sizzle-burst of steam and sparks under the player, a hiss, smoke trailing off their boots for a second, and a short yelp.
- **Cool-down, 1 s:** the glow fades, the plates tick and creak as they cool, and the steam clears.

### Sound and music (all synthesised in `audio.js`)

- **Every action has its sound:**
  - footstep clangs (deep, a little different each time)
  - piston hiss
  - the slam boom
  - beam whine and fire
  - magnet hum
  - the gear's ringing roll
  - cannon shots
  - armour pings
  - plates bursting
  - the furnace roar
  - sizzle
  - Greg's barks
  - the explosion and the splash
- **The fight music:** an elegant Roman tournament, never chiptune, always well under the gunshots (CLAUDE.md). It **builds by stage**:
  - **stage 1:** the theme
  - **stage 2:** heavier drums come in
  - **stage 3:** faster, with a brass line on top
  - **the knockout:** it cuts to silence for the slow motion, then a low, sad close

### The HUD armour bar, made special

Make the armour bar **segmented like plates** in the arena-plaque style:
- **Losing a segment:** it cracks off with a small shake of the bar.
- **The half-way mark:** has a notch (stage 2).
- **The bar empty:** it turns to a smouldering "core exposed" state.
- **Updates:** from `onSnapshot`, 10× a second, with no per-frame DOM work and no animated `box-shadow`.

## The story beat

After Area 13, William ran. Area 14 you search for him and walk past a tarp. In his empty bay the tarp stands up: it's the mech from the blueprint in his Area 12 house, with William in the cockpit and Greg on the shoulder. When you knock it out, William climbs out, says his last line, and you absorb him. His name is struck from the list here, and the unlock and medal for William come here. Area 15 is the road as William.

## The look: "The Boiler" (Adrian: A, and "really looking good")

It's the blueprint in `art.js` (`blueprint(..., mech = true)`) made real: barrel chest, piston arms, cockpit dome, boiler legs, round core.

- **Size: 2× a player (Adrian).** It's about 48 wide and 72 tall in world units. The giant power-up already does 2×: `size(p)` in `sim.js` returns `PW * 2, PH * 2` when `p.gi > 0`, `muzzleY` handles the gun height, and `stampHero` scales by `o.giant`. Reuse that path for the hitbox (add the mech to the same checks), don't write a second one.
- **Chest:** a barrel of riveted iron plates with brass bands, shaded with `fade`. Real rivets, real seams.
- **Core:** a round furnace grate in the chest, glowing gold. It flares to warn of the beam.
- **Cockpit:** a glass dome on top with a highlight on the glass. **William is clearly visible inside (Adrian)**: waist up, his goggles, working two levers, reacting when hit. Eyes only, like every face (`oneEye`/`eyes`); his goggles are already an allowed extra.
- **Eye-lamps:** two, under the dome.
- **Arms:** piston arms with three-finger clamps (`farArm`/`nearArm`-style, far arm darker). The right forearm is **the gun**: a heavy brass-and-iron arm cannon, "make the gun cooler" (Adrian), with a vented barrel and a glowing breech.
- **Legs:** short boiler legs with wide stomping feet. The smoke stacks on its back puff on every step and slam.
- **Greg:** in an iron basket on the left shoulder (draw him with `Fx.drawHound`). He's the one who drops the turrets.
- **Team colour:** the dome's frame, and only that.
- **Wears down by stage (Adrian):**
  - **Stage 1:** whole, clean plates.
  - **Stage 2:** plates gone in patches, bare ribs showing, sparks, a limping smoke trail.
  - **Stage 3:** the core bare and glowing hot, steam leaking all the time.
- **Frames:** bake them into the sprite cache and stamp them, never draw it shape by shape in a fight.
  - The poses: idle, walk (4–6 frames), crouch, slam, beam charge, magnet, throw, hurt.
  - Each pose for each of the 3 stages.
  - Measure with `browser-tests/perf.mjs` once it's in.
- **Original:** don't make it look like any game's or film's robot.

## Armour and stages (Adrian)

The mech has an **armour bar** on top of its 5 lives. The stages go by **armour**, not by lives.

| Stage | When | Knockback it takes |
|---|---|---|
| 1. Armoured | the start | **none** |
| 2. Cracked | armour half gone | **none** (Adrian, Dec 7; was 30%, Nov 7) |
| 3. Bare | armour gone | **half** (Adrian, Dec 7; was normal), and hits on the core push harder (*mine:* ×1.3 for front hits at core height) |

- **The armour never grows back (Adrian).** Once broken it stays broken through every life it loses.
- **How much armour:** about **25 s of good shooting** breaks all of it (Adrian). Work it out from `GUNS[PISTOL]`'s fire rate and the usual `dmg`, assuming most shots land, and keep it as one named constant.
- **Losing lives:** in stages 1 and 2 he can't be knocked off (Adrian, Dec 7: "from there he is now killable", stage 3 only). He jets over the bay floor's holes himself (docs/longbay.md).
- **Skills on it, by stage:**
  - **Rods' hook** doesn't pull it in stages 1–2, and works in stage 3 (Adrian).
  - **Ken's net** works in all three stages (Adrian).
  - **Every other push or pull** (rockets, other skills, crates) uses the stage's knockback (*mine*, confirm with Adrian if one looks odd).
  - **Slows, freezes and blinds** always work.
- **The HUD:** an **armour bar** under its plaque (Adrian). The HUD updates from `onSnapshot` 10× a second, never per frame. It's a dark bar with a gold fill, in the arena plaque style, with no glow.
- The stage changes are moments: plates burst off with sparks and a sound, plus William's line.

## Moving

- It walks slower than a player (*mine:* about 60% of run speed).
- It **can't double jump**. Its only jump is a single hop, which is also the Ground Slam.
- **It never stands on the rack shelves.** The map marks its 5 pyramid ledges `hot: true` (floor, the two chain steps, the gantry, the cab). The mech lands only on `hot` ledges and drops through the others, so the 4 racks stay the player's.
- No dash for the mech (*mine*), so your dash stays the one escape.

## Attacks

None of its attacks are boosted on harder difficulties (CLAUDE.md: bots have the same rules at every level). Easy to Very hard changes only how well it aims and chooses. **A dash gets through every attack.** **It can't shoot while it's busy** with a big move, which gives you windows to hit back.

| Attack | From | What it does | Warning | Beat it by |
|---|---|---|---|---|
| **Arm cannon** | always | **A normal pistol (Adrian):** same rate, damage and push as `PISTOL`. **Red bullets (Adrian)**, plain red with no glow | — | dodge, shoot back |
| **Ground Slam** | stage 1 | Hops and lands with a shockwave along that row | crouch and a leg hiss | be in the air, or dash |
| **Core Beam** | stage 1 | One beam along its row from the core. In **stage 3 it sweeps** (turns slowly) | core glows 1.5 s | change rows, or dash |
| **Magnet Core** | stage 1 | Pulls you toward it for 2 s, then a Ground Slam | core hums, sparks crawl inward | dash out, or run against it |
| **Gear Toss** | stage 1 | A big toothed gear that rolls along the floor and off the edge | reaches behind its back | jump it |
| **Greg's turret** | stage 1 | Greg drops a turret from the basket, every 30 s (the first at 10 s). Reuse Area 13's turret (`williamKit`, the turret in `fx.js`) | Greg barks | shoot it (6 hits) |
| **Furnace Floor** | stage 2 | See below | the floor going red, a hiss | get onto a rack |

*Mine:* rough gaps between big moves: Slam about 8 s, Beam about 12 s, Magnet about 15 s, Gear about 10 s. Never two big moves at once, with a short breath between.

### Furnace Floor (Adrian; the name is mine and Adrian kept it)

- **Steps:**
  1. The mech plants its feet in the cradle and opens its core.
  2. **2 s warning:** the hot ledges go dull red, then orange, with a rising hiss and William's line.
  3. **4 s burn** (Adrian), **5 s in stage 3**: white-hot.
  4. **1 s cool-down.**
- **Which ledges:** the 5 `hot` ledges burn and the 4 racks stay safe.
- **When:** from stage 2, about every 45 s (*mine*).
- **Touching hot metal bounces you (Adrian, option A):** you're thrown up about a jump's height and pushed outward toward the nearer side, about a rocket hit's push (*mine*), at most once every 0.5 s. One bounce you can recover from; two in a row will probably put you in the pit. It never costs a life by itself.
- **The mech is safe in it**, and keeps firing its cannon at you on your shelf. It pulls with **Magnet Core once**, near the end of the burn.
- **Art:** the map session bakes a glowing version of the hot ledges (see `docs/mech-bay.md`). Fade that in with `globalAlpha`. Don't create gradients per frame.

## Lines (Adrian: "all of them are good, keep them all")

They're short and in bubbles with full reading time (`readMs`). The stop's `intro` / `again` / `last` follow the same shape as every boss in `campaign.js`.

- **Face-off `intro`** (after the reveal; the reveal session plays it, you put it on the stop):
  1. William: "You walked right past her."
  2. You: "That's what the blueprint was for."
  3. William: "Six years of nights. Greg held the bolts."
  4. You: "Then I'll take her apart."
- **`again`:** "She's patched. Are you?" / "Greg tightened everything." / "She remembers you."
- **During the fight** (you build these):
  - stage 2 starts: "That was paint."
  - stage 3 starts: "Running hot. Don't care."
  - Furnace Floor warning: "Mind your feet."
  - Magnet Core: "Come here."
  - Gear Toss: "Catch."
  - the mech loses a life: "Again."
- **`last`:** "Should've... built two."

The escape line ("Greg. Lights.") belongs to the escape session.

## The knockout and the absorb

When its last life goes:
1. It tips into the molten metal.
2. The dome pops.
3. William climbs out coughing at `bodySpot` (480, 420, the middle of the bay floor), with Greg beside him.
4. From there it's the usual `list` → `claim` → `absorb` in `createFight`, with the `last` line.

You become William (`HANDLER`, his normal hero). Look at how `bossDown` and the `death` phase carry the body, and add the mech's own fall before them rather than changing them for everyone.

## Where it goes in the code

- **The stop.** `REGIONS` already has `fight(HANDLER, { name: 'Mech William', phase: 2 })` as Area 14. `buildStops` gives **no** `BUILT_FIGHTS` data to a stop with a `name`, so it's closed now. Give it its own fight data (`map: MECH_BAY`, `start`, lines, `mech` settings) without breaking Area 13, which uses `BUILT_FIGHTS.get(HANDLER)`.
- **The big moves:** a `mechKit(game, stop)` run once a step from `createFight`, like `williamKit`.
- **The rules in `sim.js`:**
  - the armour field
  - the stage knockback (where `knock` and `weight` are worked out)
  - the hook ignoring it in stages 1–2
  - landing only on `hot` ledges
  - the 2× hitbox (next to `gi`)
  - the hot-floor bounce
  - red bullets (a bullet flag)
  - **None of it touches `PVP_MAPS` or normal movement**, so no Worker deploy.
- **Brain:** in `bot.js`. The boss only presses keys; the kit does the big moves.
- **Art:** the mech's frames in `heroes.js` (sprite cache). Effects (shockwave, beam, magnet sparks, gear, steam, plates bursting off, red bullets) go in `fx.js`, sounds in `audio.js` (synthesised), and the HUD bar in `client.js`/`style.css`.

## Tests (CLAUDE.md: a sim-test check for every new rule)

`sim-test.mjs`:
- In stage 1 a hit doesn't move it.
- In stage 2 a hit doesn't move it (Dec 7).
- In stage 3 it takes half knockback (Dec 7), and core hits push harder.
- The armour doesn't come back after it loses a life.
- Rods' hook doesn't pull it in stages 1–2 and does in stage 3.
- Ken's net holds it in every stage.
- It never stands on a ledge without `hot`.
- Its hitbox is 2×.
- During a burn a player on a `hot` ledge bounces, and a player on a rack doesn't.
- The mech isn't bounced by its own burn.
- Its bullets fly and push like a pistol's.

`campaign-test.mjs`:
- Area 14 is open, on `MECH_BAY`, `HANDLER`.
- Beating it unlocks William and strikes him from the list.

Then run `node --check` on edited files. Nothing else unless Adrian asks.

## Ask Adrian before building these (undecided)

- Anything about the look beyond what's written here (show him the frames early).
- Whether Furnace Floor's bounce feels fair once he plays it.
- Any push or pull skill that looks wrong against the armour.
