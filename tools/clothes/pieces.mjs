// Draws each piece of the four sets (wardrobe.js, Dec 15) alone into a 1008 px square for tools/clothes/sets.py to light:
//   npm i --no-save @napi-rs/canvas && node tools/clothes/pieces.mjs /tmp/pieces && python tools/clothes/sets.py /tmp/pieces
// The game's own drawing code (wardrobe.js `drawPiece` on sniper.js `restRig`), with a few browser names stubbed so its modules load.
import { createCanvas, Image, Path2D, DOMMatrix } from '@napi-rs/canvas';
import fs from 'fs';
globalThis.Path2D = Path2D; globalThis.DOMMatrix = DOMMatrix; globalThis.Image = Image;
const el = () => ({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, addEventListener() {}, setAttribute() {}, getContext: () => null });
globalThis.document = { createElement: (t) => (t === 'canvas' ? createCanvas(2, 2) : el()), getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], body: el(), documentElement: el(), addEventListener() {}, fonts: { ready: Promise.resolve(), load: async () => {} } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.OffscreenCanvas = class { constructor(w, h) { return createCanvas(w, h); } };
globalThis.requestAnimationFrame = () => 0; globalThis.devicePixelRatio = 1;
const S = await import('../../site/sniper.js');
const WR = await import('../../site/wardrobe.js');
const out = process.argv[2] || '/tmp/pieces';
fs.mkdirSync(out, { recursive: true });
const LIST = { cap: [1, 2, 3, 4], mask: [1, 2, 3, 4], top: [2, 3, 4, 5], bot: [1, 2, 3, 4], back: [2, 3, 4, 5] };
const N = 1008, B = 2400, k0 = 20;
const { P, r } = S.restRig();
const draw = (g, slot, i) => WR.drawPiece(g, slot, i, P, r, S.torsoPath);
for (const [slot, is] of Object.entries(LIST)) for (const i of is) {
  const t = createCanvas(B, B), tg = t.getContext('2d');
  tg.translate(B / 2, B / 2 + (slot === 'cap' || slot === 'mask' ? 0 : 400)); tg.scale(k0, k0);
  draw(tg, slot, i);
  const d = tg.getImageData(0, 0, B, B).data;
  let x0 = B, y0 = B, x1 = 0, y1 = 0;
  for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) if (d[(y * B + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) { console.log('empty', slot, i); continue; }
  const fit = 860 / Math.max(x1 - x0, y1 - y0);
  const c = createCanvas(N, N), g = c.getContext('2d');
  g.translate(N / 2 - ((x0 + x1) / 2 - B / 2) * fit, N / 2 - ((y0 + y1) / 2 - B / 2 - (slot === 'cap' || slot === 'mask' ? 0 : 400)) * fit);
  g.scale(k0 * fit, k0 * fit);
  draw(g, slot, i);
  fs.writeFileSync(`${out}/${slot}${i}.png`, c.toBuffer('image/png'));
  console.log(slot, i, x1 - x0, y1 - y0);
}
