// Lantern Row's light (Dec 12, Adrian: "shaders and shadows / lighting, similar to the War Room on Area 2"). The War Room's way (hotel.js
// `bakeWarLight`, basin.js `bakeLight`): one low-res light map over the whole town in world space, baked once, multiplied over the world
// and everyone in it (a cool moonlit night, darker down the quay walls and over the water), with warm pools at every lit window, shop
// front, eave lantern, stall and stone lantern; then a faint warm layer added on top (a multiply can't brighten).
// One map for the whole road: the right side's session (the roofs and the valley stair, townroofs.js) adds its lights with
// `addTownLight` / `addTownShade` rather than a second map, so nothing seams where the stretches meet. Numbers mine, unseen.
import { canvas, glow } from './paint.js';
import { LAVA_Y } from './art.js';
import { isMarket, marketLights } from './townhouse.js';
import { isOnsen, onsenLights, ONSEN_LAMPS } from './onsen.js';

const LK = 0.25;
// The whole road past the lift (the Mech Bay keeps its own look: the map fades in over FADE).
const LBOX = [1000, -1000, 13400, 1700];
const FADE = [1000, 1300];
const SHOP_TOP = 310;
const STOREY = 90;
const EXTRA = [];
const SHADES = [];
let LM = null;
let LA = null;
let made = null;

// Lights from elsewhere: { x, y, r, ry?, color: '255,190,110', k } (k 0-1, how strong). Shade: { x0, y0, x1, y1, k } (k 0-1, how dark).
export function addTownLight(o) {
  EXTRA.push(o);
  LM = null;
}
export function addTownShade(o) {
  SHADES.push(o);
  LM = null;
}

// A box of shade with soft edges: nested boxes, each a little smaller and fainter (no filter: it bakes the same everywhere).
function softBox(g, x0, y0, x1, y1, k, feather = 24) {
  const n = 6;
  g.fillStyle = `rgba(28,34,70,${(k / n).toFixed(3)})`;
  for (let i = 0; i < n; i++) {
    const f = feather * (1 - i / n);
    g.fillRect(x0 - f, y0 - f, x1 - x0 + 2 * f, y1 - y0 + 2 * f);
  }
}

// What lights the town, from the road's own numbers (`life` is town.js's: lanterns, stalls).
function lightsOf(road, L) {
  const t = road.town;
  const m = [];
  const a = [];
  const gy = (x) => road.platforms.find((p) => p.street && x >= p.x && x < p.x + p.w)?.y ?? null;
  for (const h of t.houses) {
    if (h.shut || h.kind === 'kura') continue;
    const dy = h.dy;
    const cx = h.x + h.w / 2;
    // The shop front: its lamplit inside, and the light it throws out over the street and the quay's lip.
    m.push(['150,108,48', cx, 372 + dy, h.w * 0.52, 0.8, 74]);
    m.push(['140,100,44', cx, 428 + dy, h.w * 0.56, 0.62, 30]);
    a.push(['255,176,96', cx, 384 + dy, h.w * 0.42, 0.07, 56]);
    // Every storey's paper windows, warm on the plaster round them and on the eave under them.
    // The market's six say where their lit windows are (townhouse.js, Dec 11).
    if (isMarket(h) || isOnsen(h)) {
      for (const [x, y, w, hh] of isMarket(h) ? marketLights(h) : onsenLights(h)) {
        m.push(['150,118,64', h.x + x, y + dy, Math.max(w, 30) * 0.75, 0.9, Math.max(hh, 24) * 0.8]);
        a.push(['255,200,130', h.x + x, y + dy, w * 0.5, 0.07, hh * 0.5]);
      }
      continue;
    }
    const bays = Math.max(2, Math.round(h.w / 110));
    const bw = (h.w - 16) / bays;
    for (let s = 0; s < h.floors; s++) {
      const top = SHOP_TOP - STOREY * (s + 1) + dy;
      for (let k = 0; k < bays; k++) {
        const bx = h.x + 8 + k * bw + bw / 2;
        m.push(['150,118,64', bx, top + 40, bw * 0.6, 0.95, 36]);
        a.push(['255,200,130', bx, top + 40, bw * 0.42, 0.07, 22]);
        m.push(['96,74,40', bx, top + 84, bw * 0.6, 0.32, 16]);
      }
      a.push(['255,190,120', cx, top + 42, h.w * 0.45, 0.035, 34]);
    }
  }
  // Lanterns: a warm halo, and a pool where their light lands on the street.
  for (const n of L.lanterns) {
    const rgb = n.red ? '255,120,72' : '255,190,112';
    m.push([n.red ? '170,92,52' : '168,122,60', n.x, n.y + 8, 64, 0.72, 52]);
    const floor = n.back ? gy(n.x) : null;
    if (floor !== null) m.push(['130,96,46', n.x, floor + 6, 74, 0.45, 18]);
    a.push([rgb, n.x, n.y + 6, 30, 0.2, 30]);
  }
  // The stalls' lamps, and the stone lanterns.
  // (The gallery's chalkboard too: by the light of the shop behind it and Tora's stall, Dec 17.)
  for (const s of [...L.stalls, ...(road.fest ? [{ x: road.fest.gallery.names, y: gy(road.fest.gallery.names) }] : [])]) {
    m.push(['160,116,56', s.x, s.y - 56, 130, 0.75, 80]);
    a.push(['255,184,104', s.x, s.y - 60, 70, 0.1, 50]);
  }
  for (const p of road.props) {
    if (p.k === 'toro' && p.x < t.roofs) {
      m.push(['160,118,58', p.x, p.y - 44, 74, 0.7, 54]);
      a.push(['255,196,120', p.x, p.y - 46, 26, 0.22, 22]);
    }
    if (p.k === 'lamp') m.push(['170,130,70', p.x, p.y - 100, 120, 0.7, 110]);
  }
  // The onsen street's gas lamps (onsen.js).
  for (const x of ONSEN_LAMPS) {
    const y = gy(x) ?? 420;
    m.push(['172,128,66', x, y - 96, 96, 0.75, 90]);
    m.push(['140,104,50', x, y + 4, 80, 0.5, 18]);
    a.push(['255,200,120', x, y - 96, 34, 0.2, 34]);
  }
  // The boats' lanterns in the canals' mouths, under the bridges.
  for (const bt of L.boats) {
    const x = bt.x + 44;
    m.push(['150,110,56', x, 470, 90, 0.6, 50]);
    a.push(['255,190,112', x, 466, 30, 0.16, 30]);
  }
  // The Lantern Gate's great lantern (town.js GATE_X, moved Dec 17).
  m.push(['170,128,64', 1745, 196, 200, 0.7, 150]);
  a.push(['255,200,130', 1745, 196, 80, 0.12, 90]);
  for (const o of EXTRA) {
    const [r, g, b] = (o.color ?? '255,190,110').split(',').map(Number);
    m.push([`${Math.round(r * 0.62)},${Math.round(g * 0.6)},${Math.round(b * 0.5)}`, o.x, o.y, o.r, 0.7 * (o.k ?? 1), o.ry ?? o.r]);
    a.push([o.color ?? '255,190,110', o.x, o.y, o.r * 0.45, 0.14 * (o.k ?? 1), (o.ry ?? o.r) * 0.45]);
  }
  return { m, a };
}

function bake(road, L) {
  const [X0, Y0, W, H] = LBOX;
  LM = canvas(Math.ceil(W * LK), Math.ceil(H * LK));
  LA = canvas(Math.ceil(W * LK), Math.ceil(H * LK));
  const m = LM.getContext('2d');
  const a = LA.getContext('2d');
  for (const g of [m, a]) {
    g.scale(LK, LK);
    g.translate(-X0, -Y0);
  }
  // The night: the sky keeps nearly its own light, the town under it cool and moonlit, the quay walls and the water darker.
  const at = (y) => Math.max(0, Math.min(1, (y - Y0) / H));
  const f = m.createLinearGradient(0, Y0, 0, Y0 + H);
  // Dec 17: the sky keeps all its own light (the map greyed the moon); what stands in it is shaded by its own box below.
  for (const [y, c] of [[Y0, '#ffffff'], [60, '#ffffff'], [230, '#e8ecfa'], [330, '#b4bde2'], [440, '#98a3d0'], [LAVA_Y, '#8b96c6'], [Y0 + H, '#7882b0']]) f.addColorStop(at(y), c);
  m.fillStyle = f;
  m.fillRect(X0, Y0, W, H);
  // The night on every house and roof house: cool, a little deeper low down, soft-edged where its eaves meet the sky.
  const inNight = (x0, y0, x1, y1) => {
    const n = m.createLinearGradient(0, y0, 0, y1);
    n.addColorStop(0, '#b2bbe0');
    n.addColorStop(1, '#98a3d0');
    m.globalCompositeOperation = 'darken';
    m.fillStyle = n;
    m.fillRect(x0, y0, x1 - x0, y1 - y0);
    m.globalCompositeOperation = 'source-over';
  };
  for (const h of road.town.houses) inNight(h.x - 1, (h.kind === 'kura' ? 255 : SHOP_TOP - STOREY * h.floors) - 8 + h.dy, h.x + h.w + 1, 420 + h.dy);
  for (const p of road.platforms) if (p.roof) inNight(p.x - 1, p.y, p.x + p.w + 1, 470);
  // Under each street's lip the quay wall falls into shade, deepest at its foot.
  for (const p of road.platforms) {
    if (!p.street && !p.bridge && !p.stair) continue;
    const g0 = p.y + 16;
    const s = m.createLinearGradient(0, g0, 0, LAVA_Y + 10);
    s.addColorStop(0, 'rgba(28,34,70,0)');
    s.addColorStop(0.35, 'rgba(28,34,70,.14)');
    s.addColorStop(1, 'rgba(28,34,70,.3)');
    m.fillStyle = s;
    m.fillRect(p.x - 6, g0, p.w + 12, LAVA_Y + 10 - g0);
  }
  // The houses' own shade (Dec 12, rating it: the fronts read flat): under every eave a soft band on the wall below it, and the lanes
  // between houses that don't touch darker, deepest low down.
  const hs = road.town.houses.filter((h) => h.kind !== 'kura').sort((p, q) => p.x - q.x);
  for (const h of hs) {
    for (let s = 0; s < h.floors; s++) {
      const eave = SHOP_TOP - STOREY * s + h.dy;
      const f = m.createLinearGradient(0, eave, 0, eave + 22);
      f.addColorStop(0, 'rgba(24,28,60,.34)');
      f.addColorStop(1, 'rgba(24,28,60,0)');
      m.fillStyle = f;
      m.fillRect(h.x - 10, eave, h.w + 20, 22);
    }
  }
  for (let i = 1; i < hs.length; i++) {
    const a = hs[i - 1];
    const b = hs[i];
    const x0 = a.x + a.w;
    if (b.x - x0 < 10 || b.x - x0 > 260) continue;
    const top = Math.max(SHOP_TOP - STOREY * a.floors + a.dy, SHOP_TOP - STOREY * b.floors + b.dy);
    const bot = 420 + Math.max(a.dy, b.dy);
    const f = m.createLinearGradient(0, top, 0, bot);
    f.addColorStop(0, 'rgba(20,24,52,.12)');
    f.addColorStop(1, 'rgba(20,24,52,.32)');
    m.fillStyle = f;
    for (const [e, k] of [[0, 1], [6, 0.6], [12, 0.3]]) {
      m.globalAlpha = k;
      m.fillRect(x0 - e, top, b.x - x0 + 2 * e, bot - top);
    }
    m.globalAlpha = 1;
  }
  for (const o of SHADES) softBox(m, o.x0, o.y0, o.x1, o.y1, o.k);
  m.globalCompositeOperation = 'lighter';
  a.globalCompositeOperation = 'lighter';
  const { m: ml, a: al } = lightsOf(road, L);
  for (const [rgb, x, y, r, k, ry] of ml) glow(m, rgb, x, y, r, k, ry);
  for (const [rgb, x, y, r, k, ry] of al) glow(a, rgb, x, y, r, k, ry);
  // Past the lift's walls the Mech Bay keeps its own light: the map fades in.
  m.globalCompositeOperation = 'source-over';
  a.globalCompositeOperation = 'source-over';
  const e = m.createLinearGradient(FADE[0], 0, FADE[1], 0);
  e.addColorStop(0, 'rgba(255,255,255,1)');
  e.addColorStop(1, 'rgba(255,255,255,0)');
  m.fillStyle = e;
  m.fillRect(X0, Y0, FADE[1] - X0, H);
  a.globalCompositeOperation = 'destination-out';
  const ea = a.createLinearGradient(FADE[0], 0, FADE[1], 0);
  ea.addColorStop(0, 'rgba(0,0,0,1)');
  ea.addColorStop(1, 'rgba(0,0,0,0)');
  a.fillStyle = ea;
  a.fillRect(X0, Y0, FADE[1] - X0, H);
  a.globalCompositeOperation = 'source-over';
  made = road.platforms;
}

// Over the world and everyone in it (town.js `drawTownFront`), in world units. `view` what the camera shows.
export function drawTownLight(g, road, view, L) {
  if (!LM || made !== road.platforms) bake(road, L);
  const [X0, Y0, W, H] = LBOX;
  const l = Math.max(X0, view.l - 20);
  const t = Math.max(Y0, view.t - 20);
  const r = Math.min(X0 + W, view.l + view.w + 20);
  const b = Math.min(Y0 + H, view.t + view.h + 20);
  if (r <= l || b <= t) return;
  const sx = (l - X0) * LK;
  const sy = (t - Y0) * LK;
  g.globalCompositeOperation = 'multiply';
  g.drawImage(LM, sx, sy, (r - l) * LK, (b - t) * LK, l, t, r - l, b - t);
  g.globalCompositeOperation = 'lighter';
  g.drawImage(LA, sx, sy, (r - l) * LK, (b - t) * LK, l, t, r - l, b - t);
  g.globalCompositeOperation = 'source-over';
}
