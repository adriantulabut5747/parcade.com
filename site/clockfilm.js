// Area 13's own small pieces for the films: your bag coming back out of his chest (cage.js). Every number mine, unseen.
import { CREAM, INK } from './heroes.js';

// His pack: olive canvas, a bedroll on top, two straps.
export function drawBag(g, x, y, rot = 0, size = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(size, size);
  g.lineJoin = 'round';
  g.strokeStyle = INK;
  g.lineWidth = 2.4;
  const part = (fill, path) => {
    g.fillStyle = fill;
    g.beginPath();
    path();
    g.stroke();
    g.fill();
  };
  part('#6f7d42', () => g.roundRect(-9, -9, 18, 21, 5));
  part('#8a9a50', () => g.roundRect(-9, -9, 18, 8, [5, 5, 3, 3]));
  part('#a39060', () => g.roundRect(-11, -16, 22, 8, 4));
  g.fillStyle = CREAM;
  for (const px of [-5, 3]) g.fillRect(px, -15, 2.4, 14);
  part('#5d6b36', () => g.roundRect(-6, 2, 12, 8, 2));
  g.restore();
}
