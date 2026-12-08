# Upgrading an area's art

What Area 3 (Ken's Village) taught, Nov 15, 2026, so the next area's upgrade starts from it. Read it before any "make this area look
better / triple A" request.

## What Adrian asked for, and what he said about it

- Pass 1: the trappers' own place, not cosy cabins. "No flower stuff, it doesn't make sense." Bigger houses, second storeys, log
  supports so they hang off the cliffs, cages, "a bird on the roof with eggs". Reuse the grass and foliage from the top of Kalpe's cliff
  (duel.js / crossing.js `meadow`), which he likes. Follow the theme; look at other areas for consistency.
- Pass 2: "Still not satisfied ... I want it to feel triple A. Research what's lacking and why the graphics are bad, then add anything."
- Pass 3: the sun shafts were "annoying, too bright, and kind of reflect on the stone". Fixed by putting them behind the floors and at
  about 40% of their old strength.

Standing lessons from that:

- **Light effects never go over the floors or the people.** Rays, haze and glow go behind the play plane. Over the play plane only small
  things: smoke, dust motes, falling needles, the dark foreground strip at the bottom edge.
- **Keep light effects faint.** If it reads as "an effect", it's too strong. Start at a quarter of what looks right in a screenshot.
- **Rock must read as natural rock.** Rows of rectangles read as a brick wall, even with rounded corners and moss. Columns, broken tops
  and uneven cracks read as natural.

## How to research an area (do this first, every time)

Look at it before drawing anything. The first pass was drawn blind and missed most of what was wrong.

1. Start the page server (CLAUDE.md, Run) and headless Chrome:
   `"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --mute-audio --remote-debugging-port=9333 --user-data-dir=E:/claude-tmp/parcade-chrome --window-size=1600,900 about:blank`
   (run it in the background; stop it when done).
2. `node browser-tests/area-shots.mjs <outDir> "<road name start>" x,y x,y ...` saves 1600x900 shots at those world spots (it opens the
   road with `__arena.startStop` and teleports with the dev `{tp}` message). Pick spots at each house, each new stretch and the start.
   Put `<outDir>` on E: (C: is nearly full).
3. Read the shots and list what's wrong, worst first, before touching code.
4. Adrian tests himself (CLAUDE.md, Testing). Screenshots here are for researching and checking an art pass. Keep it to a few per pass.

## The checklist: why an area looks flat, and the fix that worked

| Problem seen | Why it looks cheap | What fixed it in Area 3 |
| --- | --- | --- |
| Floors are flat pale slabs | Pale on a pale backdrop, straight sides, triangle facets that look like placeholder low-poly | `cliffGround`: darker rock so the play plane stands out from the mist; columns lit on the sun side; dark under the lip; darker toward the bottom |
| The top edge is a bare line | Nothing to say it's ground | A soil band, then a turf cap with a clumpy underside that hangs over both ends; roots under it; vines down the face; ferns in cracks; `tuftGrass` on top |
| Things float | No contact shadows | A soft flattened radial shadow under every prop (`SHADOW_OF`) and every grounded player (`drawFootShadow`) |
| Houses look pasted on | No light or shade on them | A shadow band where the wall meets the ground and under any overhang (`shadeBand`), rim light on the sun side, warm glow round lit windows (`glowAt`) |
| One flat layer | No foreground | A dark silhouette strip along the bottom of the screen (ferns, tall grass, shrubs, rocks; top edges caught by a faint rim), scrolling 1.35x the world (`frontSprite`). Keep it under ~95 world units tall so it never covers a floor top |
| Lifeless | Nothing moves | Chimney smoke, flickering lamp glow (`WOODS_SPOTS`), dust motes, falling needles, all live in `drawWoodsOver` |
| Light stops at the sky | The backdrop's sun doesn't touch the scene | Faint sun shafts behind the floors (`drawWoodsRays`), feathered edges |
| Props read wrong | A shape that reads as something else | Check each prop in a shot: the hoop pelt read as a round window, so it became a flat nailed wolf skin; a pine bough in the foreground read as a saw blade, so it became round shrubs |

## Rules learned while building it

- **The play plane is the darkest and most saturated thing on screen; the backdrop is pale.** Pale floors on a pale backdrop is the main
  reason a level looks flat.
- **The floor's top stays the brightest line in the picture** (readability; existing rule in `rockGround`). `cliffGround` keeps a pale
  `#eef3c4` line along it.
- **Foreground silhouettes need a rim** (a 1 px light edge on their tops) or they read as holes.
- **Props are drawn before floors**, so anything that should go *into* the rock (struts, posts) can run below the floor's top and the
  floor hides the end. A strut must cross the floor's end *below* its top, or it looks like it stands on the grass. In `cliffGround` the
  side stays within 6 px of the floor's end for the first 80 px down so struts can be anchored there. The maths for each strut is in
  `paintLodge` / `paintShack`.
- **Anything over a gap the player jumps across** (a jutting storey) will be passed in front of. That's fine for walls; never put a
  floor-level deck past a cliff edge, people will try to stand on it.
- **Every shape, colour and spot is mine, unconfirmed**, until Adrian says otherwise; note that in CLAUDE.md.

## Pitfalls that nearly shipped a broken page

- **`node --check` does not catch duplicate top-level names in art.js.** It reads the file as a plain script; the browser loads it as a
  module, where a second `function litWindow` or `const glowSprite` is a SyntaxError and the whole game fails to load. It happened twice.
  Always run `node browser-tests/bake-check.mjs "<road>"` after art edits: it loads art.js as a module and draws the whole road against a
  fake canvas that reports NaN arguments. Before adding a helper, grep for the name (`^(export )?(function|const|let) name\b`).
- Prefix new helpers with the area or theme (`woodsGlowSprite`) so they can't collide with the 13k lines already in art.js.
- Don't `sed` a rename across art.js: the old name exists elsewhere. Rename by line number or with Edit.
- A `seeded()` random called inside a path function draws a different shape each time it's called; pick the random values first, then
  build the path.

## Performance (CLAUDE.md, Keeping it fast)

- Everything static is baked once into a sprite (`sprite(key, box, paint)`); gradients are made only inside bakes.
- Per frame Area 3 adds: one stamped ray sprite (scaled from a half-size bake), the foreground strip stamped 1-2 times, about 24 smoke
  arcs, a few glow stamps, 40 dust rects, 14 needle lines, one shadow stamp per prop and player. No gradients created per frame, no
  `filter`, no `shadowBlur`.
- Not yet measured with `browser-tests/perf.mjs` on a slowed phone. Measure before copying all of it to every area.

## Where it lives

- `site/art.js`: `tuftGrass` (grass on top), `cliffGround` (the floor), house helpers (`logWall`, `plankWall`, `shingleRoof`,
  `gableCross`, `strut`, `hungTrap`, `antlerPair`, `antlerSkull`, `pelt`, `shadeBand`, `glowAt`, `boardedWindow`, `shutterWindow`,
  `strapDoor`, `wallLantern`, `raven`, `eggNest`, `hare`, `grouse`, `hangCage`, `crateCage`), the buildings (`paintLodge` with `LODGE`
  and `DEN`, `paintShack`), props (`paintCageStack`, `paintSkullPost`, `paintLipPine` = crossing.js `cliffPine`), and the live layer
  (`WOODS_SPOTS`, `SHADOW_OF`, `drawFootShadow`, `drawWoodsRays`, `frontSprite`, `drawWoodsOver`).
- `floorSprite` → `rockSprite(pl, green, lush)`: a road with `meadow: true` gets `cliffGround`; `lush` 0-1 thickens grass and vines from
  `greenFrom - 1200` over 1600.
- `drawRoad`: rays before the props, prop shadows after the floors. `client.js`: `drawFootShadow` in the hero draw, `drawWoodsOver` at the
  top of `drawHookOver`.
- `site/campaign.js`, Ken's Village: `meadow: true`, the props list, the voice's `at` on Ken's den window.

## Done after Area 3

- Areas 4 and 5 (Nov 15): Emman's hollow and camp. Floating ledges got their own painter in Area 3's style (`huntLedge`), the road
  reuses `meadow`, new props (tent, cabin, hide frame, live fire `drawCampFlames`). A live layer drawn over a fight (not a road) is
  called from client.js by map (`currentMap === HOLLOW`). Keep a fire's smoke short: tall smoke drawn over everyone crosses the ledges above.

- Area 6 (Nov 15): Bourbon's grove became a moss cave (Adrian: his own look, not Areas 1-5's). Nothing reused from `cliffGround` /
  `huntLedge`; own helpers prefixed `mc` in art.js. Lit from inside (glowing moss, glowworms, fungus), so it doesn't read as Rods'
  grotto. Pitfalls seen in its shots: V-shaped scallops read as a saw-tooth crown (use two-control lobes); small stacked fungus read as
  springs (draw half fans with a glowing lip, 7+ units); moss pads beside a wall read as jellyfish (moss along the edge itself); a
  polyline wall edge zigzags (curve through midpoints); a dark-grooved glyph on the far wall read as a dead twig (glow plus a ring).

- Area 7 (Nov 15): the drowned town and its drains (`site/drains.js`, its own file, importing art.js's `mc` helpers). Seen in its shots:
  a road's long picture can't reuse an arena painter that draws side walls (groveBackdrop's right wall covered the whole road in
  black); a roof brighter than the walkways breaks "the play plane is darkest", so darken roof bands hard toward the top; deep rock
  drawn as full-height stripes reads as corrugated metal, so stack blocks of mixed size and slant; a headwall with a flat underside
  floats, so let its edge rise into the roof it grows out of; dashed water lines read as rain, so use long dashes on a solid ribbon.
  Brick is right for built things (drains, quays); the no-brick rule is for natural rock.

- Area 5, Larchfall (Nov 21, second pass; `site/larchfall.js`). Adrian: textures unfinished, gaps between the stones, animals flat, props
  misplaced, houses bad; wanted the War Room's light. What fixed it:
  - **Seams.** Painting each floor as its own column of rock leaves slivers of sky between neighbours. Paint one body per run of touching
    ground. Baked chunks drawn edge to edge also leave a hairline: bake each a little wider and overlap them.
  - **Light baked into the world, masked.** A low-res light map multiplied (and a warm one added) over each chunk, both cut to the chunk's
    own alpha so the sky never darkens. Cast shadows come from a per-column table of "how high does the shadow line reach here" built once
    from the ground and the houses' outlines (`sunAt`); objects only shade what stands on the ground to their left, never the rock faces.
  - **People in the same light.** Draw the body into a small layer, tint it by `sunAt`, add a warm rim copy one unit toward the sun.
  - **Materials, not fills.** Patterns for grain, wood fibre and limewash at a fixed world scale; every board lit on its sun edge and dark
    on the other; stones as octagons lit top-right; logs round in a gradient. Thin dark-brown edges instead of the people's ink.
  - **Rock.** Big flat blocks in sun read as cardboard: smaller blocks, a bulge gradient in each, warm and cold stains, cracks, and keep
    the sun's added gold off rock faces.

## To reuse on another area

1. Shoot it, list the problems with the table above.
2. Give the road a flag like `meadow` (or reuse `meadow` if green woods fit) and its own floor painter in the same spirit, coloured
   for that area: the area's own rock (grotto wet stone, Mae's grey granite, William's steel) with the same build: dark play plane,
   lit sun side, dark under the lip, something hanging over the edge, something growing out of the face.
3. Add a `SHADOW_OF` entry for each of its props, `WOODS_SPOTS`-style smoke and glow for its lamps and chimneys, and a foreground strip in
   its own silhouettes (reeds for water, pipes and cables for William's works, bamboo for Kalpe's land).
4. Light behind the play plane, faint.
5. `bake-check.mjs`, then shots, then fix what reads wrong.

- Area 5's blacksmith's inside (Nov 22, forge.js). Seen in its shots: one grid of same-size blocks over a whole wall reads as wallpaper
  brick, so frame it (posts, rail, braces) over rubble below and daub above; near-white stone at a fire reads as a white oven, and the
  light map blows bright fills out further, so paint a lit room mid-toned and let the map do the dark; a figure in a dark robe on a dark
  wall vanishes, give it a colour the room doesn't have and a light right over it; a trap hung open reads as a clock, hang it shut and
  side-on; lumps along the bottom edge read as molehills; smoke as round puffs reads as grey discs, keep it near invisible. People inside
  get a soft shadow up the wall away from the fire, longer and fainter with distance, flickering with it (`castBy`).

- The opening film's hold (Nov 28, drop.js). Seen in its stills: criss-cross lines on a wall read as chain-link, not quilting (paint
  pillows in bays instead); a colour phase (the red light) done as a flat multiply wipes out the light map's shaping, so multiply the
  map first and tint over it; a half-dark silhouette over a lit figure reads as muddy grey, pick lit or silhouette; soft puffs for
  clouds read as noise, flat three-tone lobed heaps read as painted.
