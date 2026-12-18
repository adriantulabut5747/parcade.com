// Lantern Row's people, one of each (Dec 11, Adrian: "enhance all persons there, all unique to each other, no same faces, no cheap
// personality or looks, everyone detailed, their own clothes, what fits best to them, bags on some, nets on some"). Every look is one
// person: their skin, hair and its colour, face marks, build, manner (resting face, stoop, cocked head), robe and its weave, jacket,
// sleeve cord, obi, wraps, and what they carry on them (gear) and in hand (item). folk.js draws the fields; heroes.js `townsfolk` looks
// a cast id up here before FOLK. town.js gives each spot on the road its own id (`VENDOR`, `KEEPER`, `POOLS`), never the same one twice.
// short + legs: a robe tucked to mid thigh over leggings (the working men).
// The names are for the docs only, never shown. Every person, look and item here is mine, unseen.
import { inked, INK, GOLD, TAU } from './sniper.js';

// Skin and hair, a few each.
const S = { pale: '#f6d8bc', fair: '#f0c8a0', warm: '#e4b48a', tan: '#d29e72', brown: '#b8845a', deep: '#94623e' };
const H = { black: '#1c1916', dark: '#2e2219', brown: '#4a3424', chest: '#6b4628', rust: '#7a3a22', grey: '#8a857c', silver: '#c4c0b8', white: '#ebe7de' };

export const CAST = {
  // ----- The ones who talk, at their shop fronts (campaign.js TOWN_ROAD.vendors) -----
  // Gen, the noodle cook: broad, sweating, a towel round his head, grey stubble, heavy brows, sleeves tied back.
  gen: { item: 'noodle', robe: ['#e6dfcc', '#a69c84'], sash: '#3c3a36', apron: '#2e3440', apronL: true, hair: 'hachi', band: '#f2ece0', hc: H.grey, beard: 'stub', brow: 'thick', lines: true, tasuki: '#b8402e', skin: S.warm, w: 1.1, face: 'focus' },
  // Saba, the fishmonger: stocky, a checked kerchief, a black moustache, a long rubbered apron and a knife pouch.
  saba: { item: 'fish', robe: ['#4b5d6e', '#2a3542'], sash: '#c9a25e', apron: '#5a4a34', apronL: true, hair: 'hood', hood: '#2f4766', hoodPat: 'check', hoodPc: '#d8d0bc', beard: 'moust', skin: S.tan, w: 1.12, h: 0.96, wrap: '#d8d0bc', gear: ['pouch'], pouchC: '#3a2a1e' },
  // Taro, Gen's errand boy: wild hair, freckles, a bell on his sash, waving you over.
  taro: { short: true, item: 'kid', robe: ['#e27c36', '#8a4216'], sash: '#e6dfcc', pat: 'kasuri', pc: '#f2d2a8', hair: 'wild', hc: H.dark, freck: true, blush: true, small: true, gear: ['bell'] },
  // Ume, the old lantern painter: small and stooped, white bun, wire glasses, a leaf print, paint on her apron.
  ume: { item: 'lantern', robe: ['#6e5a3e', '#3e3122'], sash: '#d8c08a', pat: 'leaf', pc: '#a8925e', hair: 'bun', hc: H.white, glasses: true, lines: true, apron: '#d8ccb0', lean: 0.12, h: 0.9, skin: S.fair, gear: ['pouch'], pouchC: '#3d5d86' },
  // Momo, the sweets seller: young and bright, dots on pink, a flower in her pinned hair, a big bow, the apron to the hem.
  momo: { item: 'sweets', robe: ['#d8687e', '#7a2c3c'], sash: '#f2e6c6', pat: 'dots', pc: '#f6e2e0', hair: 'pin', hc: H.brown, blush: true, apron: '#f6f0e4', apronL: true, bow: 'big', gear: ['flower'], flowerC: '#f6e2a0', tilt: 0.08 },
  // Lady Kiku, the teahouse's mistress: tall and still, waves in gold on wine, a mole, a wide bow, a fan in her obi.
  kiku: { item: 'tea', robe: ['#5c3a32', '#331d18'], sash: '#d8b860', pat: 'wave', pc: '#a0784a', long: true, hair: 'pin', hc: H.black, mole: true, bow: 'big', obiCord: '#c4442e', h: 1.05, lean: -0.03, skin: S.pale, gear: ['fan'] },
  // Jun, the lantern maker's son: lanky and eager, short brown hair, sleeves tied up, his paints in a satchel.
  jun: { item: 'lantern', robe: ['#c49a48', '#7a5a22'], sash: '#3a5c4a', hair: 'side', hc: H.chest, tasuki: '#3a5c4a', h: 1.06, w: 0.92, brow: 'soft', gear: ['satchel'], bagC: '#6a4a2e', tilt: -0.06 },
  // Daisuke, the sword polisher: cold, a topknot, a goatee, a scar across his cheek, a dark jacket.
  daisuke: { item: 'blade', robe: ['#34312e', '#161513'], sash: '#c9a25e', coat: ['#46423c', '#26231f'], coatTrim: '#8a7a5a', hair: 'knot', hc: H.black, beard: 'goatee', brow: 'thick', scar: true, face: 'cold', w: 1.04, skin: S.tan, gear: ['pouch'], pouchC: '#26231f' },
  // Hana, the bathhouse keeper: brisk, a white towel tied over her head, blue stripes, keys at her sash.
  hana: { item: 'bath', robe: ['#e0dccc', '#a49e8a'], sash: '#2f4766', pat: 'stripe', pc: '#3d5d86', hair: 'hood', hood: '#f2ece0', tasuki: '#2f4766', skin: S.warm, lines: true, face: 'focus', gear: ['keys'] },

  // ----- The stall keepers -----
  // Goro, the skewer man: huge, bald, a full black beard, a towel round his head, the grill's smoke on him.
  goro: { item: 'griller', robe: ['#5a4a3a', '#2e241a'], sash: '#c9a25e', apron: '#2a2a2e', hair: 'hachi', band: '#c4442e', hc: H.black, beard: 'full', brow: 'thick', tasuki: '#f2ece0', w: 1.16, h: 1.02, skin: S.brown, face: 'focus' },
  // Aki, the goldfish keeper: dreamy, a swept fringe, waves on sky blue, a towel on his shoulder, a gourd.
  aki: { item: 'scoop', robe: ['#5a9ad0', '#2a5a86'], sash: '#e6dfcc', pat: 'wave', pc: '#a8d0ec', hair: 'side', hc: H.dark, w: 0.94, tilt: 0.1, gear: ['towel', 'gourd'] },
  // Natsu, the fruit seller: round and warm, a greying bun, rosy cheeks, checks on green, her purse at her sash.
  natsu: { item: 'fruit', robe: ['#6a7a56', '#3a4630'], sash: '#e6dfcc', pat: 'check', pc: '#a8b88a', hair: 'bun', hc: H.grey, blush: true, lines: true, apron: '#efe6cc', apronL: true, w: 1.12, h: 0.93, skin: S.warm, gear: ['pouch'] },
  // Old Sae, the fortune teller: eyes shut, a dark red kerchief, beads round her neck.
  sae: { item: 'fortune', robe: ['#c45a72', '#6e2a3a'], sash: '#d8b860', long: true, hair: 'hood', hood: '#5a1e24', lines: true, face: 'shut', lean: 0.08, h: 0.92, skin: S.tan, gear: ['beads'] },
  // Ryo, the mask seller: sly, a winking eye, a ponytail, stubble, ikat on black, a satchel of masks.
  ryo: { item: 'masker', robe: ['#34312e', '#161513'], sash: '#a8643e', pat: 'kasuri', pc: '#8a8478', hair: 'tail', hc: H.dark, rib: '#a8643e', beard: 'stub', face: 'wink', tilt: -0.1, gear: ['satchel'], bagC: '#4a3424' },
  // Kei, Natsu's son: a teenager, cropped hair, freckles, a basket of fruit on his back.
  kei: { short: true, legs: '#3a3020', item: 'fruit', robe: ['#5a7a46', '#33482a'], sash: '#c4442e', hair: 'crop', hc: H.brown, freck: true, h: 0.95, skin: S.tan, gear: ['basket'], got: 'fruit' },

  // ----- By the festival tent and in the garden -----
  // Mai: a little girl with a sweet, twin tails tied in red, flowers on saffron.
  mai: { item: 'kid3', robe: ['#ebb53c', '#8e6414'], sash: '#c4442e', pat: 'flower', pc: '#f6e6b8', hair: 'twin', hc: H.black, rib: '#c4442e', blush: true, small: true, bow: '#c4442e' },
  // Lady Shizu, a visitor of rank: upright, long black hair down her back and a flower in it, gold waves on red, a long gold bow.
  shizu: { item: 'lady', robe: ['#bc4430', '#6a1e14'], sash: '#ebb53c', pat: 'wave', pc: '#e6a04a', long: true, hair: 'long', hc: H.black, bow: 'big', obiCord: '#2f4766', lean: -0.04, h: 1.03, skin: S.pale, gear: ['flower'], flowerC: '#f2ece0' },
  // Yoko, a young mother: tired, head to one side, her baby asleep on her back, a plain teal robe, her purse.
  yoko: { item: 'mother', robe: ['#2e8a82', '#14484a'], sash: '#f2c4cc', long: true, hair: 'bun', hc: H.brown, brow: 'soft', lean: 0.07, tilt: 0.08, skin: S.warm, gear: ['pouch'], pouchC: '#a8643e' },
  // Sota: a boy with a paper windmill, cropped hair, a plaster scar on his cheek, checks on blue.
  sota: { item: 'kid2', robe: ['#3a74c4', '#1a3a6a'], sash: '#ebb53c', pat: 'check', pc: '#8ab0e0', hair: 'crop', hc: H.black, scar: true, small: true, skin: S.tan, gear: ['bell'] },

  // ----- The market crowd -----
  // Tetsu, the rice porter: big and dark, a towel round his brow, ikat on indigo, leg wraps.
  tetsu: { short: true, legs: '#1e2a44', item: 'porter', robe: ['#3a5c9c', '#1a2c58'], sash: '#f2e6c6', pat: 'kasuri', pc: '#c8d4ec', hair: 'hachi', band: '#e6dfcc', hc: H.black, wrap: '#e6dfcc', skin: S.deep, w: 1.08, h: 1.04, face: 'focus', brow: 'thick' },
  // Grandpa Ishi: bent double, bald with a white fringe, a long white beard, grey brows, his pipe in his sash.
  ishi: { item: 'elder', robe: ['#5e584b', '#2e2a24'], sash: '#c9a25e', long: true, hair: 'bald', hc: H.white, beard: 'long', brow: 'grey', lines: true, lean: 0.2, h: 0.9, skin: S.fair, gear: ['pipe'] },
  // Fuku, the street sweeper: hunched and tough, a faded kerchief, plain stripes.
  fuku: { item: 'sweeper', robe: ['#6e6658', '#3a352c'], sash: '#2e2a26', pat: 'stripe', pc: '#8a8272', hair: 'hood', hood: '#7a6a4a', lines: true, lean: 0.12, h: 0.92, skin: S.brown, face: 'focus' },
  // Uncle Hiro: tipsy, red-cheeked, stubbled, grey curls all over, his head lolling.
  hiro: { item: 'drunk', robe: ['#c87034', '#6e3412'], sash: '#2e2a26', hair: 'wild', hc: H.silver, beard: 'stub', blush: true, face: 'shut', tilt: 0.14, lean: -0.05, w: 1.06, skin: S.warm },
  // Mr Abe, off to the baths: neat, glasses, a topknot, an indigo-striped bath robe, a towel on his shoulder.
  abe: { item: 'guest', robe: ['#e8e4d8', '#a8a490'], sash: '#2f4766', pat: 'stripe', pc: '#2f4766', long: true, hair: 'knot', hc: H.grey, glasses: true, beard: 'moust', bc: H.grey, skin: S.pale, gear: ['towel'], towelC: '#c8d4ec' },
  // Rin, out shopping: neat bun and pin, leaves on moss green, her basket of greens on her arm.
  rin: { item: 'basket', got: 'leek', robe: ['#6a8a5a', '#3a5030'], sash: '#e6dfcc', pat: 'leaf', pc: '#a8c08a', long: true, hair: 'pin', hc: H.dark, apron: '#e6dcc4', skin: S.fair, gear: ['charm'] },
  // Kazuo, the letter writer: thin, grey swept hair, glasses, a brush and paper, his scrolls on his back.
  kazuo: { item: 'brush', robe: ['#3a5040', '#1e2c22'], sash: '#c9a25e', long: true, hair: 'side', hc: H.silver, glasses: true, brow: 'grey', lean: 0.08, w: 0.92, h: 1.03, skin: S.fair, gear: ['scroll', 'pouch'], pouchC: '#3a2a1e' },
  // Bun, the lamplighter: a bamboo hat, a lantern on a pole, oil in his satchel, a drooping moustache.
  bun: { item: 'pole', robe: ['#7a5a3a', '#4a3420'], sash: '#c4442e', hair: 'kasa', hat: '#c8aa6a', hc: H.dark, beard: 'moust', wrap: '#c8b48a', skin: S.tan, gear: ['satchel'], bagC: '#3a2a1e' },
  // Mr Oda, the cloth merchant: stout and pleased with himself, a black crested jacket over gold, his abacus.
  oda: { item: 'abacus', robe: ['#c49a48', '#7a5a22'], sash: '#2e2a26', coat: ['#26231f', '#100e0c'], coatTrim: '#c9a25e', crest: true, coatTie: '#f2ece0', hair: 'crop', hc: H.silver, beard: 'moust', bc: H.silver, w: 1.18, h: 0.97, lean: -0.05, skin: S.pale, face: 'focus', gear: ['pouch', 'fan'], pouchC: '#c9a25e' },
  // Nao, with her songbird: long hair down her back, flowers on sky blue, rosy cheeks.
  nao: { item: 'cage', robe: ['#8ab8d8', '#4a7a9a'], sash: '#f2ece0', pat: 'flower', pc: '#f2ece0', long: true, hair: 'long', hc: H.chest, blush: true, bow: true, tilt: 0.06, skin: S.pale },
  // Old Masa, the street flute player: a bamboo hat, a grey goatee, his things in a bundle.
  masa: { item: 'flute', robe: ['#2f3e56', '#18202e'], sash: '#8a7a5a', long: true, hair: 'kasa', hat: '#a8905a', hc: H.grey, beard: 'goatee', bc: H.silver, lines: true, skin: S.brown, gear: ['bundle'], bundleC: '#5a3a22' },
  // Hina: a little girl with a stitched ball, twin tails, red dots.
  hina: { item: 'ball', robe: ['#c84a3a', '#7a2218'], sash: '#f2e6c6', pat: 'dots', pc: '#f6e2c8', hair: 'twin', hc: H.brown, rib: '#f2e6c6', blush: true, small: true, skin: S.warm },
  // Isamu, the courier: wiry, a red headband, sleeves tied back, letters in his satchel and a scroll case.
  isamu: { short: true, legs: '#2a3a52', item: 'none', robe: ['#7aa0c0', '#46708e'], sash: '#c4442e', hair: 'hachi', band: '#c4442e', hc: H.black, tasuki: '#c4442e', wrap: '#e6dfcc', lean: 0.08, w: 0.93, h: 1.03, face: 'focus', skin: S.tan, gear: ['satchel', 'scroll'] },

  // ----- Along the canals -----
  // Old Taki, the canal fisher: straw hat, grey stubble, his net rolled on his back.
  taki: { item: 'fisher', robe: ['#4b5d6e', '#2a3542'], sash: '#6b5a3e', hair: 'straw', hc: H.grey, beard: 'stub', lines: true, wrap: '#8a7a5a', skin: S.brown, lean: 0.06, face: 'shut', gear: ['net'] },
  // Shin, the net mender: dark and broad, a towel at his brow, a hand net on a pole, a net over his back.
  shin: { short: true, legs: '#1e3030', item: 'netH', robe: ['#2e5a5a', '#163434'], sash: '#c8b078', pat: 'kasuri', pc: '#8ab0a8', hair: 'hachi', band: '#8a7a5a', hc: H.black, beard: 'stub', skin: S.deep, w: 1.06, wrap: '#c8b078', gear: ['net'] },
  // Mrs Ebi, the boatman's wife: sharp-eyed, a blue kerchief, checks on brown, smoking her long pipe.
  ebi: { item: 'pipe', robe: ['#7a5a42', '#46321f'], sash: '#2f4766', pat: 'check', pc: '#a8865e', long: true, hair: 'hood', hood: '#3d5d86', lines: true, apron: '#5a4a34', face: 'focus', skin: S.tan },
  // Kana, the washer girl: a ponytail, sleeves tied back, a basket of washing on her back.
  kana: { item: 'none', robe: ['#d8c8a0', '#a08e64'], sash: '#4a6a3a', hair: 'tail', hc: H.chest, rib: '#4a6a3a', tasuki: '#4a6a3a', freck: true, skin: S.warm, gear: ['basket'], got: 'cloth' },
  // Granny Tome: small and bent, white bun, a red parasol over her.
  tome: { item: 'parasol', paraC: '#b8402e', robe: ['#6a5e50', '#3a332a'], sash: '#a8643e', pat: 'kasuri', pc: '#8a7e6e', long: true, hair: 'bun', hc: H.white, lines: true, lean: 0.16, h: 0.88, skin: S.fair },
  // Masaru, the woodcarrier: firewood on his back, a towel round his brow, stubble, wraps.
  masaru: { short: true, legs: '#3a3428', item: 'none', robe: ['#6a5a3a', '#3e3422'], sash: '#c8b078', hair: 'hachi', band: '#c8b078', hc: H.dark, beard: 'stub', wrap: '#a89870', skin: S.brown, w: 1.05, lean: 0.1, face: 'focus', gear: ['wood'] },
  // Kota: a boy with a hand net, a little straw hat, freckles.
  kota: { short: true, item: 'netH', robe: ['#5a8a5a', '#2e5030'], sash: '#e6dfcc', hair: 'straw', hc: H.dark, freck: true, small: true, skin: S.tan },
  // Emi, the painter: a braid, ochre robe, her sketchbook, paints in a satchel.
  emi: { item: 'book', bookC: '#3a5c4a', robe: ['#c8904a', '#7a5226'], sash: '#2f4766', hair: 'braid', hc: H.rust, rib: '#2f4766', brow: 'soft', skin: S.pale, gear: ['satchel'], bagC: '#2f4766' },

  // ----- Inn Row -----
  // Mr Sato, the innkeeper: beaming, a crested jacket, a grey moustache, his ledger.
  sato: { item: 'book', bookC: '#2e2a26', robe: ['#b8a07a', '#7a6646'], sash: '#5a1e14', coat: ['#5a1e14', '#320f0a'], coatTrim: '#c9a25e', crest: true, hair: 'crop', hc: H.grey, beard: 'moust', bc: H.grey, w: 1.1, skin: S.warm, gear: ['keys'] },
  // Mr Ueda, the kimono house's head clerk (Dec 12): thin, grey at the temples, a fine stripe, the house's indigo apron, his abacus.
  // Not in the crowd: he sits at his desk inside the shop (gofuku.js).
  banto: { item: 'abacus', robe: ['#6a665c', '#3a3832'], pat: 'stripe', pc: '#4a4840', sash: '#2a2622', apron: '#2c4270', apronL: true, hair: 'crop', hc: H.dark, w: 0.94, h: 1.02, skin: S.fair, face: 'focus' },
  // Fumi, the inn's maid: a chestnut bun, freckles, sleeves tied back, a tray of tea, dots on sage, the apron to the hem.
  fumi: { item: 'tray', robe: ['#8aa088', '#506a52'], sash: '#c4442e', pat: 'dots', pc: '#d8e4d0', hair: 'bun', hc: H.chest, freck: true, tasuki: '#c4442e', apron: '#f6f0e4', apronL: true, bow: true, skin: S.fair, tilt: 0.05 },
  // Kuro, a wandering swordsman: tall and cold, a deep hat, a dark jacket, stubble, the sword through his sash.
  kuro: { item: 'none', robe: ['#3a3e44', '#1c1e22'], sash: '#5a4a34', coat: ['#2a2622', '#141210'], coatLen: 11, hair: 'kasa', hat: '#7a6a4a', hc: H.black, beard: 'stub', face: 'cold', h: 1.07, wrap: '#5a4a34', skin: S.tan, gear: ['katana', 'gourd'] },
  // Brother Ichi, a pilgrim: shaven, white robe, a ringed staff, beads, his bundle and a bamboo hat.
  ichi: { item: 'monk', robe: ['#e8e2d2', '#aca490'], sash: '#5a4a34', long: true, hair: 'kasa', hat: '#c8b078', hc: H.grey, wrap: '#e8e2d2', lines: true, face: 'shut', skin: S.brown, gear: ['beads', 'bundle'], bundleC: '#e8e2d2' },
  // Jiro, the gambler: wild hair, a scar, a crooked grin's wink, his long pipe, dice in his pouch.
  jiro: { item: 'pipe', robe: ['#8a3a2a', '#4a1a12'], sash: '#e6dfcc', pat: 'check', pc: '#c46a52', hair: 'wild', hc: H.dark, beard: 'stub', scar: true, face: 'wink', tilt: -0.12, lean: -0.04, skin: S.warm, gear: ['pouch'], pouchC: '#2e2a26' },
  // Sayo, the inn's lute player: eyes shut as she plays, a flower in her ponytail, waves on teal, a big bow.
  sayo: { item: 'musician', robe: ['#2e6a6a', '#143838'], sash: '#e6c87a', pat: 'wave', pc: '#6aa0a0', long: true, hair: 'tail', hc: H.black, rib: '#e6c87a', bow: 'big', face: 'shut', tilt: 0.1, skin: S.pale, gear: ['flower'], flowerC: '#f2ece0' },
  // Mrs Hara, an old guest: glasses, a grey bun, an ikat bath robe, a towel and bucket.
  hara: { item: 'guest', robe: ['#e8e4d8', '#a8a490'], sash: '#a8643e', pat: 'kasuri', pc: '#3d5d86', long: true, hair: 'bun', hc: H.silver, glasses: true, lines: true, lean: 0.1, h: 0.92, skin: S.fair },
  // Masu, the inn's cook: huge and bald, heavy brows, a sack of rice on his shoulder.
  masu: { item: 'sack', robe: ['#e6dfcc', '#a69c84'], sash: '#5a4a34', apron: '#3a3430', hair: 'bald', hc: H.dark, beard: 'stub', brow: 'thick', w: 1.18, h: 1.02, skin: S.tan, face: 'focus', tasuki: '#5a4a34' },
  // Yuki: a boy flying a kite, cropped hair, a green robe.
  yuki: { item: 'kite', robe: ['#4a8a5a', '#24502e'], sash: '#ebb53c', hair: 'crop', hc: H.chest, small: true, blush: true, skin: S.warm, gear: ['bell'] },
  // Mrs Ota, travelling: a checked kerchief, her bundle on her back, a plain blue robe.
  ota: { item: 'none', robe: ['#4a6a8a', '#2a4058'], sash: '#c9a25e', long: true, hair: 'hood', hood: '#8a6a3a', hoodPat: 'check', hoodPc: '#c8b078', wrap: '#e6dfcc', face: 'worried', skin: S.tan, gear: ['bundle'], bundleC: '#7a3328' },
  // ----- The festival night (Dec 16, festart.js; every look mine, unseen) -----
  // Tora, the gallery's keeper: lean and sharp, a striped cap of a towel, a pencil behind his ear, an apron with a coin pouch.
  tora: { item: 'none', robe: ['#c4442e', '#7a2416'], sash: '#f2e6c6', pat: 'stripe', pc: '#f2e6c6', hair: 'hood', hood: '#f2ece0', hoodPat: 'check', hoodPc: '#c4442e', apron: '#2e3440', brow: 'soft', face: 'cold', skin: S.tan, w: 0.92, h: 1.04, gear: ['pouch'], pouchC: '#6a4a2e' },
};

// Who stands where (town.js life): each id once. The vendors by their k (the second of a kind takes the next), the stall keepers by
// stall, the four by the tent and in the garden, then each district's crowd in turn.
export const VENDOR = { noodle: ['gen'], fish: ['saba'], kid: ['taro'], lantern: ['ume', 'jun'], sweets: ['momo'], tea: ['kiku'], blade: ['daisuke'], bath: ['hana'] };
export const KEEPER = { griller: ['goro'], scoop: ['aki'], fruit: ['natsu', 'kei'], fortune: ['sae'], masker: ['ryo'], shooter: ['tora'] };
export const TENT = ['mai', 'shizu', 'yoko', 'sota'];
export const POOLS = {
  market: ['tetsu', 'ishi', 'rin', 'hiro', 'kazuo', 'oda', 'nao', 'fuku', 'bun', 'hina', 'masa', 'abe', 'isamu'],
  canal: ['taki', 'tome', 'shin', 'kota', 'ebi', 'masaru', 'kana', 'emi'],
  inn: ['sato', 'kuro', 'fumi', 'jiro', 'sayo', 'yuki', 'hara', 'ichi', 'masu', 'ota'],
};
export const isKid = (id) => !!CAST[id]?.small;

// The new things in hand (folk.js HANDS has where the hands go). Facing right, feet at 0; the near hand about (8, -17).
export const TOWN_ITEMS = new Set(['parasol', 'cage', 'book', 'pipe', 'tray', 'basket', 'abacus', 'pole', 'flute', 'ball', 'netH', 'sack', 'kite', 'brush', 'none']);
const stick = (g, c, w, ...p) => {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [col, ww] of [[INK, w + 1.4], [c, w]]) {
    g.strokeStyle = col;
    g.lineWidth = ww;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
    g.stroke();
  }
};
const ell = (g, c, x, y, a, b, r = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, a, b, r, 0, TAU);
  g.fill();
};

export function townItem(g, k, fr, look) {
  const up = fr ? -1.5 : 0;
  if (k === 'parasol') {
    // An oiled-paper parasol open over the shoulder, its ribs showing through.
    const tip = [-5, -63];
    stick(g, '#8a6a44', 1.1, 9.5, -16, tip[0], tip[1]);
    g.save();
    g.translate(tip[0], tip[1]);
    g.rotate(Math.atan2(-16 - tip[1], 9.5 - tip[0]) - Math.PI / 2);
    const c = look.paraC ?? '#b8402e';
    inked(g, c, () => {
      g.moveTo(-21, 7);
      g.quadraticCurveTo(-14, -6, 0, -7);
      g.quadraticCurveTo(14, -6, 21, 7);
      for (let i = 5; i >= -5; i--) g.quadraticCurveTo(i * 4.2 + 2.1, 9.5, i * 4.2 - 0.0, 7);
      g.closePath();
    }, 1.3);
    g.strokeStyle = 'rgba(40,10,6,.4)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (let i = -5; i <= 5; i++) {
      g.moveTo(0, -6);
      g.lineTo(i * 4.2, 7.5);
    }
    g.stroke();
    ell(g, 'rgba(255,230,200,.22)', -6, -2, 8, 2.4, -0.25);
    g.strokeStyle = 'rgba(242,236,224,.8)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-16, 2);
    g.quadraticCurveTo(0, -3.5, 16, 2);
    g.stroke();
    inked(g, INK, () => g.arc(0, -7, 1.2, 0, TAU), 0.5);
    g.restore();
  } else if (k === 'cage') {
    // A songbird in a bamboo cage, hung from the hand.
    g.strokeStyle = '#6a4a2e';
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(10, -18);
    g.lineTo(10, -15);
    g.stroke();
    inked(g, 'rgba(242,226,180,.18)', () => {
      g.moveTo(4, -3);
      g.lineTo(4, -10);
      g.quadraticCurveTo(10, -18, 16, -10);
      g.lineTo(16, -3);
      g.closePath();
    }, 1.1);
    ell(g, '#f2c43a', 10.5, -7 + up * 0.4, 2.4, 1.8);
    inked(g, '#f2c43a', () => g.arc(12, -9 + up * 0.4, 1.4, 0, TAU), 0.5);
    g.fillStyle = '#e07a2a';
    g.fillRect(13.2, -9.2 + up * 0.4, 1.2, 0.6);
    g.fillStyle = INK;
    g.fillRect(12.2, -9.6 + up * 0.4, 0.5, 0.5);
    g.strokeStyle = '#7a5634';
    g.lineWidth = 0.55;
    g.beginPath();
    for (const x of [6, 8, 10, 12, 14]) {
      g.moveTo(x, -3);
      g.lineTo(x, -10 - (1 - Math.abs(x - 10) / 6) * 4.5);
    }
    g.stroke();
    inked(g, '#7a5634', () => g.roundRect(3.4, -3.4, 13.2, 2.2, 0.8), 0.8);
    inked(g, '#7a5634', () => g.roundRect(4, -10.6, 12, 1.2, 0.5), 0.6);
  } else if (k === 'book') {
    // An open book between the hands.
    inked(g, look.bookC ?? '#7a3328', () => {
      g.moveTo(1, -24);
      g.lineTo(6.5, -22.5);
      g.lineTo(12.5, -25);
      g.lineTo(12.5, -22.8);
      g.lineTo(6.5, -20.4);
      g.lineTo(1, -22);
      g.closePath();
    }, 1);
    inked(g, '#f2ead6', () => {
      g.moveTo(1.4, -25.4);
      g.quadraticCurveTo(4, -26.6, 6.5, -24.2);
      g.quadraticCurveTo(9, -27, 12, -26.4);
      g.lineTo(12, -24.6);
      g.quadraticCurveTo(9, -25, 6.5, -22.6);
      g.quadraticCurveTo(4, -24.8, 1.4, -23.6);
      g.closePath();
    }, 0.8);
    g.strokeStyle = 'rgba(40,30,20,.45)';
    g.lineWidth = 0.4;
    g.beginPath();
    for (const d of [0, 0.7]) {
      g.moveTo(2.4, -24.6 + d);
      g.lineTo(5.6, -24 + d);
      g.moveTo(7.6, -24.6 + d);
      g.lineTo(11, -25.4 + d);
    }
    g.stroke();
  } else if (k === 'pipe') {
    // A long thin pipe to the mouth, a thread of smoke off its brass bowl.
    stick(g, '#3a2418', 0.8, 5, -34.5, 17.5, -28);
    inked(g, '#c9a25e', () => g.roundRect(16.6, -30.2, 2.4, 2.2, 0.5), 0.6);
    inked(g, '#c9a25e', () => g.roundRect(4.2, -35.4, 2, 1.6, 0.4), 0.5);
    g.strokeStyle = 'rgba(232,228,218,.55)';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(17.8, -31);
    g.bezierCurveTo(16 + up, -35, 20 - up, -38, 18, -42);
    g.stroke();
  } else if (k === 'tray') {
    // A lacquer tray: a pot and two cups.
    inked(g, '#5a1e14', () => g.roundRect(-3, -23.4, 18, 2.2, 0.8), 1);
    g.fillStyle = 'rgba(255,200,160,.25)';
    g.fillRect(-2, -23.2, 16, 0.6);
    inked(g, '#3a3430', () => g.ellipse(4, -26.5, 3.4, 3, 0, 0, TAU), 0.9);
    stick(g, '#3a3430', 0.8, 6.5, -27, 9, -29);
    inked(g, '#f2ead6', () => g.roundRect(9.5, -26.6, 2.6, 3, 0.6), 0.6);
    inked(g, '#f2ead6', () => g.roundRect(-1.5, -26, 2.4, 2.6, 0.6), 0.6);
  } else if (k === 'basket') {
    // A basket on the arm.
    const got = look.got ?? 'leek';
    if (got === 'leek') for (const [x, a] of [[5, -0.4], [8, -0.1], [11, 0.25]]) {
      g.save();
      g.translate(x, -14);
      g.rotate(a);
      inked(g, '#6a9a3e', () => g.ellipse(0, -4, 1.2, 5, 0, 0, TAU), 0.7);
      g.restore();
    }
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.beginPath();
    g.arc(9, -13, 6, Math.PI * 1.05, Math.PI * 1.95);
    g.stroke();
    g.strokeStyle = '#a07a44';
    g.lineWidth = 1;
    g.stroke();
    inked(g, '#b48c52', () => {
      g.moveTo(2.5, -13);
      g.lineTo(15.5, -13);
      g.quadraticCurveTo(15, -6, 9, -6);
      g.quadraticCurveTo(3, -6, 2.5, -13);
      g.closePath();
    }, 1.1);
    g.strokeStyle = 'rgba(80,50,20,.5)';
    g.lineWidth = 0.5;
    g.beginPath();
    for (const y of [-11, -9, -7.4]) {
      g.moveTo(3.4, y);
      g.lineTo(14.6, y);
    }
    g.stroke();
  } else if (k === 'abacus') {
    inked(g, '#6a4428', () => g.roundRect(-0.5, -27.5, 14, 7.6, 0.8), 1);
    g.fillStyle = '#e8dcc0';
    g.fillRect(0.6, -26.4, 11.8, 5.4);
    g.strokeStyle = '#6a4428';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(0.6, -24.6);
    g.lineTo(12.4, -24.6);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      const x = 1.6 + i * 2;
      for (const y of [-25.6, -23.4, -22]) ell(g, i % 2 ? '#5a1e14' : '#2e2a26', x + (y === -23.4 && i === (fr ? 2 : 4) ? 0 : 0), y + (y > -25 && i === (fr ? 2 : 4) ? -0.5 : 0), 0.9, 0.55);
    }
  } else if (k === 'pole') {
    // A paper lantern hung off a pole, lit.
    stick(g, '#8a6a44', 1, 9, -17, 18, -60);
    stick(g, '#8a6a44', 0.7, 18, -60, 24, -59);
    g.strokeStyle = '#3a2a1e';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(24, -59);
    g.lineTo(24, -55 + up * 0.3);
    g.stroke();
    const y = -48 + up * 0.3;
    ell(g, 'rgba(255,200,110,.18)', 24, y, 11, 11);
    const gr = g.createRadialGradient(23, y - 1, 1, 24, y, 7);
    gr.addColorStop(0, '#fff3cf');
    gr.addColorStop(1, '#e28a3a');
    inked(g, gr, () => g.ellipse(24, y, 5, 6.6, 0, 0, TAU), 1.1);
    g.strokeStyle = 'rgba(120,50,10,.45)';
    g.lineWidth = 0.5;
    g.beginPath();
    for (const d of [-3.5, -1.2, 1.2, 3.5]) {
      g.moveTo(19.4, y + d);
      g.quadraticCurveTo(24, y + d + 0.8, 28.6, y + d);
    }
    g.stroke();
    inked(g, INK, () => g.roundRect(21.6, y - 7.8, 4.8, 1.8, 0.5), 0.5);
    inked(g, INK, () => g.roundRect(21.6, y + 6, 4.8, 1.8, 0.5), 0.5);
    g.fillStyle = '#c4442e';
    g.fillRect(19.5, y - 0.8, 9, 1.6);
  } else if (k === 'flute') {
    // A bamboo flute held down from the lips.
    stick(g, '#c8b078', 1.8, 5, -34.5, 15, -17);
    g.strokeStyle = 'rgba(90,60,20,.7)';
    g.lineWidth = 0.6;
    g.beginPath();
    for (const u of [0.3, 0.6, 0.85]) {
      const x = 5 + 10 * u;
      const y = -34.5 + 17.5 * u;
      g.moveTo(x - 1.1, y + 0.6);
      g.lineTo(x + 1.1, y - 0.6);
    }
    g.stroke();
  } else if (k === 'ball') {
    // A stitched thread ball.
    const y = -27.5 + up * 0.3;
    inked(g, '#c4442e', () => g.arc(6.5, y, 5, 0, TAU), 1.1);
    g.save();
    g.beginPath();
    g.arc(6.5, y, 5, 0, TAU);
    g.clip();
    for (const [c, a] of [['#f2ece0', 0.5], ['#ebb53c', -0.7], ['#3d5d86', 1.6]]) {
      g.strokeStyle = c;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(6.5, y, 5.6, 2, a, 0, TAU);
      g.stroke();
    }
    g.restore();
    ell(g, 'rgba(255,255,255,.25)', 5, y - 2, 1.6, 1);
  } else if (k === 'netH') {
    // A hand net on a pole, held up.
    stick(g, '#8a6a44', 1, 9, -15, 15, -48);
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(16.5, -53, 4.8, 3.6, 0.2, 0, TAU);
    g.stroke();
    g.strokeStyle = '#8a6a44';
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = 'rgba(230,226,210,.7)';
    g.lineWidth = 0.5;
    g.beginPath();
    for (const x of [13, 15.5, 18, 20.5]) {
      g.moveTo(x, -52);
      g.quadraticCurveTo(x - 0.5, -46, 16.5, -44);
    }
    g.moveTo(12.6, -50);
    g.quadraticCurveTo(16.5, -48.5, 20.6, -50.5);
    g.stroke();
  } else if (k === 'sack') {
    // A sack of rice over the shoulder, its neck in the fist.
    inked(g, '#d0b880', () => {
      g.moveTo(4, -37);
      g.quadraticCurveTo(-2, -41, -10, -39);
      g.quadraticCurveTo(-18, -34, -16, -24);
      g.quadraticCurveTo(-13, -18, -5, -21);
      g.quadraticCurveTo(1, -27, 4, -37);
      g.closePath();
    }, 1.3);
    ell(g, 'rgba(90,60,20,.22)', -11, -27, 4, 6, 0.4);
    g.strokeStyle = 'rgba(90,60,20,.45)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(-14, -33);
    g.quadraticCurveTo(-9, -29, -4, -25);
    g.stroke();
    inked(g, '#c4442e', () => g.arc(-9.5, -30, 2.4, 0, TAU), 0.6);
    inked(g, '#c8b078', () => g.roundRect(3, -39, 3.4, 2.4, 0.8), 0.7);
  } else if (k === 'kite') {
    // A kite up on its string, a tail of paper bows.
    g.strokeStyle = 'rgba(242,236,224,.7)';
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(11, -27 + up);
    g.quadraticCurveTo(28, -50, 34, -74);
    g.stroke();
    g.save();
    g.translate(34, -76);
    g.rotate(fr ? 0.12 : -0.08);
    inked(g, '#c4442e', () => {
      g.moveTo(0, -7);
      g.lineTo(5.5, 0);
      g.lineTo(0, 8);
      g.lineTo(-5.5, 0);
      g.closePath();
    }, 1);
    g.fillStyle = '#ebb53c';
    g.beginPath();
    g.moveTo(0, -7);
    g.lineTo(5.5, 0);
    g.lineTo(0, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.5;
    g.beginPath();
    g.moveTo(0, -7);
    g.lineTo(0, 8);
    g.moveTo(-5.5, 0);
    g.lineTo(5.5, 0);
    g.stroke();
    for (const [x, y] of [[-1, 11], [-3, 14.5], [-6, 17]]) ell(g, '#f2ece0', x, y, 1.4, 0.8, 0.4);
    g.restore();
  } else if (k === 'brush') {
    // A sheet held in the far hand, the brush over it.
    inked(g, '#f6eedc', () => g.roundRect(-1, -27, 8, 9, 0.6), 0.8);
    g.strokeStyle = 'rgba(30,24,20,.6)';
    g.lineWidth = 0.6;
    g.beginPath();
    g.moveTo(1, -25);
    g.lineTo(1.4, -20);
    g.moveTo(3, -25.5);
    g.lineTo(3.2, -21.5);
    g.stroke();
    stick(g, '#6a4a2e', 0.8, 11, -25, 6.5, -21.5);
    ell(g, INK, 6.2, -21.2, 0.9, 0.6, 0.6);
  }
}
