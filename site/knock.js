// Area 13: the armoury's lip. Dec 8 (Adrian: the old film, "No Way Across", looked bad: the guard popped out of nowhere, the grab and the
// animations were bad). His pick of my three: the guard is on the lip the whole time, in play (station.js `drawMen`), facing the hall, so
// you see him as you line up the jump. Dec 8, later (Adrian's picks): the guard is Otto, the Foreman (otto.js), one of Parcademy's
// Numbers 10-1 and Parker's fight in Chapter 2; he throws you off with his hammer (his Ground Strike: up over his head, down on the stone,
// the shock runs along the lip into you); then he looks down after you and walks off west after William and Shade (station.js draws that).
// Dec 8, latest (Adrian: "I'm frozen, he didn't push me well, my character froze levitating; lots of knockback and good effect"): you're
// never held in the air (the rules hold you only across; you come down onto the stone), you're drawn where you really are, he steps back
// for room if you came down close, and the strike throws you hard (clockmap.js KNOCK) with a heavier hit: a hot flash, a ring of shock
// across the stone, branching cracks, chips and sparks, a hard shake, you spun away.
// Dec 8, last (Adrian: "everything freezes, it should go on no matter what; it's too late before he hammers me; he swings twice and I
// dodge twice, then the big one and I fall, head first, but flip to land on my feet; then the two chasing me jump down after me"; his
// picks: the dodges are the Sniper's own, nothing to press; the two are the katana men from the hall): the station runs on through it
// (clockrun.js); he swings high (you duck), low (you hop it), a short tell, the big one; you dive head first down the shaft, tuck and flip
// over at the last, and land on your feet on the roof.
// Dec 9 (Adrian: "Otto is with William running, then he saw me, jumps off the catwalk and swings his hammer ... one hammer, an AoE
// knockback ... don't make me just stand there looking stupid, add some survival instinct, maybe a dash ... the wind still pushes me";
// his pick: a beat before he spots you): no one on the lip now. He runs the armoury's gallery with William (station.js); you land, he
// pulls up and looks down at you, leaps off the gallery onto the lip by you with the hammer coming up, one tell, one blow. You dash at
// him on instinct, under it: the head comes down on the stone just short of you, and the blast's wind throws you out over the shaft all
// the same. The two dodges are gone. William runs on alone.
// One short beat, no bars, the road's own camera throughout: a hit-stop on the strike, then your fall and the landing on the train are the
// rules' (clockrun.js), as in play. The rules hold you where you landed (`startKnock`); this draws you and him, tells the rules when the
// shock throws you (`{"kn":1}`), and hands you back once you're up off your knee on the roof (`{"kn":2}`): the three jump then.
// Mine, unseen: every timing, pose, mark and sound.
import { play, cueSong, setSongLevel, musicRise, CAGE_CUE } from './audio.js';
import { STATES, stand } from './sniper.js';
import { hero as drawYou } from './climb.js';
import { mixPose } from './lastcall.js';
import { stampOtto, ottoHeadAt, OTTO } from './clockart.js';
import { OTTO_K } from './otto.js';
import { addShake } from './fx.js';
import { HALL, LIP, ROOF, BALC } from './clockmap.js';
import { rideShift } from './station.js';

const clamp01 = (u) => Math.max(0, Math.min(1, u));
const span = (t, a, b) => clamp01((t - a) / (b - a));
const ease = (u) => u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
const ST = (name, i = 0) => STATES[name][1](i);
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// The beat's clock (the hit-stop held out of it). LAND: your feet taking the landing. SPOT: he pulls up on the gallery and looks down at
// you (his pick: a beat before he spots you). LEAP: off the gallery onto the lip by you, the hammer coming up as he goes, held back over
// his head as he lands (the tell, to SWING). SLAM: the head on the stone (the hit-stop, HIT ms, starts here; the shock throws you and the
// rules get `kn: 1` at its end). DASH: yours, at him, from his landing to the blow. RISE: he straightens, the hammer to his shoulder;
// EDGE: he steps up to the lip's edge; looks down; TURN: he walks off west. After the roof: LANDF your feet taking it, END handed back.
// Mine, unseen: every timing.
const T = {
  LAND: 150, SPOT: [120, 460], LEAP: [460, 980], SWING: 1360, SLAM: 1420, HIT: 70, DASH: [1040, 1420],
  RISE: 1780, EDGE: [1940, 2360], TURN: 3010, LANDF: 260, END: 650,
};
// The gallery's deck, where he leaps from.
const GAL_Y = BALC.y;
// How far your dash carries you at him (drawn; the rules hold you where you landed).
const DASH_IN = 14;
// Stripped in the cage: no gun, no bag (the chest gives it back later).
const KIT = { pistol: false, pouch: 0, det: false, holster: true, launcherIn: false, bag: 0, slung: false };
// Where he's taken to be on the gallery if the page hasn't said, where he steps up to after, and where his hammer's head comes down from
// his feet.
const GAL_AT = LIP.x - 150;
const EDGE_X = LIP.x - 22;
const SLAM_AT = ottoHeadAt('slam', 0);
// The head lands this far short of where you landed: just short of your dash.
const SHORT = 46;
// Diving: straight, arms over your head, legs together.
const DIVE = { ...stand(), arms: [[3.0, 0.95], [3.1, 0.95]], pist: [3.02, 0.95, 0], free: true, feet: [{ x: 1.2, y: -0.4, ang: 0.6, st: false }, { x: -1.2, y: -1.4, ang: 0.7, st: false }], lean: 0, hands: ['open', 'open'] };
// The shock along the stone, units a second; the lip's end.
const WAVE_V = 700;
const LIP_END = LIP.x + LIP.out;
const STRIDE = (25 * OTTO_K) / 8;

// you: your player id. hooks: send(n) tells the rules (1 thrown, 2 handed back); camp() the room's latest; road() the road's own camera;
// resume: the entrance it stands in for (the cage's), handed back when it's gone.
export function createKnock(you, hooks) {
  let start = null;
  let from = null;
  // Where he was on the gallery when you landed (station.js keeps it in OTTO.gal); where he lands and swings from; where his hammer
  // meets the stone.
  let galX = GAL_AT;
  let base = LIP.guard;
  let hx = base + SLAM_AT[0];
  let downAt = null;
  // Where you were drawn last (the streaks behind you when you're thrown).
  let last = null;
  let landAt = null;
  let sent = 0;
  let ended = false;
  let skipAt = null;
  const fired = new Set();
  const once = (k, when, t, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  // The beat's own time: real time with the hit-stop taken out after the strike.
  const ft = (t) => (t < T.SLAM ? t : t < T.SLAM + T.HIT ? T.SLAM : t - T.HIT);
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
  // His frame at beat time s: [kind, i, x, y].
  function ottoAt(s) {
    if (s < T.LEAP[0]) return ['carry', s < T.SPOT[0] ? 0 : 1, galX, GAL_Y];
    if (s < T.LEAP[1]) {
      // Off the gallery: up a little, over its rail, down onto the stone.
      const u = span(s, ...T.LEAP);
      return ['up', u < 0.3 ? 0 : 1, mix(galX, base, u), mix(GAL_Y, HALL, u * u) - Math.sin(u * Math.PI) * 24];
    }
    if (s < T.SWING) return ['up', 1, base, HALL];
    if (s < T.SLAM) return ['swing', 0, base, HALL];
    if (s < T.RISE) return ['slam', 0, base, HALL];
    if (s < T.EDGE[0]) return ['carry', 0, base, HALL];
    if (s < T.EDGE[1]) {
      const ex = mix(base, EDGE_X, span(s, ...T.EDGE));
      return ['walk', Math.floor(Math.abs(ex - base) / STRIDE) % 8, ex, HALL];
    }
    return ['carry', 1, EDGE_X, HALL];
  }
  // He's done with you: off west after them (station.js walks him from here).
  function letGo(s) {
    if (OTTO.away) return;
    OTTO.away = { x: ottoAt(s)[2], at: performance.now() };
  }
  // You (facing him, left; a positive turn here tips your head back toward the shaft): ready, your dash at him, then thrown, the dive, the
  // flip, feet down.
  function youPose(t, now, o) {
    if (landAt !== null) {
      // Down on your feet: the knees take it, then up, ready.
      const k = t - landAt;
      if (k < T.LANDF) return { P: ST('land', 8 + Math.min(3, Math.floor((k / T.LANDF) * 4))) };
      return { P: stand(Math.sin(now / 800) * 0.5) };
    }
    if (sent >= 1) {
      // How far down the shaft you are, 0 at the lip to 1 at the roofs.
      const u = (o.y - HALL) / (ROOF - HALL);
      const k = t - T.SLAM - T.HIT;
      // Thrown: spun back by the shock, then over into a dive, head first, arms over your head; at the last a tuck, the flip round, and
      // your feet under you for the roof.
      if (u < 0.05) return { P: ST('hit', Math.min(5, Math.floor((k / 260) * 6))), rot: -0.7 * ease(clamp01(k / 260)) };
      if (u < 0.55) return { P: DIVE, rot: -mix(0.7, 2.75, ease(span(u, 0.05, 0.4))) };
      if (u < 0.86) return { P: ST('tuck', Math.min(4, Math.floor(span(u, 0.55, 0.86) * 5))), rot: -mix(2.75, Math.PI * 2, ease(span(u, 0.55, 0.86))) };
      return { P: ST('air', 6) };
    }
    if (downAt === null) return { P: ST('air', 5) };
    const d = t - downAt;
    const s = ft(t);
    // The dash (the game's own dive, its first part): low at him under the blow, as he lands.
    if (s >= T.DASH[0]) {
      const u = span(s, ...T.DASH);
      const P = ST('dash', Math.min(9, Math.floor(u * 10)));
      return { P, rot: -(P.capeA ?? 0), dx: -DASH_IN * ease(u) };
    }
    if (d < T.LAND) return { P: ST('land', 4 + Math.min(3, Math.floor((d / T.LAND) * 4))) };
    // Up off the landing, eyes on him: a ready crouch as he looks down, lower as he comes.
    return { P: mixPose(stand(), ST('crouch', 0), 0.3 + 0.35 * ease(span(s, ...T.LEAP))) };
  }

  return {
    knock: true,
    resume: hooks.resume ?? null,
    escape: true,
    lift: true,
    clears: true,
    tick(now) {
      if (start === null && from) start = now;
      if (start === null) return;
      const t = now - start;
      const s = ft(t);
      // No Way Out with him (Dec 9, Adrian: "on the hammer guy too"; mine, unheard): you land on his lip into the half time; his heave holds
      // the music's breath, the slam comes on its own, and strings rise over your fall to the roof (client.js hits the chase line there).
      once('in', 0, s, () => cueSong(CAGE_CUE.down, true));
      once('hush', T.LEAP[0], s, () => setSongLevel(0.1, 0.06));
      once('roll', T.SLAM + T.HIT, t, () => (setSongLevel(1, 0.03), musicRise(1)));
      once('leap', T.LEAP[0], s, () => (play('heave'), play('whoosh')));
      once('down', T.LEAP[1], s, () => (play('heavyland'), play('stomp'), addShake(6)));
      once('dash', T.DASH[0], s, () => play('dash'));
      once('slam', T.SLAM, t, () => {
        play('slam');
        play('stomp');
        play('boulder');
        play('whoosh');
        addShake(12);
      });
      once('hit', T.SLAM + T.HIT, t, () => play('hitbig'));
      if (t >= T.SLAM + T.HIT) send(1);
      if (s >= T.TURN) letGo(s);
      if (landAt === null && sent >= 1 && landed()) landAt = t;
      if (skipAt !== null && now - skipAt > 260) {
        send(2);
        if (landed()) ended = true;
      }
      // The rules handed you back without us (Dec 8: a stall on the lip): done.
      const ck = hooks.camp()?.ck;
      if (ck && !ck.kn && t > 300) ended = true;
      if (landAt !== null && t - landAt >= T.END) {
        send(2);
        ended = true;
      }
      if (ended) letGo(s);
    },
    done: () => true,
    // Asked first (client.js); through a short black, onto the roof, up.
    skip(now) {
      if (skipAt === null) skipAt = now;
    },
    // Him, lit with the room (drawn before the light): the hammer up, held, down; then up to the edge, looking down after you.
    back(g, now) {
      if (OTTO.away) return;
      // On the train he's in the station's frame, carried off behind you with it (station.js `rideShift`, on the page's clock like it).
      const sw = rideShift(hooks.camp(), performance.now());
      g.save();
      g.translate(-sw, 0);
      this.backAt(g, now);
      g.restore();
    },
    backAt(g, now) {
      if (start === null || !from) {
        const gx = OTTO.gal && performance.now() - OTTO.gal[1] < 500 ? OTTO.gal[0] : GAL_AT;
        stampOtto(g, 'carry', 0, gx, GAL_Y, 1);
        return;
      }
      const [kind, i, x, y] = ottoAt(ft(now - start));
      stampOtto(g, kind, i, x, y, 1);
    },
    // The strike (Dec 8, latest, Adrian: "good effect"): a white-hot flash where the head meets the stone, a ring of shock out across the
    // stone, a crack glowing hot along the lip with branches off it as the shock runs out to you, grit riding its front, chips of stone and
    // sparks off the hot head; then you, spun away, the air streaking past you.
    front(g, now) {
      const sw = rideShift(hooks.camp(), performance.now());
      g.save();
      g.translate(-sw, 0);
      this.frontAt(g, now, sw);
      g.restore();
    },
    frontAt(g, now, sw) {
      if (start === null || !from) return;
      // You're in the train's frame: your streaks drawn back where you are.
      const you2 = last && [last[0] + sw, last[1]];
      const k = now - start - T.SLAM;
      if (k < 0 || k > 1400) return;
      const y = HALL;
      const reach = Math.min(LIP_END + 16, hx + (WAVE_V * k) / 1000);
      const sec = k / 1000;
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      // The light of it, over everything near.
      if (k < 260) {
        const u = k / 260;
        g.globalCompositeOperation = 'lighter';
        const f = g.createRadialGradient(hx, y - 8, 2, hx, y - 8, 90);
        f.addColorStop(0, `rgba(255,214,150,${(0.7 * (1 - u)).toFixed(3)})`);
        f.addColorStop(0.4, `rgba(255,140,60,${(0.28 * (1 - u)).toFixed(3)})`);
        f.addColorStop(1, 'rgba(255,120,40,0)');
        g.fillStyle = f;
        g.fillRect(hx - 90, y - 98, 180, 180);
        g.globalCompositeOperation = 'source-over';
      }
      // The crack, out as far as the shock has gone: dark broken stone, a thin hot seam in it, uneven steps, two short branches (Dec 8,
      // /rate: an even zigzag in bright yellow read as a scribble).
      const fade = k < 400 ? 1 : Math.max(0, 1 - (k - 400) / 1000);
      if (fade > 0) {
        const lines = [[]];
        // From the head's front edge (it ran under the head and across its hot face).
        for (let x = hx + 6, n = 0; x <= Math.min(reach, LIP_END - 1); x += 3 + h2(n, 11) * 5, n++) lines[0].push([x, y + 1 + (h2(n, 1) - 0.5) * 1.8]);
        for (let b = 0; b < 2; b++) {
          const bx = hx + 8 + b * 13;
          if (bx > reach) break;
          const dir = b % 2 ? 1 : -1;
          lines.push([[bx, y + 1], [bx + 5, y + 1 + dir * 1.6], [bx + 9 + h2(b, 2) * 4, y + 1 + dir * 2.6]]);
        }
        for (const [c, w] of [[`rgba(18,10,6,${(0.9 * fade).toFixed(3)})`, 2.2], [`rgba(255,${Math.round(100 + 60 * fade)},40,${(0.85 * fade).toFixed(3)})`, 0.8]]) {
          g.strokeStyle = c;
          g.lineWidth = w;
          for (const pts of lines) {
            if (pts.length < 2) continue;
            g.beginPath();
            pts.forEach(([px, py], n) => (n ? g.lineTo(px, py) : g.moveTo(px, py)));
            g.stroke();
          }
        }
      }
      // The ring of shock across the stone (the floor seen from above: a flat ellipse).
      // Only on the stone (Dec 8, /rate: it ran on past the lip into the air over the shaft).
      if (k < 320) {
        const u = k / 320;
        g.save();
        g.beginPath();
        g.rect(hx - 120, y - 20, LIP_END - (hx - 120), 40);
        g.clip();
        g.strokeStyle = `rgba(255,236,200,${(0.8 * (1 - u)).toFixed(3)})`;
        g.lineWidth = 2.4 * (1 - u) + 0.6;
        g.beginPath();
        // Its near half only: the far half runs behind his boots (drawn over them, it read as a hoop round his legs).
        g.ellipse(hx, y + 1, 10 + u * 70, 3 + u * 9, 0, 0, Math.PI);
        g.stroke();
        g.restore();
      }
      // The flash on the stone.
      // Soft out to its edge, never a flat disc (Dec 8, /rate): three rings of it, fainter outward, and a white-hot core.
      if (k < 220) {
        const u = k / 220;
        for (const [r, a] of [[1, 0.22], [0.7, 0.3], [0.42, 0.45]]) {
          g.fillStyle = `rgba(255,222,160,${(a * (1 - u)).toFixed(3)})`;
          g.beginPath();
          g.ellipse(hx, y - 1, (18 + u * 26) * r, (5 + u * 4) * r, 0, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = `rgba(255,255,240,${(0.95 * (1 - u)).toFixed(3)})`;
        g.beginPath();
        g.ellipse(hx, y - 2, 7 + u * 8, 2.8, 0, 0, Math.PI * 2);
        g.fill();
      }
      // The grit riding the shock's front, thrown up as it goes.
      if (reach < LIP_END + 16) {
        const a = Math.max(0, 1 - k / 360);
        g.fillStyle = `rgba(206,188,160,${(0.65 * a).toFixed(3)})`;
        g.beginPath();
        g.ellipse(reach, y - 2, 9, 5, 0, Math.PI, 0);
        g.fill();
        for (let n = 0; n < 5; n++) {
          g.fillStyle = `rgba(90,80,72,${a.toFixed(3)})`;
          g.fillRect(reach - 6 + n * 3, y - 6 - h2(n, reach) * 9, 1.8, 1.8);
        }
      }
      // Chips of stone off the strike, and sparks off the hot head.
      for (let n = 0; n < 14; n++) {
        const vx = (h2(n, 3) - 0.35) * 230;
        const vy = -(130 + h2(n, 4) * 220);
        const px = hx + vx * sec;
        const py = y - 2 + vy * sec + 520 * sec * sec;
        if (sec > 0.9 || py > y + 90) continue;
        // A flake of stone, turning as it flies: three or four corners, never square (Dec 8, /rate: square chips read as pixels).
        const sz = 1.6 + h2(n, 5) * 2;
        const rot = h2(n, 6) * 6 + sec * (h2(n, 10) - 0.5) * 24;
        g.save();
        g.translate(px, py);
        g.rotate(rot);
        g.beginPath();
        g.moveTo(-sz, -sz * 0.4);
        g.lineTo(sz * 0.2, -sz * 0.8);
        g.lineTo(sz, sz * 0.3);
        if (n % 2) g.lineTo(-sz * 0.3, sz * 0.7);
        g.closePath();
        g.fillStyle = h2(n, 6) > 0.5 ? '#8a7e70' : '#6a6056';
        g.strokeStyle = '#1e1a16';
        g.lineWidth = 0.7;
        g.fill();
        g.stroke();
        g.restore();
      }
      if (k < 480) {
        const a = 1 - k / 480;
        for (let n = 0; n < 16; n++) {
          const vx = (h2(n, 7) - 0.5) * 300;
          const vy = -(80 + h2(n, 8) * 260);
          const px = hx + vx * sec;
          const py = y - 4 + vy * sec + 760 * sec * sec;
          g.strokeStyle = `rgba(255,${Math.round(150 + 90 * h2(n, 9))},70,${a.toFixed(3)})`;
          g.lineWidth = 1.2;
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(px - vx * 0.012, py - (vy + 760 * sec * 2) * 0.012);
          g.stroke();
        }
      }
      // The wind off it (Dec 9, Adrian: even if the head misses you, the blast's wind still throws you): pale streaks sweeping out from
      // the strike across the lip and on over the shaft, past where you stood.
      if (k < 420) {
        const u = k / 420;
        g.lineWidth = 1.2;
        for (let n = 0; n < 6; n++) {
          const x1 = hx + 16 + ease(u) * (140 + n * 22);
          const len = 26 + h2(n, 12) * 34;
          const ly = y - 5 - n * 9 - h2(n, 13) * 4;
          g.strokeStyle = `rgba(236,230,216,${(0.5 * (1 - u) * (0.6 + 0.4 * h2(n, 14))).toFixed(3)})`;
          g.beginPath();
          g.moveTo(x1 - len, ly + 2);
          g.quadraticCurveTo(x1 - len / 2, ly - 2, x1, ly);
          g.stroke();
        }
      }
      // You, flung: the air streaking past you for a moment.
      const tk = k - T.HIT;
      if (you2 && tk > 0 && tk < 300) {
        const a = 0.55 * (1 - tk / 300);
        g.strokeStyle = `rgba(235,228,214,${a.toFixed(3)})`;
        g.lineWidth = 1.2;
        // Three of uneven length, thinning as they trail (Dec 8, /rate: four even lines read ruled).
        for (const [n, len] of [[0, 18], [1, 28], [2, 12]]) {
          const ly = you2[1] - 12 - n * 11;
          const x0 = you2[0] - 14 - n * 2;
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(x0, ly + 4);
          g.lineTo(x0 - len * 0.5, ly + 6.5);
          g.stroke();
          g.lineWidth = 0.7;
          g.beginPath();
          g.moveTo(x0 - len * 0.5, ly + 6.5);
          g.lineTo(x0 - len, ly + 9);
          g.stroke();
        }
      }
      g.restore();
    },
    leave() {},
    hero(g, o, id, now) {
      if (id !== you) return false;
      if (!from) {
        from = [o.x, o.y];
        // He comes down on your near side, his hammer's reach from where you landed, so the blow lands just short of your dash.
        if (OTTO.gal && performance.now() - OTTO.gal[1] < 500) galX = OTTO.gal[0];
        base = o.x - SLAM_AT[0] - SHORT;
        hx = base + SLAM_AT[0];
      }
      if (start === null) return false;
      const t = now - start;
      if (downAt === null && sent < 1 && o.y >= HALL - 1.5) downAt = t;
      const p = youPose(t, now, o);
      const y = o.y - (p.lift ?? 0);
      // Your dash is drawn on top of where the rules hold you; thrown, it's handed back to them over a moment.
      const k = t - T.SLAM - T.HIT;
      const dx = p.dx ?? (sent >= 1 && k < 160 ? -DASH_IN * (1 - ease(clamp01(k / 160))) : 0);
      last = [o.x + dx, y];
      drawYou(g, o.x + dx, y, { f: -1, P: { ...p.P, face: 'cold' }, st: KIT, rot: p.rot ?? 0 }, now);
      return true;
    },
    // The road's own camera, the whole way: it's play, not a film.
    camera(now, view, lens) {
      const r = hooks.road();
      if (r) return r;
      return lens ? { x: lens.l + view.w / lens.z / 2, y: lens.t + view.h / lens.z / 2, z: lens.z, high: 1600, low: 1600, up: true } : { x: view.l + view.w / 2, y: view.t + view.h / 2, z: 1, high: 1600, low: 1600, up: true };
    },
    bars: () => 0,
    over(g, now, v) {
      if (skipAt === null) return;
      g.globalAlpha = Math.min(1, (now - skipAt) / 240);
      g.fillStyle = '#000';
      g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
      g.globalAlpha = 1;
    },
    gone: () => ended,
    // For tests.
    state: () => ({ start, sent, landAt, ended, base, hx, downAt }),
  };
}
