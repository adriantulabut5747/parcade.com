// Mech William's crane hooks (Dec 10, Adrian: the two hung barrels gone, three hooks you swing on; J in the air near one catches it, J
// lets go, Space jumps off). Mine: one over each of the bay's three holes, their lengths, the reach, a hit knocking you off, no gun,
// skill or dash while you hang.
// Dec 10, later (Adrian: "swinging is hard and bad"): its own pendulum, after the usual rope-swing game feel: held A/D pushes along the
// arc, hardest at the bottom (where a real pump adds the most), and from a standstill too; held against the swing it brakes; the swing
// tops out softly at SW.amax, never past SW.cap; a J pressed a moment early still catches (SW.buffer); letting go flings you on along
// the arc a little faster than you swung (SW.launch), never past SW.vmax, with a lift so the flight floats. hookart.js draws it.
import { KEY, PH } from './sim.js';

// Each hook [x, where its chain hangs from, length to the hook's bend, where your hands go]. Hanging still, your feet are at top + length +
// HAND. Dec 10, later (mine, from the stills: hook 2 hung in front of William's cab and hook 3's chain ran through a plank): 1 from the
// runway over the scaffold (feet 251); 2 on a short chain from the hoist under his cab, low over hole 2 (feet 386); 3 from the runway
// over the loft, between the two high planks (feet 251).
export const HOOKS = [[520, -10, 215], [935, 252, 88], [1400, -10, 215]];
// Your hands over your feet while you hang (sniper.js swingPose).
export const HAND = 46;
// g the game's gravity (sim.js GRAVITY); pump along the arc (px/step²); brake against it; amax where pumping stops adding, cap the most
// it ever swings (rad); damp with no key held; slide down the chain to the hook (px/step); launch and lift on letting go, vmax the most;
// reach to the chain from hands, chest or knees; buffer: steps a J waits for a hook; cd before the same hook takes you again.
export const SW = { g: 1.6, pump: 0.75, brake: 0.55, amax: 1.0, cap: 1.25, damp: 0.997, slide: 8, launch: 1.12, lift: -1.5, vmax: 16, reach: 40, buffer: 6, cd: 10 };
export const JUMP_OFF = -14;

// list: the hooks [x, top, length] (Dec 10: Area 13's Garage hangs its own on the same rules, garagerun.js). touch: a hook in reach
// takes you by itself, no J (the Garage's, Dec 10, Adrian); there Down and dash let go too, and the hook you dropped from can't take you
// again till you land (Dec 12, Adrian: you fall along it and it caught you again). feel: the numbers it swings on, `SW` or the Garage's
// slower ones (Dec 18); its `float` is gravity given back each step while you fly off a hook.
export function createHooks(game, me, list = HOOKS, touch = false, feel = SW) {
  const OFF = KEY.SHOOT | KEY.JUMP | (touch ? KEY.DOWN | KEY.DASH : 0);
  let dropped = -1;
  // Flung off a hook and still in the air (`feel.float`).
  let flung = false;
  const st = list.map(() => ({ th: 0, w: 0, cd: 0 }));
  let on = -1;
  let r = 0;
  let pump = 0;
  let was = 0;
  // Keys that let you off, kept from the game until they're let go (a held Space would spend the double jump, a held J fire).
  let hush = 0;
  let lives = me.lives;
  let near = -1;
  // Steps left on a J that found no hook yet.
  let want = 0;
  // Dev (Dec 10): `&hook=N` hangs you on hook N, swinging, once the fight is on (for stills).
  let dev = typeof location !== 'undefined' ? +new URLSearchParams(location.search).get('hook') || 0 : 0;
  const fx = (k) => game.fx.push({ k, id: -1, x: me.x, y: me.y - HAND, f: me.f });

  function hang() {
    const [x, top] = list[on];
    const s = st[on];
    Object.assign(me, { x: x + Math.sin(s.th) * r, y: top + Math.cos(s.th) * r + HAND, vx: 0, vy: 0, g: false, ro: 2 });
  }
  // The chain in reach of you in the air (index, or -1), and how far down it.
  function reach() {
    if (me.g || me.lives <= 0 || me.ro) return [-1, 0];
    for (let k = 0; k < list.length; k++) {
      if (st[k].cd || k === dropped) continue;
      const [x, top, L] = list[k];
      const sx = Math.sin(st[k].th);
      const sy = Math.cos(st[k].th);
      for (const up of [HAND, PH - 4, PH / 2]) {
        const dx = me.x - x;
        const dy = me.y - up - top;
        const t = Math.max(0, Math.min(1, (dx * sx + dy * sy) / L));
        if (Math.hypot(dx - t * L * sx, dy - t * L * sy) < feel.reach) return [k, t];
      }
    }
    return [-1, 0];
  }
  function grab(k, t) {
    const s = st[k];
    on = k;
    const [x, top, L] = list[k];
    r = Math.max(Math.min(60, L), t * L);
    // The Garage's (Dec 18): the chain comes to your hands, not you to the chain (you jumped up to 57 px in a step).
    if (touch) {
      s.th = Math.atan2(me.x - x, me.y - HAND - top);
      r = Math.max(60, Math.min(L, Math.hypot(me.x - x, me.y - HAND - top)));
    }
    // Your speed along the arc carries into the swing; the hook's own swing adds to it.
    s.w = 0.5 * s.w + (me.vx * Math.cos(s.th) - me.vy * Math.sin(s.th)) / r;
    me.ds = 0;
    want = 0;
    hang();
    fx('swinggrab');
  }
  // Off: flung on along the arc; jump adds a jump off it. knocked: a hit already threw you, keep its speed.
  // drop (Down): you only fall, no lift or float.
  function letGo(jump, knocked = false, drop = false) {
    const s = st[on];
    if (!knocked) {
      const v = s.w * r * feel.launch;
      const vx = Math.max(-feel.vmax, Math.min(feel.vmax, v * Math.cos(s.th)));
      const vy = Math.max(-feel.vmax, Math.min(feel.vmax, -v * Math.sin(s.th))) + (drop ? 0 : feel.lift);
      Object.assign(me, { vx, vy: jump ? Math.min(vy, JUMP_OFF) : vy, j: 1 });
      if (vx) me.f = Math.sign(vx);
      flung = !drop;
      fx('swingoff');
    }
    Object.assign(me, { ro: 0, g: false });
    // The hook swings on without you, lighter.
    s.w *= 0.6;
    s.cd = feel.cd;
    if (touch) dropped = on;
    on = -1;
  }
  function swing() {
    const s = st[on];
    const L = list[on][2];
    let a = (-feel.g / r) * Math.sin(s.th);
    const v = s.w * r;
    // How high this swing would reach (its top's cosine), from its energy now.
    const cosTop = Math.cos(s.th) - (v * v) / (2 * feel.g * r);
    if (pump) {
      if (pump * s.w >= 0 || Math.abs(v) < 1.5) {
        if (cosTop > Math.cos(feel.amax)) a += (pump * feel.pump * Math.cos(s.th)) / r;
      } else a -= (Math.sign(s.w) * feel.brake) / r;
      s.w += a;
    } else s.w = (s.w + a) * feel.damp;
    // Never past the cap, however fast you came in: the speed that just reaches it.
    if (Math.cos(s.th) - (r * s.w * s.w) / (2 * feel.g) < Math.cos(feel.cap)) {
      const room = Math.cos(s.th) - Math.cos(feel.cap);
      if (room > 0) s.w = Math.sign(s.w) * Math.sqrt((2 * feel.g * room) / r);
      else {
        // At the cap only the way out stops: on its way back it falls (Dec 18: it froze up there).
        if (s.w * s.th > 0) s.w = 0;
        s.th = Math.sign(s.th) * feel.cap;
      }
    }
    const w0 = s.w;
    s.th += s.w;
    // Down the chain to the hook.
    r = Math.min(L, r + feel.slide);
    if (Math.abs(s.w) > 0.002) me.f = s.w > 0 ? 1 : -1;
    hang();
    return w0;
  }

  return {
    // Your keys before the step: on a hook the game gets none; J catches, J lets go, Space jumps off.
    you(k) {
      const fresh = k & ~was;
      was = k;
      hush &= k;
      if (on >= 0) {
        pump = (k & KEY.RIGHT ? 1 : 0) - (k & KEY.LEFT ? 1 : 0);
        if (!(fresh & OFF)) return 0;
        letGo(!!(fresh & KEY.JUMP), false, !!(fresh & KEY.DOWN));
        hush = k & OFF;
        return k & ~hush;
      }
      if (touch && !me.g) {
        const [i, t] = reach();
        if (i >= 0) {
          grab(i, t);
          return 0;
        }
      }
      if (fresh & KEY.SHOOT || want > 0) {
        const [i, t] = reach();
        if (i >= 0) {
          grab(i, t);
          hush = k & KEY.SHOOT;
          return 0;
        }
        // In the air, a J that found nothing waits a moment for a hook (and still fires).
        if (fresh & KEY.SHOOT && !me.g) want = feel.buffer;
      }
      return k & ~hush;
    },
    // After the step. done: the fight's over (or he's down), let go. A hit, a death or his tug takes you off.
    step(done) {
      if (want > 0) want--;
      if (me.g) dropped = -1;
      if (me.g || on >= 0 || me.hk > 0) flung = false;
      else if (flung && feel.float && !me.ds) me.vy -= feel.float;
      st.forEach((s, k) => {
        if (s.cd) s.cd--;
        if (k === on) return;
        s.w = (s.w - (feel.g / list[k][2]) * Math.sin(s.th)) * 0.99;
        s.th += s.w;
      });
      if (dev && !done && on < 0 && me.lives > 0) {
        on = dev - 1;
        dev = 0;
        r = list[on][2];
        Object.assign(st[on], { th: 0.7, w: 0 });
        hang();
      }
      if (on >= 0) {
        if (me.lives !== lives || done || game.mech?.tug || me.hk > 0) letGo(false, true);
        else if (me.vx || me.vy) letGo(false, true);
        else {
          const w0 = st[on].w;
          swing();
          // At the top of a big swing the chain creaks.
          if (w0 * st[on].w <= 0 && Math.abs(st[on].th) > 0.45) fx('swingtop');
        }
      }
      lives = me.lives;
      near = on < 0 && !touch ? reach()[0] : -1;
    },
    on: () => on,
    // Off the hook at once, keeping no speed (the Garage's forklift has you).
    drop: () => on >= 0 && letGo(false, true),
    // For the page: each hook's angle ×1000, the one you hang on and how far down it (×10), the one in your reach (for the J).
    camp: () => ({ th: st.map((s) => Math.round(s.th * 1000)), on, r: Math.round(r * 10), nr: near }),
  };
}
