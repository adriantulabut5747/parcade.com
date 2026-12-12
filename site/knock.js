// Area 13: Otto in the armoury, drawn (the rules are clockrun.js's: `ck.kn`). History: Dec 8 a film, "No Way Across", then Otto, the
// Foreman (otto.js), throwing you off the lip with his hammer; Dec 9 he leapt off the gallery at you, one blow, its blast all round.
// Dec 12 (Adrian: "when Otto jumps at me it feels so awkward; let me land there and walk a little; it won't trigger a cutscene, it's
// playable all the way"): no film. You walk on into the armoury under your own keys (no jump, no dash: the rules'), he stands on the
// gallery over you, leaps 1.5 s after you landed and comes down in front of you, the hammer up (the tell), and down: the strike's flash,
// shock ring, crack, grit, chips, sparks and wind (kept from Dec 8), and the blast throws you down the shaft by the rules. Then he steps
// up to the lip's edge, looks down after you and walks off west (station.js walks him from `OTTO.away`). The road's own camera, the HUD
// and your own body throughout. Mine, unseen: the page's timings and poses.
import { play, cueSong, setSongLevel, musicRise, CAGE_CUE } from './audio.js';
import { stampOtto, ottoHeadAt, OTTO } from './clockart.js';
import { OTTO_K } from './otto.js';
import { addShake, trigger } from './fx.js';
import { HALL, LIP, BALC, OTTO_BEAT } from './clockmap.js';

const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const ease = (u) => u * u * (3 - 2 * u);
const mix = (a, b, u) => a + (b - a) * u;
const h2 = (a, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
// A rules step in ms.
const STEP = 1000 / 30;
// Steps from his leap (the rules send the step he leapt, ck.kn[4]): down in front of you, his blow.
const DOWN = OTTO_BEAT.air;
const BLOW = DOWN + OTTO_BEAT.tell;
// After the blow, in ms: the head on the stone till RISE; up to the lip's edge from EDGE (at WALK px a ms, never quicker than EDGE_MIN);
// looking down LOOK, then off west.
const RISE = 360;
const EDGE = 520;
const WALK = 0.25;
const EDGE_MIN = 420;
const LOOK = 650;
const GAL_Y = BALC.y;
// Where he's taken to be on the gallery if station.js hasn't said; where he steps up to after.
const GAL_AT = LIP.x - 150;
const EDGE_X = LIP.x - 22;
const SLAM_AT = ottoHeadAt('slam', 0);
// The shock along the stone, units a second; the lip's end.
const WAVE_V = 700;
const LIP_END = LIP.x + LIP.out;
const STRIDE = (25 * OTTO_K) / 8;
// His leap off the gallery: up this fast (px/s), like the game's jump but heavier.
const LEAP_V = 260;

// The beat as the page sees it: t0 the page's time at the rules' step 0, leap the step he leapt (null while he's on the gallery), galX
// where he leapt from, ox where he came down, downAt the page's time you went down the shaft (null till then), struck his blow did it,
// cues played.
let beat = null;

// Him and his strike, in the station's frame (station.js drawMen, before the light). Returns true while he's this file's to draw.
export function drawOttoBeat(g, ck, now) {
  const kn = ck?.kn;
  const rode = ck?.rn?.[2] !== null && ck?.rn?.[2] !== undefined;
  if (!kn && (!rode || !beat)) {
    beat = null;
    return false;
  }
  if (kn) {
    const t0 = now - kn[0] * STEP;
    if (!beat) {
      beat = { t0, leap: null, galX: OTTO.gal && performance.now() - OTTO.gal[1] < 500 ? OTTO.gal[0] : GAL_AT, ox: null, downAt: null, struck: false, cues: new Set() };
      // No Way Out with him (Dec 9): you land on his floor into the half time; his heave holds the music's breath, the slam comes on its
      // own, and strings rise over your fall.
      cueSong(CAGE_CUE.down, true);
    }
    // Kept in step with the rules' clock (snapshots come 30 a second; drawn on the page's).
    if (Math.abs(t0 - beat.t0) > 120) beat.t0 = t0;
    if (kn[2] !== null) beat.ox = kn[2];
    if (kn[4] !== null && kn[4] !== undefined) beat.leap = kn[4];
    if (kn[1] && beat.downAt === null) {
      beat.downAt = now;
      beat.struck = !!kn[3];
    }
  }
  const a = (now - beat.t0) / STEP;
  const s = beat.leap === null ? -1 : a - beat.leap;
  const cue = (k, fn) => !beat.cues.has(k) && (beat.cues.add(k), fn());
  // Never left the gallery (you went down the shaft before he leapt): station.js has him again, running on.
  if (s < 0 && beat.downAt !== null) {
    if (!kn) beat = null;
    return !!kn && (stampOtto(g, 'carry', 1, beat.galX, GAL_Y, 1), true);
  }
  if (s >= 0) cue('leap', () => (setSongLevel(0.1, 0.06), play('heave'), play('whoosh'), trigger({ k: 'jump', x: beat.galX, y: GAL_Y - 18, f: 1 })));
  if (s >= DOWN) cue('down', () => (play('heavyland'), play('stomp'), addShake(6), trigger({ k: 'land', x: beat.ox ?? beat.galX, y: HALL - 18, v: 22 })));
  const ox = beat.ox ?? beat.galX;
  let pose;
  if (s < 0) pose = ['carry', a < 4 ? 0 : 1, beat.galX, GAL_Y];
  else if (s < DOWN) {
    // Off the gallery (Dec 12, last: a real jump, not a slide stood up): up off its rail and down onto the stone in front of you on one
    // arc, falling the way the game falls (LEAP_V up, the drop's gravity worked out so he lands on the rules' step), in the game's jump
    // frames (clockart.js `leap`), the hammer up for the blow.
    const T = (DOWN * STEP) / 1000;
    const t = (s * STEP) / 1000;
    const gg = (2 * (HALL - GAL_Y + LEAP_V * T)) / (T * T);
    const vy = -LEAP_V + gg * t;
    const i = t < 0.1 ? 0 : vy < -150 ? 1 : vy < 80 ? 2 : vy < 320 ? 3 : 4;
    pose = ['leap', i, mix(beat.galX, ox, t / T), GAL_Y - LEAP_V * t + (gg * t * t) / 2];
  } else if (beat.downAt === null) {
    // Down hard (the game's deepest landing), then up into the tell.
    const ms = (s - DOWN) * STEP;
    pose = ms < 110 ? ['land', 0, ox, HALL] : ms < 230 ? ['land', 1, ox, HALL] : [s < BLOW - 2 ? 'up' : 'swing', s < BLOW - 2 ? 1 : 0, ox, HALL];
  }
  else {
    const k = now - beat.downAt;
    if (beat.struck) {
      cue('slam', () => (play('slam'), play('stomp'), play('boulder'), play('whoosh'), addShake(12)));
      if (k > 70) cue('hit', () => (play('hitbig'), setSongLevel(1, 0.03), musicRise(1)));
    }
    const rise = beat.struck ? RISE : 0;
    const walk = Math.max(EDGE_MIN, Math.abs(EDGE_X - ox) / WALK);
    const e0 = beat.struck ? EDGE : 160;
    if (k < rise) pose = ['slam', 0, ox, HALL];
    else if (k < e0) pose = ['carry', 0, ox, HALL];
    else if (k < e0 + walk) {
      const ex = mix(ox, EDGE_X, span(k, e0, e0 + walk));
      pose = ['walk', Math.floor(Math.abs(ex - ox) / STRIDE) % 8, ex, HALL];
    } else pose = ['carry', 1, EDGE_X, HALL];
    // He's done with you: off west after them (station.js walks him from here).
    if (k >= e0 + walk + LOOK) {
      OTTO.away = { x: pose[2], at: performance.now() };
      beat = null;
      return false;
    }
  }
  stampOtto(g, pose[0], pose[1], pose[2], pose[3], 1);
  if (beat.struck) strike(g, now - beat.downAt, ox + SLAM_AT[0]);
  return true;
}

// The strike (Dec 8, latest, Adrian: "good effect"): a white-hot flash where the head meets the stone, a ring of shock out across the
// stone, a crack glowing hot along the lip with branches off it as the shock runs out, grit riding its front, chips of stone and sparks
// off the hot head, the wind off it.
function strike(g, k, hx) {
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
  g.restore();
}
