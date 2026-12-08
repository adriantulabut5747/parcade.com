// Area 13: out through the blown hole, "No Way Across" (Dec 7, Adrian: past the hole another room, the armoury, its gallery joined to the
// hall's by a footbridge, so it reads as the way on; jump for it and a soldier holds you and knocks you off with his sword, you land on
// the train on one knee, then gameplay, three more jumping down after you; the film every time you go out through the hole, his pick).
// Played over the running road (sidefilm.js's way): the rules hold you where you went out (clockrun.js `startKnock`), this film draws you
// leaping for the lip, held, cut loose; it tells the rules when the blade lands (`{"kn":1}`), you fall down the shaft by the rules' own
// physics and land on a car by their own landing, and it hands you back once you're up off your knee (`{"kn":2}`): the three jump then.
// Dec 8 (Adrian): the leap is yours now, played (clockrun.js starts this once you land on the lip); the film opens on you there.
//  0 The lip     a teeter on the edge where you landed, a step back to it if you came down further in; the camera easing in.
//  1 The hold    he steps out of the dark doorway and takes you by the collar, at arm's length over the drop. A slow push in.
//  2 The cut     he lets go and cuts: a hit-stop on the blade, you're thrown off the lip.
//  3 The fall    the camera goes down the shaft with you, the cars running under; two more come to the lip over you.
//  4 Down        one knee on the roof, a hand down; up again as the camera settles onto the road's own frame and the bars go.
// No words (Adrian's to give). Mine, unseen: every timing, pose, shot and sound.
import { play } from './audio.js';
import { STATES, stand } from './sniper.js';
import { hero as drawYou } from './climb.js';
import { mixPose } from './lastcall.js';
import { stampSoldier } from './clockart.js';
import { drawLens } from './filmfx.js';
import { HALL, LIP } from './clockmap.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const span = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (u) => u * u * (3 - 2 * u);
const soft = (u) => u * u * u * (u * (u * 6 - 15) + 10);
const mix = (a, b, u) => a + (b - a) * u;
const ST = (name, i = 0) => STATES[name][1](i);
// The film's clock (the hit-stop held out of it). STEP: he's out of the doorway. GRAB: his hand on you. LET: he lets
// go. CUT: the blade lands (the hit-stop, HIT ms, starts here; the rules get `kn: 1` at its end). KNEE/UP after you land (`landAt`).
const T = { BARS: 700, STEP: [140, 520], GRAB: 560, LET: 1520, WIND: [1520, 1760], CUT: 1840, HIT: 140, MATES: [2000, 2600], KNEE: 520, UP: [880, 1300], END: 1360 };
// Stripped in the cage: no gun, no bag (the chest gives it back later).
const KIT = { pistol: false, pouch: 0, det: false, holster: true, launcherIn: false, bag: 0, slung: false };
// Where you stand on the lip, facing him; where he stands to hold you; the doorway he steps out of; the two who follow.
const YOU_AT = LIP.x + 20;
const HIM_AT = LIP.x - 16;
const HIM_FROM = LIP.x - 46;
const MATES = [[LIP.x - 220, LIP.x - 40, 'blade'], [LIP.x - 260, LIP.x - 72, 'prun']];

// The camera's spring (raid.js's): starts gently, travels, settles without overshoot.
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0 };
  return (target, tau, dt) => {
    if (!c) {
      c = { ...target };
      return { ...c };
    }
    const st = Math.min(0.05, dt / 1000);
    const w = Math.min(4.6 / (tau / 1000), 0.6 / Math.max(st, 1e-4));
    for (const k of ['x', 'y', 'z']) {
      v[k] += (w * w * (target[k] - c[k]) - 2 * w * v[k]) * st;
      c[k] += v[k] * st;
    }
    return { ...c };
  };
}

// you: your player id. hooks: send(n) tells the rules (1 knocked, 2 handed back); camp() the room's latest; road() the road's own camera;
// resume: the entrance it stands in for (the cage's), handed back when it's gone.
export function createKnock(you, hooks) {
  let start = null;
  let from = null;
  let fromCam = null;
  let landAt = null;
  let sent = 0;
  let ended = false;
  let skipAt = null;
  let lastNow = null;
  let me = null;
  const cam = follower();
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  // The film's own time: real time with the hit-stop taken out after the cut.
  const ft = (t) => (t < T.CUT ? t : t < T.CUT + T.HIT ? T.CUT : t - T.HIT);
  const landed = () => {
    const rn = hooks.camp()?.ck?.rn;
    return !!rn && rn[2] !== null && rn[2] !== undefined;
  };
  function send(n) {
    if (sent >= n) return;
    if (n === 2 && sent < 1) hooks.send(1);
    sent = n;
    hooks.send(n);
  }
  // Where you are, the film's or the rules' (once he's knocked you, the fall and the landing are theirs).
  function youAt(t, o) {
    const s = ft(t);
    if (sent >= 1) return { x: o.x, y: o.y, f: -1, ruled: true };
    // Where you landed, eased to the edge as he takes you (a step or two; you're already on the lip mostly).
    return { x: mix(from[0], YOU_AT, ease(span(s, 0, T.GRAB))), y: HALL, f: -1 };
  }
  function youPose(t, now) {
    const s = ft(t);
    if (landAt !== null) {
      const k = t - landAt;
      if (k < 140) return { P: ST('land', Math.min(11, Math.floor(k / 12))) };
      const kneel = ST('kneel', 0);
      const up = ease(span(k, ...T.UP));
      return { P: up > 0 ? mixPose(kneel, stand(Math.sin(now / 800) * 0.5), up) : kneel };
    }
    if (sent >= 1) {
      // Thrown back off the lip, turning over as you go down.
      const u = span(t, T.CUT + T.HIT, T.CUT + T.HIT + 700);
      return { P: ST('hit', Math.min(5, Math.floor(u * 6))), rot: -0.5 - u * 0.9 };
    }
    // On the lip: a teeter as you land on it, then held at arm's length, leaning back over the drop.
    if (s < T.GRAB) return { P: ST('teeter', Math.floor(s / 60) % 10) };
    const back = ease(span(s, T.GRAB, T.GRAB + 300));
    return { P: mixPose(ST('teeter', 3), ST('stun', 0), 0.35), rot: -0.08 - back * 0.16 };
  }

  const barsAt = (now) => {
    if (start === null) return 0;
    const t = now - start;
    const out = landAt === null ? 0 : soft(span(t - landAt, T.END - 620, T.END));
    return soft(span(t, 0, T.BARS)) * (1 - out);
  };
  return {
    knock: true,
    resume: hooks.resume ?? null,
    escape: true,
    lift: true,
    clears: true,
    tick(now) {
      start ??= now;
      const t = now - start;
      const s = ft(t);
      once('grab', T.GRAB, s, () => play('grab'));
      once('swish', T.WIND[1] - 60, s, () => play('swish'));
      once('cut', T.CUT, t, () => play('hitbig'));
      if (t >= T.CUT + T.HIT) send(1);
      if (landAt === null && sent >= 1 && landed()) {
        landAt = t;
      }
      if (skipAt !== null && now - skipAt > 260) {
        send(2);
        if (landed()) ended = true;
      }
      if (landAt !== null && t - landAt >= T.END) {
        send(2);
        ended = true;
      }
    },
    done: () => true,
    // Asked first (client.js); through a short black, onto the roof, up.
    skip(now) {
      if (skipAt === null) skipAt = now;
    },
    // The armoury's man, and the two who come to the lip after the cut (lit with the room: drawn before the light).
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      const s = ft(t);
      const step = ease(span(s, ...T.STEP));
      const x = mix(HIM_FROM, HIM_AT, step);
      if (s < T.STEP[0]) stampSoldier(g, 'guard', 0, HIM_FROM, HALL, 1);
      else if (s < T.STEP[1]) stampSoldier(g, 'blade', Math.floor(step * 9) % 12, x, HALL, 1);
      else if (s < T.LET) stampSoldier(g, 'grab', 0, x, HALL, 1);
      else if (s < T.CUT) stampSoldier(g, 'slash', s < T.WIND[0] + 120 ? 0 : 1, x, HALL, 1);
      else if (t < T.CUT + T.HIT + 260) stampSoldier(g, 'slash', t < T.CUT + T.HIT ? 2 : 3, x, HALL, 1);
      else stampSoldier(g, 'guard', 0, x, HALL, 1);
      // The two others, out of the armoury after him, to the lip, looking down.
      for (const [a, b, run] of MATES) {
        const u = ease(span(s, ...T.MATES));
        if (u <= 0) continue;
        const mx = mix(a, b, u);
        if (u < 1) stampSoldier(g, run, Math.floor(u * 14) % 12, mx, HALL, 1);
        else stampSoldier(g, run === 'prun' ? 'pistol' : 'guard', 0, mx, HALL, 1);
      }
    },
    // His fist on your collar, over you.
    front(g, now) {
      if (start === null || !me) return;
      const s = ft(now - start);
      if (s < T.GRAB || s >= T.LET) return;
      g.fillStyle = '#0e0e11';
      g.beginPath();
      g.ellipse(me.x - 10, me.y - 33, 4.4, 4, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#2c2e33';
      g.beginPath();
      g.ellipse(me.x - 10, me.y - 33.6, 3.2, 2.8, 0, 0, Math.PI * 2);
      g.fill();
    },
    leave() {},
    hero(g, o, id, now) {
      if (id !== you) return false;
      from ??= [o.x, o.y];
      if (start === null) return true;
      const t = now - start;
      me = youAt(t, o);
      const p = youPose(t, now);
      drawYou(g, me.x, me.y, { f: me.f, P: { ...p.P, face: 'cold' }, st: KIT, rot: p.rot ?? 0 }, now);
      return true;
    },
    camera(now, view, lens) {
      fromCam ??= lens ? { x: lens.l + view.w / lens.z / 2, y: lens.t + view.h / lens.z / 2, z: lens.z } : { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1 };
      const dt = lastNow === null ? 16 : Math.max(0, now - lastNow);
      lastNow = now;
      if (start === null || !from) return { ...cam(fromCam, 600, dt), high: 1600, low: 1600, up: true };
      const t = now - start;
      const s = ft(t);
      const road = hooks.road();
      let target;
      let tau;
      if (landAt !== null && road) {
        target = { x: road.x, y: road.y, z: road.z };
        tau = 420;
      } else if (sent >= 1 && me) {
        // Down the shaft with you, a little below you so the roofs show coming up.
        target = { x: mix(LIP.x + 60, me.x, 0.6), y: me.y + 30, z: 1.3 };
        tau = 260;
      } else {
        target = { x: LIP.x + 6, y: HALL - 42, z: 1.85 };
        tau = 1100;
      }
      const c = cam(target, tau, dt);
      // The last stretch lands exactly on the road's frame, so play picks up with no move.
      const k = landAt !== null && road ? soft(span(t - landAt, T.END - 520, T.END)) : 0;
      if (k > 0) return { x: mix(c.x, road.x, k), y: mix(c.y, road.y, k), z: mix(c.z, road.z, k), high: road.high ?? 1600, low: road.low ?? 1600, up: true };
      return { ...c, high: 1600, low: 1600, up: true };
    },
    bars: barsAt,
    over(g, now, v) {
      if (start === null) return;
      const k = barsAt(now);
      if (k > 0.01) drawLens(g, v, now, { gradeA: 0.6 * k, vignette: k, grain: 0.06 * k });
      // A hit-stop flash on the blade, then a skip's short black.
      const t = now - start;
      const fl = t >= T.CUT && t < T.CUT + T.HIT ? 0.08 * (1 - (t - T.CUT) / T.HIT) : 0;
      if (fl > 0) {
        g.fillStyle = `rgba(255,244,220,${fl.toFixed(3)})`;
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      }
      if (skipAt === null) return;
      g.globalAlpha = Math.min(1, (now - skipAt) / 240);
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone: () => ended,
    // For tests.
    state: () => ({ start, sent, landAt, ended }),
  };
}
