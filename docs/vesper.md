# Vesper, the Moth Queen (the event, Dec 14)

The first event boss. She sits under the shop in the Lobby: a card on a computer, an Event chip on a phone. Solo only: you and her,
five lives each, any of the five campaign levels, as many tries as you like. Approved design: the solo version of the design doc
(Dec 13-14, rated 7.5/10 before the build). Every number below is mine and unplayed unless it says otherwise.

## Files

| File | What |
| --- | --- |
| `site/vesper.js` | Her rules and her room. `vesperKit` (her moves, her lives, the lanterns, the light bridges, the moths, the candle), `createVesperFight` (the room, like campaign.js `createFight`), `EVENT_STOP` (her lines, for the talk), `FIXED_BRIDGES` (the switch), `songOf`. |
| `site/rosewindow.js` | The arena: the cathedral roof over a sleeping city. `bakeRoseWindow` (art.js through `setArenaBake`), `drawRoseSky` (behind the bake: sky per life, moon and eclipse, the city whose windows light as lanterns break), `drawRoseLive` (darkness per life, lanterns, light bridges, the chapel candle), `drawRoseOver` (her death scene, the gust, the lure, the candle column, moths, ash, her health bar), `paintEventCard` (the Lobby card's picture). |
| `site/vesperart.js` | Her body: baked sprites (gown, ruff, veil, eyes, circlet, wings), `drawVesper` (fly, down, rising, gone, falling), `drawVesperDeath` (the spiral into the well). |
| `site/sim.js` | Map 21 `'The Rose Window'` (`event: true`, never a PvP card or host pick), her body twice the size (`p.vq`), hits on her through `vesperHurt`, rounds on lanterns and moths through `vesperPop`. |
| `site/fx.js` | `vesperTrigger`: her effects and sounds (`vq*` fx). `MAP_LOOK` for her map. |
| `site/audio.js` | `vesper1` to `vesper5`: one waltz over her five lives, music box to organ. Unheard. |
| `site/art.js` | `THEMES[ROSE_WINDOW]`, `BAKES` hook. |
| `site/client.js` | `startEvent`, `onEventCamp`, `eventEnd`, `eventBack`; her drawing hooks; `bossName` (an event foe isn't a hero). |
| `site/trail.js`, `index.html`, `ink.css` | The Lobby card, the phone chip and her panel (`#vesper-event`): pick a level, Fight. The level is kept in `parcade-event-diff`. |

## The fight

- **Her lives:** Dusk, Twilight, Nightfall, Midnight, Eclipse. Each new life is a banner and the next song.
- **Lanterns:** three (left gargoyle, right gargoyle, the hood stone), 3 rounds each. While any is lit she flies and takes a quarter of a
  hit. All three out: she comes down and takes full hits for a few seconds, then rises and they relight.
- **Lure:** a pull toward her you can walk out of; a dash breaks it.
- **Light bridges:** lit glass between the floors, solid while lit, flickering before they go; from her third life one may be a trap.
- **Wing gust:** a warned band of wind across a row; dash through it.
- **Moth swarm (life 3 on):** moths that come for you; one round each.
- **Candle fall (her last life):** the ledges go dark to outlines, a warned column of light, then a burst.
- **Her fall:** her last life gone, she spirals into the crossing well and the chapel candle goes out. Then the end card.
- **Levels:** the campaign's five (`DIFFICULTIES`): Easy, Medium, Hard, Extreme, Legend (keys `easy` … `extreme`). Her health and how
  fast she moves follow the level.
- **Your hero:** the campaign body with your own K and L gear from your loadout (Change gear on her end card opens it).

## The switch

`FIXED_BRIDGES` in vesper.js, or `&fixed=1` on the page: her light bridges are replaced by one fixed stone bridge, for if Adrian says
platforms may never move or vanish (CLAUDE.md's rule). Everything else plays the same.

## Dev

- `?campaign=1&win=1`: any fight, hers included, won at once (her fall and end card).
- `?campaign=1&fixed=1`: the fixed bridges.
- `node sim-test.mjs` has her checks (the block "Vesper, the Moth Queen").

## The look (repainted Dec 14)

The user said the first build looked bad, so her and the whole arena were repainted to match the other arenas (Ken's Rise, the Kill Pit). Rules and geometry are unchanged.

- **Vesper** (`vesperart.js`): chibi like the heroes (big round head, `sniper.js`'s head shape), an ink outline round every part (art.js's `outlineCanvas` way), a dark gown with gold trim, a pale veil and hair, gold eyes, feathered antennae, big cream moth wings with eye spots and long tails. Her wing beat no longer squashes the wings flat. Down, her wings fold up behind her. `drawVesperStill` draws her for cards.
- **Sky** (`rosewindow.js`): painted per life. Dusk is a gold sunset with lit cumulus and rays, Twilight deep blue with an amber band, Nightfall a moonlit navy, Midnight darker, Eclipse a gold ring round the moon. Far hills behind the city.
- **City:** rows of houses with clay roofs, trees, a clock tower, warm haze. It darkens by life; broken lanterns still wake its windows.
- **Cathedral:** warm sandstone laid stone by stone (`masonry` from larchfall.js), copper roofs gone green, stained glass lancets and rose window lit from inside, ivy, moss, gargoyles, pinnacles with gold finials, a gold moth on the gable. An ink line round the whole bake.
- **Platforms:** flagstone tops with a bright lip, big dressed stones on the front, moss hanging off, an ink line.
- **Lanterns:** brass. **Light bridges:** a cream slab with a gold edge and a gold scalloped trim under it.
- **Night:** a navy tint by life instead of the old black cover and heavy vignette, so the stone stays readable. The eclipse keeps gold outlines on the ledges.
- **Health:** a small bar over her head (her life's name, a gold bar, five life pips, a gold frame while a lantern shields her). The old bar at the top was hidden under the player plates.
- **Lobby card** (`paintEventCard`): the sunset, the facade and rose window, her in front.
- **End card:** her on a dusk stage (`bosscard.js` `VESPER_CARD`, stage `rose` in ink.css); down with her wings folded when you win.

## Rewards (not built: for a later session)

Five cosmetics, one per level. Each is earned once. A win gives that level's and every lower level's.

| Level | Medal | Cosmetic |
| --- | --- | --- |
| Easy | Bronze | Moth pin |
| Medium | Silver | Candle trail |
| Hard | Jade | Queen's veil |
| Extreme | Gold | Ash cape |
| Legend | Crimson | Moth wings |

So a win on Legend gives all five. Nothing is saved for a win yet; the end card says only Victory. To build: a `save.event` record of
the best level beaten, the five items in the wardrobe, and a line on the end card for what was new.

## Open questions

- Adrian: may light bridges move and vanish? If not, turn the switch on.
- Her health and lantern rounds need a playtest (Medium should be about five minutes; the bot test takes about four).
- All art, words and songs are unseen and unheard.
- The level names: the user said "Legend"; the repo's fifth level is labelled Legend, key `extreme`.
