// Area 14's fight at the boarded door, its rules (Dec 18). Adrian picked "Return to Sender" of three: you throw Harry's keg at the door as
// before, and it comes flying back, fuse burning; only a mask and eyes show in the hole. L as it reaches you slings it back, faster each
// time, once from behind you; a miss blows up on you and you go back to the flag. The fuse runs out between you: the floor breaks and the
// canal takes you, whatever happened. His: all of that. Mine: every number, the lob, that she never speaks, what a press too early costs.
// No drawing here, so the test can play it (campaign-test.mjs); volleyart.js draws it. Steps are the room's, 30 a second.

// One flight each. from: 1 out of the door, -1 from behind you. wait: steps she holds it first. fly: steps to you. up: how high it arcs.
// win: how many steps before it lands L takes it (and LATE after).
export const LEGS = [
  { from: 1, wait: 34, fly: 50, up: 22, win: 19 },
  { from: 1, wait: 6, fly: 36, up: 14, win: 15 },
  { from: 1, wait: 8, fly: 46, up: 96, win: 14 },
  { from: -1, wait: 40, fly: 36, up: 46, win: 15 },
  { from: -1, wait: 5, fly: 25, up: 16, win: 12 },
];
export const LATE = 3;
// Too early: L is dead this long, and pressing again in it starts it over, so mashing never works.
export const EARLY = 10;
export const SWING = 10;
export const OUT = 13;
// The last one never gets there: it goes off this far through its way back (a share of OUT).
export const FUSE = 0.55;
// The throw of the blast: the floor goes at CRACK, you're in the water at SWEPT. Missed: you're thrown back for DEAD steps.
export const CRACK = 5;
export const SWEPT = 36;
export const DEAD = 24;
// How far over your feet the keg is taken.
export const HOLD = 30;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (u) => u * u * (3 - 2 * u);

// v: the road's `volley`: door (x), hole (y of the hole in it), spot [x0, x1, y] where she stands behind you, pit (x you go down at),
// water (y), near (no closer to the door than this: what's left of its planks burns on the floor there, and a keg needs room to fly).
export function createVolley({ game, me, human, v }) {
  let s = null;
  const fx = (k, x, y, f = 1) => game.fx.push({ k, id: human, x: Math.round(x), y: Math.round(y), f });
  // In the hole, or up over her head on the ledge.
  const hers = (from) => (from > 0 ? { x: v.door - 4, y: v.hole } : { x: s.bx + 6, y: v.spot[2] - 78 });
  const freeze = () => Object.assign(me, { zp: 4, vx: 0, vy: 0 });
  const grip = () => ({ x: me.x, y: me.y - HOLD });

  function where() {
    const L = LEGS[s.leg];
    if (s.ph === 'wait') return hers(L.from);
    if (s.ph === 'in') {
      const u = Math.min(1, s.t / L.fly);
      const [a, b] = [hers(L.from), grip()];
      return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - L.up * 4 * u * (1 - u) };
    }
    if (s.ph === 'swing') {
      // Once round him on the line, level, seen a little from above, wider as it goes.
      const u = Math.min(1, s.t / SWING);
      const a = (L.from > 0 ? 0 : Math.PI) + L.from * 2 * Math.PI * u ** 1.3;
      const r = 26 + 24 * u;
      const q = grip();
      return { x: q.x + Math.cos(a) * r, y: q.y + Math.sin(a) * r * 0.26 };
    }
    if (s.ph === 'out') {
      const u = Math.min(1, s.t / OUT);
      const b = hers(L.from);
      return { x: s.ox + (b.x - s.ox) * u, y: s.oy + (b.y - s.oy) * u - 18 * 4 * u * (1 - u) };
    }
    return { x: s.ox, y: s.oy };
  }
  const go = (ph, more) => Object.assign(s, { ph, t: 0 }, more);

  return {
    get on() {
      return !!s;
    },
    // Its first throw has just met the planks: a hole, and it's gone into the dark.
    start() {
      s = { leg: 0, ph: 'wait', t: 0, lock: 0, held: 0, bx: v.spot[0], ox: 0, oy: 0 };
      fx('keghole', v.door, v.hole, 1);
    },
    reset() {
      s = null;
      me.zp = 0;
    },
    // Your keys with L taken out: it only works the keg. `press`: L went down this step.
    keys(mine, press, SKILL2) {
      if (!s) return mine;
      if (press) s.press = true;
      return s.ph === 'blast' || s.ph === 'dead' ? 0 : mine & ~SKILL2;
    },
    // After the game's own step. Returns 'dead' (back to the flag) or 'swept' (into the canal) when it's over.
    step() {
      if (!s) return null;
      const press = s.press;
      s.press = false;
      s.t++;
      if (s.lock) s.lock--;
      const L = LEGS[s.leg];
      if (me.x > v.near && s.ph !== 'blast' && s.ph !== 'dead') me.x = Math.max(v.near, me.x - 7);
      if (s.ph === 'wait') {
        // Behind you: she's there a beat before she throws, in the light of its fuse.
        if (L.from < 0 && s.t === 1) s.bx = clamp(me.x - 230, v.spot[0], v.spot[1]);
        if (L.from < 0 && L.wait > 20 && s.t === L.wait - 18) fx('shadein', s.bx, v.spot[2], 1);
        if (s.t >= L.wait) {
          const a = hers(L.from);
          go('in');
          fx('kegback', a.x, a.y, -L.from);
        }
      } else if (s.ph === 'in') {
        const left = L.fly - s.t;
        if (press) {
          if (s.lock || left > L.win) s.lock = EARLY;
          else {
            const q = where();
            me.f = L.from;
            go('swing');
            freeze();
            fx('kegcatch', q.x, q.y, L.from);
            return null;
          }
        }
        if (left <= -LATE) {
          const q = where();
          go('dead', { ox: q.x, oy: q.y, px: me.x, py: me.y, d: -L.from });
          fx('kegpop', q.x, q.y, -L.from);
        }
      } else if (s.ph === 'swing') {
        freeze();
        me.f = where().x >= me.x ? 1 : -1;
        if (s.t >= SWING) {
          const q = where();
          go('out', { ox: q.x, oy: q.y });
          me.f = L.from;
          Object.assign(me, { zp: 0, j: Math.max(me.j, 1) });
          fx('keglet', q.x, q.y, L.from);
        }
      } else if (s.ph === 'out') {
        const last = s.leg === LEGS.length - 1;
        if (last && s.t >= OUT * FUSE) {
          const q = where();
          go('blast', { ox: q.x, oy: q.y, px: me.x, py: me.y });
          fx('kegpop', q.x, q.y, 1);
          if (L.from < 0) fx('vanish', s.bx, v.spot[2] - 18);
        } else if (s.t >= OUT) {
          if (LEGS[s.leg + 1].from !== L.from) fx('kegdark', v.door, v.hole);
          go('wait', { leg: s.leg + 1 });
        }
      } else if (s.ph === 'dead') {
        freeze();
        const u = Math.min(1, s.t / DEAD);
        Object.assign(me, { x: s.px + s.d * 90 * ease(u), y: s.py - 70 * 4 * u * (1 - u) * (1 - u * 0.3), g: false, f: -s.d });
        if (s.t >= DEAD) return 'dead';
      } else if (s.ph === 'blast') {
        freeze();
        const u = Math.min(1, s.t / SWEPT);
        // Up off the blast, then down through where the floor was.
        Object.assign(me, { x: s.px + (v.pit - s.px) * ease(Math.min(1, u * 1.3)), y: s.py - 64 * 4 * Math.min(0.5, u * 1.6) * (1 - Math.min(0.5, u * 1.6)) + (v.water + 24 - s.py + 64) * Math.max(0, (u - 0.3) / 0.7) ** 2, g: false });
        if (s.t === CRACK) fx('floorgo', v.pit, me.y);
        if (s.t >= SWEPT) return 'swept';
      }
      return null;
    },
    // What's lit for L: the keg on its way in. 1 once it can be taken.
    aimed() {
      if (s?.ph !== 'in') return null;
      const L = LEGS[s.leg];
      const q = where();
      return { k: 'back', i: 0, x: q.x, y: q.y, ready: +(L.fly - s.t <= L.win && !s.lock) };
    },
    // [phase, step, leg, keg x, keg y, her x, which side]
    camp: () => {
      if (!s) return null;
      const q = where();
      return [s.ph, s.t, s.leg, Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10, Math.round(s.bx), LEGS[s.leg].from];
    },
  };
}
