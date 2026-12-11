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
