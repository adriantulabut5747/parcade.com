# Area optimizer

The playbook for making an area run smoothly without changing how it looks. Adrian points at an area ("run the area optimizer on
Area 7"), and this is followed start to finish. It worked on Area 9 (Dec 5) and Area 5, Larchfall (Dec 5); both logs are at the end.

## What Adrian asked (his words, the brief for every run)

Area 9, Dec 5:

> this are feels so laggy and stutters like FPS, can you try to maybe optimize more stuffs, like alot, without changin that much
> visuals, then give me a report why it lags whats causes it and rank em

Larchfall, Dec 5:

> now do the same on larchville and create a md file, area optimizer, and list all, everything, my prompt too, so that i just point
> other areas later on and do the same thing that you did cuz its so effective!

So, on every run:
- optimize a lot, measured, not guessed;
- the look stays the same (prove it, step 6);
- end with a report: why it lagged, every cause ranked worst first, numbers before and after, what was not changed and why, what he
  should look at.

## The kinds of lag, in the order they usually hurt

A stutter is almost always one long frame, not a slow average. Look for these first, in this order:

1. **A quality step throws the caches away.** client.js `watchSpeed` steps quality down (×0.8) when frames average over 20 ms, and
   `applyQuality` calls `setSpriteScale` and the area's bakes. Any cache keyed on the exact sharpness (`key !== px`, `q === spriteScale`)
   rebakes everything at once, which makes the next frames slower still, which steps quality down again. Seen: heroes.js sprites,
   killpit.js `roadB`/`hideB` (Area 9, up to 0.7 s freezes); Larchfall's chunks, big trees, house sides, gate (Dec 5).
   **Fix:** keep anything baked sharper (`baked.q >= q`), draw it scaled; rebake only on a step up, and then slowly (step 3).
2. **A big picture baked in the frame it first shows.** Tiles, chunks, props painted on first sight. Seen: Area 9's ground tiles
   (15-17 ms each, two at once), the falls' cut (40 ms), roof (25 ms); Larchfall's 640-wide chunks (100-160 ms each, once every 3 s
   of running).
   **Fix:** bake ahead, out of sight, in the direction you're walking (step 3).
3. **One bake step bigger than a frame.** Even baked ahead, a single 40 ms painter call is a 40 ms frame. Seen: Larchfall's
   `landBack` (43 ms), `groundLip` (24 ms).
   **Fix:** split the painter by x (step 4).
4. **Hot leaf functions inside bakes.** Noise called again and again for the same x, one `fill()` per tiny ellipse, things drawn
   wholly off the canvas.
   **Fix:** memoize, batch, cull (step 5). Usually 5-15% less bake work.
5. **Steady fill**, in screens of pixels a frame (sky, parallax layers, light maps, glows, vignette, fog). Area 9 about 12.7 screens,
   Larchfall about 11. Fine on Adrian's GTX 1660 Ti; it can trip the quality governor on a weaker card.
   **Don't cut it:** cutting it changes the look. Report it with the numbers and who draws what (`WHO=1`).
6. **Eviction margins.** Caches dropped some way behind you get rebaked when you double back. Report it; bake-ahead covers most of it.
7. **CPU per frame** (save/restore, a few hundred drawImage calls) is usually 3-5 ms and not the problem. Say so if it isn't.
8. **A film's zoom raises the bakes' sharpness** (Dec 9, Area 13's catch). Caches keyed on the transform's scale (`Q = getTransform().a`)
   want sharper pictures as a film pushes in, so every tile on screen rebakes mid-move, two or three a frame, and again on the next push.
   **Fix:** near the film's spot, bake ahead at the closest shot's sharpness (huntart.js `warm`: `Q = keep * 3.1`).
9. **A scratch canvas sized to the view** (`if (M.width !== w) M = canvas(w, h)`) is remade every frame of a zoom. **Fix:** only grow
   it and draw from its corner (huntart.js's light map). drownway.js and homeart.js (`MC`, `LOS`) still have the old line.
10. **Web Audio nodes made per sound.** A `ConvolverNode`'s buffer costs 10-17 ms on the main thread to set. Share one, made at start
   (audio.js `hallIn`).
11. **A bake keyed on a sharpness that creeps** (Dec 13, Larchfall: the friends' "unplayable"). The road zoom eases by a sliver every frame
   for hundreds of frames, so a key read from the transform (`q = getTransform().a`) rises a hair each frame, and `c.q >= q` (or worse,
   `c.q === q`) fails every frame: everything on screen rebakes every frame. A cap (Larchfall's 1.7) hides it on a big screen. **Fix:** round
   the key (`Math.floor(q * 20) / 20`, or the other areas' `sharp()` to 0.25), bake small sets once at the cap, rebake blunter pieces one a
   frame while the blunter one shows. client.js now lands the zoom within 0.001. **Test small screens:** W=1366 H=768 and PHONE=1, not
   only 1920x1080.
12. **One bake step much bigger than the budget** at 4x (Larchfall's `landBack` 207 ms). A painter made a generator that yields between its
   parts and every few items draws the same strokes in the same order: exact, unlike `sliced` (larchground.js `landBackSteps`).

## Step 1: find the area's drawing

- Read its rows in `docs/files.md` and its notes in `docs/campaign.md`.
- Find where client.js draws it:
  - `drawRoadWorld`: the back, e.g. `road.larch` calls `Larch.drawLarchBack`;
  - art.js `drawCampaignWorld`: the world, e.g. `drawLarchWorld`;
  - `drawHookOver`: the light and front layers.
- In the area's files, list every cache: grep `canvas(`, `new Map()`, `sprite(`, `baked(`. For each one, note:
  - what its key is (does it include the sharpness?);
  - when it bakes (first sight? all visible pieces in one frame?);
  - when it's let go.
- Find the dev URL that opens it (client.js, near `params.has(`) and a spot to teleport to. Roads that open on a lesson card or a film
  don't let you walk at first: teleport past them (`TP`).

## Step 2: measure before touching anything

Needs the page server on 8766 and headless Chrome on 9333 (CLAUDE.md, Gotchas).

```
TP=-400,150 HOLD=d NOPX=1 node browser-tests/film-perf.mjs "campaign=1&larch=1" 9000 1
TP=4400,150 HOLD=a NOPX=1 node browser-tests/film-perf.mjs "campaign=1&larch=1" 9000 1
```

(run each again with `4` in place of `1`)

- `NOPX=1`: honest frame times. The pixel counter's wrapper costs about a fifth of a frame.
- `TP=x,y`: teleport first, retried until it lands.
- `HOLD=d` / `HOLD=a`: run right / left. Measure both directions, because caches often only look ahead one way.
- The last argument is CPU throttle: `1` is Adrian's PC, `4` stands in for a weak one.
- What to read: fps, median, p99, max, `end at [x, y]` (check it actually moved), the quality at the end (did it step down?), and
  `frames over 40 ms`.
- `WHO=1` (without `NOPX`): pixels a frame by the line that drew them, for the steady fill (cause 5).
- `WHO=1 CALLS=1` (Dec 13): draws a frame by the line instead of pixels: a CPU-bound frame (a slow laptop, a phone) pays per draw.
  Shared helpers (heroes.js `stamp`, paint.js `glow`/`light`, depth.js) are named with their callers, two deep.
- `EVAL=js`, `AFTER=js`: run something first, print something at the end.
- `KEEPSAVE=1`: keep the profile's own save.

**Noise is real.** The machine and the headless Chrome are shared with other sessions. Random ~1 s frames, or a run that never left
the start, mean interference, not your code.
- Run everything at least twice.
- Alternate old and new code run by run (copy the old files aside first: `cp site/x.js E:/claude-tmp/.../x.orig.js`).
- Compare the pairs, never one run against another hour's run.
- Close the tabs your failed runs leave behind (film-perf now closes its own on failure). List them with
  `curl -s http://127.0.0.1:9333/json/list`. Close only your own; another session's tabs (for example `bearlab.html`) stay.

## Step 3: time the suspects

**A timing probe.** In an ES module a function declaration's binding can be reassigned inside its own module, and importers see the
new one. So paste this at the end of the area's file (temporarily, then delete it), naming its functions:

```js
// PROBE-START
{
  const P = (globalThis.__lfp ??= []);
  const w = (n, f) => function (...a) { const t = performance.now(); const r = f.apply(this, a); const d = performance.now() - t; if (d > 4) P.push([n, +d.toFixed(1), Math.round(t)]); return r; };
  bakeChunk = w('bakeChunk', bakeChunk); paintWorld = w('paintWorld', paintWorld); drawLarchWorld = w('drawLarchWorld', drawLarchWorld);
}
// PROBE-END
```

Then print the slow calls with
`AFTER="JSON.stringify(__lfp.filter(e => e[1] > 8 && e[2] > __ft[0]))"`. Their timestamps line up with the long frames in `__ft`.
Notes on the probe:
- `const` arrow functions can't be wrapped this way.
- Imported functions can't be reassigned from the importing module: put a second probe in the module that exports them.

**A bake profile.** Give the area a dev-only export that bakes everything whole (Larchfall's `bakeAll`) and profile it:

```
node browser-tests/bake-profile.mjs "(await import('/larchfall.js')).bakeAll()" "campaign=1&larch=1"
```

It prints the total time, then the top functions by self time and by total time. Total time shows which painter, self time shows
which leaf. Run it before and after each change in step 5. One profile isn't proof: run it twice.

## Step 4: the fixes, as built

**Keep sharper bakes (cause 1):**
- heroes.js `setSpriteScale` clears only when quality goes up.
- killpit.js keeps `roadB`/`hideB` when `q >= bq`.
- larchfall.js:
  - each chunk keeps `c.px` (`fresh(c, px)` is `c.px >= px`);
  - big trees: `!(bigKey >= px)`;
  - houses: `L.spr?.q >= q`, drawn with their own `L.spr.q`;
  - gate: `gateBake.key >= px`.
- Anything that maps a sprite's pixels by its sharpness must use the sharpness it was baked at, not today's.

**Bake ahead (cause 2):**
- Area 9 (mossart.js `bakeNext`, mosslife.js `warmProps`):
  - one picture every 4th frame;
  - the tile builders (`greenT`, `wallT`, `roofT`, `dressT`) return `[key, box, paint, q]`, so the same tile can be baked ahead or on
    sight.
- Larchfall (larchfall.js `bakeNext`):
  - a chunk's bake is a generator (`bakeSteps`) that yields after each ground run, tree, house, deck, prop and band of light rows;
  - a job runs about `BUDGET` (4 ms) of steps a frame;
  - the order is: missing chunks two ahead the way you walk (`dir`), then one behind, then blunter ones;
  - only the chunk next to the screen the way you're walking bakes every frame; any other bakes every third frame (`slow`). Baking
    every frame at 4x kept frames long enough to step quality down;
  - a chunk that's needed before it's ready finishes at once (`drain`), so nothing is ever missing on screen;
  - the old one-shot function stays as `drain(generator)` for callers that bake whole (kenrise.js `all`).

**Split a painter by x (cause 3):** larchfall.js `sliced(g, a, b, paint, base)`.
- It paints the range in two halves.
- Each half is clipped to its own strip, cut on a whole device pixel (`Math.round(x * m.a + m.e)`) so no seam shows, and painted
  `PAD` (160) further either side.
- It's exact only if:
  - the painter places everything by absolute x (`hash(x, k)`, grids like `Math.ceil(a / 23) * 23`, seeds from absolute numbers);
  - **loops that step from the range's own start** (`for (let x = a; x < b; x += 3)`) keep their phase: the second half starts a
    multiple of 24 from the painter's own start (`base`);
  - nothing reaches further than `PAD` past where it's placed. Larchfall's bank courses are cells of 140 with their start seeded from
    the range, so the pad must cover a cell.
- `g.cull = [x0, x1]` tells a painter which strip it's painting, so it can skip items that can't reach it (larchground.js `landBack`).
- It costs about a third more work for those painters, so only background bakes slice (`SPLIT`); a bake needed now runs whole.

**Leaf work (cause 4):**
- `memo(f)` for functions of x alone that ribbons ask for again and again (larchground.js `lipWob`, `earthDepth`, `shoulder`,
  `backHump`). Exact.
- Fill runs of one opaque colour as one path (larchfall.js `canopy`): `moveTo` the ellipse's start before each `ellipse` or the path
  joins them with lines. Only for 7-character hex colours; anything with alpha is filled on its own. It differs only on a few edge
  pixels.
- Skip items that can't reach the canvas: compute the canvas's world span from `g.getTransform()`; allow the item's own size plus a
  margin.

## Step 5: prove the look is the same

Live stills move (water, people, clouds), so compare the bakes themselves:
1. Copy the old files into `site/` under temporary names (`larchfall_orig_tmp.js`, `larchground_orig_tmp.js`).
2. Point their imports at each other (`sed "s#'./larchground.js'#'./larchground_orig_tmp.js'#"`).
3. Add a dev export to both that bakes one piece.
4. In one page, import old and new, bake the same pieces at the same sharpness, and compare `getImageData`: pixels off by more than
   1, by more than 8, the largest difference.
5. Do the same for old against old first. That's the noise floor: on Larchfall a few dozen pixels, none off by more than 8.
6. Where it differs, bucket the differing pixels by column and row to find them, and save crops plus a diff map amplified ×4 or ×16,
   then look at them.
7. Delete the temporary copies after.

What the differences meant on Larchfall:
- A vertical line where a ground run starts: a loop's phase (fixed with `base`).
- A dotted line along a cut: the same.
- ±1-2 levels over whole areas: raster noise. Fine.
- Isolated edge pixels: the batched fills. Fine.

A pixel rule (`/rate`) isn't needed for a speed pass. Run `/rate` only if the look was meant to change.

## Step 6: finish

- `node --check` every edited file. Load the page once for module errors: `node browser-tests/url-shot.mjs out.jpg "<query>" 6000`
  prints `errors: none`. Duplicate declarations only show there; `node --check` treats a module as a script.
- Remove every probe and temporary file. Keep dev-only bake exports (they're labelled) for next time.
- Close your leftover tabs in the headless Chrome.
- `docs/campaign.md`: a dated note for the area, Adrian's ask vs my fixes, the causes ranked, "mine, unseen".
- `docs/files.md`: the changed functions in each file's row.
- Log the run at the end of this file.

## Step 7: the report

Plain words, worst first:
1. Each cause: what it is, where it was, how bad (ms at normal speed and at 4x), what was done.
2. A before and after table: worst frame, frames over 40 ms, fps at 4x, quality held or stepped, both directions.
3. What wasn't changed and why (steady fill, anything that would change the look).
4. That the look is unchanged and how it was checked.
5. What Adrian should look at (where to walk, which way).
6. Anything found on the way that's not part of the speed pass (an art bug that was already there), flagged, not fixed.
7. Which servers were restarted.

## Pitfalls met

- Roads that open on a lesson card don't let `HOLD` move you. Teleport past (`TP`) and check `end at`.
- The first frames after `Profiler.start` used to read as a 0.4-1.8 s hitch; film-perf waits 400 ms before the clock starts.
- `film-perf` without `NOPX` inflates CPU by about 22%.
- Shared Chrome: leaked tabs keep running the game and skew everything after (Chrome at 6 GB on Dec 5).
- `node --check` misses duplicate module-level names (a second `bakeAhead` in mossart.js broke the page).
- Canvas state carries from one painter to the next. A clip needs `save`/`restore`, which resets fill and stroke styles. Check that
  the next painter doesn't read leftovers (Larchfall's don't: carrying them over was tried, changed nothing, and was taken out).
- A teleport over a pit drops you back in; pick a spot on solid ground.
- **Check the test Chrome first** (Dec 9). Test scripts killed by a timeout, and the 13 of 27 that never close their tab, leave game tabs
  running at 60 fps. 37 of them used ~92% of a core of Adrian's Ryzen 3 2200G (4 cores) plus the GPU while he played, which was most of
  "Larchfall so laggy". Count them (`curl -s http://127.0.0.1:9333/json/list`) and close the ones nobody holds: a tab still listing
  `webSocketDebuggerUrl` has no test attached. `.claude/hooks/sweep-tabs.mjs` does that before and after any browser-test command, once
  it's registered in `.claude/settings.json`.
- **`Network.setCacheDisabled` does nothing without `Network.enable` first** (Dec 13): a script that skips it measures the old files.
- **A/B against today's tree, not the commit** (Dec 13): copy `site/` aside, put back only your files from `git show HEAD:`, serve it on
  8767, and alternate runs (other sessions' edits are in both). Logpoints (`Debugger.setBreakpointByUrl` with a condition that counts and
  returns false) count rebakes with no edit; a condition can also change a local to test a fix live. Line numbers move with every edit.
- **The governor (`watchSpeed`) now reacts in seconds** (Dec 13), so a slow run ends at a lower quality than before: compare fps and the
  quality together.
- film-perf's own save must carry the current save version (`v: 12` since Dec 8); an older one fails to open the road.

- **`http.server` refuses connections** (Dec 13): its queue is 5 and the page asks for ~100 files, so some fail and index.html reloads the
  page (twice at most), mid-measurement. Serve with `request_queue_size = 256` (a `ThreadingHTTPServer` subclass), or drop runs that reloaded.
- **Measure a frozen copy on your own Chrome** (Dec 13): other sessions edit `site/` and share 9333/9334; the War Room read 39 fps at 4x
  there and 60 alone, a film read one-second freezes that weren't its own. Copy `site/` to E:, `BASE=port PORT=port film-perf.mjs`.
- **A slow frame isn't always the game's** (Dec 13): trust the `longtask` entries (the page's own code blocking) and the big canvases made
  in them over frame gaps on a busy PC. film-perf prints when each slow frame was (`slow frames at: ms@s`).

## Log

**Area 13, the cage's start (Dec 9).** Files: huntart.js, audio.js, catch.js, client.js, style.css. His: "it stutters and lags ... no
cuts or stutters".

| Cause | Before | After |
|---|---|---|
| A convolver per hall sound (mine, earlier Dec 9) | 9-17 ms each, 10 in the film's first seconds | one shared, made at start |
| Light map scratch remade every zoom step | a new canvas a frame for the whole film | only grows |
| Tiles rebaked as the camera pushed in | 9 bakes, 2-3 a frame, at the start and again | baked ahead at the film's sharpness near the hall |

- Normal speed, walking into the trap: worst frame 67-117 ms before, 17 ms after (12 s of the film at 60 fps).
- 4x: the quality step's own rebakes remain (by design); the film's start one 67 ms frame.
- A 1760 px teleport into the hall: 100 ms (everything new on screen), then 50, 33, 33 while the warm-up bakes; a walk spreads them.

**Area 9, past the Kill Pit (Dec 5).** Files: heroes.js, killpit.js, mossart.js, mosslife.js.

| Cause | Before | After |
|---|---|---|
| Quality step rebaking every sprite and the pit's pictures | 0.73 s freezes at 4x | kept |
| Ground tiles baked on sight | 15-17 ms each, about 50 at 4x, often two at once | baked ahead every 4th frame |
| Props on first sight | falls' cut 40 ms, roof 25, ribs, gates, perches, rays | warmed within 1400 |

- Normal speed: worst frame 18 ms after.
- 4x: worst 66-83 ms, quality held (before: 1.8 s worst, 1 frame in 100 over 100 ms).
- Fill about 12.7 screens a frame, left as is.

**Area 5, Larchfall (Dec 5).** Files: larchfall.js, larchground.js; film-perf.mjs gained `TP`, the end line and tab cleanup;
bake-profile.mjs is new.

| Cause | Before | After |
|---|---|---|
| Chunk bake in one frame (paint 56-80 ms, land behind 35-70, light 10) | 100-160 ms frames every 3 s of running (300 ms-1 s at 4x) | sliced bake ahead |
| Quality step clearing every chunk | rebake all | kept |
| Single big painters | `landBack` 43 ms, `groundLip` 24 ms | halves |
| Leaf work (canopy, noise on the edge, off-canvas items) | | 12% less (all chunks 3.07 s → 2.70 s) |

| | Before | After |
|---|---|---|
| Normal speed, rightward | 3 hitches of 117-150 ms per 9 s | worst 20-33 ms, none over 40 |
| Normal speed, leftward | hitches of 117 ms | worst 33 ms, none over 40 |
| 4x, rightward | 49 fps, hitches of 300-700 ms | 54-56 fps, worst 133 ms |
| 4x, leftward | 32-35 fps, hitches up to 1 s, quality stepped to 1.4 | 44-54 fps, worst 100-183 ms, quality held or 1.4 |

- Pixel diff of every chunk, old against new: within about 0.1% of pixels, nearly all by 8 levels or less.
- Fill about 11 screens a frame, left as is: sky, six parallax layers 3.6, two sun glows 1.5, fog 1, vignette 1, chunks 1.6.
- Found on the way, not touched: a hard vertical light edge where the Way Down's mouth meets the first yard (old code too).

**Area 5, Larchfall again (Dec 9).** His: "so laggy and it stutters a lot ... find the real culprit, I'm ready to drop some stuff".
Files: client.js `heroFrame`; browser-tests/film-perf.mjs (`v: 12` save, `TOTAL=n` prints the top functions by total time);
.claude/hooks/sweep-tabs.mjs.

| Cause | Before | After |
|---|---|---|
| 37 leftover test tabs running the game | ~92% of a core nonstop, plus GPU | closed (0%) |
| Every road foe drawn and lit every frame wherever he stood | `litHero` 23% of time at 4x by x 6000 | skipped beyond 300 off the screen's sides (roads, no film) |

- Normal speed, headless on his own GTX 1660 Ti at 1920x1080: 60 fps, p99 17 ms everywhere, before and after (it was never the drawing).
- 4x, x 6000 right: 41 fps, quality down to 1.12 → 55 fps, quality held at 1.75. x 9600: 32 → 41-44 fps.
- Left as is: the people still on screen (`litHero` about 10% of a frame at 4x per person: its layer, tint and rim), the back (about 10%),
  the over layer (about 9%), the boys' first-sight sprite bakes (125 in the first 9 s at the far end, once per page load).


**Areas 1-10 pass, started Dec 11.** His: "no stutter or freeze ... a loading screen if we need time ... smooth audio ... test on each CPU
and GPU". New: browser-tests/stop-sweep.mjs (from the first frame; film-perf's 2.5 s settle hid every start freeze). Fixed so far: the
mark ended on empty frames before a fight had its map (his black screen), a page that never started showed nothing (index.html boot mark,
auto reload), films start under a mark that fades in after 0.25 s, sniper.js `footPuff` threw on a negative radius (a frame drawn half).
Area 1 measured (headless, his GTX 1660 Ti, 34-44 other sessions' game tabs running): every part 55-60 fps at 1x, starts 230-620 ms under
the mark; 4x: depot road and Juno's fight step quality down to 1.00, 43-48 fps; phone (844x390, 4x) 53 fps; no GPU (software) 7 fps,
quality stuck at its PC floor of 1 (his call: lower the floor, or accept).

**Area 5, Larchfall, third pass (Dec 13).** His: friends say "so so so lagg and unplayable" once they enter; mark everything, triple check the
culprit, then "go all in ... unnoticeable ones first ... smooth gameplay". Files: larchfall.js, larchground.js, slabs.js, client.js.

| Cause | Before | After |
|---|---|---|
| Bakes keyed on a creeping zoom × quality (cause 11): big trees, near trees, houses, portal, the chunk ahead | every frame under the 1.7 cap: laptop 20 fps at 1x, 5 at 4x, phone 20 | rounded to 0.05; trees once at the cap; one blunter rebake a frame |
| Governor blind to frames over 200 ms | a 5 fps device never stepped down | frames to 600 ms count (as at most 100), windows of 1 s |
| Big single bake steps at 4x (cause 12) | `landBack` up to 207 ms, `groundTop`/`landFront` ~60 | generators, worst frame ~110 |
| slabs.js painting blocks off its canvas / above its clip | | 10-45% less on the Way Down's chunks, pixel-identical |
| Far scenery fill (his second ask): sky + sun glows 2.6 screens, far layers drawn whole under nearer solid ones | 17.7 Mpx a frame at 1080p (8.6 screens); no GPU 21-22 fps | sky and glows one cached screen (`skyPic`); each vista layer drawn from its first paint to where a nearer solid band covers it (`rowsOf`), the hidden rows put back in a 4 px slice at the nearer layer's tile seams; 14.3 Mpx (6.9 screens), no GPU 25-27 fps, pixel-identical |
| Villagers (his second ask) | already stamped from cached sprites; about 2% of CPU at the tavern at 4x; walking in paints ~10 frames a second, no burst | nothing kept: painting them a frame ahead measured no change, taken out |

- A/B, same PC: laptop 1366x768 at 1x entering 32 → 61 fps (quality held 1.24); 2x 12 → 57; 4x 6 → 41; phone 4x 19 → 44; 1080p 4x village 32
  → 35; 1080p 1x 60 unchanged. Pixel diff of 42 bakes (every chunk whole and in halves): within the noise floor.
- Ruled out: sound (0.1%, a Chrome with `--autoplay-policy=no-user-gesture-required`), GC, readbacks, canvas memory (210-250 MB; Rootwater
  428), no GPU (Larchfall 7.8 fps, Area 1 10.3: everywhere).
- Left, look-changing, his call: villagers live (6.7% at 4x), house sides turning live (7%), back layers (7.5%, 11.3 screens of fill against
  Area 1's 5.4).

**Area 1, the train (Dec 13).** His: "how about the train, area 1, is it optimized too? that area is just so so so laggy". Files:
sidetrain.js, trainland.js, train.js (and film-perf.mjs's `CALLS`). On this PC it was already a steady 60 (40 s runs, the opening film,
running the cars); the cost shows on slow machines: 657 draws a frame (a third of a slow CPU's frame in draw calls and their
save/restore), 16.7 screens of pixels.

| Cause | Before | After |
|---|---|---|
| The town's chimney smoke: 4 puffs a chimney, each a save, scale, stamp, restore | 126 draws a frame | the four repeat every 1.25 s: one baked picture per 1/32 of that (`smokeRun`), 32 draws; exact |
| Their hill's firs (3 rows) and the forest floor's brush (4 bands): a tree a draw | ~190 draws | baked in runs of 12 slots in the land's own coordinates (`runAt`, `RUN`), cut to the trees' extent; the hill's runs follow its slope where it's straight (within 0.3 units), tree by tree at the knee and the tight middle of its bend; 18 run draws + ~50 single firs |
| The fog: a band and three rows of billows three deep | ~2.5 screens of pixels | painted at a third of the sharpness into `fogBuf`, laid on once (all soft gradients) |
| The light map's warm pass over the whole screen | 1 screen | only over its glows (`xs`, `band`; the rest is black, adds nothing); pixel-identical (max 0, checked with the margin shrunk to show the test bites) |
| The far range, ridges and gorge tiles drawn from their empty tops | 1.4 screens | from their first painted row (`topRow`) |

Draws 657 → 413 a frame, pixels 16.7 → 13.5 screens (1080p). 4x CPU 42 → 56 fps, the quality held at 1.1-1.4 instead of its floor
1.0; phone emulation at 4x 50 → 55 (both re-measured the same day on a Chrome and a server of their own: the first numbers, 26 → 31 and
"no change", were other sessions' load). No GPU 8.5-9 → 10.8-11.7, worst frame 300 → 183 ms (not re-measured). Look checked old against new at the same live moment
(`__NORUN` toggle, since removed): the smoke identical, the forest identical at 3x zoom bar 1-pixel edge softening from the baked runs.
Left: five full-screen passes (sky, veil, the multiply light map, vignette, the fog's one draw), ~60 small lights, the ~50 firs on curves,
the cars' 2.5D tops in strips (29 draws). Each is the look itself or a small share.

**Areas 2, 3 and 4 (Dec 13).** His: "now on area 2 3 and 4, do some checks there too, lets clean these up and optimize em hard, better,
cleaner". Every room and film measured, 4x CPU, each film end to end: about 60 fps throughout (War Room, vent, winery, tally room, the wall
blowing in, The Boss's fight, run-out, chase, ledge, standoff, raid, descent), 2-9 screens of pixels. So no steady cost to cut; only stalls:

| Cause | Before (4x CPU) | After |
|---|---|---|
| Every cached scene kept only at its exact sharpness (`=== k`), so a quality step down rebuilt it mid-film: cellar, stair (cellar.js `keep`), tally room, speakeasy (`speakPic`, `drawBodies`), war table, cable house, landing and its covers, descent | 211 / 116 / 129 ms in the vent, tally room, descent | kept while at least as sharp (`>= k`): nothing rebuilt |
| The winery's cellar and stair built at the vent's first frame, the tally room as you walk in | 100-250 ms | with the War Room, under the Loading mark |
| The chase's whole basement in its first frame | 446 ms | a piece each 300 ms over the run-out's held shot (`warmChase`), worst 170 |
| The standoff's list built as it shows, twice (its font landing) | 220 ms | `warmPaper`, font first, at the ledge's first wait |

Left: the arena built as the wall film hands to the fight (~50 ms, under the Loading mark). hoistfilm.js read `location` unguarded, so every
film test had crashed since Dec 10: guarded. `winery-run` still says "never ended", as it did before this pass.
