// What stands out from Lantern Row's house fronts (Dec 17, the whole-road revamp; mine, unseen by Adrian). Every pass before this left the
// same note: "the fronts are still flat planes". A house is one baked sprite on the street's back edge; its painters now say, as they
// paint, where each eave and balcony is (`markEave`, `markBalcony`), and town.js stands those out over the street with `drawRelief`:
//  - an eave is the sprite's own band, laid again RELIEF nearer, so it slides over the wall as you walk, shows its slope from above and
//    throws a shade under its lip;
//  - a balcony is its own sprite out there (posts, rail, balusters, nothing painted on the wall), its boards seen from above behind the
//    rail and its end facing the screen's middle.
import { sprite, stamp } from './heroes.js';
import { DZ, onPlane, pr } from './depth.js';

const RELIEF = 11;
let rec = null;
export const reliefStart = () => (rec = []);
export const reliefEnd = () => {
  const r = rec ?? [];
  rec = null;
  return r;
};
// Rows y0 to y1 of the house's picture between x0 and x1 (house units).
export const markEave = (x0, x1, y0, y1) => rec?.push({ k: 'eave', x0, x1, y0, y1 });
// True while a painter is being read: it leaves its rail off the wall.
export const markBalcony = (key, x0, x1, y, paint, rgb = [74, 54, 38]) => rec?.push({ k: 'bal', key, x0, x1, y, paint, rgb });

const shadeSprite = () =>
  sprite('trelshade', [0, 0, 64, 18], (g) => {
    const f = g.createLinearGradient(0, 0, 0, 18);
    f.addColorStop(0, 'rgba(5,7,16,.5)');
    f.addColorStop(0.45, 'rgba(5,7,16,.2)');
    f.addColorStop(1, 'rgba(5,7,16,0)');
    g.fillStyle = f;
    g.fillRect(0, 0, 64, 18);
  });

const quad = (g, c, ...p) => {
  g.fillStyle = c;
  g.beginPath();
  p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};

// `c` the house's sprite (its box in house units), hx, hy where it stands, vy the street's eye height, `list` what its painter marked.
export function drawRelief(g, c, hx, hy, list, vx, vy, view) {
  if (!list?.length) return;
  const [bx, by, bw] = c.box;
  const k = c.width / bw;
  const z = DZ - RELIEF;
  for (const o of list) {
    const top = (o.k === 'eave' ? o.y0 : o.y - 32) + hy;
    if (top > view.t + view.h || top + 60 < view.t) continue;
    if (o.k === 'eave') {
      const h = o.y1 - o.y0;
      // Its shade on the wall behind, then the band itself.
      onPlane(g, vx, DZ, () => g.drawImage(shadeSprite(), hx + o.x0 + 6, hy + o.y1 - 1, o.x1 - o.x0 - 12, 18), vy);
      onPlane(g, vx, z, () => g.drawImage(c, (o.x0 - bx) * k, (o.y0 - by) * k, (o.x1 - o.x0) * k, h * k, hx + o.x0, hy + o.y0, o.x1 - o.x0, h), vy);
      continue;
    }
    const [a, b, y] = [hx + o.x0, hx + o.x1, hy + o.y];
    onPlane(g, vx, DZ, () => g.drawImage(shadeSprite(), a + 4, y + 5, b - a - 8, 18), vy);
    // Its floor from above.
    const rgb = (d) => `rgb(${o.rgb.map((v) => Math.max(0, Math.round(v * d))).join()})`;
    const [f0, f1, b1, b0] = [pr(vx, a, y - 2, z, vy), pr(vx, b, y - 2, z, vy), pr(vx, b, y - 2, DZ, vy), pr(vx, a, y - 2, DZ, vy)];
    quad(g, rgb(0.8), f0, f1, b1, b0);
    // The end that faces the middle: the floor's edge and the rail running back to the wall.
    for (const [x, s] of [[a, 1], [b, -1]]) {
      if ((vx - x) * s > 0) continue;
      const P = (yy, zz) => pr(vx, x, yy, zz, vy);
      quad(g, rgb(0.45), P(y - 2, z), P(y + 7, z), P(y + 7, DZ), P(y - 2, DZ));
      quad(g, rgb(0.6), P(y - 30, z), P(y - 26, z), P(y - 26, DZ), P(y - 30, DZ));
    }
    onPlane(g, vx, z, () => stamp(g, sprite(`trel${o.key}`, [o.x0 - 14, o.y - 40, o.x1 - o.x0 + 28, 72], (p) => o.paint(p)), hx, hy), vy);
  }
}
