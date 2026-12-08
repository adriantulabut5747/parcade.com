// Inside the trappers' lodge, Area 3 (Adrian, Nov 15: J at its door goes in; a tiny den in the middle of black, a chest of 100 coins,
// looking like a trappers' or poachers' den, alive). It uses Area 16's door and room (`shop` on the road, with `den`): the room is far left of
// the road, the camera in close on it (outfit.js `shopCam`). The room is baked once at the zoom's pixels (art.js `paintDenRoom`); live:
// the fire, its embers and glow, the candle, the lantern swaying on the beam, motes in the window's light, the chest. Everything mine,
// unconfirmed.
import { stamp } from './heroes.js';
import { DEN_ROOM, LEATHER_ROOM, chestSpriteOf, paintDenRoom, woodsGlowSprite } from './art.js';
import { SHOP_ZOOM, hiSprite } from './outfit.js';
import { drawKeeper } from './larchfolk.js';

// Area 5's leather shop (Nov 21, later, Adrian: the tanner's in Larchfall, really like this den inside): the same room, dressed with
// leather (art.js `leatherWares`), a keeper behind its counter. An interior: held still on the whole room between the bars (client.js
// `leatherCam`).
export { LEATHER_ROOM };
export const LEATHER_ZOOM = 1.8;

const FLOOR = 420;
const hash = (n) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const roomSprite = (k, R) => hiSprite(R === DEN_ROOM ? 'denroom' : 'leatherroom', [-20, FLOOR - R.ceil - 30, R.w + 40, R.ceil + 64], k, (g) => (g.translate(0, FLOOR), paintDenRoom(g, R)));

function glow(g, x, y, s, a) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = a;
  g.translate(x, y);
  g.scale(s, s);
  stamp(g, woodsGlowSprite());
  g.restore();
}

// One flame tongue from (x, y) up h, swaying.
function tongue(g, x, y, w, h, lean, fill) {
  g.fillStyle = fill;
  g.beginPath();
  g.moveTo(x - w, y);
  g.quadraticCurveTo(x - w, y - h * 0.5, x + lean, y - h);
  g.quadraticCurveTo(x + w, y - h * 0.5, x + w, y);
  g.closePath();
  g.fill();
}

export function drawDenRoom(g, road, view, now, quality, camp) {
  const t = now / 1000;
  const rx = road.shop.room.x;
  const R = road.shop.leather ? LEATHER_ROOM : DEN_ROOM;
  const k = Math.min(3, Math.round(quality * (road.shop.leather ? LEATHER_ZOOM : SHOP_ZOOM) * 2) / 2);
  g.fillStyle = '#030202';
  g.fillRect(view.l - 30, view.t - 30, view.w + 60, view.h + 60);
  stamp(g, roomSprite(k, R), rx);
  // She stands on a step behind the counter, so it hides her from the waist down.
  if (road.shop.leather) drawKeeper(g, rx + (R.counter[0] + R.counter[1]) / 2 + 8, FLOOR - 38, FLOOR - 53, now);
  // The fire: three tongues each in three colours, flickering out of step.
  const fx = rx + R.fire;
  for (let i = 0; i < 3; i++) {
    const x = fx + (i - 1) * 10;
    const f = 0.75 + 0.25 * Math.sin(t * (9 + i * 2.3) + i * 2) + 0.1 * Math.sin(t * 23 + i);
    const lean = Math.sin(t * 5 + i * 1.7) * 3;
    tongue(g, x, FLOOR - 8, 7, 30 * f, lean, '#e8541a');
    tongue(g, x, FLOOR - 8, 5, 22 * f, lean * 0.8, '#ff9a2e');
    tongue(g, x, FLOOR - 8, 2.6, 13 * f, lean * 0.6, '#ffe28a');
  }
  // The pot over it, steaming a little.
  g.fillStyle = '#060708';
  g.beginPath();
  g.ellipse(fx, FLOOR - 30, 13, 10, 0, 0, Math.PI);
  g.fill();
  g.fillRect(fx - 14, FLOOR - 33, 28, 4);
  g.fillStyle = '#2a2c30';
  g.beginPath();
  g.ellipse(fx, FLOOR - 29, 10, 6.5, 0, 0, Math.PI);
  g.fill();
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.35 + i / 3) % 1;
    g.fillStyle = `rgba(230,228,220,${0.18 * (1 - u)})`;
    g.beginPath();
    g.arc(fx + Math.sin(t + i * 2) * 4 + u * 6, FLOOR - 36 - u * 30, 3 + u * 6, 0, Math.PI * 2);
    g.fill();
  }
  // Embers up from the logs, drifting, dying before the mantel.
  for (let i = 0; i < 8; i++) {
    const u = (t * (0.5 + hash(i) * 0.4) + hash(i + 9)) % 1;
    g.fillStyle = `rgba(255,${170 + Math.round(hash(i + 3) * 60)},80,${(1 - u) * 0.9})`;
    g.fillRect(fx + (hash(i + 5) - 0.5) * 30 + Math.sin(t * 3 + i) * 4, FLOOR - 14 - u * 46, 1.6, 1.6);
  }
  // The fire's light on the room, breathing.
  glow(g, fx, FLOOR - 24, 3.2, 0.55 + 0.08 * Math.sin(t * 7) + 0.05 * Math.sin(t * 13.3));
  // The candle on the table.
  const cx = rx + R.candle;
  const cy = FLOOR - (R.candleY ?? 60);
  const cf = 1 + 0.15 * Math.sin(t * 17) + 0.1 * Math.sin(t * 31);
  tongue(g, cx + 0.5, cy, 2.2, 8 * cf, Math.sin(t * 6) * 1.2, '#ffb340');
  tongue(g, cx + 0.5, cy, 1, 4.5 * cf, 0, '#fff2c0');
  glow(g, cx, cy - 4, 0.9, 0.5 * cf);
  // The lantern, swaying on its cord off the beam.
  const lx = rx + R.lamp;
  const top = FLOOR - R.ceil + 24;
  const a = Math.sin(t * 1.3) * 0.07;
  g.save();
  g.translate(lx, top);
  g.rotate(a);
  g.strokeStyle = '#d8c08a';
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(0, 26);
  g.stroke();
  g.fillStyle = '#060708';
  g.fillRect(-6.5, 25, 13, 4);
  g.fillRect(-6, 42, 12, 3);
  g.fillRect(-5.5, 28, 11, 15);
  g.fillStyle = '#ffd27a';
  g.fillRect(-4, 29, 8, 12);
  g.restore();
  glow(g, lx + Math.sin(a) * -35, top + 35, 1.3, 0.45 + 0.05 * Math.sin(t * 11));
  // Motes turning in the window's light.
  const [wx, wy] = R.window;
  g.fillStyle = '#fff4d0';
  for (let i = 0; i < 12; i++) {
    const u = (t / (9 + hash(i) * 6) + hash(i + 2)) % 1;
    g.globalAlpha = Math.sin(u * Math.PI) * 0.4;
    g.fillRect(rx + wx - 40 - u * 50 + hash(i * 3.1) * 60 + Math.sin(t * 0.7 + i) * 5, FLOOR + wy + 30 + u * 130, 1.6, 1.6);
  }
  g.globalAlpha = 1;
  // The chests (the room opens them; `cs` says which are open): the coins, and the trunk with the trapper's hat (Nov 15).
  road.chests.forEach((c, i) => {
    if (c.x < rx + road.shop.room.w) stamp(g, chestSpriteOf(c)(!!camp?.cs?.[i]), c.x, c.y);
  });
}
