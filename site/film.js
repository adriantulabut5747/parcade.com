// The hotel's films (Area 2, Nov 16): one kit for all of them (warroom.js, vent.js, vault.js). A 960 x 540 frame scaled to cover the screen
// (like climb.js), a camera that is a world point, a zoom and a roll, handheld drift and trauma shake, and the finishing pass: vignette,
// grain, a flash, black, letterbox bars, subtitles, keycap prompts, the title card. No canvas filter or shadowBlur, no gradient made per
// frame (glows and the vignette are baked once). Mine, unconfirmed: every look and number here.
import { drawBars } from './entrance.js';
import { stamp, stampHero } from './heroes.js';
import { drawSubtitle } from './rescue.js';
import { KEY, DID, SNIPER, PISTOL, STEPS_PER_SEC, movePlayer, usePlatforms } from './sim.js';

import { DW, DH, TAU, PHONE, ease, easeOut, easeIn, easeIO, clamp01, mix, span, bump, lerpP, wob, canvas, seeded, INK, GOLD, CREAM, oval, line, ink, poly, vgrad, hgrad, glow, light, promptSeen, cueKey, keycap, ringPrompt, missCard, yellowArrow } from './paint.js';
// &empty (the map card stills, Dec 16, Adrian): no prompt rows and no you in the picture.
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');
export { DW, DH, TAU, PHONE, ease, easeOut, easeIn, easeIO, clamp01, mix, span, bump, lerpP, wob, canvas, seeded, INK, GOLD, CREAM, oval, line, ink, poly, vgrad, hgrad, glow, light, ffRate, takeSkip } from './paint.js';

// ---------- Bits that fly: shards, sparks, papers, smoke, snow ----------
// One pool per film. k: 'shard' | 'spark' | 'paper' | 'puff' | 'chip' | 'card' | 'drop'. Stepped by the film's own (slow-motion) clock.
export function makeBits(G = 900) {
  const bits = [];
  return {
    bits,
    add(b) {
      bits.push({ a: 0, spin: 0, vr: 0, life: 1200, drag: 0, g: G, ...b, t: 0 });
      if (bits.length > (PHONE ? 260 : 600)) bits.shift();
    },
    burst(k, x, y, n, o = {}) {
      for (let i = 0; i < n; i++) {
        const a = (o.dir ?? -Math.PI / 2) + (Math.random() - 0.5) * (o.spread ?? Math.PI * 2);
        const v = (o.v ?? 200) * (0.35 + Math.random() * 0.9);
        this.add({ k, x: x + (Math.random() - 0.5) * (o.w ?? 0), y: y + (Math.random() - 0.5) * (o.h ?? 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vr: (Math.random() - 0.5) * (o.vr ?? 14), a: Math.random() * TAU, s: (o.s ?? 1) * (0.5 + Math.random()), life: (o.life ?? 1200) * (0.6 + Math.random() * 0.6), g: o.g ?? G, drag: o.drag ?? 0, floor: o.floor, c: o.c });
      }
    },
    step(dt) {
      const s = dt / 1000;
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i];
        b.t += dt;
        if (b.t > b.life) {
          bits.splice(i, 1);
          continue;
        }
        const d = Math.exp(-b.drag * s);
        b.vx *= d;
        b.vy = b.vy * d + b.g * s;
        b.x += b.vx * s;
        b.y += b.vy * s;
        b.a += b.vr * s;
        if (b.floor !== undefined && b.y > b.floor) {
          b.y = b.floor;
          // A card that reaches the floor lies there flat (Adrian, Nov 17: no rolling once it's down).
          if (b.k === 'card') {
            if (!b.down) b.a = Math.PI / 2 + (Math.random() - 0.5) * 0.12;
            b.down = true;
            b.vx = b.vy = b.vr = 0;
            continue;
          }
          b.vy *= -0.25;
          b.vx *= 0.5;
          b.vr *= 0.4;
        }
      }
    },
    draw(g, only = null) {
      for (const b of bits) {
        if (only && !only.includes(b.k)) continue;
        const u = b.t / b.life;
        const fade = Math.min(1, (1 - u) * 3);
        g.save();
        g.translate(b.x, b.y);
        g.rotate(b.a);
        g.globalAlpha = fade;
        if (b.k === 'shard') {
          // Glass: a thin sliver catching the light on one edge.
          const s = 3 + b.s * 4;
          g.fillStyle = 'rgba(200,222,240,.35)';
          g.beginPath();
          g.moveTo(-s, -s * 0.3);
          g.lineTo(s * 0.8, -s * 0.5);
          g.lineTo(s * 0.2, s * 0.6);
          g.closePath();
          g.fill();
          g.strokeStyle = Math.sin(b.a * 3) > 0.3 ? 'rgba(255,248,226,.95)' : 'rgba(190,214,236,.6)';
          g.lineWidth = 0.6;
          g.stroke();
        } else if (b.k === 'spark') {
          g.globalAlpha = fade;
          g.fillStyle = u < 0.3 ? '#fff6d8' : '#ffc860';
          g.fillRect(-2.4 * b.s, -0.4, 4.8 * b.s, 0.8);
        } else if (b.k === 'paper') {
          const w = 7 * b.s;
          g.scale(1, Math.cos(b.t * 0.008 + b.s * 9));
          g.fillStyle = '#efe7d2';
          g.fillRect(-w, -w * 0.7, w * 2, w * 1.4);
          g.strokeStyle = 'rgba(40,30,20,.45)';
          g.lineWidth = 0.4;
          for (let k = -2; k <= 2; k++) {
            g.beginPath();
            g.moveTo(-w * 0.7, k * w * 0.22);
            g.lineTo(w * 0.7, k * w * 0.22);
            g.stroke();
          }
        } else if (b.k === 'card') {
          const w = 4 * b.s;
          // Flat on the floor: seen edge-on, long side along the boards; in the air it flips.
          g.scale(b.down ? 0.3 : Math.cos(b.t * 0.012 + b.s * 7), 1);
          g.fillStyle = '#0d0d10';
          g.fillRect(-w, -w * 1.4, w * 2, w * 2.8);
          g.strokeStyle = '#c9a24a';
          g.lineWidth = 0.5;
          g.strokeRect(-w + 0.6, -w * 1.4 + 0.6, w * 2 - 1.2, w * 2.8 - 1.2);
        } else if (b.k === 'chip') {
          g.fillStyle = b.c ?? '#5a3a24';
          g.fillRect(-1.6 * b.s, -0.8 * b.s, 3.2 * b.s, 1.6 * b.s);
        } else if (b.k === 'brick') {
          // A brick off a wall: its colour (c), mortar still on its edges, lit along the top, shadowed under, one corner broken
          // (cut 0-1) and a half brick when w < 1.
          const w = 3.1 * b.s * (b.w ?? 1);
          const h = 1.3 * b.s;
          const cut = (b.cut ?? 0) * Math.min(w, h * 2);
          g.beginPath();
          g.moveTo(-w, -h);
          g.lineTo(w - cut, -h);
          g.lineTo(w, -h + cut);
          g.lineTo(w, h);
          g.lineTo(-w, h);
          g.closePath();
          g.strokeStyle = '#24170f';
          g.lineWidth = 0.9;
          g.stroke();
          g.fillStyle = b.c ?? '#5a3a28';
          g.fill();
          g.fillStyle = 'rgba(255,214,170,.16)';
          g.fillRect(-w, -h, w * 2 - cut, h * 0.45);
          g.fillStyle = 'rgba(0,0,0,.3)';
          g.fillRect(-w, h * 0.45, w * 2, h * 0.55);
          g.fillStyle = 'rgba(20,10,6,.35)';
          g.fillRect(-w * 0.4, -h * 0.2, 0.6, 0.6);
          g.fillRect(w * 0.3, h * 0.05, 0.5, 0.5);
        } else if (b.k === 'brass') {
          // A spent case: brass with a lit side and a dark mouth.
          g.fillStyle = '#b8892e';
          g.fillRect(-1.1, -0.45, 2.2, 0.9);
          g.fillStyle = 'rgba(255,240,190,.85)';
          g.fillRect(-1.1, -0.45, 2.2, 0.3);
          g.fillStyle = '#3a2a10';
          g.fillRect(1, -0.45, 0.3, 0.9);
        } else if (b.k === 'drop') {
          g.fillStyle = b.c ?? '#c9a24a';
          g.fillRect(-1, -1, 2, 2);
        } else if (b.k === 'puff') {
          const r = (6 + u * 26) * b.s;
          g.globalAlpha = (1 - u) * 0.35;
          oval(g, b.c ?? '#a8a29a', 0, 0, r, r * 0.8);
        } else if (b.k === 'snow') {
          oval(g, 'rgba(240,244,250,.85)', 0, 0, 1.2 * b.s, 1.2 * b.s);
        }
        g.restore();
      }
      g.globalAlpha = 1;
    },
    clear: () => (bits.length = 0),
  };
}

// ---------- The kit: frame, camera, finishing pass ----------
// Area 2's films' one grain (Dec 6): the War Room, the vent, the winery.
export const GRAIN = 0.035;
// The last gliding film's grade (post's o.glide), for the next one to start from.
let graded = null;
export function filmKit() {
  let B = null;
  let sig = '';
  let vignette = null;
  let grain = null;
  let trauma = 0;
  let look = null;
  return {
    get B() {
      return B;
    },
    // How sharp a bake should be for this screen (pixels per world unit at zoom 1).
    get px() {
      return Math.min(PHONE ? 1.5 : 2.6, (B?.a ?? 1) * 1.6);
    },
    setup(g, view, q) {
      const s = Math.max(view.w / DW, view.h / DH);
      const ox = view.l + (view.w - DW * s) / 2;
      const oy = view.t + (view.h - DH * s) / 2;
      B = { a: q * s, e: (ox - view.l) * q, f: (oy - view.t) * q, s, view, q };
      const key = `${view.w},${view.h},${q}`;
      if (key !== sig) {
        sig = key;
        vignette = null;
      }
    },
    // Trauma shake (0-1, squared): kicked by hits and booms, it dies away by itself.
    kick(k) {
      trauma = Math.min(1, trauma + k);
    },
    decay(dt) {
      trauma = Math.max(0, trauma - dt / 700);
    },
    // c: { x, y, z, roll }, the world point in the middle of the frame, zoom (frame pixels per unit), roll. hand: handheld drift amount.
    camera(g, c, now = 0, hand = 0.6) {
      const sh = trauma * trauma;
      const dx = (wob(now, 1.3) * 3 * hand + wob(now * 7, 9.1) * 14 * sh) / c.z;
      const dy = (wob(now, 4.7) * 2 * hand + wob(now * 7, 2.9) * 10 * sh) / c.z;
      const roll = (c.roll ?? 0) + wob(now, 7.7) * 0.004 * hand + wob(now * 6, 5.3) * 0.03 * sh;
      const z = c.z;
      const x = c.x + dx;
      const y = c.y + dy;
      g.setTransform(B.a * z, 0, 0, B.a * z, B.e + B.a * (DW / 2 - x * z), B.f + B.a * (DH / 2 - y * z));
      if (roll) {
        g.translate(x, y);
        g.rotate(roll);
        g.translate(-x, -y);
      }
    },
    frameSpace(g) {
      g.setTransform(B.a, 0, 0, B.a, B.e, B.f);
    },
    world(g) {
      g.setTransform(B.q, 0, 0, B.q, -B.view.l * B.q, -B.view.t * B.q);
    },
    seen(c) {
      const hw = DW / 2 / c.z + 60;
      const hh = DH / 2 / c.z + 60;
      return { l: c.x - hw, r: c.x + hw, t: c.y - hh, b: c.y + hh };
    },
    // A world point to frame pixels (for prompts that point at something).
    toFrame(c, x, y) {
      return [DW / 2 + (x - c.x) * c.z, DH / 2 + (y - c.y) * c.z];
    },
    // Vignette (vig 0-1), grain, a warm or white flash, black, the bars.
    post(g, view, o = {}) {
      const q = B.q;
      // o.glide (ms, Dec 6, Adrian: Area 2's grain and grade came and went between parts): vig and grain ease to what's asked, and a
      // film that glides starts from where the last one that glided left them (the hand-offs between Area 2's films).
      if (o.glide) {
        const now = performance.now();
        const want = { vig: o.vig ?? 1, grain: o.grain ?? 0.05 };
        if (!look) look = graded && now - graded.at < 3000 ? { ...graded } : { ...want, at: now };
        const k = 1 - Math.exp(-Math.min(100, now - look.at) / o.glide);
        look.vig += (want.vig - look.vig) * k;
        look.grain += (want.grain - look.grain) * k;
        look.at = now;
        graded = look;
        o = { ...o, vig: look.vig, grain: look.grain };
      }
      this.world(g);
      if (!vignette) {
        vignette = canvas(view.w * q * 0.5, view.h * q * 0.5);
        const vg = vignette.getContext('2d');
        const rr = Math.hypot(vignette.width, vignette.height) / 2;
        const v = vg.createRadialGradient(vignette.width / 2, vignette.height / 2, rr * 0.35, vignette.width / 2, vignette.height / 2, rr);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(0.65, 'rgba(0,0,0,.34)');
        v.addColorStop(1, 'rgba(0,0,0,.85)');
        vg.fillStyle = v;
        vg.fillRect(0, 0, vignette.width, vignette.height);
      }
      g.globalAlpha = o.vig ?? 1;
      g.drawImage(vignette, view.l, view.t, view.w, view.h);
      g.globalAlpha = 1;
      if (o.tint) {
        g.fillStyle = o.tint;
        g.fillRect(view.l - 20, view.t - 20, view.w + 40, view.h + 40);
      }
      if (!PHONE) {
        if (!grain) {
          const n = canvas(160, 160);
          const ng = n.getContext('2d');
          const img = ng.createImageData(160, 160);
          for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.random() * 255;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
          }
          ng.putImageData(img, 0, 0);
          grain = g.createPattern(n, 'repeat');
        }
        g.save();
        g.globalAlpha = o.grain ?? 0.05;
        g.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160));
        g.fillStyle = grain;
        g.fillRect(view.l - 160, view.t - 160, view.w + 160, view.h + 160);
        g.restore();
      }
      if (o.flash > 0) {
        g.fillStyle = `rgba(${o.flashRgb ?? '255,248,232'},${Math.min(1, o.flash).toFixed(3)})`;
        g.fillRect(view.l - 20, view.t - 20, view.w + 40, view.h + 40);
      }
      if (o.black > 0) {
        g.fillStyle = `rgba(0,0,0,${Math.min(1, o.black).toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      }
      drawBars(g, view, o.bars ?? 1);
    },
  };
}

// ---------- On top of the finished frame (call after post, in world space) ----------
// A subtitle over the picture above the bottom bar: speaker in small gold capitals, the line in cream. age/show in ms.
export const subtitle = (g, view, who, text, age, show, radio = false) => drawSubtitle(g, view, who, text, age, show, radio);
// How long a line stays up: full reading time (Adrian), never under 1.6 s.
export const readMs = (text) => Math.max(1600, 900 + text.length * 62);

export { keycap, ringPrompt, missCard, yellowArrow };
// A prompt row on an arena-plaque strip: keycaps with their words, centred at the bottom of the picture over the bar.
// items: [[key, words], ...], key '' for none, 'A D' for two. A phone shows the words alone and marks the keys' own buttons (paint.js
// `cueKey`), so the words never name a button.
export function prompt(g, view, items, a = 1, y = null) {
  if (a <= 0 || EMPTY) return;
  promptSeen.at = performance.now();
  if (PHONE) for (const [k] of items) if (k) for (const one of k.split(' ')) cueKey(one);
  g.save();
  g.font = '700 12px Sora, system-ui, sans-serif';
  const gap = 22;
  const parts = items.map(([k, words]) => ({ k: PHONE ? null : k, words, w: (PHONE || !k ? 0 : (k.length > 1 ? 14 + k.length * 7 : 20) + 8) + g.measureText(words).width }));
  const total = parts.reduce((s, p) => s + p.w, 0) + gap * (parts.length - 1) + 28;
  const cx = view.l + view.w / 2;
  const cy = y ?? view.t + view.h - view.h * 0.1 - 26;
  g.globalAlpha = a;
  // Dec 11 (Adrian: match the updated UI): ink.css's `#prompt.box`: a near-black panel, a 3px ink edge on its own drop, a faint top light.
  const px = cx - total / 2;
  g.fillStyle = '#060708';
  g.beginPath();
  g.roundRect(px - 1.5, cy - 17, total + 3, 38.5, 9);
  g.fill();
  g.fillStyle = '#17140f';
  g.beginPath();
  g.roundRect(px, cy - 17, total, 34, 8);
  g.fill();
  g.strokeStyle = '#060708';
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = 'rgba(255,241,184,.1)';
  g.fillRect(px + 8, cy - 14.5, total - 16, 1);
  let x = cx - total / 2 + 14;
  for (const p of parts) {
    if (p.k) {
      const kw = p.k.length > 1 ? 14 + p.k.length * 7 : 20;
      keycap(g, x + kw / 2, cy, p.k, 1, a);
      x += kw + 8;
    }
    g.globalAlpha = a;
    g.fillStyle = '#efe6cf';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.font = '700 12px Sora, system-ui, sans-serif';
    g.fillText(p.words, x, cy + 0.5);
    x += g.measureText(p.words).width + gap;
  }
  g.restore();
}
// The area's title card (Adrian: "then the area begins"): "AREA 2" small and spaced in Sora, the name big in Tourney italic, a gold rule
// that draws itself under it. u 0-1 through its life.
export function titleCard(g, view, u, small, name) {
  const a = Math.min(1, u / 0.12, (1 - u) / 0.18);
  if (a <= 0) return;
  const cx = view.l + view.w / 2;
  const cy = view.t + view.h * 0.46;
  const big = Math.round(Math.min(64, view.w * 0.075));
  g.save();
  g.globalAlpha = a;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${Math.round(big * 0.24)}px Sora, system-ui, sans-serif`;
  g.letterSpacing = `${Math.round(big * 0.12)}px`;
  g.fillStyle = '#c9a24a';
  g.fillText(small, cx, cy - big * 0.78);
  g.letterSpacing = '0px';
  g.font = `italic 700 ${big}px Tourney, Sora, system-ui, sans-serif`;
  // A little rise as it comes in.
  const rise = (1 - easeOut(clamp01(u / 0.2))) * 10;
  g.lineWidth = 6;
  g.strokeStyle = '#050505';
  g.lineJoin = 'round';
  g.strokeText(name, cx, cy + rise);
  g.fillStyle = '#f2e6c4';
  g.fillText(name, cx, cy + rise);
  const w = big * 4.2 * easeOut(clamp01((u - 0.08) / 0.3));
  g.fillStyle = '#050505';
  g.fillRect(cx - w / 2 - 1, cy + big * 0.62 - 1, w + 2, 4);
  g.fillStyle = '#ffd35c';
  g.fillRect(cx - w / 2, cy + big * 0.62, w, 2);
  g.restore();
}
// The "press any key" wait before a film can make sound.
export function waitForSound(g, view) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#000';
  g.fillRect(0, 0, g.canvas.width, g.canvas.height);
}

// ---------- You, played like in a fight ----------
// The parts of a film you play (the War Room, the roof) move you by the game's own rules (sim.js movePlayer: its run, accel, jumps, the
// double jump's flip, the dash, Down) on the scene's floors, and draw you as a fight does (Adrian, Nov 17: like the den's room). It keeps
// the scene's `me` in step: x, y, f, vx, vy (px/s), ground, dash (ms left); if the scene moves `me` itself, you start again from there.
// floors: [[x0, x1, top], ...]. No room runs during a film, so setting the sim's floors here is safe; the next room sets its own.
const STEP = 1000 / STEPS_PER_SEC;
const MOVES = KEY.LEFT | KEY.RIGHT | KEY.JUMP | KEY.DOWN | KEY.DASH;
// The game's dash waits 7 s behind a HUD ring; a film has no HUD, so 1 s unless the scene asks for the game's (dashCd, in steps).
const FILM_DASH_CD = STEPS_PER_SEC;
export const youLook = (id) => ({ hero: SNIPER, color: '#ff5a4d', id, alpha: 1, label: '', isMe: true, tag: null, gun: PISTOL, flashGun: PISTOL, throwing: 0, hitAgo: 1e9, kit: null, skin: false, spin: 0, small: false, giant: false, noGun: false, netted: false, stun: false, hung: false, rope: false, teeter: false, absorb: false, warm: false });
// The game's own body on a film's own path (Nov 28, Adrian: films use the new dash and jumps). Each frame give it where the path is at
// film time t and a moment before: { x, y, f, ground, j (jumps left), dash }; sniper.js works out the dive and handspring, the launch, the
// second jump, the air flip and the landing from that as it does in a fight. A freeze holds t, so it holds the pose. id: one per body.
// How far a film's dash has carried him u ms after the press: the dive fast, then slower through the handspring and the landing (the
// hands are planted, and sniper.js turns the handspring with the ground he covers), then held. Mine.
export const DASH_MS = 670;
export const DASH_RUN = 224;
export const dashRun = (u) => (u < 230 ? 0.48 * Math.max(0, u) : Math.min(110 + 0.26 * (u - 230), DASH_RUN));
// look (Dec 13): another fighter's look over yours (Area 3's run-out: the Boss, hero MAFIA with `boss`).
export function gameBody(id, look = null) {
  const o = { ...youLook(id), ...look };
  return (g, s, before, t, flash = 0) => {
    // Speeds per game step, as sim.js keeps them; `run` holds the run's speed while the path covers less (a slow-motion jog).
    const dt = Math.max(1, t - before.t) / 1000;
    const vx = s.run ?? (s.x - before.x) / dt / STEPS_PER_SEC;
    const vy = s.vy ?? (s.y - before.y) / dt / STEPS_PER_SEC;
    Object.assign(o, { x: s.x, y: s.y, f: s.f, vx, vy: s.ground ? 0 : vy, ground: s.ground, j: s.j ?? 2, dash: !!s.dash, noGun: !!s.noGun, t, flash, hitAgo: 1e9 });
    stampHero(g, o);
  };
}
export function gameYou(floors, dashCd = FILM_DASH_CD) {
  const plats = floors.map(([a, b, top]) => ({ x: a, y: top, w: b - a }));
  const p = { id: 0, hero: SNIPER, h2: null, gun: PISTOL, x: 0, y: 0, f: 1, vx: 0, vy: 0, g: true, j: 2, b: 0, dc: 0, ds: 0, i: 0, n: 0 };
  const o = youLook(0);
  let acc = 0;
  let pend = 0;
  let flash = 0;
  let px = NaN;
  let py = NaN;
  let wx = NaN;
  let wy = NaN;
  return {
    // Steps for dt ms, keeping x in [minX, maxX]. Returns the DID bits (JUMP, JUMP2, DASH, LAND) for the scene's sounds.
    step(me, dt, keys, pressed, minX = -Infinity, maxX = Infinity) {
      if (me.x !== wx || me.y !== wy) {
        Object.assign(p, { x: me.x, y: me.y, f: me.f, vx: 0, vy: 0, g: true, j: 2, ds: 0, b: 0 });
        px = me.x;
        py = me.y;
        acc = 0;
      }
      pend |= pressed;
      acc = Math.min(acc + dt, STEP * 4);
      let did = 0;
      while (acc >= STEP) {
        acc -= STEP;
        px = p.x;
        py = p.y;
        usePlatforms(plats);
        const d = movePlayer(p, (keys | pend) & MOVES);
        pend = 0;
        if (d & DID.DASH) p.dc = dashCd;
        if (p.x < minX || p.x > maxX) {
          p.x = Math.max(minX, Math.min(maxX, p.x));
          p.vx = 0;
        }
        if (flash > 0) flash--;
        did |= d;
      }
      const k = acc / STEP;
      wx = me.x = px + (p.x - px) * k;
      wy = me.y = py + (p.y - py) * k;
      me.f = p.f;
      me.vx = p.vx * STEPS_PER_SEC;
      me.vy = p.vy * STEPS_PER_SEC;
      me.ground = p.g;
      me.dash = p.ds * STEP;
      return did;
    },
    // What you can stand on now (a scene whose floors change: things knocked over, a heap growing). Same [a, b, top] as gameYou's.
    setFloors(list) {
      plats.length = 0;
      for (const [a, b, top] of list) plats.push({ x: a, y: top, w: b - a });
    },
    // A wall in the scene's way: back to x, keeping the jump you're in (moving me.x yourself starts you over on the ground).
    push(me, x) {
      p.x = px = wx = me.x = x;
      p.vx = 0;
    },
    // A round's push, as sim.js push gives it (px per step): it carries through the air, the floor's grip slows it.
    knock(vx, vy) {
      p.vx += vx;
      p.vy = Math.min(p.vy, vy);
      p.g = false;
    },
    // Turn him without moving him (a film holding the keys, inkwatch.js).
    face(f) {
      p.f = f;
    },
    // A pistol shot: the kick in his arm.
    shot() {
      flash = 3;
    },
    // hitAgo: ms since a hit (the game's hit pose and flash), if the scene has them.
    draw(g, me, t, hitAgo = 1e9) {
      if (EMPTY) return;
      Object.assign(o, { x: me.x, y: me.y, f: p.f, vx: p.vx, vy: p.vy, ground: p.g, j: p.j, dash: p.ds > 0, t, flash, hitAgo });
      stampHero(g, o);
    },
  };
}
