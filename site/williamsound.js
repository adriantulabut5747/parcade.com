// William's sounds that follow what's on screen (Dec 9, Adrian: his house "very very techy", with his cameras, dogs, the falls "subtle
// only" and the rest; his fight's music changing with his kit). Every sound and level mine, unheard.
// listenHome: Area 16's house, each frame (client.js, its road): beds by distance (his control room, the garden's fall kept low, the
// forge, his overhead chains, the laser run, a motor while anything of his moves) and one-shots on the house's clock (a camera turning at
// the end of its sweep, a beam coming on, a saw rising and cutting, the ladle pouring, the quench steam, the lockdown's shutters, a floor
// arriving), and his dogs (asleep: snoring; on his beat: panting, claws). The camera finding you is fx.js `eye` (camfocus).
// noteBench: his fight, each snapshot: what his kit is doing for the music's layers (audio.js `williamfight`), and his turret's lock
// beep 0.3 s before each shot, from its side.
import { playAt, setBeds, setSongLayers } from './audio.js';
import { earOf } from './sortart.js';
import { HANDLER, LASER_WARN, W } from './sim.js';
import { BAGS, BEAMS, HIDES, L1, L2, L3, LADLE, LASERS, LIFT_X, LINES, LOCKDOWN, MOVERS, SAWS, WATCH, craneAt, laserGap, lasersAt } from './homemap.js';
import { cycle, moverAt, shutAt, steaming } from './homerun.js';

const FALL = { x: 4150, top: -150, bot: 388 };
const FURNACE = [5010, L1 - 80];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const crossed = (a, b, per, off = 0) => Math.floor((b - off) / per) !== Math.floor((a - off) / per);

let lastT = -1;
let lastNow = -1;
let lastLift = null;
let liftGoing = false;
const camWas = [];
const beamWas = [];
export function listenHome(seen, camp, now) {
  const hm = camp?.hm;
  if (!hm) return;
  const { mx, my, far, at } = earOf(seen);
  const t = hm.t;
  const st = hm.st;
  const shopOn = !(hm.br > 0);
  const near = (x0, x1, y) => far(clamp(mx, x0, x1), y);
  // What's moving this step.
  const moving = (m) => {
    const c = m.shop ? st : t;
    return moverAt(m, c).k !== moverAt(m, c - 1).k && (!m.shop || shopOn);
  };
  const ladle = craneAt(LADLE, t);
  let slide = /^(go|lower|raise)$/.test(ladle.k) ? near(ladle.x, ladle.x, LADLE.y - LADLE.h) : 0;
  let lift = 0;
  for (const m of MOVERS) {
    if (m.call || !moving(m)) continue;
    const p = moverAt(m, m.shop ? st : t);
    if (m.ax === 'y') lift = Math.max(lift, far(p.x + m.w / 2, p.y));
    else slide = Math.max(slide, far(p.x + m.w / 2, p.y));
  }
  // His lift you ride (Dec 9, Adrian: "add a elevator sound"): its own sound while it travels.
  const ride = liftGoing ? far(LIFT_X + 110, hm.lf) : 0;
  setBeds({
    relaybank: 0.8 * near(BAGS[0], BAGS[BAGS.length - 1], L2 - 40),
    fall: 0.4 * near(FALL.x, FALL.x, clamp(my, FALL.top, FALL.bot)),
    furnace: 0.7 * far(...FURNACE),
    chainline: 0.6 * Math.max(0, ...LINES.filter((L) => !L.crane && (!L.shop || shopOn)).map((L) => near(L.x0, L.x1, L.y - L.h))),
    lasers: 0.8 * near(LASERS.x0, LASERS.x1, LASERS.y - LASERS.h / 2),
    housemotor: 0.7 * Math.max(slide, lift),
    elevator: 0.9 * ride,
  });
  // His dogs, on the wall clock (they breathe whatever the house's clock does).
  if (lastNow >= 0 && now > lastNow && now - lastNow < 500) {
    (camp.dg ?? []).forEach(([x, y, , , , , pacing, , pose], i) => {
      if (pose === 1 && crossed(lastNow, now, 3700, i * 1300)) at('dogsnore', x, y - 14);
      if (pacing && crossed(lastNow, now, 420, i * 90)) at('claws', x, y, 0.8);
      if (pacing && crossed(lastNow, now, 1500, i * 400)) at('pant', x, y - 20, 0.9);
    });
  }
  lastNow = now;
  // Cameras turning back at the end of a sweep, beams coming on: from frame to frame.
  (camp.sv?.w ?? []).forEach(([x, a], i) => {
    const w = WATCH[i];
    const was = camWas[i];
    if (w && !w.spin && was && a !== was.a) {
      const dir = Math.sign(a - was.a);
      if (was.dir && dir !== was.dir) at('camservo', x, w.y, 0.9);
      camWas[i] = { a, dir };
    } else camWas[i] = { a, dir: was?.dir ?? 0 };
  });
  (camp.sv?.b ?? []).forEach(([x, on], i) => {
    if (on && beamWas[i] === 0) at('beamon', x, (BEAMS[i]?.y ?? L3) - 90, 0.8);
    beamWas[i] = on;
  });
  // The house's clock: once a step.
  const was = lastT;
  lastT = t;
  const liftWas = lastLift;
  lastLift = hm.lf ?? null;
  if (was < 0 || t <= was || t - was > 15) return;
  const ws = st - (t - was);
  const going = hm.lf !== undefined && liftWas !== null && hm.lf !== liftWas;
  if (!liftGoing && going) (at('mesh', LIFT_X + 110, liftWas, 0.8), at('liftgo', LIFT_X + 110, liftWas));
  if (liftGoing && !going) at('liftstop', LIFT_X + 110, hm.lf);
  liftGoing = going;
  for (const m of MOVERS) {
    if (m.call) continue;
    const c = m.shop ? st : t;
    const k = moverAt(m, c).k;
    if ((k === 0 || k === 1) && moverAt(m, c - 1).k !== k && (!m.shop || shopOn)) at(m.ax === 'y' ? 'thud' : 'clank', m.x + m.w / 2, moverAt(m, c).y, 0.7);
  }
  // The laser run (Dec 9, Adrian: "subtle ones for the laser"): a beam out of the near housing, one into the far.
  const gap = laserGap(hm.lz ?? 0);
  const lz0 = lasersAt(was, gap);
  const lz1 = lasersAt(t, gap);
  if (lz1.length && lz0.length && lz1[0] < lz0[0]) at('laserout', LASERS.x0, LASERS.y - LASERS.h / 2, 0.9);
  if (lz1.length && lz0.length && lz1.at(-1) < lz0.at(-1) - gap / 2) at('laserin', LASERS.x1, LASERS.y - LASERS.h / 2, 0.9);
  for (const s of SAWS) {
    if (!shopOn) break;
    const a = cycle(s, ws);
    const b = cycle(s, st);
    if (!a.warn && !a.on && b.warn) at('sawup', s.x, s.y - 20);
    if (!a.on && b.on) at('sawcut', s.x, s.y - 20);
  }
  const c0 = craneAt(LADLE, was);
  if (c0.k !== 'pour' && ladle.k === 'pour') at('moltenpour', LADLE.crane.moulds[ladle.m], L1 - 40);
  for (const h of HIDES) if (h.kind === 'steam' && !steaming(h, was) && steaming(h, t)) at('hiss', h.x + h.w / 2, h.y - 40);
  if (hm.sh >= 0) for (const s of LOCKDOWN.shutters) {
    const a = shutAt(s, hm.sh, was);
    const b = shutAt(s, hm.sh, t);
    if (a === 0 && b > 0) at('chain', s.x, LOCKDOWN.y - 180);
    if (a < 1 && b >= 1) at('gateshut', s.x, LOCKDOWN.y);
  }
}
// His fight. myId: you.
const LOCK = 9;
const turretC = new Map();
export function noteBench(b, myId) {
  const will = b.p.find((p) => p.hero === HANDLER && p.id !== myId)?.id;
  if (will === undefined) return;
  const his = (o) => o.o === will;
  const tu = (b.tu ?? []).filter((u) => his(u) && u.g);
  setSongLayers({
    dog: (b.dg ?? []).some(his),
    turret: tu.length > 0,
    tx: tu.length ? (tu[0].x - W / 2) / (W / 2) : 0,
    laser: (b.lz ?? []).some((m) => his(m) && m.t < LASER_WARN),
  });
  for (const u of tu) {
    const was = turretC.get(u.id);
    if (was !== undefined && was > LOCK && u.c <= LOCK) playAt('turretlock', ((u.x - W / 2) / (W / 2)) * 0.8, 1);
    turretC.set(u.id, u.c);
  }
}
