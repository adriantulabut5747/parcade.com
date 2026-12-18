# Area optimizer

The playbook for making an area run smoothly **without changing how it looks**. Adrian points at an area; the session runs the checklist
below from top to bottom and ends with the report. What was done where, with numbers: `docs/area-optimizer-log.md`.

## How Adrian asks for it

`/optimize area 7` is enough. These make it faster, because they skip the search:

> /optimize area 7. It freezes when I jump off the third cliff. On my PC / a friend's laptop / my phone.

- **Where**: the spot or the moment (a jump, a film starting, a door).
- **What kind**: a *freeze* (it stops, then goes on) or *slow all the time*. They have different causes.
- **Which device**: PC, laptop, phone. Laptops and phones break on things a PC hides.

More: `/optimize areas 6 to 10` (the sweep first, then worst first), `/optimize area 7, report only` (no edits).

His standing brief, from every run so far: optimize a lot, the quality stays as it is, unnoticeable fixes first, find the real culprit and
check it twice or three times, then a report that ranks the causes. Anything that would change the look is listed for him, never done.

## The checklist

Copy this into the session's task list and tick it off.

**A. Before measuring (2 minutes)**
- [ ] Read the area's row in "Where every area stands" below, its entry in the log, its rows in `docs/files.md`.
- [ ] `node browser-tests/lab.mjs cpu`. **Over 40% busy: stop.** Say what's using it (usually other sessions' test Chromes: 9333, 9334,
      9351, 9361) and ask. A busy PC invents lag and hides it. Never close another session's Chrome.
- [ ] `node browser-tests/lab.mjs up`: frozen BEFORE (8771) and AFTER (8772) copies, and a Chrome of your own (9345).

**B. Find it (10 minutes)**
- [ ] Read the code first: run the searches in "Find it by reading". Most causes show without measuring.
- [ ] Freezes: `hitch.mjs` on every part of the area, at 1x and 4x, and once with `DROP=1`.
- [ ] Slow all the time: `film-perf.mjs` at 4x with `NOPX=1`; then `WHO=1` (pixels) and `WHO=1 CALLS=1` (draws).
- [ ] The same on a laptop screen (`W=1366 H=768` in hitch.mjs) and `PHONE=1`. Larchfall was 60 fps at 1080p and 20 on a laptop.
- [ ] Look at one `SHOT=`: did the stop really open? A start screen measures beautifully.
- [ ] Write the suspects down, worst first, each with its number. Check the top one a second way before believing it.

**C. Fix it, unnoticeable fixes first**
- [ ] For each suspect, the recipe in "Causes and fixes". Smallest change that works; the shared helper, not a copy per file.
- [ ] `node browser-tests/lab.mjs after <your files>` and measure BEFORE against AFTER, in pairs, twice.
- [ ] **No measured gain: take the fix out.** (The villagers' warm-up, Dec 13: sounded right, changed nothing.)

**D. Prove the look is the same**
- [ ] Old and new drawn at the same moment, pixel by pixel ("Proving the look"). Look at whatever differs at 3x.
- [ ] Prove the test can fail: break the fix on purpose once and see it caught.

**E. Finish**
- [ ] `node --input-type=module --check < file` on each edited file, then the film tests `docs/files.md` names for them.
- [ ] No probe, switch or temporary export left: grep for `TEMP`, `__`, `_orig_tmp`.
- [ ] Docs: the log (a table: cause, before, after), the area's row below, `docs/files.md`, a dated note in `docs/campaign.md` (his ask, my
      calls, "mine, unseen").
- [ ] `node browser-tests/lab.mjs down`. It ends only what it started.
- [ ] The report ("The report" below). Don't commit unless asked.

## Find it by reading

Run these on the area's files before measuring. They found most of what Areas 1-5 had.

| Search for | It means |
|---|---|
| `=== k`, `=== px`, `!== q`, `key !== sig` next to a kept picture | cause 1: rebuilt when quality steps down |
| `getTransform().a` in a key, not rounded | cause 11: rebuilt every frame while the zoom eases |
| `if (!pics)` / `??= bake` inside `frame()` or `draw...()` | causes 2 and 17: built in the frame it first shows |
| `c.width !== w` on a canvas sized to the view | cause 9: remade every frame of a zoom |
| `save` ... `scale` ... `stamp` ... `restore` in a loop over many things | cause 13: too many small draws |
| `drawImage(..., view.w, view.h)` | causes 14-16: a full screen of pixels; is most of it empty or covered? |
| `createRadialGradient`, `filter`, `shadowBlur` in a per-frame path | bake it |
| `getImageData` on a canvas that's drawn every frame | it can leave the GPU for good: read a copy |
| `getImageData` anywhere in play, even one pixel, even once | cause 20: the page stops until the graphics card has caught up |

## Causes and fixes

The numbers are used in code comments and the log: add at the end, don't renumber. Freezes first (most complaints), then steady cost.

### Freezes: one long frame

| # | Cause | Fix | Done in |
|---|---|---|---|
| 1 | **A quality step throws the pictures away.** client.js `watchSpeed` lowers the quality on slow frames; a cache kept only at its exact sharpness rebuilds, which is slow, which lowers it again | Keep anything **at least as sharp** (`have.k >= k`), draw it scaled. Use cellar.js `keep(bake)`. Whatever maps a picture's pixels must use the sharpness it was baked at | cellar, tally, speakeasy, cable house, landing, descent, Larchfall, killpit, heroes.js sprites; every arena and road backdrop (client.js `rebakeArena`, Dec 18); Harry's shaft |
| 2 | **A big picture built in the frame it first shows** (ground tiles, chunks, props) | Build ahead, off screen, the way you walk, a few ms a frame | larchfall.js `bakeNext`, mossart.js `bakeNext`, mosslife.js `warmProps` |
| 3 | **One build step longer than a frame** | Split it by x (`sliced`), or cause 12's way (exact, better) | larchfall.js |
| 4 | **Slow leaves inside a build**: the same noise asked again, one `fill()` per dot, things off the canvas | `memo`, one path per colour, skip what can't reach the canvas | larchground.js, slabs.js |
| 8 | **A film's push-in raises the sharpness** and rebuilds mid-move | Build ahead at the closest shot's sharpness | huntart.js `warm` |
| 9 | **A scratch canvas sized to the view** is remade every frame of a zoom | Only grow it; draw from its corner | huntart.js |
| 10 | **Web Audio nodes made per sound** (a convolver: 10-17 ms) | One shared, made at the start | audio.js `hallIn` |
| 11 | **A key that creeps.** The road's zoom eases by slivers for hundreds of frames, so a key read from it never matches: everything rebuilt every frame. A sharpness cap hides it on a big screen | Round the key (0.05 or 0.25). Test 1366x768 | larchfall.js `drawLarchWorld` |
| 12 | **A build step far over budget at 4x** | Make the painter a generator that yields between its parts: same strokes, same order, so exact. mossart.js `stepFor` runs one for 4 ms, `finish` runs the rest at once | larchground.js `landBackSteps`, slabs.js `slabsSteps`, sunkart.js `baked` / `stepJob` |
| 17 | **A handover builds the next scene in its first frame** (film to film, film to play) | Build it earlier, where nobody can tell: under the Loading mark, in black, a piece every 300 ms over a held shot, or while the film waits on you | chase.js `warmChase`, warroom.js (Area 2's rooms) |
| 18 | **Built twice**: once before its font lands, again after | `document.fonts.load(...)` first, then build | scene.js `warmPaper` |
| 20 | **Reading a pixel back** to have a picture "painted now", or to check something. It waits for everything the card has queued: 60-340 ms a picture at 4x | Don't: the browser paints a canvas at the end of the frame that drew it. Where a read is the only way (Safari's GPU canary), only in that browser | mossart.js (`paintNow`, gone Dec 18), client.js canary |
| 21 | **A picture painted that never shows** (a road's old backdrop under art that draws its own) | Return only its size | art.js `bakeRoad`, Area 11 |

### Slow all the time: every frame costs too much

| # | Cause | Fix | Done in |
|---|---|---|---|
| 5 | **Too many pixels** (screens a frame: under 8 is fine, over 12 is heavy; `WHO=1`) | Causes 14-16. Don't drop layers: that changes the look | |
| 7 | **CPU per frame.** 3-5 ms is fine; a few hundred small draws isn't | Cause 13 | |
| 13 | **Hundreds of small draws** (trees, puffs, brush). Each costs a save, scale, draw, restore | Bake runs of them as one picture **in the land's own coordinates**, cut to their exact extent (a loose box costs more pixels than it saves). Anything that loops: one picture per step of the loop | sidetrain.js `runAt`, trainland.js `smokeRun` |
| 14 | **Soft layers piled up** (fog, smoke, glow) | Paint at a third of the sharpness into a small canvas, lay it on once. Only if it's all soft gradients | sidetrain.js `drawFog` |
| 15 | **A full-screen pass that's mostly empty** (an additive light map: black adds nothing) | Draw only where there's something; leave a margin for its blur | train.js `drawLight` |
| 16 | **Painting what can't be seen**: the empty sky over a ridge, a far layer behind a solid near one, people off screen | Draw from the first painted row to where it's covered. Keep a 4 px slice at the near layer's tile seams, or a pale line shows | larchfall.js `rowsOf`, train.js `topRow`, client.js `heroFrame` |
| 19 | **A still layer repainted every frame** (sky, sun) | Keep it as one screen picture, keyed on the camera | larchfall.js `skyPic` |

6. Caches dropped behind you are rebuilt when you double back: bake-ahead covers most of it; report it.

### The rules under all of them

- **The build has to land somewhere.** Best first: never (keep it) > under Loading > in black > over a still, held shot > spread a few ms a
  frame while you walk > in the frame it shows.
- **Exact first.** Keeping, rounding, reordering and slicing change no pixel. Reach for "looks the same" only after those.
- A fix in the shared helper beats the same fix in ten files.

## Better ideas, not built yet

Best value first. Each would end a whole class of lag instead of one case. Ask Adrian before the ones marked *his call*.

1. **One `keep()` for the whole game.** Move cellar.js `keep` to paint.js and use it in every file in the suspects list below: cause 1
   gone everywhere in one pass. Low risk, about 20 one-line edits. **Do this first.**
2. **The governor waits for a good moment.** In a film, hold a quality step until black, a cut or the next part; never step within 2 s of a
   start (the start's own building reads as a slow PC). In client.js `watchSpeed`/`applyQuality`. It would have hidden the climb's freeze.
3. **One warm-up queue.** client.js runs `warm.push(generator)` jobs a few ms a frame when frames are cheap, in place of each area's own
   `bakeNext`, `warmChase`, `warmProps`. Films declare what the next one needs.
4. **A regression sweep.** `hitch.mjs` over every stop, the worst freeze of each saved as a baseline, run before he publishes.
5. **Lower quality floor on a PC** (now 1.0): the only thing left for a machine with no graphics card. Blurrier. *His call.*
6. **Building on a worker thread** (OffscreenCanvas): no freeze at all from building. Large; the painters use fonts and shared caches. Only
   if 1-3 aren't enough.

## Tools

```
node browser-tests/lab.mjs up | after a.js b.js | cpu | down
node browser-tests/hitch.mjs "campaign=1&vent=1" 20000 4             freezes, and the function behind each
BASE=8771 PORT=9345 NOPX=1 node browser-tests/film-perf.mjs "campaign=1&train=2900" 10000 4      frame rate (BASE=8772 for AFTER)
```

- Any area without a dev link: `EVAL='__arena.startStop(6,0)'` with `"campaign=1"` (the area's number **less 1**, then its part).
- Along a road: `TP=x,y HOLD=d`, then back the other way with `HOLD=a`. Check it moved (`end at`).
- `hitch.mjs`: read the *long tasks* (the page's own code blocking, with its functions) and the *bakes* (big canvases, and who made
  them). **A slow frame with neither isn't the game's code.** `DROP=1` forces a quality step: anything built right after is cause 1.
- `film-perf.mjs`: `NOPX=1` for honest frame times; `WHO=1` pixels by line; `CALLS=1` with it, draws by line; it ends with the quality and
  `slow frames at: ms@s`. Compare fps and quality together: a run can hold 60 by going blurry.
- `bake-profile.mjs`: which painter inside a build is slow. `stop-sweep.mjs`: a stop from its very first frame, the Loading mark with it.
- `NOGPU=1 node browser-tests/lab.mjs up`: software drawing, the worst laptop there is. It shows pixel cost (causes 5, 14-16).

## Proving the look

1. Put the old file beside the new one in the AFTER copy under another name, or add a temporary switch that picks the old path.
2. In one page, draw the same thing both ways with the same arguments (the same `now`), and compare `getImageData`.
3. Old against old first: that's the noise floor. Then old against new. Up to a few dozen pixels off by under 8 levels is noise.
4. Compare inside the real view only: a whole baked run also draws its off-screen trees.
5. What differences have meant: a pale vertical line, a tile seam; a band, a source rectangle on a fraction of a pixel (cut on whole rows);
   a regular dotted line, a loop that starts from the piece's own edge; thin edges everywhere, a picture resampled once more (fine).

## Where every area stands

Suspects come from a code search on Dec 13 for causes 1 and 9. They're **candidates, not confirmed**: check with `hitch.mjs ... DROP=1`.

| Area | State | Known or suspected |
|---|---|---|
| 1 The Drop | Train done Dec 13 (4x 42 → 56 fps). **Climb film open** | **Confirmed:** climb.js:445 drops the hotel wall and sky on any quality change, a 0.7-1.1 s freeze each time. Same line: drop.js:3264, 2943, 3297. Suspects: sewer.js:1573, olddrain.js:462; scratch: climb.js:4100, drop.js:1804, 3213. The depot road and Juno's fight sank to the lowest quality at 4x (Dec 11) |
| 2 The Grand Hotel | Done Dec 13, about 60 fps at 4x | Not measured: the winery's rope and cart. Scratch: vent.js:844 |
| 3 The Boss | Done Dec 13, 60 fps at 4x | The arena is built as the wall film hands over (about 50 ms, under Loading) |
| 4 The Cable House | Done Dec 13, about 60 fps at 4x | Not measured: most of the chase as played |
| 5 Larchfall | Done Dec 5, 9 and 13 (laptop entering 32 → 61 fps) | House sides turn live, 7% at 4x: look-changing, his call |
| 6 Ken | Not run. Draws through `drawLarchWorld`, so it has Larchfall's fix | Scratch: kenrise.js:1780 |
| 7 Rootwater | Dec 15: the stuck start fixed (a NaN camera, not speed). Speed not measured (PC busy) | A 2.4 s build under Loading, then hitches of 0.1-0.7 s in its first 4 s (`warmRootPit`, kenrise.js `roadBake` x10). Holds the most canvas memory seen (428 MB). Scratch: cliffs.js:267 |
| 8 The Kill Pit | Not run as a fight | Its road pictures are kept sharper (Dec 5) |
| 9 Out of the Pit | Done Dec 5 | 12.7 screens of pixels a frame: try causes 14-16 |
| 10 Bourbon | Not run | Scratch: mosshall.js:506 |
| 11 The Sunken Steps | Done Dec 18, 57-59 fps at 4x, its hidden cave too | With no graphics card 17 fps (pixels: 6.5-8 screens a frame, five of them full-screen passes). Not measured: Bourbon's hall's own first build, under Loading |
| 12 Rods | Done Dec 18, film and fight: no freeze at 4x past 100 ms, quality steps free | With no graphics card not measured. A window resize still paints the arena again (0.3 s at 4x), as it must |
| 13 The Hunt | The cage's start done Dec 9 | clockart.js:44, station.js:66, freight.js:25, garage.js:47 (the same line four times) |
| 14 The Drowned Way | Not run; got Area 11's shared fix Dec 18 (its first seconds at 4x: 883 → 330 ms of stalls) | Scratch: drownway.js:1651. Its backdrop is painted and never shown (cause 21), as are Areas 1's drain, 5, 7 and 9 |
| 15 Shade | Not run | shroud.js:1197; scratch: shroud.js:1225, 1323 |
| 16 Mechanic Cave | Not run | Scratch: homeart.js:4043, 4694, homefall.js:302, 439 |
| 17 William | Not run | Scratch: entrance.js:1205 |
| 18 The Search | Not run. **Most suspects** | storeroom.js:91, 1490, driveroom.js:779-780, driveroad.js:79, ductrun.js:660, sortart.js:690, hangart.js:1033 |
| 19 Mech William | Not run | longbay.js:638, hoistfilm.js:743, mech.js:1512; scratch: longbay.js:2426, mech.js:86, hoistfilm.js:2221, 2407 |
| 20 on | Not run | Nothing flagged by the search; not read |

Line numbers drift: search for the line, don't trust the number. Update this table at the end of every run.

## Mistakes already made, so you don't

- **Measured on a busy PC.** The War Room "ran at 39 fps"; alone it ran at 60. The train's gain read as nothing on a phone; it was real.
  Adrian's own two-second stutters came with his CPU at 99%, part of it test Chromes. Check the CPU first, every time.
- **Used the shared Chrome or `http.server`.** Other sessions drive 9333/9334, and `http.server` refuses connections past 5, so the page
  reloads itself mid-run. `lab.mjs` avoids both.
- **Measured the start screen.** "No errors, 60 fps", and the stop had never opened. Take a `SHOT`.
- **Optimized what wasn't slow.** "Villagers are drawn live" was wrong: they were stamped already. Read the code before naming a culprit.
- **Made it worse while fixing it.** Baked runs with loose boxes painted more pixels than the trees they replaced. Re-measure both pixels
  and draws after every fix.
- **Fixed a path the game doesn't use.** Larchfall's road draws with `dawn = true`; the first version cropped the other branch.
- **Trusted one run.** Pairs, twice, BEFORE and AFTER in turn.
- `Network.setCacheDisabled` does nothing without `Network.enable`: you measure the old files.
- The test save must carry a current version (`v: 12` or later) or the road won't open.
- A clip needs `save`/`restore`, which resets fill and stroke: check the next painter doesn't rely on leftovers.
- `node --check` misses broken modules: use `node --input-type=module --check < file`.
- The governor counts frames up to 600 ms since Dec 13 (a 5 fps PC used to never step down), so quality steps sooner than in old notes.

## The report

Plain words, worst first, short:
1. What made it lag: each cause, where, how bad, what was done.
2. One table, before and after: worst freeze, fps at 4x, the quality held, laptop and phone.
3. What wasn't changed, and what would change the look (his call).
4. How the look was checked.
5. Where he should walk and what to watch for.
6. What wasn't measured, and whether the PC was quiet.
