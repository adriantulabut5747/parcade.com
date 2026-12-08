# Area 20's entrance: "The Tea's Hot" (built Nov 15, `site/tea.js`)

Adrian picked pitch B and approved its lines on Nov 15, and added a teaser: Mae has Dusk and the Illusionist (the next two bosses, The
Academy) at her table under the cherry, and they leave before you get there. Nobody has seen it yet.

## Part 1: when Area 20 starts (~74 s, `createTeaOpen`)

Plays over the frozen walk (room phase `climb`), K asks before a skip; a rematch skips it and goes straight to the walk.

1. **The run.** Out of black, Kalpe comes down out of the double jump he left Area 19 on (runoff.js's `JUMP2`) and runs the walk you're
   about to take: the boulder, the last ledge, over the cut bridge, the stair head, the cleft. Tracking shot.
2. **The fall.** He lands on the court and his knees go; the lantern beside him rocks. Low at his knee, then a pull back and up: Mae's
   table, the Illusionist kneeling across from her riffling a deck, Dusk standing. All three turned to him.
3. **The talk.** Mae "You told me to run." / Kalpe "You didn't." / Dusk "Number One says fall back. Both of you." / Mae "Not from here." /
   Illusionist "He's close, then." / Kalpe "Close enough." (he walks round to her side and kneels) / Mae "This one is ours. Go." / Dusk
   "If he walks off this mountain, he's ours." / Illusionist "Then he comes to the Academy." (the deck snaps shut).
4. **Dusk goes** (redone Nov 15, Adrian disliked the ink wave). She turns away, draws the brush off her back and paints one stroke in the
   air; the ink writes itself on, up past her head and down to the stones; the stroke parts like a door onto the dark; her glasses catch
   the light; she steps in, and her lenses are the last of her in the dark; it shuts and the ink runs down into the stones. A stain stays.
5. **The Illusionist goes.** He stands and bows; there are three of him; two go up in smoke; the last flicks a card into the cherry's trunk
   (insert: quivering in the bark) and bursts into cards. He was never there.
6. **Alone.** She binds his arm with red thread, turns the spare cup over and pours it. Kalpe "For him?" / Mae "He walked a long way." That's the
   last line (Adrian, Nov 15: the Parker lines are cut). The camera climbs the trunk through the blossom into the sun, into white.
7. **The rig.** Hard cut to you standing idle on the long bridge (Adrian, Nov 15: no kneel, so play starts without a cut). One of his
   cards comes down on the wind and lands at your boots; the camera pulls out to the walk's own framing and the bars go. You play the walk; they sit at their tea ahead of you.

## Part 2: when you land on the stair head (~40 s, `teaEntrance`; rematch ~5 s)

1. From behind them: you across the court; they get up.
2. Inserts: the card in the bark; the ink in the stones. You "Who was here?" / Mae "Friends. They had somewhere to be." / Kalpe "You'll
   meet them." / You "Mae. Kalpe." (on him; he doesn't move).
3. (Adrian, Nov 15: her pistol, not the umbrella.) She walks out toward you, draws her pistol and aims up past you at the paper lantern
   on the hall's left eave (vow.js `LANTERNS[0]`); time slows as she aims, the round crawls to it, a hit-stop and a flash as it bursts.
   The fire takes there (`lightVow(LIT)`, 0.85, which lights `FIRES[1]` where the lantern hung; the fight's burn never goes under it).
   Her umbrella stays against the cherry all through Part 2.
4. You "Your own hall." / Mae "We married here. No one else gets it." / Kalpe "He keeps what he wins. Not this." / You "Who does?"
   Nobody answers.
5. The draw: his blade, her pistol up level at you, petals blown off; the card ("Mae & Kalpe"); a long pull out. Face-off: Mae "Kalpe." /
   Kalpe "I know." Then the fight. The table, cups and pot, the card and the stain stay in the fight (`setVowTea`).

## How it's built

- `site/tea.js`: both halves, one timing table each (`times` throws on a repeated name). Everyone is drawn shape by shape (kneeling is
  `seat`: shins folded under, the body sat down and clipped at the hips), hands capped at `ARM` (no stretched arms), and props are put
  where the hands are (Mae's cup, the pot, the pour). Story time slows over the aim and the shot (`warp`).
- `site/vow.js`: the props (`drawTea`, `drawAndon`, baked at 4x so close-ups stay sharp), `lightVow`, `setVowTea`.
- The film look: a baked dawn grade and vignette (cool on the rig), grain on a computer, the sun's streak, halo and ghosts, light rays
  turning through the canopy, out-of-focus petals in front of the lens in close-ups, the fire's light flickering on the hall's side.
  No gradients made per frame, no `filter` or `shadowBlur`.
- `site/client.js`: Part 1 is the stop's entrance from `startStop` (it holds the keys while it plays, then hands over the walk and the
  area banner); the room doesn't get `go` during the walk, so landing stops in `intro`, and Part 2 plus the face-off (`by: 'also'` is
  Kalpe) play then.
- Sounds in audio.js (`riffle`, `cardflick`, `cardburst`, `cup`, `pour`, `inkrise`, `inkcrash`, `whoomph`, `paperburn`), song `vow`.
- Run `node browser-tests/tea-run.mjs` after edits.

## Whose calls

Adrian's: pitch B, its lines with his two fixes (no "two names left on the page", no "our home was the bridge"), Dusk and the Illusionist
meeting Mae and leaving before you arrive, the reason (Number One's order, refused), the card in the trunk, the hints ("That's true.",
"He keeps what he wins"), "Kalpe." / "I know."

Mine, unconfirmed: every shot, timing and position, the table and props, Kalpe running your walk, Dusk standing, the ink wave, the copies
and the card burst, the card at your boots on the rig, the umbrella against the tree, the eave lantern she shoots, every effect
and sound, the song `vow`, the fight's spots moved to 506 / 556 so they face you.
