---
name: cutscene
description: Build or rework a Parcade cutscene (entrance, ending, intro, lift, any film with movie bars) to a professional, movie-like standard: smooth spring camera, real motion, light, atmosphere, the lens (grade, vignette, grain), then stills and a rating until it holds up. Use when Adrian runs /cutscene, or for any new film or film rework.
---

# /cutscene

Adrian's words (Dec 6, 2026, on Area 17's "Whiteout"):

> Go all in! Go crazy on designing this, enhance the animations, give me a good perfect one that players wouldn't forget. Add more
> textures on each one of them including the settings: animations, camera movements, camera cuts, shakes, effects like film grain,
> lighting, shading, and good texturing, plus vignette or any effects that will make this cutscene feel like a mastery. Just don't
> overdo it, make it look professional, that's the rule here, like a movie scene. Everything should be smooth, that's the main rule.
> I want it to be realistic looking, but still following our design and theme.

What to work on: the film named after `/cutscene`; with none, the one last worked on.

## 1. Read

- `docs/cutscenes.md`, all of it, last section ("Making it a movie") most of all. It holds the method this skill runs.
- `docs/story.md` ("Two chapters", the ledger) and the area's notes in `docs/campaign.md`: who does what and why.
- `docs/files.md` for the film's file, its dev URL and its test.
- The reference films: `rescue.js` (Area 17's old ending, shot kinds), `escape.js` (Whiteout: lens, steam, light, the tear, stills).

## 2. Pitch first, when it's new

A new film or a new idea for one: pitch 2-3 versions, each with its beats and why the logic holds ("why didn't he just shoot him?"),
rate them, build after Adrian picks (CLAUDE.md "Ask first"). A pass on a film he already chose needs no pitch.

## 3. Build

- One table of times (`S` / `T`), a goal per phase, one spring camera (`follower`). Every change smooth: no pops, no instant cuts.
- Bodies the room's light falls on in `back`, light-givers in `front` with `'lighter'` and a baked glow, the lens in `over`
  (filmfx.js `drawLens`, eased in with the bars).
- Atmosphere baked once and moved: banks painted tiny and scaled up, rows shaded as one piece, soft puffs with no bright core, one soft
  ramp to clear it (never stepped strips). But Adrian dislikes big smoke or steam filling a scene (Dec 6, he threw out "Whiteout"):
  to hide action use darkness, silhouettes and staging instead (docs/cutscenes.md "Darkness").
- Hit-stops (~130 ms) and speed ramps on impacts, handheld only in action, a knock on each shot.
- Cause before effect, and the story's logic on screen.
- A dev start and a freeze for stills (like escape.js `&esc=ms` and `&hold`).
- Keep CLAUDE.md's film rules: bars, Skip asks first, J skips the line, `cineNow`, subtitles above the bar, no `filter` or
  `shadowBlur`, no gradients per frame, about 8 screens of pixels a frame, every bake keyed on `q`.

## 4. Test, then stills

- `node --check` on every edited file and the film's stub-canvas run (`browser-tests/*-run.mjs`; write one if it has none).
- Page server on 8766, headless Chrome on 9333 (CLAUDE.md, Gotchas). Stills of every beat with `browser-tests/url-shot.mjs`
  (`DPR=1`, 1600x900, the film's held dev URL). Look at each whole, then crop every body and hand beat at 2-3x.
- Running `/cutscene` is him asking for these stills; the "no screenshots" rule doesn't apply to it. Still no playthroughs.

## 5. Rate and redo

Mark every flaw (where, what, why it looks wrong): pops or jumps between beats, things cut by the bars or the frame, hands hidden by
the big head, glows like suns, polka dots or scales or bands in an effect, ruled lines, anything that breaks the story's logic, anything
that isn't our flat painted style. Score 1 to 10 each: **story logic**, **camera**, **motion and bodies**, **atmosphere and effects**,
**light and lens**. The overall score is never more than half a point over the lowest. Fix the worst first, take the same stills, rate
again from nothing. Stop at 9 or after three or four rounds, and never round up.

## 6. Tell him

What to watch and where (the dev URL), the score, what was fixed, every flaw left (no sugarcoating), and what was judged from stills
only. Note his calls and yours in `docs/campaign.md`; update `docs/files.md`, CLAUDE.md's file table if a file is new, and add any new
technique or flaw to `docs/cutscenes.md` "Making it a movie" so the next film starts from it.
