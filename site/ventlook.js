// No imports, so hotel.js can use it without a cycle (ventclimb.js reaches vent.js, which imports hotel.js).
// The vent's look (the store bay's, Dec 7; the War Room's too): a riveted steel collar round the mouth with a lip along its foot, the
// black inside with a little of the duct's far wall at its top. box [x0, x1, y0, y1] the hole; m the collar's width round it.
// steel: four greys dark to light, as 'r,g,b'.
export function ventCollar(g, [a, b, t, bt], m = 8, steel = ['30,32,36', '52,55,61', '74,78,86', '98,103,112']) {
  const c = (i, al = 1) => `rgba(${steel[i]},${al})`;
  const grad = g.createLinearGradient(0, t - m, 0, bt + m);
  grad.addColorStop(0, c(3));
  grad.addColorStop(0.5, c(2));
  grad.addColorStop(1, c(1));
  g.fillStyle = '#0b0c0e';
  g.beginPath();
  g.roundRect(a - m - 1, t - m - 1, b - a + 2 * m + 2, bt - t + 2 * m + 2, 4);
  g.fill();
  g.fillStyle = grad;
  g.beginPath();
  g.roundRect(a - m, t - m, b - a + 2 * m, bt - t + 2 * m, 3);
  g.fill();
  // Rivets along the top and foot.
  for (const ry of [t - m / 2, bt + m / 2]) {
    const n = Math.max(3, Math.round((b - a + 2 * m) / 8));
    for (let i = 0; i <= n; i++) {
      const rx = a - m + 3 + (i * (b - a + 2 * m - 6)) / n;
      g.fillStyle = c(0);
      g.beginPath();
      g.arc(rx, ry + 0.4, 1.3, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,240,214,.35)';
      g.beginPath();
      g.arc(rx - 0.3, ry - 0.2, 0.8, 0, Math.PI * 2);
      g.fill();
    }
  }
  // The black inside, the duct's far wall faint at its top.
  const ins = g.createLinearGradient(0, t, 0, bt);
  ins.addColorStop(0, '#14161a');
  ins.addColorStop(0.3, '#050506');
  ins.addColorStop(1, '#020203');
  g.fillStyle = ins;
  g.fillRect(a, t, b - a, bt - t);
  g.fillStyle = 'rgba(160,170,190,.12)';
  g.fillRect(a + 3, t + 2.5, b - a - 6, 1);
  // The lip's lit edge.
  g.fillStyle = 'rgba(255,240,214,.3)';
  g.fillRect(a - m + 2, bt + m - 1, b - a + 2 * m - 4, 1.2);
}
