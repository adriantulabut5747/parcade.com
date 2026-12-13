---
name: optimize
description: Make a Parcade area run smoothly without changing its look - find what freezes or slows it, fix it, prove the picture is the same, report it. Use when Adrian runs /optimize, or points at an area and says it lags, stutters, freezes or should be optimized.
---

# /optimize

Adrian names an area ("/optimize area 7"), maybe the spot, the kind of lag and the device.

1. Read `docs/area-optimizer.md` in full: it's the whole method. Read that area's entry in `docs/area-optimizer-log.md`.
2. Copy its checklist (A to E) into the task list and work it top to bottom. Don't skip A: a busy PC gives false numbers.
3. Start from the area's row in "Where every area stands": the suspects are already listed.
4. Fix what changes nothing on screen. List what would change the look; don't do it.
5. Finish with the log, the area's row, and the report.

Several areas: sweep them all with `hitch.mjs` first, then take the worst first. "Report only": stop after B.
No area named: take "Better ideas, not built yet", number 1, and say so before starting.
