---
name: rate
description: Rate an area's art from 1 to 10 against Ken's Rise (Adrian's 9.5), list every flaw, inconsistency and broken texture, and redo it until it is 9 or more. Use when Adrian runs /rate, and after any area art pass in Parcade.
---

# /rate

Adrian's words (Nov 25, 2026):

> Then rate it, take a test, check the textures, if it looks good, or the 3D morphism, and mark all the flaws and inconsistencies, broken
> texture, and then rate it from 1 to 10. If it's below 9, redo it and fix it! Similar to Ken's Rise, or Ken's battlefield: that area is a
> 9.5/10 to me.

> No vertical or flat lines and no cropped textures. It feels like Minecraft and it's unrealistic. I don't like this flat stuff; double
> check textures or drawings if they fit well. Missing drawings, looks cropped, the side wall of the platform is missing, it doesn't feel
> connected on the platform. The front doesn't fade well with the side.

What to rate: the area named after `/rate`; with none, whatever was last worked on. Running `/rate` is him asking for the stills, so the
"no screenshots" rule in CLAUDE.md doesn't apply to it. Still no playthroughs.

## 1. Read

`docs/2.5d.md`: the standing brief, "The edge", "Making a platform or a wall".

## 2. Take the test

- Page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).
- A fight map: `KEYS=j,4000 DPR=2 node browser-tests/url-shot.mjs <out.jpg> "bots=1&level=easy&map=N" 4000 1920 925`. A road:
  `DPR=2 node browser-tests/area-shots.mjs <outDir> "<road name>" x,y ...`, every stretch of it. A film: its dev URL in `docs/files.md`.
- Ken's Rise beside it: the same with `map=17`.
- See the area everywhere it's used: the fight, the road, the film, with a piece swapped out if the road does that (`EVAL=` in
  area-shots.mjs).
- Look at the whole still first, then at crops at 2x or more of every platform (top, front, **side**, both corners, foot), every wall, the
  floor, the backdrop's foot, and where each pair of things meets. Never rate from the small picture alone.

## 3. Mark every flaw

For each: where (x, y), what, why it looks wrong. Check all of these:

- Flat: a face with no relief, a ruled rim, foot, corner or silhouette, anything that looks like a block from Minecraft.
- Cropped or missing: a texture cut by a clip, a log or stone sliced, a side with no drawing, a gap with sky showing through.
- Not joined: the front, side and top not meeting in material, light or line; a thing floating or pasted on; no contact shadow.
- Broken: hairline seams, jagged stairs, stripes, boxes of shade or haze, layers in the wrong order, scribble, repeated marks.
- Doesn't fit: two materials, styles or sharpnesses side by side that don't belong (square masonry in nature, blurred next to crisp).
- Values: the floor top isn't the brightest line; play floors don't stand off the backdrop; fighters hard to see.
- The last screenshots and complaints he sent: compare with each, one by one.

## 4. Rate it

Score 1 to 10 each, honestly, Ken's Rise being 9.5: **texture**, **3D** (tops, fronts and sides that agree), **natural shape**, **joins**,
**light and values**, **fits the area**. The overall score is never more than half a point over the lowest of them. Any broken or cropped
texture, or any flaw he pointed out that's still there, caps it at 7.

## 5. Under 9: redo it

Fix the flaws worst first, take the same stills, mark and rate again from nothing. Repeat until it's 9 or more. If three rounds don't get
there, stop and tell him the score and what's in the way; never round up.

Keep the game's rules: the painted style (no noise), physics untouched, everything baked, the film tests listed for the files you edit.

## 6. Tell him

The scores, what was fixed, every flaw left (don't sugarcoat), what to look at. Note his calls and yours in `docs/campaign.md`; a new kind
of flaw goes in `docs/2.5d.md`'s list so no one repeats it.
