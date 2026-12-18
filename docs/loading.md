# The fake loading screen

Adrian, Dec 10 (named by him). Every area, now and to come.

## Why

A stop builds its pictures (bakes) lazily on its first frames: the Rise from the road, rock shoulders, cliffs, light maps, sprites. On a PC
that is 1-2 s (Area 7 the worst, about 2.2 s). The page can't paint while a frame is building, so before this:

- the last screen sat frozen (Ken's end panel stuck with "Next area" pressed), and
- a road's first frames drew from the arena's default camera before your body existed (Area 7 showed the mountain's stone face under the
  lifted Rise for a split second).

## What it does (client.js, "The fake loading screen")

1. `startStop` calls `startLoading()` first, for every stop, every way in (a panel's Next, a film's end, a door's black, a retry, the
   map, dev links). From a menu or the map the canvas is cleared to black; from play or a film it keeps the last picture.
2. A small gold "Loading" box shows bottom right (`#loading-mark`, tape.css: black, gold Sora, the area tag's box).
3. The frame loop (`holdForLoad`) draws nothing for two frames, so the mark and the closed panel paint over the held picture. On a road it
   also holds until you're in (`me`, 1.5 s at most), as road cameras need you.
4. Then it draws: the slow building frames happen under the mark.
5. The mark goes after four smooth frames (under 40 ms), 6 s at most.

The held picture is whatever the canvas last showed; a caller that dissolves (`keepFrame`, `handoff`) still dissolves from it after.

## Rules for new areas and films

- Start every stop through `startStop`: never draw a new area some other way, or it skips the hold.
- A road camera must not need you to place its first frame wrong: it holds until you're in, but past 1.5 s it draws whatever the camera
  says. A new camera with no body should sit on the road's start (`run.road.start`, as `rootCam` does), never the arena's default.
- Bake big pictures on first draw or under the hold, never per frame (CLAUDE.md "Keeping it fast"); the mark covers the first draw only.
- Don't add another loading screen, spinner or panel of your own: this is the one. Its look follows Tale of the Tape (black, gray, gold).
- Don't hide the mark early by hand: it goes by itself when frames are smooth.

## Credit

Adrian: the problem, the pick (hold the last picture with a small mark, not a full black screen, so Area 6 into 7 stays seamless),
everywhere, the name. Mine: the mark's look and word, the two-frame hold, waiting for you on roads, four smooth frames, the caps.

## Dec 10, later (Adrian: "a black screen, no loading screen, the music comes late, about 2 s")

Measured (headless, from the Lobby): Emman's stop built for 1.7 s inside `startStop` before the page could paint at all, so the mark never
showed; Rootwater sat on 'wait' while the road waited for you, the hold only covered 'play', so the frame baked the world (2.1 s) before the
song was even picked (2.4 s in).

- `startStopSoon(i, part)`: the menu buttons (the Lobby's Fight/Run, every Area end's Next) shut the panel or the Lobby, raise the mark,
  let it paint, then call `startStop`. `startStop` stays synchronous for every other caller (they use the new `run` straight after).
- The road's hold covers 'wait' too, so the song starts before the first heavy frame.
- Songs book 3 s ahead while loading (audio.js `musicAhead`), 0.5 s after, so a 2 s frame can't leave a gap.

After: the mark at once, Rootwater's song 0.56 s after the click, Emman's fight on screen at 0.24 s. Mine, unseen by him.

## Dec 11 (Adrian's screenshot: "a black screen with the 2 buttons top right, no indicator")

The screen was the stage's own colour (#0c0b09): the canvas empty, on 'play'. A fight draws nothing until its room's first snapshot brings the
map (`arena` null), and those empty frames were fast enough to count as the four smooth ones, so the mark went; then the map's first frame
built for 1-6 s on the empty canvas. Now a fight with no map holds the mark (`empty` in the frame loop, `holdForLoad(now, gap, empty)`)
and raises it if nothing had. Films that wait on black for the sound (`audioReady`, ten films) wait 1.5 s after the unlock at most.
Measured: every start of Areas 1-10 from the Lobby, no empty or black frame without the mark. Mine, unseen by him.

Later Dec 11: the screenshot matched a page whose game never started too (#hud is only hidden by a screen name, and the body's is empty
until client.js runs). Seen live: other sessions mid-edit (trail.js threw at load) and the page server restarting (every request refused).
Now "Loading" shows from the first paint (index.html: `#loading-mark` starts shown); client.js's last lines set `booted` and hide it unless
a stop is building; a script that fails to load or throws before then reloads the page (twice, `sessionStorage` 'parcade-boot'), then the
mark says "Couldn't load. Refresh the page." Tested with trail.js blocked. Mine, unseen.

## Dec 12 (Adrian: "the title shows on the black screen, it should show after")

`showAreaTitle` while the mark is up only keeps the title (`loading.title`); `holdForLoad` shows it the moment the mark goes, for its full
time. His call; the build mine, unseen by him.

## Dec 15 (Adrian: "the loading box blocks the area tag")

The bottom-right tag ("Area N · place") is hidden while `#loading-mark` shows (ink.css, `body:has(...)`), and shows when loading is done. Under it, his ask: the difficulty (Easy ... Legend), smaller and dim gold (`data-diff`, `#area-tag::after`). His calls; the build mine, unseen by him.

## Dec 17 (Adrian: "the icons on the top right should be hidden too")

`#hud-right` (bag, fullscreen, menu, ping) is hidden with the area tag while `#loading-mark` shows (ink.css, same `body:has(...)` rule). His call; the build mine, unseen by him.

## Dec 17, later: the loading card (Adrian's pick B, "Five Hearts", of four in https://claude.ai/artifact/QJib12RB4dd57AbVEkJa9r)

A start from a menu or the map (the canvas was going black: `startLoading`'s `cold`) shows `#loading-card` (index.html, ink.css) instead of black and the mark: "AREA N · PLACE · DIFFICULTY" (read off `#area-tag` on the first held frame), PARCADE in Tourney italic cream, a gold rule that draws, five red hearts that pop in one by one, a tip from `LOSS_TIPS` at the foot. Only transform and opacity animate, so it keeps moving while a build holds the page. It stays 1 s at least and fades in 0.3 s (`dropCard`); the area title waits for it. Area to area keeps the held picture and the small mark (his Dec 10 call). Going back to the map or home mid-load hides it; the GPU-reset reload's "Tap to continue" uses the mark, not the card. His pick; the build, the tips reused and the 1 s floor mine, unseen by him.
