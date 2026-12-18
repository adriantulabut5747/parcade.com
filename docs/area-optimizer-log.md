# Area optimizer: the log

What each speed pass found and did, area by area. The method, the checklist and where every area stands are in `docs/area-optimizer.md`.
Read an area's entry before running on it again. "4x" is the CPU slowed four times, standing in for a weak PC.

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
- Left, look-changing, his call: house sides turning live (7% of a frame at 4x).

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

**Area 1, the climb film (Dec 13), looked at, not fixed.** His: "the transition between the gameplay and cutscene before climbing the rope
on the rooftop stutters for almost 2 sec ... in the middle of climbing, it also stutters". Then: "forget it, its because of my cpu, 99%".
His CPU was full (two other sessions' test Chromes were running the game on about 2 of his 4 cores). But the film turns a busy moment into
a freeze by itself: climb.js `filmKit.setup` throws away the hotel's wall (up to 3900 px wide) and the sky on **any** change of quality,
and builds them again in that frame. In 6 traced runs, all 7 quality steps were followed by a frame of 0.7-1.1 s, with the old governor and
with today's. It's the first thing to fix in Area 1 (cause 1); drop.js has the same line.

**Area 7, Rootwater (Dec 15).** His: "rootwater is lagging, after i absorbed ken, its stuck there". Not a speed problem: the road camera
was NaN from its first frame, so kenrise.js `drawRiseRoad` threw every frame (about 50 a second) and nothing on the road drew right.
Cause: Rootwater's `leanLeft` is [x0, x1, at] (Nov 29); the Dec 14 commit taught art.js `roadCamera` a fourth number (`edge`, for Area
1's depot) and read it unconditionally, `(ll[1] - ll[3]) / view.w` = NaN, which `rootCam` then fed back into itself through `view.l`.
Fix: a missing edge uses the usual look ahead (art.js), the same easing as before Dec 14. Checked: BEFORE 100+ errors in 3 s and camera
null; AFTER 0 errors, camera at -70 (Ken's fight frame on you), a still shows the road open. Speed after the fix not measured: the PC
was 63% busy (other sessions). Left: the 2.4 s start build (under Loading) and short hitches in its first 4 s.


**Area 11, The Sunken Steps, and its hidden cave (Dec 18).** His: "/optimize area 11". It already kept its pictures and baked one at a time
ahead of you; the trouble was that each one took a whole long frame. Measured gliding along the road in one load (260-450 units a second by
stretch, then the whole road at 650 as a second pair), 4x CPU, BEFORE and AFTER in turn; the PC was 70-100% busy from other sessions, so trust the stalls more than the fps.

| Cause | Before (4x CPU) | After |
|---|---|---|
| `paintNow`: one pixel read back after every picture painted ahead, meant to hide a hitch (cause 20) | 60-340 ms a picture | gone, in Areas 1's drain, 13 and 14 too (shared) |
| Walls, roofs, pillars, the house, the cliff, floor faces, the temple: each painted in one frame (cause 12) | 60-150 ms each, about 50 on the road | in steps of 4 ms a frame; finished at once only if wanted early |
| The cave-in's camera closing in to 2.5x remade every picture in its frame, twice, as the floor shook (cause 8) | about 1 s of stalls in 2 s | painted that sharp on the walk up to it: none |
| A 4 Mpx backdrop painted at the start and at every quality step, never shown (cause 21) | 4-11 Mpx a step | only its size |
| The headwall and the smithy built as they came on screen (cause 2) | 83 and 71 ms | ahead |
| Everywhere: the GPU-reset canary reading a pixel once a second (cause 20) | up to 1.1 s just after a load, 50-126 ms in play | Safari only, the one browser that needs it |
| Everywhere: the home's news card turning every 8 s behind a fight | 65 ms | only on the home |

| 4x CPU | Stalls (long tasks) | fps | Quality held |
|---|---|---|---|
| Whole road | 4.1 s (52) → 0.06 s (1) | 45 → 57 | 1.0 → 1.12 and up |
| Caves | 1.5 s (20) → 0.07 s (1) | 51 → 58 | 1.40 → 1.75 |
| Drains | 1.9 s (25) → 0.14 s (2) | 50 → 57 | 1.0 → 1.75 |
| Hidden cave | 1.4 s (19) → 0.06 s (1) | 54 → 59 | 1.40 → 1.75 |
| The end and the cave-in | 2.1 s (22) → 0.25 s (1, the test's teleport) | 46 → 57 | 1.0 → 1.75 |
| Laptop 1366x768, caves | 0.7 s (9) → 0.06 s (1) | 53 → 58 | same |
| Phone, drains | 0.7 s (10) → none | 54 → 58 | 0.87 → 1.08 |
| No graphics card, caves (1x) | worst freeze 818 → 233 ms | 17 → 17 | floor |

The look: old against new drawn at the same moment at 16 spots, plus 4 walked up to so their pictures were painted in steps: at most 5
levels of 255, on 30 to 1,700 values of 4.7 million; old against old (the cave half) gives 2 on as many. One brick tone changed on purpose by a hair showed at
every drain spot (90,000 to 230,000 values). Recovery from a GPU reset without the canary: crashed the test Chrome's GPU in Area 11, the page
came back into it by itself. Left: a picture drawn from a sharper one than it needs on the last 800 units (as after any quality step);
five full-screen passes a frame (sky, two light maps, the wall, the vignette), each the look itself.

**Area 12, Harry's Fishery and its film (Dec 18).** His: "now do /optimize 12". The film and the fight ran at 60 in quiet stretches even at 4x;
the trouble was what one slow moment set off. BEFORE and AFTER in turn, twice for the quality step; PC 13-36% busy for those runs, more for some others.

| Cause | Before (4x CPU) | After |
|---|---|---|
| **In every area:** each quality step, down and up, painted the whole arena again in that frame, here five full canvases (cause 1, client.js `applyQuality`) | 307-341 ms, then often a second step | kept while as sharp: nothing built |
| The drowned basin's light net and bed painted as you go under (cause 2) | 125 ms on the plunge | under the Loading mark (`warmDeep`, `warmFisheryOver`) |
| The shaft's walls built again at a quality step (cause 1) | 74 ms even at 1x | kept (`>= q`) |
| The light map: up to four new canvases a frame while the camera zooms (cause 9) | new each frame | only grow (fishery.js `room`) |
| **In every area:** a step back up threw away sprites still as sharp as it asked (heroes.js `setSpriteScale`) | all rebuilt | only the less sharp |

| 4x CPU | Before | After |
|---|---|---|
| Fight, one quality step | worst frame 317, 333 ms; 7-8 big canvases | 100, 100 ms; none |
| Film start on a 1366x768 laptop, 16 s | 6 slow frames, worst 117 ms | none |
| Film, first 45 s | worst 125 ms | nothing over 63 ms after the start |

The look: the arena, then 40 frames of a camera zooming and drifting with the water in and out, old against new: at most 6 levels of 255.
Broken on purpose (the kept canvas used at its full size): 51 off on 2.3 million values. The same forced step on nine other stops: no
errors, the same picture. The page comes back from a GPU reset by itself. Left: after a step down the arena is drawn from a sharper picture
than it needs. Opened straight at an ask (`&at=`), the first prompt takes 110-170 ms: its font isn't loaded yet; from the menus it is.
hitch.mjs `DROP=1` used to change the window's shape (1500x844), which always repaints an arena; it's 1600x900 now, a real step.
