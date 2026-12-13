// A phone or tablet held upright (Dec 14, Adrian: auto-rotate off, and browsers that won't turn the page): the page is drawn turned a
// quarter clockwise (html.turned, style.css), for a phone turned the usual way, its top to the left. Every script sees it sideways:
// the window's size, every touch and every box are swapped here, before anything else runs. The CSS reads --vw/--vh/--dvh/--vmax
// (style.css swaps them under .turned) in place of the screen's own units, and @container page in place of size @media.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('touch')) return;
  const own = (k) => Object.getOwnPropertyDescriptor(window, k) || Object.getOwnPropertyDescriptor(Window.prototype, k);
  const getW = own('innerWidth').get;
  const getH = own('innerHeight').get;
  const rw = () => getW.call(window);
  const rh = () => getH.call(window);
  let turned = false;
  // Which way it's turned (Dec 14, Adrian: his camera on the left, he holds it the other way): Settings, Phone. 'right' is top right.
  let flip = false;
  try {
    flip = localStorage.getItem('parcade-turn') === 'right';
  } catch {}

  const sync = () => {
    turned = rh() > rw();
    root.classList.toggle('turned', turned);
    root.classList.toggle('flip', flip);
  };
  window.turnTopRight = (on) => {
    if (on === undefined) return flip;
    flip = on;
    try {
      localStorage.setItem('parcade-turn', on ? 'right' : 'left');
    } catch {}
    sync();
  };
  sync();
  // First of every resize listener: the rest read the new sizes.
  addEventListener('resize', sync);

  // The page's point (x, y) is the screen's (y, rw - x); turned top right, (rh - y, x).
  const size = (k, real, other) => Object.defineProperty(window, k, { configurable: true, get: () => (turned ? other() : real()) });
  size('innerWidth', rw, rh);
  size('innerHeight', rh, rw);
  for (const P of [MouseEvent.prototype, window.Touch?.prototype]) {
    if (!P) continue;
    const gx = Object.getOwnPropertyDescriptor(P, 'clientX').get;
    const gy = Object.getOwnPropertyDescriptor(P, 'clientY').get;
    Object.defineProperty(P, 'clientX', { configurable: true, get() { return !turned ? gx.call(this) : flip ? rh() - gy.call(this) : gy.call(this); } });
    Object.defineProperty(P, 'clientY', { configurable: true, get() { return !turned ? gy.call(this) : flip ? gx.call(this) : rw() - gx.call(this); } });
  }
  const box = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    const r = box.call(this);
    if (!turned) return r;
    return flip ? new DOMRect(rh() - r.bottom, r.left, r.height, r.width) : new DOMRect(r.top, rw() - r.right, r.height, r.width);
  };
})();
