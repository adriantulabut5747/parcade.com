# Vesper, the Moth Queen (the event, Dec 14)

The first event boss. She sits under the shop in the Lobby: a card on a computer, an Event chip on a phone. Solo only: you and her,
five lives each, any of the five campaign levels, as many tries as you like. Approved design: the solo version of the design doc
(Dec 13-14, rated 7.5/10 before the build). Every number below is mine and unplayed unless it says otherwise.

## Files

| File | What |
| --- | --- |
| `site/vesper.js` | Her rules and her room. `vesperKit` (her moves, her lives, the lanterns, the light bridges, the moths, the candle), `createVesperFight` (the room, like campaign.js `createFight`), `EVENT_STOP` (her lines, for the talk), `FIXED_BRIDGES` (the switch), `songOf`. |
| `site/roseruin.js` | The arena's standing pieces, baked once (Dec 15 rebuild): ruined nave walls (eaves), piers (gargoyle ledges), timber scaffold (sills), the broken arch and its keystone (hood), framing towers, the hazed west front with the rose window, props and the night light map. |
| `site/rosewindow.js` | The arena: the ruined cathedral over a sleeping city. `bakeRoseWindow` (calls roseruin.js) (art.js through `setArenaBake`), `drawRoseSky` (behind the bake: sky per life, moon and eclipse, the city whose windows light as lanterns break), `drawRoseLive` (darkness per life, lanterns, light bridges, the chapel candle), `drawRoseOver` (her death scene, the gust, the lure, the candle column, moths, ash, her health bar), `paintEventCard` (the Lobby card's picture). |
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
