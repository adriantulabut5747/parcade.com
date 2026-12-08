// Area 1's cellar wall, "Through the Wall" (Adrian, Nov 16: charges in the dark cellar, it goes boom, and you're in the mine; "a mastery",
// animations, camera moves and cuts, shakes, vignette, smooth). Over the frozen room (phase `blast`); at the end the page tells the room
// `blasted` and the wall is a hole. Made to docs/cutscenes.md: varied shots, cuts on action, close-ups inside the live scene, a real break.
// No canvas filter or shadowBlur. ~14.4 s, K asks to skip. The shots (mine, unconfirmed):
//  A  0-2.1 s  Three inserts, cut on each slap: his gloved hand pressing a charge to the brick, its red light coming on, the gold glint in
//              the cracks; tight, then tighter and tilted, then a little wider.
//  B  2.1-4.3  Medium, tracking: he turns and jogs back to cover behind the bottle bin, drops to a knee.
//  C  4.3-5.6  Close on his face in the dark, the charges' red light blinking on it. Silence.
//  D  5.6-6.3  Insert: the detonator in his glove, the cover flicked up, the thumb down. Click.
//  E  6.3-7.3  Wide and still: three lights, the beeps closing up.
//  F  7.3-10   The boom: white, a held frame, the shake, the camera kicked back and rolled; bricks and bottles in slow motion, dust, the
//              shockwave, then everything coming down at full speed.
//  G  10-13.6  The dust hanging in the light through the hole; a slow push in; he rises from cover and walks into the light.
//  H  13.6-14.4 Through the hole: in close, then black.
import { sprite, stamp, stampHero } from './heroes.js';
import { clubJoints, INK } from './sniper.js';
import { play, setSong } from './audio.js';
import { addShake } from './fx.js';
import { BLAST_X, BLAST_AT, FLOOR, CEIL } from './club.js';
import { blown } from './crown.js';

const TAU = Math.PI * 2;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const lerp = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));

const S = { A1: 0, A2: 700, A3: 1400, B: 2100, KNEEL: 3900, C: 4300, D: 5600, PRESS: 6050, E: 6300, BOOM: 7300, HOLD: 7440, SLOW: 8400, G: 10000, RISE: 10400, WALK: 11000, H: 13600, END: 14400 };
// The three charges on the wall, each where his hand is as he presses it: kneeling, half up, standing. Worked out on first use (sniper.js's
// poses aren't there while modules load).
const PRESS = [['kneel', 0], ['crouch', 3], ['crouch', 7]];
let CHARGES = null;
const charges = () =>
  (CHARGES ??= PRESS.map(([cs, ci]) => {
    const j = clubJoints(cs, ci);
    const x = BLAST_X - 8 - j.near[0];
    return { x: BLAST_X - 6, y: FLOOR + j.near[1] - 1, at: x, cs, ci };
  }));
const COVER = 2938;
// Soft pieces, baked once: a dust puff, a fire puff, the red light, a beam of light through dust.
const soft = (key, rgb, a = 0.6) =>
  sprite(key, [-32, -32, 64, 64], (g) => {
    const f = g.createRadialGradient(0, 0, 0, 0, 0, 32);
    f.addColorStop(0, `rgba(${rgb},${a})`);
    f.addColorStop(0.5, `rgba(${rgb},${a * 0.45})`);
    f.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = f;
    g.fillRect(-32, -32, 64, 64);
  });
const beamSprite = () =>
  sprite('cbbeam', [-600, -80, 600, 160], (g) => {
    const f = g.createLinearGradient(0, 0, -600, 0);
    f.addColorStop(0, 'rgba(255,214,150,.55)');
    f.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = f;
    g.beginPath();
    g.moveTo(0, -18);
    g.lineTo(0, 18);
    g.lineTo(-600, 80);
    g.lineTo(-600, -80);
    g.closePath();
    g.fill();
    // Feathered edges: the same wedge narrower and brighter in the middle.
    g.globalCompositeOperation = 'destination-in';
    const e = g.createLinearGradient(0, -80, 0, 80);
    e.addColorStop(0, 'rgba(0,0,0,0)');
    e.addColorStop(0.5, 'rgba(0,0,0,1)');
    e.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = e;
    g.fillRect(-600, -80, 600, 160);
  });
const puff = (g, key, rgb, x, y, r, a) => {
  g.globalAlpha = a;
  g.save();
  g.translate(x, y);
  g.scale(r / 32, r / 32);
  stamp(g, soft(key, rgb));
  g.restore();
  g.globalAlpha = 1;
};
const STAND = BLAST_AT - 40;

export function createBlast(you, color, end) {
  let start = null;
  let last = 0;
  let ended = false;
  let skipped = false;
  const fired = new Set();
  const once = (k, at, t, fn) => t >= at && !fired.has(k) && (fired.add(k), fn());
  const bricks = [];
  const dust = [];
  const glints = [];
  let lastT = 0;
  // The film's own clock for things that fly: slow just after the boom, held for a beat at it.
  let flyT = 0;

  // Where he is and what he's doing at t.
  function him(t) {
    // A: at the wall, his near hand on each charge in turn.
    if (t < S.B) {
      const c = charges()[t < S.A2 ? 0 : t < S.A3 ? 1 : 2];
      return { x: c.at, y: FLOOR, f: 1, cs: c.cs, ci: c.ci };
    }
    if (t < S.KNEEL) {
      const u = span(t, S.B + 300, S.KNEEL - 100);
      const x = lerp(charges()[2].at, COVER, ease(u));
      return { x, y: FLOOR, f: t < S.B + 300 ? 1 : -1, vx: t < S.B + 300 || u >= 1 ? 0 : -6.5, run: true };
    }
    if (t < S.RISE) return { x: COVER, y: FLOOR, f: 1, cs: 'crouch', ci: 0, det: t >= S.C };
    if (t < S.WALK) return { x: COVER, y: FLOOR, f: 1, cs: 'crouch', ci: Math.min(7, Math.floor(span(t, S.RISE, S.WALK) * 8)) };
    const u = span(t, S.WALK, S.H - 200);
    return { x: lerp(COVER, STAND, ease(u)), y: FLOOR, f: 1, vx: u > 0 && u < 1 ? 3 : 0 };
  }
  // Where his near hand is (for the detonator).
  function handOf(h) {
    const j = clubJoints('crouch', 0);
    return [h.x + j.near[0] * h.f, h.y + j.near[1]];
  }

  function boom(now) {
    blown(now);
    play('explode');
    play('farboom');
    play('barrelboom');
    play('glass');
    play('crumble');
    addShake(22);
    // Bricks: out of the wall toward the room, spinning.
    for (let k = 0; k < 90; k++) {
      const a = Math.PI + (((k * 0.618) % 1) - 0.5) * 1.5;
      const v = 4 + ((k * 7) % 11) * 0.9;
      bricks.push({ x: BLAST_X + ((k * 13) % 30) - 10, y: FLOOR - 20 - ((k * 37) % 200), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: k, vr: ((k % 7) - 3) * 0.12, w: 6 + (k % 4) * 2, h: 3 + (k % 3), c: k % 5 ? '#5a3a28' : '#7a5238', ground: false });
    }
    // Bottles in the bin by the wall: glass and wine.
    for (let k = 0; k < 50; k++) {
      const a = -Math.PI / 2 + (((k * 0.414) % 1) - 0.5) * 2.4;
      const v = 2 + ((k * 3) % 9) * 0.6;
      glints.push({ x: 3020 + ((k * 17) % 60), y: FLOOR - 40 - ((k * 23) % 110), vx: Math.cos(a) * v - 1.5, vy: Math.sin(a) * v, c: k % 3 ? '#7a0f1c' : '#dbe8f6', s: k % 3 ? 2 : 1.6 });
    }
    for (let k = 0; k < 36; k++) dust.push({ x: BLAST_X - ((k * 29) % 260), y: FLOOR - ((k * 41) % 260), vx: -0.4 - (k % 5) * 0.25, vy: -0.1 - (k % 3) * 0.08, r: 30 + (k % 6) * 12, a: 0.5, k });
  }

  function step(dt) {
    for (const b of bricks) {
      if (b.ground) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 0.35 * dt;
      b.r += b.vr * dt;
      if (b.y > FLOOR - 2) {
        b.y = FLOOR - 2;
        if (Math.abs(b.vy) < 2) {
          b.ground = true;
          b.vr = 0;
        }
        b.vy *= -0.3;
        b.vx *= 0.55;
      }
    }
    for (const p of glints) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 0.3 * dt;
      if (p.y > FLOOR) {
        p.y = FLOOR;
        p.vy *= -0.2;
        p.vx *= 0.4;
      }
    }
    for (const d of dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += 0.25 * dt;
      d.vx *= 0.995;
    }
  }

  function sounds(t, now) {
    for (let i = 0; i < 3; i++) once(`slap${i}`, [S.A1, S.A2, S.A3][i] + 330, t, () => (play('clank'), play('tick'), addShake(2)));
    once('turn', S.B + 200, t, () => play('swoosh'));
    once('knee', S.KNEEL, t, () => play('step'));
    once('quiet', S.C, t, () => setSong('none'));
    once('breath', S.C + 400, t, () => play('cloth'));
    once('cover', S.D + 180, t, () => play('lever'));
    once('press', S.PRESS, t, () => play('tick'));
    // The beeps closing up to the boom.
    for (let k = 0; k < 6; k++) once(`beep${k}`, S.E + [0, 330, 590, 790, 930, 1010][k], t, () => play('ping'));
    once('boom', S.BOOM, t, () => boom(now));
    once('rain', S.SLOW + 200, t, () => play('cratefall'));
    once('settle', S.G, t, () => play('rumble'));
    once('steps', S.WALK + 300, t, () => play('step'));
  }

  function charge(g, c, on, now, solid) {
    g.fillStyle = '#3a3c34';
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.beginPath();
    g.rect(c.x - 9, c.y - 5, 9, 10);
    g.fill();
    g.stroke();
    g.fillStyle = '#c9c0a0';
    g.fillRect(c.x - 8, c.y - 1, 7, 2);
    if (!on) return;
    const lit = solid || Math.floor(now / 260) % 2 === 0;
    g.fillStyle = lit ? '#ff3a2a' : '#5a1410';
    g.beginPath();
    g.arc(c.x - 4.5, c.y - 3, 1.3, 0, TAU);
    g.fill();
    if (lit) {
      g.save();
      g.globalCompositeOperation = 'lighter';
      puff(g, 'cbred', '255,40,30', c.x - 4.5, c.y - 3, 16, 0.7);
      g.restore();
    }
  }
  function detonator(g, x, y, f, cover, press) {
    g.save();
    g.translate(x, y);
    g.scale(f, 1);
    g.fillStyle = '#2a2c2e';
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.beginPath();
    g.roundRect(-3, -9, 6, 10, 1);
    g.fill();
    g.stroke();
    g.fillStyle = press ? '#ff3a2a' : '#b02a24';
    g.beginPath();
    g.arc(0, -7, 1.6, 0, TAU);
    g.fill();
    g.save();
    g.translate(-2.5, -9);
    g.rotate(-cover * 2.2);
    g.fillStyle = '#c9a24a';
    g.fillRect(0, -1, 5, 1.6);
    g.restore();
    g.restore();
  }

  return {
    escape: true,
    lift: true,
    tick(now) {
      start ??= now;
      const t = (last = now - start);
      sounds(t, now);
      const dt = Math.min(60, Math.max(0, t - lastT)) / 16.7;
      lastT = t;
      // Held at the boom, then slow, then easing back up to speed.
      const scale = t < S.BOOM ? 0 : t < S.HOLD ? 0 : t < S.SLOW ? 0.22 : t < S.SLOW + 600 ? lerp(0.22, 1, span(t, S.SLOW, S.SLOW + 600)) : 1;
      flyT += dt * scale;
      if (scale) step(dt * scale);
      if (t >= S.END && !ended) {
        ended = true;
        end(skipped);
      }
    },
    skip(now) {
      skipped = true;
      if (!fired.has('boom')) blown(now);
      fired.add('boom');
      start = Math.min(start ?? now, now - S.END);
      setSong('none');
    },
    done: () => ended,
    // The charges on the wall, behind him: each comes on as his hand leaves it, solid once the beeps start; gone at the boom.
    back(g, now) {
      if (start === null) return;
      const t = now - start;
      if (t >= S.BOOM) return;
      charges().forEach((c, i) => {
        if (t >= [S.A1, S.A2, S.A3][i] + 330) charge(g, c, true, now, t >= S.E + 800);
      });
    },
    leave() {},
    // He's the film's: drawn at its own spot and pose; the room holds him still at the wall.
    hero(g, o, id, now) {
      if (id !== you || start === null) return false;
      const t = now - start;
      const h = him(t);
      Object.assign(o, { x: h.x, y: h.y, f: h.f, vx: h.vx ?? 0, ground: true, cs: h.cs ?? null, ci: h.ci ?? 0, label: '', noGun: !!h.det || t < S.B });
      stampHero(g, o);
      o.cs = null;
      if (h.det) {
        const [hx, hy] = handOf(h);
        detonator(g, hx, hy, h.f, ease(span(t, S.D + 120, S.D + 280)), t >= S.PRESS && t < S.PRESS + 300);
        // The charges' light on his face, blinking.
        if (t < S.BOOM && Math.floor(now / 260) % 2 === 0) {
          g.save();
          g.globalCompositeOperation = 'lighter';
          puff(g, 'cbred', '255,40,30', h.x + 16, h.y - 36, 26, 0.45);
          g.restore();
        }
      }
      return true;
    },
    front(g, now) {
      if (start === null) return;
      const t = now - start;
      // The charges, coming on one by one, solid once the beeps start; gone at the boom.

      // The boom: the fireball in the wall, then the shockwave ring.
      const e = t - S.BOOM;
      if (e >= 0 && e < 1600) {
        const k = e < 140 ? 1 : 1 - ease(span(e, 140, 1600));
        // The fireball: hot puffs rolling out of the wall, a white core, going dull as they cool.
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let n = 0; n < 16; n++) {
          const a = Math.PI * (0.55 + ((n * 0.618) % 1) * 0.9);
          const d = easeOut(span(e, 0, 900)) * (40 + (n % 5) * 22);
          const x = BLAST_X + Math.cos(a) * d * 1.2;
          const y = FLOOR - 70 - ((n * 37) % 160) * 0.8 + Math.sin(a) * d * 0.4;
          puff(g, n % 3 ? 'cbfire' : 'cbhot', n % 3 ? '255,140,50' : '255,226,160', x, y, 46 + (n % 4) * 14 + e * 0.03, 0.85 * k);
        }
        if (e < 500) puff(g, 'cbcore', '255,250,235', BLAST_X - 6, FLOOR - 90, 90 * (1 - e / 700), 1 - e / 500);
        g.restore();
        const rr = 30 + easeOut(span(e, 0, 900)) * 520;
        g.globalAlpha = 0.5 * (1 - span(e, 0, 900));
        g.strokeStyle = '#fff1d0';
        g.lineWidth = 6 * (1 - span(e, 0, 900)) + 1;
        g.beginPath();
        g.ellipse(BLAST_X, FLOOR - 80, rr, rr * 0.55, 0, 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
      }
      // Dust, bricks, glass and wine.
      for (const d of dust) {
        const age = Math.max(0, t - S.BOOM);
        const a = d.a * Math.min(1, age / 300) * (1 - span(t, S.G + 1200, S.END));
        if (a <= 0) continue;
        puff(g, d.k % 3 ? 'cbdust' : 'cbdust2', d.k % 3 ? '96,80,64' : '140,120,96', d.x, d.y, d.r * 1.6, a * 0.9);
      }
      for (const b of bricks) {
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.r);
        g.fillStyle = b.c;
        g.strokeStyle = INK;
        g.lineWidth = 0.8;
        g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
        g.strokeRect(-b.w / 2, -b.h / 2, b.w, b.h);
        g.restore();
      }
      for (const p of glints) {
        g.fillStyle = p.c;
        g.fillRect(p.x, p.y, p.s, p.s);
      }
      // After: beams of the mine's warm light through the hole into the dust.
      const lt = span(t, S.G - 400, S.G + 1200) * (1 - span(t, S.H + 300, S.END));
      if (lt > 0) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const [a, k] of [[-0.12, 0.8], [0.05, 1], [0.2, 0.7]]) {
          g.globalAlpha = 0.28 * lt * k * (0.85 + 0.15 * Math.sin(now / 700 + a * 9));
          g.save();
          g.translate(BLAST_X + 20, FLOOR - 110);
          g.rotate(a);
          stamp(g, beamSprite());
          g.restore();
        }
        g.restore();
        g.globalAlpha = 1;
      }
    },
    camera(now) {
      if (start === null) return null;
      const t = now - start;
      const h = him(t);
      // A: three inserts on the charges.
      if (t < S.A2) return { x: charges()[0].x - 20, y: charges()[0].y - 4, z: lerp(3.4, 3.6, span(t, S.A1, S.A2)) };
      if (t < S.A3) return { x: charges()[1].x - 26, y: charges()[1].y, z: lerp(4.0, 4.2, span(t, S.A2, S.A3)), roll: -0.06 };
      if (t < S.B) return { x: charges()[2].x - 50, y: charges()[2].y - 20, z: lerp(2.6, 2.75, span(t, S.A3, S.B)) };
      // B: tracking him back to cover.
      if (t < S.C) return { x: lerp(BLAST_AT - 60, h.x + 30, ease(span(t, S.B, S.KNEEL))), y: FLOOR - 60, z: 1.7 };
      // C: his face in the dark.
      if (t < S.D) return { x: COVER + 8, y: FLOOR - 44, z: lerp(3.6, 3.8, span(t, S.C, S.D)) };
      // D: the detonator.
      if (t < S.E) {
        const [hx, hy] = handOf(h);
        return { x: hx + 2, y: hy - 4, z: 4.6, roll: 0.05 };
      }
      // E: wide and still. F: kicked back and rolled at the boom, settling.
      const midX = (COVER + BLAST_X) / 2;
      if (t < S.BOOM) return { x: midX, y: FLOOR - 110, z: 1.18 };
      if (t < S.G) {
        const e = t - S.BOOM;
        const kick = Math.exp(-e / 380);
        const shake = Math.sin(e / 23) * kick * 9;
        return { x: midX + shake, y: FLOOR - 110 + Math.cos(e / 31) * kick * 6, z: 1.18 + 0.16 * kick, roll: 0.05 * kick * Math.sin(e / 90) };
      }
      // G: the slow push in on the hole as he walks into its light. H: through it.
      if (t < S.H) return { x: lerp(midX, BLAST_X - 80, ease(span(t, S.G, S.H))), y: FLOOR - 110 + 20 * ease(span(t, S.G, S.H)), z: lerp(1.18, 1.55, ease(span(t, S.G, S.H))) };
      return { x: lerp(BLAST_X - 80, BLAST_X + 10, ease(span(t, S.H, S.END))), y: FLOOR - 90, z: lerp(1.55, 2.6, ease(span(t, S.H, S.END))) };
    },
    bars(now) {
      if (start === null) return 0;
      const t = now - start;
      return ease(span(t, 0, 400)) * (1 - ease(span(t, S.END - 300, S.END)));
    },
    over(g, now, v) {
      if (start === null) return;
      const t = now - start;
      // The flash: white for a held frame, then hot, then gone.
      const e = t - S.BOOM;
      if (e >= 0 && e < 700) {
        g.globalAlpha = e < 140 ? 1 : 0.35 * (1 - ease(span(e, 140, 700)));
        g.fillStyle = e < 140 ? '#fffaf0' : '#ffb870';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
      // A heavy vignette, the whole film: the dark cellar closing in at the edges.
      const cx = v.l + v.w / 2;
      const cy = v.t + v.h / 2;
      g.globalAlpha = 1;
      for (let k = 0; k < 4; k++) {
        g.strokeStyle = `rgba(0,0,0,${0.18 + k * 0.08})`;
        g.lineWidth = 60;
        g.beginPath();
        g.ellipse(cx, cy, v.w * (0.62 + k * 0.06), v.h * (0.66 + k * 0.08), 0, 0, TAU);
        g.stroke();
      }
      // Film grain: a few specks jumping each frame.
      g.fillStyle = 'rgba(255,240,220,.06)';
      for (let k = 0; k < 40; k++) g.fillRect(v.l + ((k * 97.3 + now * 1.7) % v.w), v.t + ((k * 61.1 + now * 2.3) % v.h), 1.5, 1.5);
      // Into the hole: black.
      const out = span(t, S.END - 500, S.END);
      if (out > 0) {
        g.globalAlpha = ease(out);
        g.fillStyle = '#000';
        g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80);
        g.globalAlpha = 1;
      }
    },
    gone: () => ended,
  };
}
export { CEIL };
