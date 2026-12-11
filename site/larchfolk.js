// Area 5, Larchfall's people (Nov 21, Adrian's picks): the tavern with a band jamming under its arches and everyone near it moving to it
// (audio.js `tavern`), the morning waking as you walk in from the gate (each one comes out of their door when you near them), heads turning
// as you pass and back, the three boys on the tavern's gallery standing when you come under its arches, two old men at chess on a barrel
// by the mill, a man fishing the mill race, the miller opening the sluice, kids toward the right (sticks, a hen that's never caught),
// water carried up from the brook, the hunters home with a stag on a pole and their nets full, wind in the washing, Pip's dare on the
// rope bridge. Drawn in the live layer (art.js, after larchfall.js's), so behind you. Every body is a stamped sprite (folk.js on the
// reworked body) tinted by the light where it stands and cached by pose; the live things (instruments' lines, the stag, the rod, the
// table, the chess) are a few shapes. Every look, pose, spot, timing and line here is mine, unseen by Adrian.
import { sprite, stamp } from './heroes.js';
import { wearBody } from './larchwear.js';
import { STRIDE } from './sniper.js';
import { TAVERN, HERB, sunAt, hen, bridgeLoad, bridgeDip, shakeBridge, BRIDGE_SPAN, gust, startMill, resetMill, barrel, plank, beam, logV } from './larchfall.js';
import { groundAt, LF_LAVA, PROPS } from './larchmap.js';
import { musicBeat } from './audio.js';
import { BLOCK_H } from './larchprops.js';
import { glow } from './paint.js';
import { drawParrots } from './parrots.js';

const PI = Math.PI;
const TAU = PI * 2;
const INK = '#1a1410';
const LINE = 'rgba(24,15,9,.82)';
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (u) => u * u * (3 - 2 * u);
const ell = (g, c, x, y, rx, ry, rot = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU);
  g.fill();
};
const seg = (g, c, w, pts) => {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
};
const shape = (g, pts, fill, stroke = null, lw = 1) => {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (stroke) {
    g.strokeStyle = stroke;
    g.lineWidth = lw;
    g.stroke();
  }
};
// Ink first, the colour over it: the people's own look for what they hold.
const inkLine = (g, c, w, pts) => {
  seg(g, INK, w + 1.6, pts);
  seg(g, c, w, pts);
};

// ---------- Looks (Dec 11, Adrian: everyone unique, detailed, their own clothes, bags and nets on some): larchwear.js reads them. Each is
// one person: a build, a skin, hair, a face of their own (beard, brows, lines, freckles), clothes that fit the job, and what they carry.
// Mine, unseen by Adrian. Colours stay village-dull (madder, ochre, moss, slate, pine), nothing purple. ----------
const SK = {
  fair: ['#f4d2b4', '#d8a888'], light: ['#eec29c', '#cc9a74'], ruddy: ['#ecb496', '#c88a6c'], olive: ['#d8a878', '#b08050'],
  tan: ['#c89468', '#a06a44'], brown: ['#a8724c', '#80522f'], deep: ['#7a4e32', '#5a3620'], aged: ['#ecceb6', '#c8a48a'],
};
const CREAM = '#e6dcc4';
const LINEN = '#d8ccb0';
const KEN_RED = '#8a3328';
export const LOOKS = {
  // The band. Teodor on the first trumpet: the showman, curls under a feathered hat, a red waistcoat with brass buttons.
  horn1: { skin: SK.light, hair: 'curl', hc: '#7a4424', hat: 'felt', hatc: '#36342c', band: '#8a3b2b', feather: '#d8c8a0', brow: 'kind', rosy: true,
    top: 'vest', c1: '#8a3b2b', c2: CREAM, btn: '#d8b060', sleeve: 'rolled', low: 'breeches', lc: '#2e2a26', sock: CREAM, belt: '#3a2618', gear: ['pouch'] },
  // Old Brann on the gallery's trumpet: an old soldier's navy coat with gold braid, bald, a grey walrus moustache, proud and round.
  horn2: { skin: SK.ruddy, hair: 'ring', hc: '#b4aea4', beard: 'mous', bcol: '#d8d2c8', brow: 'bushy', browc: '#d8d2c8', old: 1, belly: 1.14, h: 0.98,
    top: 'coat', c1: '#2e3e58', c2: CREAM, btn: '#c9a24a', trim: '#c9a24a', low: 'trousers', lc: '#34302c', belt: '#1e1a16' },
  // The drummer: lanky and shy, black shag under a moss knit cap, a striped scarf, leg wraps.
  drum: { skin: SK.tan, hair: 'shag', hc: '#1c1714', hat: 'knit', hatc: '#5a6a3a', h: 1.07, brow: 'flat',
    top: 'tunic', c1: '#6a5a3a', trim: '#8a3b2b', low: 'trousers', lc: '#3e3a30', boots: 'wrap', bc: '#9a8a6a', belt: '#2a1e14', scarf: '#b08a3e' },
  // The dancers. Him: a white shirt open at the neck, an embroidered hem, a mustard sash, his hair tied back, a claw on a cord.
  danceM: { skin: SK.olive, hair: 'tail', hc: '#3a2618', tie: '#8a3b2b', brow: 'kind', top: 'tunic', c1: '#ece4d0', trim: '#4a6a3a',
    low: 'breeches', lc: '#4a3a2a', sock: CREAM, sash: '#c09a40', gear: ['pendant'] },
  // Her: a forest bodice laced over a white blouse, a rust skirt with a gold hem, a lace apron, an auburn braid with a flower in it.
  danceF: { skin: SK.fair, hair: 'braid', hc: '#8a3a1e', tie: '#c9a24a', flower: '#efe6d2', brow: 'kind', rosy: true,
    top: 'bodice', c1: '#3e5636', c2: '#efe6d2', sleeve: 'puff', low: 'skirt', lc: '#9a5232', len: 0.72, trim: '#c9a24a', apron: '#efe6d2', apronK: 'waist', lace: 1, sock: '#efe6d2' },
  // At the table. Big Osk: jolly, a full brown beard, a flat cap, a checked shirt and braces over a belly, a red nose.
  drinkA: { skin: SK.ruddy, hair: 'crop', hc: '#5a3a22', beard: 'full', bcol: '#6a4428', hat: 'flat', hatc: '#5a4a36', brow: 'kind', rosy: 'rgba(210,80,60,.42)',
    belly: 1.22, h: 1.03, top: 'tunic', c1: '#7a5a3a', pat: 'check', sleeve: 'rolled', braces: '#3a2618', low: 'trousers', lc: '#3a3430' },
  // Old Ferro across from him: gaunt and sour, bald, grey stubble, hard brows, a patched coat and a red scarf.
  drinkB: { skin: SK.aged, hair: 'bald', beard: 'stub', stub: 'rgba(120,116,110,.42)', brow: 'stern', browc: '#8a847c', old: 1, stoop: 0.08, h: 0.97,
    top: 'coat', c1: '#4a4a40', c2: LINEN, patch: [-4.5, -8, '#6a5a44'], scarf: '#7a3328', low: 'trousers', lc: '#2e2a26' },
  // The barman: broad, hair parted and slick, a dark waistcoat, sleeves rolled, a long white apron, his keys at the belt.
  barman: { skin: SK.brown, hair: 'side', hc: '#1c1714', brow: 'flat', belly: 1.12, top: 'vest', c1: '#34302c', c2: CREAM, btn: '#a8a094', sleeve: 'rolled',
    low: 'trousers', lc: '#2e2a26', apron: CREAM, apronK: 'waist', belt: '#1e1a16', gear: ['keys'] },
  // The regular who watches you: a wiry trapper, fur cap, a scar, stubble, a fur collar on a leather jerkin, a knife.
  regular: { skin: SK.tan, hair: 'crop', hc: '#3a2618', hat: 'fur', hatc: '#5a4030', furc: '#9a7a56', beard: 'stub', scar: 1, brow: 'stern',
    top: 'jerkin', c1: '#6a4a30', c2: '#3e5878', mantle: '#7a5e40', low: 'trousers', lc: '#4a4034', boots: 'tall', bc: '#2e2218', belt: '#2a1e14', gear: ['knife'] },
  // The leather shop's keeper (den.js): her own tooled bodice over an ochre blouse, a leather apron, a pinned bun, a pouch and a charm.
  keeper: { skin: SK.olive, hair: 'bun', hc: '#3a2618', pin: '#c9a24a', brow: 'kind', top: 'bodice', c1: '#7a4a2a', c2: '#c8a464', sleeve: 'rolled',
    low: 'skirt', lc: '#4a3a2e', len: 0.8, apron: '#6a4428', apronK: 'leather', gear: ['pouch', 'pendant'] },
  // The old lookout with the telescope: hooded and furred against the wind, a long white beard, white brows, bent.
  oldman: { skin: SK.aged, hair: 'none', hat: 'hood', hatc: '#6a645a', hoodFur: '#c8b8a0', beard: 'long', bcol: '#ece8e0', brow: 'bushy', browc: '#ece8e0',
    old: 1, stoop: 0.1, h: 0.95, top: 'coat', c1: '#5a5048', c2: '#c8bca0', mantle: '#b8a888', sleeve: 'fur', furc: '#b8a888', low: 'trousers', lc: '#3a342e' },
  // Vador, the old blacksmith (Nov 22; his slate blue kept so he reads on the room's brown): bald, a big grey beard, a burn scar, soot,
  // a leather apron over a slate shirt with the sleeves rolled, tall boots.
  vador: { skin: SK.ruddy, hair: 'ring', hc: '#a8a29a', beard: 'full', bcol: '#c8c2b8', brow: 'bushy', browc: '#c8c2b8', old: 1, scar: 1, soot: 1, belly: 1.1,
    top: 'tunic', c1: '#5e6c80', sleeve: 'rolled', apron: '#a87a4e', apronK: 'leather', low: 'trousers', lc: '#3a342e', boots: 'tall', bc: '#2e2218' },
  // The three boys you knocked off the Rise, Ken's red sash on each: the hothead with his head bandaged, the quiet one with a cheek plaster,
  // the sulker with a plaster across his brow and a coil of rope.
  boy1: { skin: SK.light, hair: 'shag', hc: '#7a4424', hat: 'band', brow: 'stern', freckles: 1, top: 'jerkin', c1: '#5a4030', c2: '#c8bca0',
    sash: KEN_RED, low: 'trousers', lc: '#4a4034', boots: 'wrap', bc: '#8a7a5e', gear: ['pendant'] },
  boy2: { skin: SK.brown, hair: 'crop', hc: '#1c1714', hat: 'knit', hatc: '#3e5878', plaster: 'cheek', brow: 'kind', top: 'tunic', c1: '#5a6a3a',
    sash: KEN_RED, low: 'trousers', lc: '#3a3430', boots: 'tall', bc: '#3a2a1e' },
  boy3: { skin: SK.olive, hair: 'tail', hc: '#2a1e16', plaster: 'brow', brow: 'flat', top: 'tunic', c1: '#7a5a3a', pat: 'stripe',
    sash: KEN_RED, low: 'breeches', lc: '#4a3a2a', sock: '#8a7a5e', gear: ['coil'] },
  // The lower village. The woodcutter: the biggest man in it, ginger beard, a red knit cap, braces, sleeves rolled, leg wraps, a flask.
  woodman: { skin: SK.ruddy, hair: 'crop', hc: '#b0622a', beard: 'full', bcol: '#b0622a', hat: 'knit', hatc: '#7a3328', brow: 'flat', h: 1.08, belly: 1.08,
    top: 'tunic', c1: '#4e5a36', sleeve: 'rolled', braces: '#4a2e1a', low: 'breeches', lc: '#5a4632', boots: 'wrap', bc: '#8a7a5e', gear: ['flask'] },
  // The smokehouse man: small and squinting, a pipe always in, grey stubble, a sooty smock, a flat cap.
  smoker: { skin: SK.tan, hair: 'crop', hc: '#6e6a64', hat: 'flat', hatc: '#4a4038', pipe: 1, beard: 'stub', stub: 'rgba(110,106,100,.42)', brow: 'bushy',
    browc: '#6e6a64', old: 1, stoop: 0.06, h: 0.93, soot: 1, top: 'smock', c1: '#8a8270', low: 'trousers', lc: '#3a342e' },
  // The young smith at his anvil: a sweat cloth, a black goatee, soot, a heavy leather apron, tall boots.
  smith: { skin: SK.deep, hair: 'none', hat: 'rag', hatc: '#b08a3e', beard: 'chin', bcol: '#1c1714', brow: 'stern', soot: 1, h: 1.05,
    top: 'tunic', c1: '#3a3430', sleeve: 'rolled', apron: '#5a3a22', apronK: 'leather', low: 'trousers', lc: '#2e2a26', boots: 'tall', bc: '#241a12' },
  // The miller: round and pink, floured from his cap to his brows, a pale smock.
  miller: { skin: SK.fair, hair: 'crop', hc: '#b8945a', hat: 'coif', hatc: '#ece6d8', flour: 1, rosy: true, brow: 'kind', browc: '#e0d6c4', belly: 1.18,
    top: 'smock', c1: '#d8ceb8', low: 'trousers', lc: '#9a8e74' },
  // The chess players. The old one: bald, white bushy brows, a pipe, a moss coat and a mustard scarf, thinking with his whole back.
  chessA: { skin: SK.brown, hair: 'ring', hc: '#d8d2c8', pipe: 1, brow: 'bushy', browc: '#e4e0d8', old: 1, stoop: 0.06, h: 0.96,
    top: 'coat', c1: '#4a5a3a', c2: '#c8bca0', scarf: '#c09a40', low: 'trousers', lc: '#3a342e' },
  // The one in glasses (Nov 21, Adrian): a checked flat cap, a knitted waistcoat, kind brows going grey.
  chessB: { skin: SK.fair, hair: 'side', hc: '#7a7068', hat: 'flat', hatc: '#6a6a5a', hatpat: 1, glasses: true, brow: 'kind', old: 1,
    top: 'vest', c1: '#5a4a3a', c2: LINEN, btn: '#3a2a1e', low: 'trousers', lc: '#4a4034' },
  // The man fishing the race: a soft wide-brimmed hat, a waxed teal coat, tall boots, his net rolled on his back.
  fisher: { skin: SK.tan, hat: 'brim', hatc: '#8a7a56', band: '#2e4a3e', hair: 'crop', hc: '#6e6a64', beard: 'stub', stub: 'rgba(100,96,90,.4)', brow: 'flat', old: 1,
    top: 'coat', c1: '#2e4a46', c2: '#c8bca0', low: 'trousers', lc: '#3a3430', boots: 'tall', bc: '#1e1a16', gear: ['net', 'flask'] },
  // The bench. The washerwoman: sturdy, a blue spotted kerchief, sleeves up, a striped skirt, red cheeks.
  washer: { skin: SK.ruddy, hair: 'crop', hc: '#5a3a22', hat: 'kerchief', hatc: '#3e5878', rosy: true, brow: 'flat', belly: 1.1, h: 0.97,
    top: 'bodice', c1: '#6a4a3a', c2: CREAM, sleeve: 'rolled', low: 'skirt', lc: '#7a6a54', lpat: 'stripe', len: 0.7, apron: CREAM, apronK: 'waist' },
  // The tanner: long black hair tied back under a leather cap, hard brows, a stained apron, a knife.
  tanner: { skin: SK.olive, hair: 'tail', hc: '#1c1714', hat: 'leather', hatc: '#5a3a22', brow: 'stern', h: 1.04,
    top: 'tunic', c1: '#5a4a36', sleeve: 'rolled', apron: '#3a2618', apronK: 'leather', low: 'trousers', lc: '#3a3024', boots: 'tall', bc: '#2a2018', gear: ['knife'] },
  // The kids. A cowlick and freckles in a patched red tunic; curls and a mustard scarf; a girl with two blonde braids.
  kidA: { skin: SK.light, hair: 'cowlick', hc: '#5a3a22', freckles: 1, rosy: true, small: true, top: 'tunic', c1: '#8a3b2b', patch: [-3.5, -8, '#6a5a44'],
    low: 'breeches', lc: '#5a4a36', sock: '#8a7a5e' },
  kidB: { skin: SK.brown, hair: 'curl', hc: '#1c1714', small: true, top: 'tunic', c1: '#3e5878', sleeve: 'rolled', scarf: '#c09a40', low: 'trousers', lc: '#4a4034' },
  kidC: { skin: SK.fair, hair: 'braids2', hc: '#d4b878', tie: '#8a3b2b', freckles: 1, rosy: true, small: true,
    top: 'bodice', c1: '#8a3b2b', c2: '#efe6d2', sleeve: 'puff', low: 'skirt', lc: '#b08a3e', len: 0.5, sock: '#efe6d2' },
  // Pip, the dare: shaggy, cocky brows, a moss jerkin with the sleeves pushed up, red socks, a pouch of stones.
  pip: { skin: SK.olive, hair: 'shag', hc: '#3a2618', brow: 'stern', small: true, top: 'jerkin', c1: '#4e5a36', c2: '#c8bca0', sleeve: 'rolled',
    low: 'breeches', lc: '#5a4632', sock: '#8a3b2b', gear: ['pouch'] },
  // The water carrier: tall and straight under the yoke, an ochre kerchief, a shawl crossed and tied, a gold hem.
  water: { skin: SK.deep, hair: 'crop', hc: '#1c1714', hat: 'kerchief', hatc: '#b08a3e', dots: 'rgba(90,50,20,.5)', brow: 'kind', h: 1.02,
    top: 'bodice', c1: '#3e5878', c2: LINEN, sleeve: 'rolled', shawl: '#7a5232', low: 'skirt', lc: '#4a3a2e', len: 0.68, trim: '#b08a3e', apron: LINEN, apronK: 'waist' },
  // The hunters home with the stag (their nets are drawn on their backs by drawHunters). The lead: a feathered felt hat, a scar, stubble,
  // a fur collar on a long coat, a horn and a knife. The second: a fur cap, a black beard, fur cuffs, a satchel and a flask.
  hunterA: { skin: SK.tan, hat: 'felt', hatc: '#4a4030', band: '#6a2a22', feather: '#7a6a54', hair: 'crop', hc: '#3a2618', beard: 'stub', scar: 1, brow: 'stern', h: 1.04,
    top: 'coat', c1: '#6a5038', c2: '#c8bca0', mantle: '#6a5a46', low: 'trousers', lc: '#4a4034', boots: 'tall', bc: '#2e2218', belt: '#2a1e14', gear: ['horn', 'knife'] },
  hunterB: { skin: SK.brown, hat: 'fur', hatc: '#3a3028', furc: '#a08060', hair: 'crop', hc: '#1c1714', beard: 'full', bcol: '#1c1714', brow: 'flat', h: 0.98,
    top: 'jerkin', c1: '#4a4a3a', c2: '#5a6a3a', sleeve: 'fur', furc: '#a08060', low: 'trousers', lc: '#3a3430', boots: 'wrap', bc: '#8a7a5e', belt: '#2a1e14', gear: ['satchel', 'flask'] },
  // Hessa the herbalist (Nov 23): silver bun with sprigs in it, a moss bodice, a russet shawl, a bib apron with herbs in its pocket.
  hessa: { skin: SK.light, hair: 'bun', hc: '#b4aea4', herbsHair: 1, brow: 'kind', browc: '#b4aea4', old: 1, rosy: 'rgba(210,110,90,.22)',
    top: 'bodice', c1: '#4e5a3a', c2: LINEN, sleeve: 'rolled', shawl: '#9a6a3a', low: 'skirt', lc: '#5a4632', len: 0.8, apron: LINEN, apronK: 'bib', gear: ['herbs', 'pouch'] },
  // The girl who feeds the rabbits: a mustard knit cap with a bobble, a little red-brown coat with white fur cuffs, green socks.
  rabbitkid: { skin: SK.deep, hair: 'bun', hc: '#1c1714', hat: 'knit', hatc: '#c09a40', pom: CREAM, small: true, brow: 'kind',
    top: 'coat', c1: '#7a4a3a', c2: CREAM, sleeve: 'fur', furc: CREAM, low: 'breeches', lc: '#4a3a2e', sock: '#5a6a3a' },
};

// ---------- Hands, [far, near], facing right, feet at 0 (an arm reaches about 16 from the shoulder at 2, -33) ----------
const REST = [[-2.5, -14.5], [8, -17]];
const H = {
  horn: [[6, -38], [10, -40]],
  hornUp: [[6, -41], [10, -43]],
  hornDown: [[-2.5, -14.5], [9, -18]],
  drumUp: [[3, -24], [12, -40]],
  drumHit: [[3, -24], [12, -29]],
  mug: [[-2.5, -14.5], [11, -24]],
  drink: [[-2.5, -14.5], [9, -37]],
  cheers: [[-2.5, -14.5], [13, -41]],
  danceA: [[-5, -22], [11, -44]],
  danceB: [[-4, -44], [10, -22]],
  wipeA: [[6, -22], [12, -23]],
  wipeB: [[6, -22], [16, -24]],
  rail: [[8, -19], [12, -20]],
  axeUp: [[0, -46], [3, -48]],
  axeDown: [[11, -23], [14, -24]],
  hamUp: [[12, -24], [9, -46]],
  hamDown: [[12, -24], [15, -28]],
  chin: [[-2.5, -14.5], [8, -37]],
  cross: [[6, -26], [-1, -27]],
  move: [[-2.5, -14.5], [15, -27]],
  leverUp: [[10, -38], [14, -36]],
  leverDown: [[8, -26], [12, -25]],
  rod: [[8, -25], [11, -27]],
  pegUp: [[6, -44], [10, -46]],
  pegDown: [[2, -20], [10, -20]],
  scrapeA: [[10, -26], [13, -28]],
  scrapeB: [[13, -24], [16, -26]],
  yoke: [[-6, -36], [8, -36]],
  pole: [[-2, -39], [6, -40]],
  brow: [[-2.5, -14.5], [9, -40]],
  thrust: [[-2.5, -14.5], [15, -28]],
  guard: [[-2.5, -14.5], [8, -42]],
  balance: [[-10, -30], [14, -31]],
  shakeA: [[10, -30], [14, -32]],
  shakeB: [[10, -25], [14, -27]],
  fish: [[-2.5, -14.5], [10, -22]],
  // The old man's telescope: up to his eye, both hands on it; or tucked, a hand on the rail.
  scope: [[9, -43], [14, -44]],
  // Hessa's pestle round the mortar; the girl's carrot to the hutch.
  grindA: [[7, -30], [11, -33]],
  grindB: [[9, -31], [14, -31]],
  feed: [[-2.5, -14.5], [13, -22]],
};

// ---------- What they hold, drawn into the body's sprite (folk.js calls it after the near arm) ----------
let CUR = null;
function drawItem(g, k) {
  const item = k.split(':')[2];
  const [, nh] = CUR.hands ?? REST;
  const up = CUR.fr;
  if (item === 'horn') {
    // A long straight trumpet, its bell up on the loud phrases.
    const m = [nh[0] + 1, nh[1] - 1];
    const b = up ? [m[0] + 18, m[1] - 21] : [m[0] + 22, m[1] - 13];
    inkLine(g, '#d8b060', 2.2, [m, b]);
    const a = Math.atan2(b[1] - m[1], b[0] - m[0]);
    g.save();
    g.translate(b[0], b[1]);
    g.rotate(a);
    shape(g, [[-2, -1.6], [4, -4.6], [4, 4.6], [-2, 1.6]], '#d8b060', INK, 1.2);
    ell(g, '#5a4018', 4, 0, 1.2, 4);
    seg(g, 'rgba(255,240,200,.8)', 0.7, [[-6, -0.6], [3, -3]]);
    g.restore();
    if (CUR.banner) {
      const mid = [(m[0] + b[0]) / 2, (m[1] + b[1]) / 2];
      shape(g, [[mid[0] - 2, mid[1] + 1], [mid[0] + 6, mid[1] - 3], [mid[0] + 6, mid[1] + 9], [mid[0] + 2, mid[1] + 7], [mid[0] - 2, mid[1] + 10]], '#8a3b2b', INK, 0.8);
    }
  } else if (item === 'scope') {
    // A brass telescope, three draws: at the eye while he looks through it, else under his arm.
    const [a, b] = up ? [[4, -47.5], [27, -50]] : [[-6, -27], [13, -24]];
    const d = [b[0] - a[0], b[1] - a[1]];
    const L = Math.hypot(d[0], d[1]);
    g.save();
    g.translate(a[0], a[1]);
    g.rotate(Math.atan2(d[1], d[0]));
    for (const [x0, x1, r, col] of [[0, L * 0.4, 2.1, '#b08a3e'], [L * 0.36, L * 0.72, 2.6, '#c9a24a'], [L * 0.68, L, 3.2, '#a07a34']]) {
      shape(g, [[x0, -r], [x1, -r], [x1, r], [x0, r]], col, INK, 1);
      seg(g, 'rgba(255,240,200,.6)', 0.6, [[x0 + 1, -r + 0.9], [x1 - 1, -r + 0.9]]);
    }
    ell(g, up ? '#cfe4ec' : '#4a3a20', L, 0, 1, 2.8);
    g.restore();
  } else if (item === 'hornDown') {
    inkLine(g, '#d8b060', 2.2, [[nh[0], nh[1] - 2], [nh[0] + 4, nh[1] + 16]]);
    shape(g, [[nh[0] + 2, nh[1] + 16], [nh[0] + 8, nh[1] + 16], [nh[0] + 5, nh[1] + 12]], '#d8b060', INK, 1);
  } else if (item === 'drum') {
    // A tabor slung at the hip, its cords zigzag, the beater in the near hand.
    g.save();
    g.beginPath();
    g.roundRect(1, -29, 14, 11, 2);
    g.fillStyle = '#8a3b2b';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 1.3;
    g.stroke();
    seg(g, '#e6dcc4', 0.7, [[2, -28], [5, -19], [8, -28], [11, -19], [14, -28]]);
    ell(g, '#e6dcc4', 15, -23.5, 1.4, 5.4);
    g.restore();
    inkLine(g, '#8a6a44', 1.3, [nh, [nh[0] + 7, nh[1] + (up ? 4 : -6)]]);
    ell(g, '#e6dcc4', nh[0] + 7, nh[1] + (up ? 4 : -6), 1.8, 1.8);
  } else if (item === 'mug') {
    const [x, y] = nh;
    shape(g, [[x - 1, y - 6], [x + 6, y - 6], [x + 6, y + 3], [x - 1, y + 3]], '#7a5a3a', INK, 1.1);
    ell(g, '#f2ece0', x + 2.5, y - 6.5, 4, 1.8);
    seg(g, INK, 1, [[x + 6, y - 4], [x + 8.5, y - 2], [x + 6, y + 1]]);
    seg(g, 'rgba(255,230,190,.35)', 0.8, [[x + 4.5, y - 4], [x + 4.5, y + 1]]);
  } else if (item === 'rag') {
    shape(g, [[nh[0] - 2, nh[1] - 1], [nh[0] + 4, nh[1] - 2], [nh[0] + 5, nh[1] + 6], [nh[0] - 1, nh[1] + 4]], '#e6dcc4', INK, 0.8);
  } else if (item === 'axe' && CUR.ax != null) {
    // Dec 6: the woodcutter's axe at an angle round his shoulder (`AXS`): the haft from below his hands out past them, the head at its
    // end, the bit facing the way he swings.
    const a = (CUR.ax * PI) / 180;
    const P = (d) => [AXS[0] + Math.cos(a) * d, AXS[1] + Math.sin(a) * d];
    inkLine(g, '#8a6a46', 1.9, [P(8), P(31)]);
    g.save();
    g.translate(...P(29));
    g.rotate(a);
    shape(g, [[-2.6, -3.6], [2.6, -3.6], [2.4, 1.4], [4.6, 7.4], [-4, 7.4], [-2.4, 1.4]], '#7a7e86', INK, 1);
    seg(g, 'rgba(255,255,255,.65)', 0.7, [[-3.4, 6.6], [4, 6.6]]);
    seg(g, 'rgba(20,20,24,.5)', 0.6, [[-2, -3], [-2, 1]]);
    g.restore();
  } else if (item === 'axe') {
    const tip = up ? [nh[0] - 10, nh[1] - 14] : [nh[0] + 10, nh[1] + 4];
    inkLine(g, '#8a6a46', 1.8, [nh, tip]);
    g.save();
    g.translate(tip[0], tip[1]);
    g.rotate(Math.atan2(tip[1] - nh[1], tip[0] - nh[0]));
    shape(g, [[-3, -2], [2, -2], [5, -6], [6, 5], [2, 2], [-3, 2]], '#7a7e86', INK, 1);
    seg(g, 'rgba(255,255,255,.5)', 0.7, [[5.2, -4.5], [5.6, 3.5]]);
    g.restore();
  } else if (item === 'hammer') {
    const tip = up ? [nh[0] - 5, nh[1] - 9] : [nh[0] + 9, nh[1] - 1];
    inkLine(g, '#8a6a46', 1.6, [nh, tip]);
    g.save();
    g.translate(tip[0], tip[1]);
    g.rotate(Math.atan2(tip[1] - nh[1], tip[0] - nh[0]) + PI / 2);
    shape(g, [[-4.5, -2.2], [4.5, -2.2], [4.5, 2.2], [-4.5, 2.2]], '#4a4648', INK, 1);
    g.restore();
    // The tongs and a bar of iron, glowing.
    inkLine(g, '#3a3634', 1, [[12, -24], [22, -30]]);
    seg(g, '#ff9a40', 2, [[20, -30.5], [27, -31]]);
  } else if (item === 'scraper') {
    inkLine(g, '#8a6a46', 1.4, [[nh[0] - 3, nh[1] + 2], [nh[0] + 3, nh[1] - 2]]);
    shape(g, [[nh[0] + 2, nh[1] - 4], [nh[0] + 6, nh[1] - 2], [nh[0] + 4, nh[1] + 2], [nh[0], nh[1]]], '#9aa0a6', INK, 0.8);
  } else if (item === 'cloth') {
    if (up) shape(g, [[nh[0] - 3, nh[1] - 1], [nh[0] + 6, nh[1] - 1], [nh[0] + 7, nh[1] + 14], [nh[0] - 4, nh[1] + 14]], '#e6dcc4', INK, 0.8);
    else ell(g, '#c8b48a', nh[0] + 2, nh[1] + 4, 6, 3);
  } else if (item === 'yoke') {
    // A yoke over the shoulders, a bucket at each end, full on the way back.
    g.strokeStyle = INK;
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(-22, -34);
    g.quadraticCurveTo(1, -42, 24, -34);
    g.stroke();
    g.strokeStyle = '#8a6a44';
    g.lineWidth = 2;
    g.stroke();
    for (const bx of [-22, 24]) {
      seg(g, 'rgba(40,28,16,.9)', 0.7, [[bx, -34], [bx - 4, -18]]);
      seg(g, 'rgba(40,28,16,.9)', 0.7, [[bx, -34], [bx + 4, -18]]);
      shape(g, [[bx - 5, -18], [bx + 5, -18], [bx + 4, -7], [bx - 4, -7]], '#7a5a3a', INK, 1);
      seg(g, '#3a3430', 0.8, [[bx - 4.6, -14], [bx + 4.6, -14]]);
      if (up) ell(g, '#6aa4b4', bx, -18, 4.6, 1.2);
    }
  } else if (item === 'fish') {
    seg(g, '#c8b48a', 0.7, [[nh[0], nh[1]], [nh[0], nh[1] + 4]]);
    for (const [dx, dy] of [[-2, 4], [1, 5], [3, 3]]) {
      g.save();
      g.translate(nh[0] + dx, nh[1] + dy);
      shape(g, [[0, 0], [2, 4], [0, 11], [-2, 4]], '#9aa4aa', INK, 0.6);
      shape(g, [[0, 10], [-2, 13], [2, 13]], '#7a848a');
      g.restore();
    }
  } else if (item === 'stick') {
    const tip = up ? [nh[0] + 4, nh[1] - 16] : [nh[0] + 16, nh[1] - 2];
    inkLine(g, '#a08058', 1.3, [nh, tip]);
  }
}

// ---------- The woodcutter's block (Dec 6) ----------
const BLOCK_X = PROPS.find(([k]) => k === 'block')?.[1] ?? 1150;
// His shoulder in the body's own frame: the axe's angle is taken round it.
const AXS = [2, -37];
// A round of wood standing on its end at (cx, yb): bark round its sides, the cut end on top.
function round(g, cx, yb) {
  g.beginPath();
  g.rect(cx - 5.5, yb - 13, 11, 13);
  g.fillStyle = '#2a1c12';
  g.fill();
  g.beginPath();
  g.rect(cx - 5, yb - 13, 10, 12.6);
  g.fillStyle = '#6a4a30';
  g.fill();
  seg(g, 'rgba(255,220,170,.35)', 1.2, [[cx + 3.4, yb - 12], [cx + 3.4, yb - 1]]);
  seg(g, 'rgba(10,6,4,.5)', 1.4, [[cx - 4, yb - 12], [cx - 4, yb - 1]]);
  ell(g, '#2a1c12', cx, yb - 13, 6, 2.2);
  ell(g, '#c8a070', cx, yb - 13.2, 5.2, 1.7);
  g.strokeStyle = 'rgba(112,72,40,.5)';
  g.lineWidth = 0.5;
  g.beginPath();
  g.ellipse(cx, yb - 13.2, 2.6, 0.9, 0, 0, TAU);
  g.stroke();
}
// One half of a split round, its pale split face toward the other half (sd), turned by rot about its middle.
function half(g, x, y, rot, sd, a = 1) {
  g.save();
  g.globalAlpha *= a;
  g.translate(x, y);
  g.rotate(rot);
  g.scale(sd, 1);
  g.beginPath();
  g.moveTo(-2.7, -6.5);
  g.lineTo(0, -6.5);
  g.quadraticCurveTo(3.4, -6.5, 3.4, 0);
  g.quadraticCurveTo(3.4, 6.5, 0, 6.5);
  g.lineTo(-2.7, 6.5);
  g.closePath();
  g.fillStyle = '#6a4a30';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.stroke();
  g.fillStyle = '#e0c08e';
  g.fillRect(-2.7, -6, 1.8, 12);
  seg(g, 'rgba(255,220,170,.35)', 0.8, [[1.6, -5], [1.6, 5]]);
  g.restore();
}

// ---------- Stamped bodies, tinted by where they stand ----------
const BOX = [-46, -84, 92, 92];
// The light on a body: 0-3 from shade to sun, 'i' inside the tavern (the fire's warmth, darker).
function tintAt(x, y, inside) {
  if (inside) return 'i';
  return String(Math.round(sunAt(x, y - 30) * 3));
}
function paintBody(g, P, st, item, tint) {
  CUR = st;
  wearBody(g, `lf:${P.look}:${item}`, LOOKS[P.look], st.fr ? 1 : 0, st.pose, drawItem, { hands: st.hands ?? REST, walk: st.walk, face: st.face, lean: st.lean });
  g.globalCompositeOperation = 'source-atop';
  if (tint === 'i') {
    g.fillStyle = 'rgba(40,24,30,.3)';
    g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
    g.fillStyle = 'rgba(255,140,60,.16)';
    g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
  } else {
    const s = +tint / 3;
    if (s < 0.98) {
      g.fillStyle = `rgba(36,48,104,${(0.4 * (1 - s)).toFixed(3)})`;
      g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
    }
    if (s > 0.02) {
      g.fillStyle = `rgba(255,170,90,${(0.08 * s).toFixed(3)})`;
      g.fillRect(BOX[0], BOX[1], BOX[2], BOX[3]);
    }
  }
  g.globalCompositeOperation = 'source-over';
  CUR = null;
}
// st: x, y, f (1 right, -1 left), pose ('stand', 'walk', 'sit'), fr, hands, walk (0-1), face, lean, item, bob, sq (squash), rot, alpha,
// clip (nothing drawn below this y: the gallery's rail).
function body(g, P, st) {
  const item = st.item ?? P.item ?? '';
  const tint = tintAt(st.x, st.y, P.inside);
  const hk = st.hands ? st.hands.map((p) => p.join(',')).join(';') : '';
  const wq = st.pose === 'walk' ? Math.round((((st.walk ?? 0) % 1) + 1) % 1 * 8) % 8 : 0;
  const lean = st.lean != null ? Math.round(st.lean * 20) / 20 : undefined;
  const key = `lf|${P.look}|${item}|${st.pose}|${st.fr ? 1 : 0}|${hk}|${wq}|${st.face ?? ''}|${lean ?? ''}|${tint}|${st.banner ? 1 : 0}`;
  const c = sprite(key, BOX, (q) => paintBody(q, P, { ...st, walk: wq / 8, lean }, item, tint));
  g.save();
  if (st.alpha != null && st.alpha < 1) g.globalAlpha *= Math.max(0, st.alpha);
  if (st.clip != null) {
    g.beginPath();
    g.rect(st.x - 60, st.clip - 140, 120, 140);
    g.clip();
  }
  const sq = st.sq ?? 0;
  g.translate(st.x, st.y + (st.bob ?? 0));
  if (st.rot) g.rotate(st.rot);
  g.scale(st.f * (1 + sq * 0.5), 1 - sq);
  stamp(g, c);
  g.restore();
}

// ---------- Who's where ----------
// wake: you come this far (x) and they start their morning (out of door, to spot); no wake: there already. inside: under the tavern's roof.
const TX = (TAVERN.x0 + TAVERN.x1) / 2;
const B = TAVERN.bays;
const PEOPLE = [
  // The band (Nov 21, later, Adrian): one trumpet under the first arch, the drummer a little right of him, the other trumpet up on the
  // gallery past the boys. The dancers in the second bay.
  { id: 'horn1', look: 'horn1', item: 'horn', x: B[0][0] + 13, f: 1, inside: 1, job: 'horn' },
  { id: 'drum', look: 'drum', item: 'drum', x: B[1][0] + 22, f: -1, inside: 1, job: 'drum' },
  { id: 'danceM', look: 'danceM', x: B[1][0] + 44, f: 1, inside: 1, job: 'dance', k: 0 },
  { id: 'danceF', look: 'danceF', x: B[1][1] - 6, f: -1, inside: 1, job: 'dance', k: 1 },
  // A table in the third bay, the bar in the fourth.
  { id: 'drinkA', look: 'drinkA', item: 'mug', x: B[2][0] + 11, f: 1, inside: 1, job: 'table', k: 0 },
  { id: 'drinkB', look: 'drinkB', item: 'mug', x: B[2][1] - 11, f: -1, inside: 1, job: 'table', k: 1 },
  { id: 'regular', look: 'regular', item: 'mug', x: B[3][0] + 14, f: 1, inside: 1, job: 'bar', watch: 1 },
  { id: 'barman', look: 'barman', item: 'rag', x: B[3][1] - 16, f: -1, inside: 1, job: 'wipe' },
  // On the gallery (Nov 21, later, Adrian: the two women gone): the old man at its left end keeping watch over the valley with his
  // telescope, the boys you shot to the right, the second trumpet past them.
  { id: 'oldman', look: 'oldman', item: 'scope', x: TAVERN.x0 + 22, f: -1, inside: 1, job: 'scout', watch: 1 },
  { id: 'boy1', look: 'boy1', x: TAVERN.x1 - 150, f: -1, inside: 1, job: 'boy', k: 0 },
  { id: 'boy2', look: 'boy2', x: TAVERN.x1 - 122, f: -1, inside: 1, job: 'boy', k: 1 },
  { id: 'boy3', look: 'boy3', x: TAVERN.x1 - 94, f: -1, inside: 1, job: 'boy', k: 2 },
  { id: 'horn2', look: 'horn2', item: 'horn', x: TAVERN.x1 - 46, f: -1, inside: 1, job: 'horn', banner: 1, up: 1 },
  // The lower village, as you come down from the gate.
  // Dec 6: right of his block, in front of his woodpile, facing it (behind the gate's post you hardly saw him).
  { id: 'woodman', look: 'woodman', item: 'axe', x: 1179, f: -1, wake: 760, door: 1273, job: 'chop' },
  { id: 'smoker', look: 'smoker', item: 'fish', x: 1478, f: 1, wake: 900, door: 1460, job: 'idle', hands: H.fish, watch: 1 },
  { id: 'smith', look: 'smith', item: 'hammer', x: 2514, f: 1, wake: 1900, door: 2512, job: 'hammer' },
  // Under the mill's gangway (Nov 21, later): the chess, the man fishing the race; the miller on his gallery left of where it passes.
  { id: 'miller', look: 'miller', x: 2786, y: 270, f: 1, wake: 2300, door: 2766, job: 'lever' },
  { id: 'chessA', look: 'chessA', x: 2808, f: 1, job: 'chess', k: 0 },
  { id: 'chessB', look: 'chessB', x: 2850, f: -1, job: 'chess', k: 1 },
  { id: 'fisher', look: 'fisher', x: 2874, f: 1, job: 'fish', hands: H.rod },
  // The bench.
  { id: 'washer', look: 'washer', item: 'cloth', x: 3404, f: 1, wake: 3000, door: 3245, job: 'peg' },
  { id: 'tanner', look: 'tanner', item: 'scraper', x: 3748, f: -1, wake: 3300, door: 3533, job: 'scrape' },
  { id: 'kidA', look: 'kidA', item: 'stick', x: 4078, f: 1, wake: 3700, door: 4004, job: 'spar', k: 0 },
  { id: 'kidB', look: 'kidB', item: 'stick', x: 4106, f: -1, wake: 3700, door: 4004, job: 'spar', k: 1 },
  { id: 'kidC', look: 'kidC', x: 4180, f: 1, wake: 3700, door: 4004, job: 'chase' },
];
// The gallery's people stand a little up its floor, so their shoulders show over the rail.
for (const P of PEOPLE) P.y ??= P.inside ? (P.job === 'scout' || P.job === 'boy' || P.up ? TAVERN.deck - 6 : TAVERN.base) : groundAt(P.x) ?? 400;

// ---------- State, kept per run of the road (client.js resets it) ----------
let S = null;
let YOU = null;
export function resetLarchFolk() {
  S = { woke: new Map(), band: 0, seen: new Map(), pip: { st: 'home', x: 4004, t: 0, f: -1 }, hunt: { st: 'wait', t: 0 }, say: null, t: 0, lives: null, chips: [] };
  resetMill();
}
// Where you are this frame (client.js, before the world is drawn next frame).
export function larchYou(me) {
  YOU = me ? { x: me.x, y: me.y, out: !(me.lives > 0) } : null;
}
// Pip's words, for client.js to bubble: { text, who, x, y, at } or null.
export const larchLine = () => S?.say ?? null;

function wakeAge(P, now) {
  if (P.wake == null) return 1e9;
  let t = S.woke.get(P.id);
  if (t == null) {
    if (!YOU || YOU.x < P.wake) return -1;
    t = YOU.x > P.wake + 700 ? now - 1e7 : now;
    S.woke.set(P.id, t);
  }
  return now - t;
}
// The beat (in beats, fractional) while the band plays: the song's own clock, or the page's when the music is off.
function beatOf(now) {
  if (!S.band) return null;
  return musicBeat('tavern') ?? ((now - S.band) / 1000) * (112 / 60);
}
// How much the band moves someone (0-1) by how far they are from it.
const vibeAt = (x) => (S.band ? clamp01((1150 - Math.abs(x - TX)) / 650) : 0);
// Heads turn as you pass (Adrian, Nov 21): toward you while you're near (watchers), or for a moment (busy hands), then back.
function turned(P, now, range = 150) {
  if (!YOU || YOU.out || Math.abs(YOU.y - P.y) > 70) return null;
  const d = Math.abs(YOU.x - P.x);
  let s = S.seen.get(P.id);
  if (d < range) {
    if (!s) S.seen.set(P.id, (s = now + ((P.x * 37) % 280)));
  } else if (d > range + 110) S.seen.delete(P.id);
  if (!s || now < s) return null;
  if (!P.watch && now - s > 1300) return null;
  return YOU.x < P.x ? -1 : 1;
}

// ---------- Drawing ----------
export function drawLarchFolk(g, l, r, now) {
  if (!S) resetLarchFolk();
  const dt = Math.min(0.05, Math.max(0, (now - (S.t || now)) / 1000));
  S.t = now;
  // The band's been playing since before you came (Nov 21, later, Adrian: the song from the start of the area).
  if (!S.band) S.band = now;
  const beat = beatOf(now);
  const tavern = TAVERN.x1 + 60 > l && TAVERN.x0 - 60 < r;
  if (tavern) drawTavern(g, now, beat);
  for (const P of PEOPLE) {
    if (P.inside || P.x < l - 80 || P.x > r + 80) continue;
    drawOne(g, P, now, beat);
  }
  if (4004 > l - 900 && 4004 < r + 1400) drawPip(g, now, dt);
  if (r > 5900) drawHunters(g, now);
  if (r > 5100 && l < 5600) drawWater(g, now);
  if (HERB.x0 && r > HERB.x0 - 60 && l < HERB.x1 + 60) drawHessa(g, now);
  if (r > YARD.hutch - 80 && l < YARD.cart + 200) drawYard(g, now);
  drawParrots(g, l, r, now, YOU);
  // Chips off the woodcutter's block.
  S.chips = S.chips.filter((c) => now - c.t < 700);
  for (const c of S.chips) {
    const u = (now - c.t) / 1000;
    ell(g, '#c8a878', c.x + c.vx * u, c.y + c.vy * u + 300 * u * u, 1.6, 1);
  }
}

// One villager out in the village: their morning, then their job.
function drawOne(g, P, now, beat) {
  const age = wakeAge(P, now);
  if (age < 0) return;
  const st = { x: P.x, y: P.y, f: P.f, pose: 'stand', hands: P.hands ?? REST };
  // Out of their door and over to their spot, fading in through the doorway.
  if (P.door != null && age < 1e8) {
    const dist = Math.abs(P.x - P.door);
    const T = (dist / 62) * 1000 + 500;
    if (age < T) {
      const u = clamp01((age - 500) / (T - 500));
      st.x = P.door + (P.x - P.door) * u;
      st.f = P.x >= P.door ? 1 : -1;
      st.pose = u > 0 && u < 1 ? 'walk' : 'stand';
      st.walk = (Math.abs(st.x - P.door) / STRIDE.walk) % 1;
      st.alpha = clamp01(age / 400);
      if (P.item === 'axe' || P.item === 'hammer') st.item = '';
      body(g, P, st);
      return;
    }
  }
  const t = age < 1e8 ? age - ((Math.abs(P.x - (P.door ?? P.x)) / 62) * 1000 + 500) : now;
  const look = turned(P, now);
  const v = vibeAt(P.x);
  const sync = beat != null && Math.abs(P.x - TX) < 1500;
  switch (P.job) {
    case 'chop': {
      // Dec 6 (Adrian: upgrade the guy splitting wood): his own pace, one round a cycle. He leans in and sets a round on the block (his
      // axe stood against it), takes the axe up and rests its bit on the round to aim, swings it up over and behind his head, holds, brings
      // it down hard; the round splits, the halves jump off either side and fall, chips fly; he works the axe out, stands, and the halves
      // go before the next one. Angles stepped by 6° so his sprites stay few. Mine, unseen.
      const T = 2800;
      const ph = (now % T) / T;
      const gy = groundAt(BLOCK_X) ?? 395;
      const by = gy - BLOCK_H;
      const E = (u) => u * u * (3 - 2 * u);
      const stepU = (u) => Math.round(u * 8) / 8;
      let th = 40;
      let lean = 0.06;
      let whole = [BLOCK_X, by];
      let split = -1;
      let leaning = false;
      st.face = undefined;
      st.sq = 0;
      if (look) {
        st.f = look;
        lean = 0;
      } else if (ph < 0.18) {
        const u = ph / 0.18;
        const lift = stepU(E(clamp01((u - 0.15) / 0.7)));
        whole = [BLOCK_X - 11 * P.f * (1 - lift), gy - (gy - by) * lift - Math.sin(lift * PI) * 6];
        const hx = (whole[0] - P.x) * P.f;
        const hy = whole[1] - gy - 9;
        st.hands = [[hx - 5, hy + 2], [hx + 4, hy]];
        st.item = '';
        lean = 0.06 + Math.round(Math.sin(u * PI) * 6) / 20;
        leaning = true;
      } else if (ph < 0.26) th = 40 - 18 * E((ph - 0.18) / 0.08);
      else if (ph < 0.52) {
        const u = E((ph - 0.26) / 0.26);
        th = 22 + (-118 - 22) * u;
        lean = 0.12 - 0.22 * u;
      } else if (ph < 0.58) {
        th = -118;
        lean = -0.1;
      } else if (ph < 0.64) {
        const u = (ph - 0.58) / 0.06;
        th = -118 + 142 * u ** 2.4;
        lean = -0.1 + 0.36 * u;
        st.face = 'effort';
      } else if (ph < 0.76) {
        th = 24;
        lean = 0.26;
        st.face = 'effort';
        st.sq = 0.05 * (1 - (ph - 0.64) / 0.12);
      } else if (ph < 0.86) {
        const u = E((ph - 0.76) / 0.1);
        th = 24 + 16 * u;
        lean = 0.26 - 0.2 * u;
      } else th = 40 + Math.sin(now / 400) * 3;
      if (!look && ph >= 0.64) {
        split = ((ph - 0.64) * T) / 1000;
        whole = null;
      }
      if (st.hands == null || st.item !== '') {
        th = Math.round(th / 6) * 6;
        const a = (th * PI) / 180;
        st.hands = [[AXS[0] + Math.cos(a) * 11, AXS[1] + Math.sin(a) * 11], [AXS[0] + Math.cos(a) * 15.5, AXS[1] + Math.sin(a) * 15.5]];
        st.ax = th;
      }
      st.lean = lean;
      if (split >= 0 && !P.hit) {
        P.hit = 1;
        for (let i = 0; i < 7; i++) S.chips.push({ x: BLOCK_X + (i - 3) * 1.5, y: by - 8, vx: (i - 3) * 34, vy: -110 - (i % 3) * 40, t: now });
      } else if (split < 0) P.hit = 0;
      // The axe stood against the block while he sets the round.
      if (leaning) {
        const d = P.f;
        inkLine(g, '#8a6a46', 1.8, [[BLOCK_X + 16 * d, gy - 1.5], [BLOCK_X + 9 * d, by - 15]]);
        shape(g, [[BLOCK_X + 12 * d, gy - 1], [BLOCK_X + 21 * d, gy - 1], [BLOCK_X + 20 * d, gy - 6], [BLOCK_X + 14 * d, gy - 6]], '#7a7e86', INK, 0.9);
      }
      if (whole) round(g, whole[0], whole[1]);
      if (split >= 0) {
        const fade = ph > 0.93 ? (1 - ph) / 0.07 : 1;
        for (const sd of [-1, 1]) {
          const vx = sd < 0 ? -48 : 36;
          const G = 620;
          const y0 = by - 6.5;
          const land = gy - 3.2;
          const tl = (95 + Math.sqrt(95 * 95 + 2 * G * (land - y0))) / G;
          const t = Math.min(split, tl);
          half(g, BLOCK_X + sd * 2.8 + vx * t, y0 - 95 * t + (G * t * t) / 2, sd * Math.min(PI / 2, t * 8), sd, fade);
        }
      }
      break;
    }
    case 'hammer': {
      const ph = sync ? beat % 1 : (now / 700) % 1;
      const down = ph < 0.2;
      st.fr = down ? 0 : 1;
      st.hands = down ? H.hamDown : H.hamUp;
      st.face = 'effort';
      if (look) {
        st.fr = 0;
        st.hands = H.hamDown;
        st.face = undefined;
      } else if (down) {
        const u = ph / 0.2;
        for (let i = 0; i < 6; i++) {
          const a = -PI / 2 + (i - 2.5) * 0.45;
          const d = 4 + u * (14 + (i % 3) * 6);
          ell(g, `rgba(255,${190 + i * 8},90,${(1 - u).toFixed(2)})`, 2541 + Math.cos(a) * d, 364 + Math.sin(a) * d + u * u * 8, 1.2, 1.2);
        }
      }
      break;
    }
    case 'lever': {
      // The miller pulls the sluice open once, and the wheel takes the water.
      const u = clamp01(t / 900);
      st.hands = u < 0.5 ? H.leverUp : H.leverDown;
      st.face = u < 1 ? 'effort' : undefined;
      if (u >= 0.6) startMill(age > 1e8 ? now - 6000 : now - (t - 540));
      const ang = -0.9 + 1.5 * ease(u);
      logV(g, P.x + 11, P.y - 34, P.y, 5);
      inkLine(g, '#8a6a46', 1.8, [[P.x + 13, P.y - 30], [P.x + 13 + Math.sin(ang) * 20, P.y - 30 - Math.cos(ang) * 20]]);
      if (u >= 1) {
        st.hands = REST;
        st.f = look ?? 1;
      }
      break;
    }
    case 'chess':
      drawChessMan(st, P, now, look);
      break;
    case 'fish':
      drawRod(g, P, st, now);
      if (look) st.f = look;
      break;
    case 'peg': {
      // Down to the basket, up to the line, pegging.
      const ph = (t / 3200) % 1;
      const upNow = ph > 0.45;
      st.fr = upNow ? 1 : 0;
      st.hands = upNow ? H.pegUp : H.pegDown;
      st.lean = upNow ? 0 : 0.28;
      if (look) {
        st.f = look;
        st.lean = 0;
      }
      drawWashing(g, now, upNow ? ph : 0);
      break;
    }
    case 'scrape': {
      const ph = (t / 700) % 1;
      st.hands = ph < 0.5 ? H.scrapeA : H.scrapeB;
      st.lean = 0.15;
      if (look) {
        st.f = look;
        st.lean = 0;
      }
      // The hide over its sloping beam.
      const y = P.y;
      beam(g, P.x - 26, y, P.x - 12, y - 30, 4, '#6a4a30');
      shape(g, [[P.x - 30, y - 6], [P.x - 16, y - 34], [P.x - 10, y - 31], [P.x - 20, y - 2]], '#9b7a55', LINE, 0.8);
      break;
    }
    case 'spar': {
      // Two boys with sticks: one thrusts, the other guards, then the other way round, stepping in and back.
      const ph = (t / 520) % 2;
      const mine = Math.floor(ph) === P.k;
      st.hands = mine ? H.thrust : H.guard;
      st.fr = mine ? 0 : 1;
      st.x = P.x + Math.sin(t / 900) * 5 + (mine ? P.f * 3 : -P.f * 2);
      st.bob = mine ? -Math.sin((ph % 1) * PI) * 3 : 0;
      st.face = mine ? 'grit' : 'focus';
      if (look && P.k === 0) {
        st.f = look;
        st.hands = REST;
        st.face = 'surprised';
      }
      break;
    }
    case 'chase': {
      // A girl after a hen round the larder, the hen always a little ahead.
      const k = t / 1000;
      const hx = 4205 + Math.sin(k * 0.9) * 75;
      const dir = Math.cos(k * 0.9) >= 0 ? 1 : -1;
      const hy = groundAt(hx) ?? 195;
      hen(g, hx, hy, dir, now, 7, ['#ece6d8', '#d6cdbc', '#2a2a2a', '#4a4844', 'rgba(40,40,40,.55)'], sunAt(hx, hy - 10), 'walk');
      st.x = hx - dir * 26;
      st.y = groundAt(st.x) ?? 195;
      st.f = dir;
      st.pose = 'walk';
      st.walk = (k * 2.6) % 1;
      st.hands = H.danceA;
      st.bob = -Math.abs(Math.sin(k * 8)) * 1.5;
      break;
    }
    default:
      if (look) st.f = look;
  }
  // In earshot, a nod on the beat (Nov 21, later, Adrian: not the chess players, the fisher or the miller; they keep still).
  if (v > 0 && beat != null && !['chop', 'hammer', 'chess', 'fish', 'lever'].includes(P.job)) st.bob = (st.bob ?? 0) - 1.6 * v * Math.abs(Math.sin(beat * PI));
  body(g, P, st);
  if (P.job === 'chess') drawChessBoard(g, now);
}

// The old men at chess on a barrel: one thinks, chin in hand, while the other waits arms crossed; a move, then the other way round.
function drawChessMan(st, P, now, look) {
  const turn = Math.floor(now / 7000) % 2;
  const u = (now % 7000) / 7000;
  if (turn === P.k) {
    st.hands = u > 0.85 && u < 0.95 ? H.move : H.chin;
    st.face = 'focus';
    st.lean = 0.08;
  } else {
    st.hands = H.cross;
    st.face = u > 0.6 ? 'shut' : undefined;
  }
  if (look) {
    st.f = look;
    st.lean = 0;
  }
}
function drawChessBoard(g, now) {
  const x = 2829;
  const y = groundAt(x) ?? 395;
  barrel(g, x - 10, y - 26, 20, 26);
  plank(g, x - 13, y - 29, 26, 3.4, '#3a2a1e');
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i % 2 ? '#e6dcc4' : '#2a2420';
    g.fillRect(x - 12 + i * 4, y - 29, 4, 1.2);
  }
  const moved = Math.floor(now / 7000);
  for (let i = 0; i < 5; i++) {
    const px = x - 10 + ((i * 7 + moved * 3) % 20);
    shape(g, [[px - 1.2, y - 29], [px + 1.2, y - 29], [px + 0.6, y - 33], [px - 0.6, y - 33]], i % 2 ? '#f2ece0' : '#1a1410', LINE, 0.4);
  }
}
// The rod over the mill race, its line to a float riding the water; now and then a cast, now and then a fish.
function drawRod(g, P, st, now) {
  const f = P.f;
  const k = (now % 13000) / 13000;
  const flick = k < 0.08 ? Math.sin((k / 0.08) * PI) * 16 : 0;
  const hx = P.x + f * 11;
  const hy = P.y - 27;
  const tip = [P.x + f * 56, P.y - 64 - flick];
  inkLine(g, '#a88458', 1.6, [[hx - f * 4, hy + 3], tip]);
  const fx = P.x + f * 44;
  const fy = LF_LAVA - 1 + Math.sin(now / 500) * 0.8;
  g.strokeStyle = 'rgba(240,236,220,.8)';
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(tip[0], tip[1]);
  g.quadraticCurveTo((tip[0] + fx) / 2, (tip[1] + fy) / 2 + 10, fx, fy);
  g.stroke();
  ell(g, '#d84a2a', fx, fy - 1, 1.6, 2);
  ell(g, '#f2ece0', fx, fy - 2.6, 1.2, 0.8);
  if (k > 0.6 && k < 0.66) {
    const u = (k - 0.6) / 0.06;
    shape(g, [[fx - 4, fy - 8 * Math.sin(u * PI)], [fx + 4, fy - 9 * Math.sin(u * PI)], [fx, fy - 4 - 9 * Math.sin(u * PI)]], '#9aa4aa', LINE, 0.6);
  }
}
// The line the washer pegs to: two poles, three cloths, a fourth going up; all blown with the wind.
function drawWashing(g, now, ph) {
  const y = groundAt(3400) ?? 195;
  const [a, b] = [3356, 3446];
  for (const x of [a, b]) logV(g, x - 2, y - 68, y, 4);
  const wind = gust(now);
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push([a + ((b - a) * i) / 10, y - 66 + Math.sin((i / 10) * PI) * 7]);
  seg(g, '#c8b88e', 0.8, pts);
  const cols = ['#e6dcc4', '#8a3b2b', '#5d6f8a'];
  for (let i = 0; i < 3; i++) {
    const x = a + 14 + i * 22;
    const top = y - 66 + Math.sin(((x - a) / (b - a)) * PI) * 7;
    const sw = Math.sin(now / 700 + i) * 1.5 + wind * 9;
    shape(g, [[x - 8, top], [x + 8, top], [x + 8 - sw, top + 22], [x - 8 - sw, top + 22]], cols[i], LINE, 0.6);
    g.fillStyle = 'rgba(20,12,8,.18)';
    g.fillRect(x - 8, top, 3, 20);
  }
  void ph;
}

// ---------- The tavern ----------
function drawTavern(g, now, beat) {
  const on = beat != null;
  const T = TAVERN;
  const inArcade = YOU && !YOU.out && YOU.x > T.x0 && YOU.x < T.x1 && Math.abs(YOU.y - T.base) < 30;
  // The fire in the hearth, live: flames over the embers.
  {
    const [hx, hy] = T.hearth;
    for (let i = 0; i < 5; i++) {
      const u = ((now / 600 + i / 5) % 1 + 1) % 1;
      const fx = hx - 9 + i * 4.5 + Math.sin(now / 90 + i) * 1.5;
      const fh = 9 + Math.sin(now / 130 + i * 2) * 3 + (i % 2) * 3;
      shape(g, [[fx - 3, hy - 6], [fx + Math.sin(now / 70 + i) * 1.5, hy - 6 - fh], [fx + 3, hy - 6]], i % 2 ? 'rgba(255,190,80,.9)' : 'rgba(255,120,40,.85)');
      if (i < 3) ell(g, `rgba(255,200,120,${(0.8 * (1 - u)).toFixed(2)})`, hx - 4 + i * 4, hy - 14 - u * 26, 0.9, 0.9);
    }
  }
  for (const P of PEOPLE) {
    if (!P.inside) continue;
    const st = { x: P.x, y: P.y, f: P.f, pose: 'stand', hands: REST };
    const look = P.watch ? turned(P, now, 170) : null;
      const b = beat ?? 0;
    const pulse = Math.abs(Math.sin(b * PI));
    switch (P.job) {
      case 'horn':
        if (on) {
          const loud = Math.floor(b / 4) % 2 === 1 || b % 8 > 6;
          st.hands = loud ? H.hornUp : H.horn;
          st.fr = loud ? 1 : 0;
          st.lean = loud ? -0.12 : -0.04;
          st.face = 'shut';
          st.bob = -2 * pulse;
          st.sq = 0.03 * pulse;
          st.banner = P.banner;
          if (P.up) st.clip = T.rail + 1;
        } else {
          if (P.up) st.clip = T.rail + 1;
          st.item = 'hornDown';
          st.hands = H.hornDown;
        }
        break;
      case 'drum':
        if (on) {
          const hit = b % 1 < 0.22;
          st.hands = hit ? H.drumHit : H.drumUp;
          st.fr = hit ? 1 : 0;
          st.bob = -2.4 * pulse;
          st.face = 'focus';
        } else st.hands = H.drumHit;
        break;
      case 'dance':
        if (on) {
          // Arm in arm round each other: they trade sides every two bars, skipping, an arm up.
          const k = b / 8;
          const swap = Math.floor(k) % 2;
          const u = ease(clamp01((k % 1) / 0.25));
          const left = B[1][0] + 38;
          const right = B[1][1] - 10;
          const from = (P.k ^ swap) ? right : left;
          const to = (P.k ^ swap) ? left : right;
          st.x = from + (to - from) * u;
          st.f = u < 1 ? (to > from ? 1 : -1) : P.k ^ swap ? -1 : 1;
          st.pose = 'walk';
          st.walk = (b / 2) % 1;
          st.hands = Math.floor(b) % 2 ? H.danceA : H.danceB;
          st.bob = -4 * pulse;
          st.face = 'shut';
        }
        break;
      case 'table': {
        st.pose = 'sit';
        st.hands = H.mug;
        if (on) {
          const bar = Math.floor(b / 4);
          const k = b % 4;
          if (bar % 4 === 3 && k > 2.5) st.hands = H.cheers;
          else if ((bar + P.k) % 3 === 0 && k > 1 && k < 2.4) {
            st.hands = H.drink;
            st.lean = -0.12;
          }
          st.bob = -1.6 * pulse;
          st.rot = Math.sin(b * PI * 0.5 + P.k) * 0.04;
        }
        break;
      }
      case 'bar':
        st.hands = H.mug;
        st.lean = 0.08;
        if (on) {
          st.bob = -1.8 * pulse;
          if (Math.floor(b / 4) % 4 === 1 && b % 4 > 1) st.hands = H.drink;
        }
        if (look) st.f = look;
        break;
      case 'wipe': {
        const ph = on ? b % 1 : (now / 800) % 1;
        st.hands = ph < 0.5 ? H.wipeA : H.wipeB;
        st.bob = on ? -1.2 * pulse : 0;
        break;
      }
      case 'scout': {
        // Leaning on the rail at the gallery's end, watching the valley; now and then the telescope up to his eye for a long look, panning
        // slowly, then down again.
        const k = (now % 11000) / 11000;
        const scoping = k > 0.32 && k < 0.78;
        st.clip = T.rail + 1;
        st.hands = scoping ? H.scope : H.rail;
        st.fr = scoping ? 1 : 0;
        st.lean = scoping ? -0.03 : 0.1;
        st.face = scoping ? 'focus' : undefined;
        if (scoping) st.rot = Math.sin(((k - 0.32) / 0.46) * PI * 2) * 0.025;
        else if (look) st.f = look;
        break;
      }
      case 'boy': {
        // Bandaged; sitting low behind the rail, they stand when you come under the arches, and sit again once you're gone.
        const k = S.seen.get(P.id) ?? 0;
        const want = inArcade ? 1 : 0;
        const sp = 1 / (0.22 + P.k * 0.08);
        const s = clamp01(k + (want ? 1 : -1) * sp * 0.016);
        S.seen.set(P.id, s);
        st.y = P.y + 16 * (1 - ease(s));
        st.clip = T.rail + 1;
        st.face = s > 0.5 ? 'cold' : 'calm';
        st.hands = s > 0.5 ? REST : H.rail;
        if (s > 0.5 && YOU) st.f = YOU.x < P.x ? -1 : 1;
        else if (on) st.rot = Math.sin(b * PI * 0.5 + P.k) * 0.04;
        break;
      }
    }
    if (!on && P.job !== 'boy') st.bob = 0;
    body(g, P, st);
    // The table between the two drinkers, the bar in front of the barman.
    if (P.id === 'drinkB') {
      const tx = B[2][0] + 22;
      const ty = T.base - 23;
      plank(g, tx, ty, B[2][1] - B[2][0] - 44, 4, '#6a4a30');
      for (const lx of [tx + 3, B[2][1] - 25]) plank(g, lx, ty + 4, 3, 19, '#4a3422', true);
      ell(g, '#c8b48a', tx + 10, ty - 1, 2.2, 1.2);
      ell(g, '#7a5a3a', tx + 14, ty - 3, 1.6, 2.6);
    }
    if (P.id === 'barman') {
      const [a, b2] = T.bar;
      const bx = a + 22;
      plank(g, bx, T.base - 40, b2 - bx, 6, '#7a5838');
      for (let px = bx; px < b2; px += 8) plank(g, px, T.base - 34, 8, 34, ['#5e4228', '#563c24'][(px / 8) & 1], true);
      g.fillStyle = 'rgba(30,16,10,.35)';
      g.fillRect(bx, T.base - 34, b2 - bx, 34);
      g.fillStyle = 'rgba(255,190,120,.28)';
      g.fillRect(bx, T.base - 40, b2 - bx, 1.2);
    }
  }
}

// ---------- Vador, the old blacksmith (forge.js; Nov 22, Adrian: his name, an old man sitting in the blacksmith's; the rest mine) ----------
// On his stool facing the door, dozing by the fire, breathing; now and then a hand to his chin. You at his stool (near): eyes open on you.
export function drawVador(g, x, y, now, near) {
  const k = (now % 12000) / 12000;
  const chin = !near && k > 0.58 && k < 0.82;
  body(g, { id: 'vador', look: 'vador', inside: 1 }, { x, y, f: -1, pose: 'sit', hands: chin ? H.chin : REST, face: near || chin ? undefined : 'shut', bob: Math.sin(now / 1100) * 0.5 });
}

// ---------- The leather shop's keeper (den.js, inside the tanner's) ----------
// Behind the counter (the counter's top at `top` hides her below it): folding leather, now and then looking up at the door.
export function drawKeeper(g, x, y, top, now) {
  const k = (now % 9000) / 9000;
  const fold = k < 0.62;
  const hands = fold ? ((now / 650) % 1 < 0.5 ? H.wipeA : H.wipeB) : REST;
  body(g, { id: 'keeper', look: 'keeper', inside: 1 }, { x, y, f: -1, pose: 'stand', hands, lean: fold ? 0.14 : 0, face: fold ? 'focus' : undefined, clip: top });
}

// ---------- Pip's dare on the rope bridge ----------
const [BX0, BX1, BY0] = BRIDGE_SPAN;
const POST = BX0 - 28;
const PIP_DOOR = 4004;
// Dec 5 (Adrian: he talks too much): Pip says nothing now; his dare, run and laugh still play.
function say() {}
function drawPip(g, now, dt) {
  const p = S.pip;
  const P = { id: 'pip', look: 'pip', x: p.x, y: 195 };
  if (!YOU) return;
  const fell = YOU.out || (YOU.x > BX0 - 30 && YOU.x < BX1 + 30 && YOU.y > BY0 + 60);
  const onBridge = !YOU.out && YOU.x > BX0 + 30 && YOU.x < BX1 && Math.abs(YOU.y - BY0) < 22;
  if (S.say && now - S.say.at > 3200) S.say = null;
  // Past it all already (a flag further on): he's home.
  if (['home', 'out', 'follow'].includes(p.st) && YOU.x > BX1 + 200) p.st = 'gone';
  const go = (to, sp) => {
    const d = to - p.x;
    const step = Math.sign(d) * Math.min(Math.abs(d), sp * dt);
    p.x += step;
    if (Math.abs(step) > 0.01) {
      p.f = Math.sign(step);
      p.walkD = (p.walkD ?? 0) + Math.abs(step);
    }
    return Math.abs(to - p.x) < 1;
  };
  let pose = 'stand';
  let hands = REST;
  let face;
  const moving = (fn) => {
    const was = p.x;
    const done = fn();
    if (Math.abs(p.x - was) > 0.01) pose = 'walk';
    return done;
  };
  switch (p.st) {
    case 'home':
      if (YOU.x > 3650) {
        p.st = 'out';
        p.t = now;
      } else return;
      break;
    case 'out':
      // Out of his door, then he sees you and freezes.
      if (moving(() => go(PIP_DOOR + 40, 80))) {
        p.f = YOU.x < p.x ? -1 : 1;
        face = 'surprised';
        if (now - p.t > 2200) p.st = 'follow';
      }
      break;
    case 'follow': {
      // A few steps behind you, never too close.
      const want = YOU.x > p.x + 130 ? YOU.x - 120 : p.x;
      moving(() => go(Math.min(BX0 - 90, want), Math.abs(want - p.x) > 80 ? 110 : 70));
      if (pose === 'stand') p.f = YOU.x < p.x ? -1 : 1;
      if (YOU.x > 4380 && !YOU.out) {
        p.st = 'run';
        p.t = now;
      }
      break;
    }
    case 'run':
      // Past you to the bridge's post, quick.
      if (moving(() => go(POST, 170))) {
        p.st = 'dare';
        p.t = now;
        p.f = -1;
        say('Bet you can’t cross it while it swings.', p.x, 195 - 66, now);
      }
      break;
    case 'dare': {
      const k = now - p.t;
      p.f = k < 1300 ? -1 : 1;
      if (k >= 1300 && k < 3700) {
        const beat = Math.floor((k - 1300) / 200);
        hands = beat % 2 ? H.shakeB : H.shakeA;
        face = 'grit';
        if (beat !== p.shook) {
          p.shook = beat;
          if (beat % 2) shakeBridge(26);
        }
      }
      if (k > 3700) {
        p.st = 'wait';
        p.t = now;
      }
      break;
    }
    case 'wait':
      p.f = YOU.x < p.x ? -1 : 1;
      if (onBridge) {
        p.st = 'cross';
        p.t = now;
      }
      break;
    case 'cross': {
      // Onto the bridge after you, slow, arms out, scared.
      if (now - p.t < 700) break;
      face = 'worried';
      hands = H.balance;
      if (YOU.x > BX1 + 10 && !YOU.out) {
        if (moving(() => go(BX1 + 34, 46))) {
          p.st = 'far';
          p.t = now;
        }
      } else moving(() => go(Math.max(BX0 + 10, Math.min(BX1 - 10, YOU.x - 90)), 46));
      break;
    }
    case 'far':
      // Across. He says nothing, then runs off home.
      p.f = YOU.x < p.x ? -1 : 1;
      if (now - p.t > 1700) {
        p.st = 'off';
        p.t = now;
      }
      break;
    case 'off':
      if (moving(() => go(PIP_DOOR, 160))) p.st = 'gone';
      break;
    case 'back':
      face = 'worried';
      if (moving(() => go(POST, 120))) p.st = 'wait';
      break;
    default:
      return;
  }
  // You fell: one laugh, from wherever he is.
  if (fell && !p.laughed && ['dare', 'wait', 'cross'].includes(p.st)) {
    p.laughed = 1;
    say('Ha!', p.x, 195 - 66, now);
    if (p.st === 'cross') p.st = 'back';
  }
  if (!fell && YOU.x < BX0 - 40) p.laughed = 0;
  // On the bridge he weighs on it and rides its dip.
  let y = groundAt(p.x) ?? 195;
  if (p.x > BX0 && p.x < BX1) {
    bridgeLoad(p.x);
    y = BY0 + bridgeDip(p.x);
  }
  if (S.say?.who === 'Pip') {
    S.say.x = p.x;
    S.say.y = y - 66;
  }
  const alpha = p.st === 'out' ? clamp01((now - p.t) / 400) : 1;
  const run = pose === 'walk' && (p.st === 'run' || p.st === 'off');
  body(g, P, { x: p.x, y, f: p.f, pose, hands: run ? H.danceA : hands, walk: ((p.walkD ?? 0) / (STRIDE.walk * 0.72)) % 1, face, alpha, bob: run ? -Math.abs(Math.sin((p.walkD ?? 0) / 9)) * 2 : 0 });
}

// ---------- The water carrier at the brook ----------
const W_DOOR = 5480;
// Nov 23: the brook over the landing went with the fall; she fills at the spring's trough there instead.
const W_BROOK = 5314;
const W_OFF = true;
function drawWater(g, now) {
  // Nov 23 (Adrian): the trough she filled at is gone, so she's off until she's given somewhere to fill.
  if (!YOU || YOU.x < 4900 || W_OFF) return;
  S.wt ??= now;
  const walk = ((W_DOOR - W_BROOK) / 50) * 1000;
  const cyc = walk * 2 + 2600 + 2400;
  const t = (now - S.wt) % cyc;
  const P = { id: 'water', look: 'water', item: 'yoke' };
  const st = { y: 0, f: -1, pose: 'walk', hands: H.yoke, fr: 0 };
  if (t < walk) {
    st.x = W_DOOR - (W_DOOR - W_BROOK) * (t / walk);
    st.alpha = clamp01(t / 400);
  } else if (t < walk + 2600) {
    st.x = W_BROOK;
    st.pose = 'stand';
    st.lean = 0.35;
    st.fr = t > walk + 1300 ? 1 : 0;
  } else if (t < walk * 2 + 2600) {
    const u = (t - walk - 2600) / walk;
    st.x = W_BROOK + (W_DOOR - W_BROOK) * u;
    st.f = 1;
    st.fr = 1;
    st.alpha = clamp01((1 - u) * walk / 400);
  } else return;
  st.walk = (Math.abs(st.x - W_DOOR) / STRIDE.walk) % 1;
  st.y = groundAt(st.x) ?? 195;
  const look = turned({ ...P, x: st.x, y: st.y, watch: 0 }, now);
  if (look && st.pose === 'stand') st.f = look;
  body(g, P, st);
}

// ---------- Hessa at her counter (Nov 23): the pestle round the mortar, looking up at you as you come ----------
function drawHessa(g, now) {
  const x = HERB.x0 + 19;
  // She stands on a step behind the counter, so more than her head shows over it.
  const y = HERB.base - 10;
  const P = { id: 'hessa', look: 'hessa', watch: 1 };
  const look = turned({ ...P, x, y }, now, 170);
  const grind = !look && (now / 5200) % 1 < 0.75;
  const ph = (now / 420) % 1;
  const st = { x, y, f: look ?? -1, pose: 'stand', hands: grind ? (ph < 0.5 ? H.grindA : H.grindB) : REST, clip: HERB.base - 32, lean: grind ? 0.1 : 0 };
  body(g, P, st);
  // The pestle: in her hand while she grinds, else stood in the mortar.
  const m = [HERB.x0 + 8, HERB.base - 39];
  const hand = grind ? [x - (ph < 0.5 ? 11 : 14), y - (ph < 0.5 ? 33 : 31)] : [m[0] + 3, m[1] - 9];
  inkLine(g, '#b8b0a0', 2, [[m[0] + (grind ? Math.sin(ph * TAU) * 2.5 : 1), m[1] + 1], hand]);
}

// ---------- The trap yard alive (Nov 23, Adrian: add more life here) ----------
// The rabbits in their hutches (sitting, ears flicking, noses going, a hop now and then, the first one to the girl's carrot), a loose one
// grazing by them, the girl feeding them, the bear in the cage cart (pacing, breathing; up on its hind legs at the bars, huffing, when
// you come close), sparrows pecking by the cart that fly up to its roof when you near and come back, a cat asleep on the cage, tail going.
const YARD = { hutch: PROPS.find(([k]) => k === 'hutches')?.[1] ?? 5885, cart: PROPS.find(([k]) => k === 'cagecart')?.[1] ?? 6000 };
const RABBITS = [['#d8d0c2', '#c8b8a8'], ['#a08a70', '#8a7460'], ['#5a5048', '#4a4038']];
function rabbit(g, x, y, f, [fur, ear], now, i, hop = 0) {
  g.save();
  g.translate(x, y - hop);
  g.scale(f, 1);
  const flick = Math.sin(now / 700 + i * 3) > 0.92 ? 0.5 : 0;
  ell(g, fur, 0, 0, 6, 4.4);
  ell(g, '#f2ece2', -5.5, -1, 1.8, 1.8);
  ell(g, fur, 5, -4, 3, 2.8);
  ell(g, ear, 4.5, -9, 1, 3.4, 0.2 + flick);
  ell(g, fur, 6.5, -8.5, 1, 3.2, 0.4);
  ell(g, INK, 6.6, -4.4, 0.7, 0.7);
  const tw = Math.sin(now / 90 + i) > 0.3 ? 0.4 : 0;
  ell(g, '#d89a9a', 8 + tw * 0.4, -3.4, 0.7, 0.6);
  seg(g, fur, 1.4, [[2, 3.6], [4, 4.4]]);
  g.restore();
}
function drawYard(g, now) {
  const hy = groundAt(YARD.hutch) ?? 270;
  // The girl at the first hutch, a carrot through its mesh, then back to her basket.
  const kx = YARD.hutch - 14;
  const feeding = (now / 6000) % 1 < 0.6;
  const kidP = { id: 'rabbitkid', look: 'rabbitkid', watch: 0 };
  const look = turned({ ...kidP, x: kx, y: hy }, now);
  const st = { x: kx, y: hy, f: look ?? 1, pose: 'stand', hands: feeding && !look ? H.feed : REST, lean: feeding && !look ? 0.2 : 0 };
  ell(g, '#6a4a2a', kx - 14, hy - 4, 7, 4.4);
  for (let k = 0; k < 3; k++) seg(g, '#e07a2a', 1.6, [[kx - 18 + k * 3, hy - 7], [kx - 16 + k * 3, hy - 11]]);
  body(g, kidP, st);
  if (feeding && !look) {
    seg(g, '#e07a2a', 2, [[kx + 10, hy - 19], [kx + 18, hy - 20]]);
    seg(g, '#4f7a34', 1.2, [[kx + 9, hy - 19], [kx + 6, hy - 22]]);
  }
  // The hutches' rabbits, then the mesh over each.
  for (let i = 0; i < 3; i++) {
    const hx = YARD.hutch + i * 30;
    const T = 4200 + i * 900;
    const ph = ((now + i * 1700) % T) / T;
    let rx = hx + 13 + Math.sin((now + i * 900) / 2600) * 4;
    let f = Math.cos((now + i * 900) / 2600) >= 0 ? 1 : -1;
    if (i === 0 && feeding) {
      rx = hx + 8;
      f = -1;
    }
    const hop = ph > 0.92 ? Math.sin(((ph - 0.92) / 0.08) * PI) * 4 : 0;
    rabbit(g, rx, hy - 19, f, RABBITS[i], now, i, hop);
    g.strokeStyle = 'rgba(150,150,150,.55)';
    g.lineWidth = 0.4;
    g.beginPath();
    for (let q = 0; q < 6; q++) {
      g.moveTo(hx + 3 + q * 4, hy - 32);
      g.lineTo(hx + 3 + q * 4, hy - 14);
      g.moveTo(hx + 3, hy - 32 + q * 3.6);
      g.lineTo(hx + 23, hy - 32 + q * 3.6);
    }
    g.stroke();
  }
  // A loose one grazing in front of the hutches: a few hops, a nibble, a look round.
  {
    const k = now / 1000;
    const step = Math.floor(k / 2.2);
    const u = (k / 2.2) % 1;
    const at = (n) => YARD.hutch + 30 + Math.sin(n * 1.7) * 34;
    const x0 = at(step);
    const x1 = at(step + 1);
    const moving = u < 0.35;
    const x = moving ? x0 + (x1 - x0) * (u / 0.35) : x1;
    const hop = moving ? Math.abs(Math.sin((u / 0.35) * PI * 3)) * 3 : 0;
    rabbit(g, x, hy + 4, x1 >= x0 ? 1 : -1, ['#b8a48a', '#a08a70'], now, 5, hop);
  }
  // The bear: pacing, breathing; when you come close, up at the bars, a huff of breath.
  const cx = YARD.cart;
  const cy = groundAt(cx) ?? 270;
  const you = YOU && !YOU.out && Math.abs(YOU.y - cy) < 60 && Math.abs(YOU.x - (cx + 50)) < 150;
  S.bear ??= { up: 0 };
  S.bear.up += ((you ? 1 : 0) - S.bear.up) * 0.06;
  const up = S.bear.up;
  const pace = Math.sin(now / 4200);
  const bx = cx + 48 + pace * 16 * (1 - up) + up * (YOU && YOU.x < cx + 50 ? -22 : 22);
  const bf = up > 0.3 ? (YOU && YOU.x < cx + 50 ? -1 : 1) : Math.cos(now / 4200) >= 0 ? 1 : -1;
  bear(g, bx, cy - 22, bf, up, now);
  if (up > 0.6 && (now / 2400) % 1 < 0.3) {
    const u = ((now / 2400) % 1) / 0.3;
    glow(g, '230,236,244', bx + bf * (24 + u * 12), cy - 66 - up * 10 - u * 6, 5 + u * 8, 0.35 * (1 - u), 4 + u * 5);
  }
  // The bars and rails over it.
  const lit = sunAt(cx + 50, cy - 50) > 0.5;
  for (let x = cx + 2; x < cx + 102; x += 12) {
    g.fillStyle = INK;
    g.fillRect(x - 0.6, cy - 88, 7.2, 66);
    g.fillStyle = lit ? '#5c412c' : '#46301f';
    g.fillRect(x, cy - 88, 6, 66);
    g.fillStyle = lit ? 'rgba(255,214,160,.35)' : 'rgba(200,180,150,.2)';
    g.fillRect(x + 4.2, cy - 88, 1.4, 66);
  }
  for (const [y, h] of [[cy - 92, 6], [cy - 58, 4]]) {
    g.fillStyle = INK;
    g.fillRect(cx - 4.6, y - 0.6, 111, h + 1.2);
    g.fillStyle = lit ? '#5a3e28' : '#45301e';
    g.fillRect(cx - 4, y, 110, h);
    g.fillStyle = 'rgba(255,224,186,.26)';
    g.fillRect(cx - 4, y, 110, 1);
  }
  // A cat asleep on the cage's roof, its tail hanging over and going.
  {
    const tx = cx + 22;
    const ty = cy - 92;
    ell(g, '#5a544c', tx, ty - 4, 9, 4.4);
    ell(g, '#5a544c', tx + 8, ty - 5, 4, 3.4);
    shape(g, [[tx + 6, ty - 7.6], [tx + 7.4, ty - 11], [tx + 9, ty - 8]], '#5a544c');
    shape(g, [[tx + 9.6, ty - 7.6], [tx + 11.4, ty - 10.6], [tx + 12, ty - 7]], '#5a544c');
    seg(g, INK, 0.6, [[tx + 8.6, ty - 5.2], [tx + 10.4, ty - 5]]);
    const sw = Math.sin(now / 600) * 5;
    seg(g, '#5a544c', 2.2, [[tx - 8, ty - 2], [tx - 12, ty + 6], [tx - 11 + sw, ty + 14]]);
    ell(g, 'rgba(255,220,180,.2)', tx + 2, ty - 7, 6, 1.2);
  }
  // Sparrows by the cart: pecking, hopping; up onto the cage's roof when you near, back down once you've gone.
  S.birds ??= [0, 1, 2, 3, 4].map((i) => ({ x: cx + 8 + i * 26, home: cx + 8 + i * 26, air: 0, t: 0 }));
  for (const [i, b] of S.birds.entries()) {
    const near = YOU && !YOU.out && Math.abs(YOU.x - b.home) < 90 && Math.abs(YOU.y - cy) < 60;
    if (near && b.air === 0) {
      b.air = 1;
      b.t = now;
    } else if (!near && b.air === 1 && now - b.t > 4000) {
      b.air = 2;
      b.t = now;
    } else if (b.air === 2 && now - b.t > 900) b.air = 0;
    const roof = [cx + 40 + i * 13, cy - 93];
    const ground = [b.home + Math.sin(now / 1300 + i * 2) * 8, cy];
    let p;
    let flying = false;
    if (b.air === 0) p = ground;
    else {
      const u = clamp01((now - b.t) / 900);
      const [a, c] = b.air === 1 ? [ground, roof] : [roof, ground];
      p = [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - Math.sin(u * PI) * 24];
      flying = u < 1;
    }
    const f = Math.sin(now / 1300 + i * 2 + 0.3) >= Math.sin(now / 1300 + i * 2) ? 1 : -1;
    sparrow(g, p[0], p[1], f, flying, now, i);
  }
}
function sparrow(g, x, y, f, flying, now, i) {
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  const peck = !flying && Math.sin(now / 240 + i * 1.9) > 0.6;
  ell(g, '#7a5a3a', 0, -3, 3.4, 2.4);
  ell(g, '#c8b8a0', 0.6, -2.2, 2.2, 1.2);
  shape(g, [[-3, -3.6], [-6.4, -5], [-6, -3], [-3, -2.4]], '#5a4028');
  ell(g, '#6a4a2e', peck ? 3 : 2.6, peck ? -2 : -5, 1.9, 1.7);
  seg(g, '#3a3028', 0.8, [[peck ? 4.6 : 4.2, peck ? -1.4 : -5], [peck ? 5.6 : 5.4, peck ? -0.4 : -4.8]]);
  if (flying) {
    const fl = Math.sin(now / 40 + i);
    shape(g, [[0, -4], [-2, -4 - 5 * fl], [-4.5, -4 - 4 * fl], [-2, -3]], '#5a4028');
  } else {
    seg(g, '#3a3028', 0.6, [[0, -1], [0, 0]]);
    shape(g, [[-1.5, -4.2], [1.6, -3.6], [-0.6, -2.2]], '#5a4028');
  }
  g.restore();
}
// The bear in the cage cart: a big dark body on all fours (or up on its hind legs at the bars, `up` 0-1), breathing, ears, a pale
// muzzle, an eye that catches the light.
function bear(g, x, y, f, up, now) {
  const br = Math.sin(now / 900) * 0.8;
  g.save();
  g.translate(x, y);
  g.scale(f, 1);
  const fur = '#4a3220';
  const furL = '#6e5034';
  // Hind legs, body (tilting up as it rises), forelegs (on the floor, or up on a bar), head.
  ell(g, fur, -18, -6, 7, 7);
  g.save();
  g.translate(-14, -10);
  g.rotate(-up * 1.1);
  ell(g, fur, 18, -6 - br * 0.4, 24, 15 + br);
  ell(g, furL, 22, -14, 14, 4, -0.1);
  g.restore();
  const sh = [-14 + Math.cos(-up * 1.1) * 32, -10 + Math.sin(-up * 1.1) * 32 - 6];
  if (up > 0.5) {
    seg(g, fur, 7, [[sh[0], sh[1] + 4], [sh[0] + 10, sh[1] - 4]]);
    ell(g, '#3a2a20', sh[0] + 11, sh[1] - 5, 4, 3);
  } else {
    seg(g, fur, 7, [[sh[0] - 2, sh[1] + 6], [sh[0], 0]]);
    seg(g, fur, 6, [[sh[0] - 12, sh[1] + 8], [sh[0] - 10, 0]]);
  }
  const hx = sh[0] + 10;
  const hy = sh[1] - 2 - up * 4 + br * 0.3;
  ell(g, fur, hx, hy, 11, 9.5);
  ell(g, fur, hx - 6, hy - 9, 3.4, 3.4);
  ell(g, fur, hx + 3, hy - 10, 3.4, 3.4);
  ell(g, '#a08466', hx + 9, hy + 3, 6, 4.5);
  seg(g, 'rgba(255,214,160,.35)', 1.4, [[hx - 6, hy - 8], [hx + 4, hy - 9.5]]);
  ell(g, '#120c08', hx + 13, hy + 2, 1.7, 1.3);
  if (up > 0.6) ell(g, '#3a1a14', hx + 10, hy + 7, 3, 1.4);
  if ((now / 3100) % 1 > 0.04) ell(g, '#ffd08a', hx + 4, hy - 3, 1.2, 1);
  g.restore();
}

// ---------- The hunters home: a stag slung from a pole between them, their nets full on their backs ----------
const HUNT_FROM = 6880;
const HUNT_TO = 6530;
const HOOK = [6472, (groundAt(6440) ?? 270) - 88];
function drawHunters(g, now) {
  const h = S.hunt;
  if (h.st === 'wait') {
    if (!YOU || YOU.x < 5500) return;
    h.st = 'walk';
    h.t = YOU.x > 6300 ? now - 1e6 : now;
  }
  const v = 30;
  const k = (now - h.t) / 1000;
  const front = Math.max(HUNT_TO, HUNT_FROM - k * v);
  const arrived = front <= HUNT_TO;
  const ta = (HUNT_FROM - HUNT_TO) / v;
  const lift = arrived ? clamp01((k - ta - 0.6) / 1.4) : 0;
  const gap = 74;
  const men = [{ look: 'hunterA', x: front, net: 'rabbit' }, { look: 'hunterB', x: front + gap, net: 'birds' }];
  const ys = men.map((m) => groundAt(m.x) ?? 270);
  const walkD = HUNT_FROM - front;
  // The stag: under the pole while carried, then onto the post's hook.
  const pole = men.map((m, i) => [m.x - 4, ys[i] - 40 + (arrived ? 0 : -Math.abs(Math.sin((walkD + i * 20) / 11)) * 1.2)]);
  for (const [i, m] of men.entries()) {
    const y = ys[i];
    // The net on his back first, behind him.
    net(g, m.x + 9, y - 36, m.net, now + i * 300);
    const st = { x: m.x, y, f: -1, pose: arrived ? 'stand' : 'walk', walk: ((walkD + i * 24) / STRIDE.walk) % 1, hands: lift < 1 ? H.pole : i === 0 ? H.brow : REST };
    if (lift >= 1 && i === 1) st.f = 1;
    if (lift >= 1 && i === 0) st.hands = (now / 2400) % 1 < 0.3 ? H.brow : REST;
    const look = lift >= 1 ? turned({ id: 'hunt' + i, x: m.x, y, watch: 1 }, now) : null;
    if (look) st.f = look;
    body(g, { id: 'hunt' + i, look: m.look }, st);
  }
  const mid = [(pole[0][0] + pole[1][0]) / 2, (pole[0][1] + pole[1][1]) / 2];
  if (lift < 1) {
    const at = [mid[0] + (HOOK[0] - mid[0]) * ease(lift), mid[1] + (HOOK[1] - mid[1]) * ease(lift) - Math.sin(lift * PI) * 16];
    if (lift < 0.5) stagCarried(g, at[0], at[1]);
    else stagHung(g, at[0], at[1]);
    inkLine(g, '#8a6a44', 2, [[pole[0][0] - 10, pole[0][1] - 1 * (1 - lift)], [pole[1][0] + 10, pole[1][1]]]);
  } else stagHung(g, HOOK[0], HOOK[1]);
}
// The stag (Nov 23, Adrian: make it really look like a deer, carried it was bad). Carried: hooves tied over the pole (x, y its middle), legs
// bent at the knee and hock, the body slung under belly up, the white rump and tail behind, the neck down to a head hanging muzzle down,
// the rack under it. Hung: by the hind legs from the hook at x, y, the body straight down, the forelegs dangling past the neck, the head
// lowest, the rack spread. Shapes mine, unseen.
const DEER = { hide: ['#9c6a3e', '#7a5232'], dark: ['#6a4428', '#523620'], pale: '#e8dcc0', rump: '#f4eee2', hoof: '#2a1e14', bone: '#e4d8bc' };
function deerLeg(g, pts, c) {
  seg(g, INK, 3.8, pts);
  seg(g, c, 2.3, pts);
  const [hx, hy] = pts[0];
  ell(g, DEER.hoof, hx, hy, 1.9, 2.1);
}
function rack(g, x, y, d) {
  // One antler from x, y: a main beam curving out with three tines, ink under bone. d = 1 or -1 spreads it.
  const beamPts = [[x, y], [x - 5, y + 2 * d], [x - 10, y + 2 * d], [x - 15, y - 1 * d]];
  const tines = [[[x - 4, y + 2 * d], [x - 6, y + 8 * d]], [[x - 9, y + 2 * d], [x - 12, y + 8 * d]], [[x - 13, y + 0.5 * d], [x - 18, y + 4 * d]]];
  for (const [w, c] of [[2.8, INK], [1.5, DEER.bone]]) {
    seg(g, c, w, beamPts);
    for (const t of tines) seg(g, c, w * 0.85, t);
  }
}
function stagCarried(g, x, y) {
  const lit = sunAt(x, y + 20) > 0.5 ? 0 : 1;
  const hide = DEER.hide[lit];
  const dark = DEER.dark[lit];
  g.save();
  g.translate(x, y);
  g.scale(1.2, 1.2);
  // The far pair of legs, then the body, then the near pair over it.
  deerLeg(g, [[-10, 0], [-11, 9], [-12, 15]], dark);
  deerLeg(g, [[13, 0], [11, 8], [15, 14]], dark);
  shape(g, [[-19, 15], [-12, 12], [0, 11], [12, 11], [19, 13], [23, 18], [21, 24], [12, 27.5], [0, 28], [-12, 27], [-19, 22]], hide, INK, 1.3);
  shape(g, [[-18, 22], [-10, 25.5], [0, 26.5], [12, 26], [20, 23], [21, 24], [12, 27.5], [0, 28], [-12, 27], [-19, 22]], dark);
  ell(g, DEER.pale, 1, 13.4, 11, 2);
  ell(g, DEER.rump, 21, 18.5, 3, 4);
  shape(g, [[22, 15.5], [27.5, 14.5], [26, 19]], DEER.rump, INK, 0.8);
  deerLeg(g, [[-14, 0], [-14, 9], [-15.5, 15]], hide);
  deerLeg(g, [[9, 0], [8, 7.5], [11.5, 13]], hide);
  // The cord round each pair of hooves.
  seg(g, '#c8b88e', 1.2, [[-16.5, -1.6], [-7.5, 1.6]]);
  seg(g, '#c8b88e', 1.2, [[6.5, 1.6], [15.5, -1.6]]);
  // The neck down from the chest, the head hanging muzzle down: pale muzzle, nose, the eye shut, an ear back.
  shape(g, [[-18, 15], [-23, 18], [-27.5, 25], [-23, 27.5], [-17, 22]], hide, INK, 1.1);
  ell(g, DEER.pale, -21.5, 22.5, 2.2, 3.2, 0.6);
  rack(g, -26, 25, 1);
  shape(g, [[-29, 23.5], [-23, 26], [-23.5, 30.5], [-26, 34.5], [-29.5, 33.5], [-30.5, 28]], hide, INK, 1.1);
  ell(g, DEER.pale, -26.5, 32, 2.4, 1.8);
  ell(g, DEER.hoof, -27.8, 34.2, 1.5, 1.1);
  seg(g, INK, 0.8, [[-28.5, 28.3], [-26.3, 28.8]]);
  shape(g, [[-24, 24.5], [-18.5, 24], [-21.5, 27.5]], dark, INK, 0.8);
  rack(g, -24, 25.5, -1);
  g.restore();
}
function stagHung(g, x, y) {
  const lit = sunAt(x, y + 30) > 0.5 ? 0 : 1;
  const hide = DEER.hide[lit];
  const dark = DEER.dark[lit];
  g.save();
  g.translate(x, y);
  g.scale(1.2, 1.2);
  // The rope over the hook round both hind hooves.
  seg(g, '#c8b88e', 1.3, [[-3, 1], [0, -3], [3, 1]]);
  // The hind legs down to the rump: far, body, near.
  deerLeg(g, [[2, 2], [3.5, 11], [6, 18]], dark);
  // The body straight down, belly to the left (pale), back to the right (dark), the rump and tail on top.
  shape(g, [[-6, 17], [0, 14.5], [7, 17], [9.5, 26], [9, 38], [6, 46], [0, 48.5], [-6, 46], [-9, 37], [-8.5, 25]], hide, INK, 1.3);
  shape(g, [[6, 18], [9.5, 26], [9, 38], [6, 46], [4, 46], [6.5, 37], [7, 26]], dark);
  ell(g, DEER.pale, -6.5, 33, 1.8, 9);
  ell(g, DEER.rump, 0, 18.5, 5, 3.4);
  shape(g, [[-2, 15], [0, 9.5], [2.5, 15]], DEER.rump, INK, 0.8);
  deerLeg(g, [[-2, 2], [-3.5, 11], [-6, 18]], hide);
  // The forelegs dangling past the neck.
  for (const [d, c] of [[1, dark], [-1, hide]]) {
    const pts = [[5 * d, 45], [7 * d, 54], [6 * d, 63]].reverse();
    deerLeg(g, pts, c);
  }
  // The neck, the head lowest, muzzle down, the rack spread both ways.
  shape(g, [[-4.5, 46], [4.5, 46], [3.5, 55], [-3.5, 55]], hide, INK, 1.1);
  ell(g, DEER.pale, -1.5, 51, 2, 3);
  g.save();
  g.translate(0, 58);
  g.rotate(-PI / 2);
  rack(g, 0, -1.5, -1);
  rack(g, 0, 1.5, 1);
  g.restore();
  shape(g, [[-4, 54], [4, 54], [3.5, 62], [1.5, 67], [-1.5, 67], [-3.5, 62]], hide, INK, 1.1);
  ell(g, DEER.pale, 0, 64.5, 2.4, 2);
  ell(g, DEER.hoof, 0, 66.8, 1.6, 1);
  for (const d of [-1, 1]) seg(g, INK, 0.8, [[d * 1, 59], [d * 2.8, 59.6]]);
  for (const d of [-1, 1]) shape(g, [[d * 3, 55], [d * 8, 53], [d * 4.5, 57.5]], dark, INK, 0.8);
  g.restore();
}
// A net bag on a hunter's back: knotted mesh over what's in it.
function net(g, x, y, what, now) {
  ell(g, 'rgba(40,28,16,.85)', x, y, 9, 11);
  g.save();
  g.beginPath();
  g.ellipse(x, y, 9, 11, 0, 0, TAU);
  g.clip();
  if (what === 'rabbit') {
    const kick = (now % 3000) < 200 ? 2 : 0;
    ell(g, '#b8a48a', x, y + 2, 6, 5);
    ell(g, '#b8a48a', x - 3, y - 4, 3, 3);
    seg(g, '#b8a48a', 1.6, [[x - 3, y - 6], [x - 5, y - 12]]);
    seg(g, '#b8a48a', 1.6, [[x - 1, y - 6], [x, y - 12]]);
    seg(g, '#b8a48a', 1.6, [[x + 4, y + 5], [x + 7 + kick, y + 8 - kick]]);
  } else {
    ell(g, '#6a5a44', x - 2, y + 1, 5, 4);
    ell(g, '#8a6a4a', x + 3, y + 3, 4.5, 3.6);
    shape(g, [[x - 6, y - 2], [x - 10, y - 4], [x - 7, y]], '#3a3028');
  }
  g.strokeStyle = 'rgba(214,196,150,.8)';
  g.lineWidth = 0.6;
  g.beginPath();
  for (let i = -3; i <= 3; i++) {
    g.moveTo(x + i * 3 - 6, y - 10);
    g.lineTo(x + i * 3 + 6, y + 10);
    g.moveTo(x + i * 3 + 6, y - 10);
    g.lineTo(x + i * 3 - 6, y + 10);
  }
  g.stroke();
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(x, y, 9, 11, 0, 0, TAU);
  g.stroke();
  seg(g, '#8a6a44', 1.2, [[x - 4, y - 10], [x - 9, y - 26]]);
}
