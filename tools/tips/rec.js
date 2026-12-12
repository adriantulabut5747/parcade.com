// Local only: records each tip preview (site/tips) from the game's real code (served at /site/ by recserver.mjs), frame by frame; rec-drive.mjs encodes.
// The game's own rules run every step (sim.js step: bullets, hits, knockback, falls), its own effects and sounds (fx.js trigger, audio.js),
// its own heroes (heroes.js stampHero). Never published; only the videos are.
// A fixed clock (Dec 12): each frame is drawn at its own time and saved as a still, so nothing the browser does can drop one
// (the real-time recordings froze for up to a second; Adrian saw the Cameras tip stutter).
let VT = 1000;
performance.now = () => VT;
const taps = new WeakMap();
const connect = AudioNode.prototype.connect;
// Everything the game sends to the speakers also goes to a recorder.
AudioNode.prototype.connect = function (dest, ...a) {
  const r = connect.call(this, dest, ...a);
  if (dest instanceof AudioDestinationNode) {
    let t = taps.get(dest.context);
    if (!t) taps.set(dest.context, (t = dest.context.createMediaStreamDestination()));
    window._tap = t;
    connect.call(this, t);
  }
  return r;
};
const S = await import('/site/sim.js');
const H = await import('/site/heroes.js');
const Fx = await import('/site/fx.js');
const A = await import('/site/audio.js');
const D = await import('/site/dog.js');

const K = { A: S.KEY.LEFT, D: S.KEY.RIGHT, W: S.KEY.JUMP, Space: S.KEY.JUMP, S: S.KEY.DOWN, J: S.KEY.SHOOT, K: S.KEY.SKILL, L: S.KEY.SKILL2, Shift: S.KEY.DASH };
const VW = 440, VH = 220, FL = 180;
const SOLDIER = '#c94a3c';

function body(id, hero, x, y, f, extra = {}) {
  const p = { id, f, b: 0, lives: 5, wins: 0, hero, h2: null, ready: true, cd: 0, cd2: 0, st: 0, sx: 0, sy: 0, lg: 0, kos: 0, hits: 0, falls: 0 };
  S.spawn(p);
  return Object.assign(p, { x, y, i: 0, g: true, vx: 0, vy: 0, f }, extra);
}
const soldier = (id, x, f = -1) => body(id, S.LOOKOUT, x, FL, f, { so: 1 });

// Each tip: floors, who's there, and a script of [steps, keys held, what happens at its start].
const TIPS = {
  move: { floors: [{ x: 30, y: FL, w: 380 }], you: [140, 1], keys: ['A', 'D'], seq: [[30, ['D']], [10, []], [30, ['A']], [12, []]] },
  jump: { floors: [{ x: 10, y: FL, w: 160 }, { x: 270, y: FL, w: 160 }], you: [50, 1], keys: ['W', 'Space'], seq: [[12, ['D']], [1, ['D', 'W']], [20, ['D']], [10, []], [24, []]] },
  double: { floors: [{ x: 10, y: FL, w: 170 }, { x: 260, y: FL - 90, w: 170 }], you: [40, 1], keys: ['W', 'Space'], seq: [[11, ['D']], [1, ['D', 'W']], [9, ['D']], [1, ['D', 'Space']], [18, ['D']], [10, []], [24, []]] },
  down: { floors: [{ x: 120, y: FL - 90, w: 200 }, { x: 30, y: FL, w: 380 }], you: [220, 1, FL - 90], keys: ['S'], seq: [[20, []], [6, ['S']], [30, []], [10, []]] },
  dash: { floors: [{ x: 10, y: FL, w: 150 }, { x: 320, y: FL, w: 110 }], you: [40, 1], keys: ['Shift'], seq: [[10, ['D']], [1, ['D', 'W']], [7, ['D']], [1, ['D', 'Shift']], [9, ['D']], [14, []], [20, []]] },
  // A soldier near the edge, shoved off by the pistol.
  shoot: { floors: [{ x: 20, y: FL, w: 330 }], you: [80, 1], keys: ['J'], foes: () => [soldier(1, 300)], seq: [[10, []], [20, ['J']], [34, []]] },
  // The rifle: one soldier thrown hard by the first round, then three lined up and all three thrown by the next.
  rifle: {
    floors: [{ x: 20, y: FL, w: 330 }], you: [60, 1], keys: ['K', 'J'], foes: () => [soldier(1, 250)],
    seq: [[10, []], [1, ['K']], [14, []], [1, ['J']], [26, []], [1, [], (s) => s.players.push(soldier(2, 200), soldier(3, 250), soldier(4, 300))], [14, []], [1, ['J']], [34, []]],
  },
  // It goes through: an ice block and two soldiers behind it on one line.
  pierce: { floors: [{ x: 20, y: FL, w: 330 }], you: [60, 1], rifle: true, keys: ['J'], ice: [190], foes: () => [soldier(1, 260), soldier(2, 300)], seq: [[14, []], [1, ['J']], [30, []]] },
};


// ---------- props, in the tips' ink: dark edges, flat paint ----------
const INKC = '#060708';
const box = (g, x, y, w, h, fill, r = 3) => {
  g.fillStyle = INKC;
  g.beginPath();
  g.roundRect(x - 3, y - 3, w + 6, h + 6, r + 2);
  g.fill();
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const crate = (g, x, y, w = 44, h = 40) => {
  box(g, x - w / 2, y - h, w, h, '#8a5e31');
  g.strokeStyle = '#5a3b1b';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x - w / 2 + 3, y - h + 3);
  g.lineTo(x + w / 2 - 3, y - 3);
  g.moveTo(x + w / 2 - 3, y - h + 3);
  g.lineTo(x - w / 2 + 3, y - 3);
  g.stroke();
};
function hearts(g, st, view) {
  const row = (x, n, of, dir) => {
    for (let i = 0; i < of; i++) {
      const hx = x + dir * i * 16, hy = view.y + 14;
      g.fillStyle = INKC;
      g.beginPath();
      g.arc(hx - 3.5, hy, 5.5, 0, 7);
      g.arc(hx + 3.5, hy, 5.5, 0, 7);
      g.moveTo(hx - 9, hy + 1);
      g.lineTo(hx, hy + 11);
      g.lineTo(hx + 9, hy + 1);
      g.fill();
      g.fillStyle = i < n ? '#e8453a' : '#2a241b';
      g.beginPath();
      g.arc(hx - 3.2, hy, 3.6, 0, 7);
      g.arc(hx + 3.2, hy, 3.6, 0, 7);
      g.moveTo(hx - 6.6, hy + 1);
      g.lineTo(hx, hy + 8);
      g.lineTo(hx + 6.6, hy + 1);
      g.fill();
    }
  };
  row(view.x + 14, st.hearts[0], 5, 1);
  if (st.foeHearts) row(view.x + view.w - 14, st.hearts[1], st.foeOf ?? 5, -1);
}
const door = (g, x, y, shut) => {
  box(g, x - 8, y - 66, 16, 66, '#2b2420', 2);
  if (shut) box(g, x - 5, y - 62, 10, 62, '#6b4a2c', 2);
  else {
    g.fillStyle = INKC;
    g.fillRect(x - 32, y - 64, 26, 4);
  }
};
const wallCam = (g, x, y, a) => {
  box(g, x - 8, y - 4, 16, 10, '#3a3a40', 2);
  g.save();
  g.translate(x, y + 6);
  g.rotate(a);
  box(g, -6, -6, 26, 12, '#55555e', 3);
  g.fillStyle = '#ff5a4d';
  g.beginPath();
  g.arc(18, 0, 2.5, 0, 7);
  g.fill();
  g.restore();
};
const cone = (g, x, y, a, spread, len, alarm) => {
  g.fillStyle = alarm ? 'rgba(255,90,77,.28)' : 'rgba(255,241,184,.13)';
  g.beginPath();
  g.moveTo(x, y + 6);
  g.lineTo(x + Math.cos(a - spread) * len, y + 6 + Math.sin(a - spread) * len);
  g.lineTo(x + Math.cos(a + spread) * len, y + 6 + Math.sin(a + spread) * len);
  g.closePath();
  g.fill();
};
const bang = (g, x, y, text, col = '#ff5a4d') => {
  g.font = '800 16px Sora, sans-serif';
  g.textAlign = 'center';
  g.lineWidth = 4;
  g.strokeStyle = INKC;
  g.strokeText(text, x, y);
  g.fillStyle = col;
  g.fillText(text, x, y);
};


// Big Juno: The Boss's man, drawn his size (sim.js br, heroes.js stampBrute).
const juno = (id, x, f = -1) => body(id, S.MAFIA, x, FL, f, { br: 1 });
// His car up on a two-post lift: room under it to stand.
const carLift = (g, cx) => {
  const lo = FL - 66;
  for (const px of [cx - 64, cx + 64]) { box(g, px - 5, FL - 112, 10, 112, '#4a4d50', 2); g.fillStyle = '#c9a24a'; g.fillRect(px - 5, lo + 2, 10, 3); }
  box(g, cx - 64, lo + 1, 128, 5, '#25272a', 1);
  for (const wx of [cx - 40, cx + 40]) { g.fillStyle = INKC; g.beginPath(); g.arc(wx, lo + 6, 12, 0, 7); g.fill(); g.fillStyle = '#2b2b2e'; g.beginPath(); g.arc(wx, lo + 6, 9, 0, 7); g.fill(); g.fillStyle = '#8a8d90'; g.beginPath(); g.arc(wx, lo + 6, 3.5, 0, 7); g.fill(); }
  box(g, cx - 58, lo - 24, 116, 26, '#3f5560', 6);
  box(g, cx - 34, lo - 44, 62, 22, '#3f5560', 7);
  box(g, cx - 28, lo - 40, 24, 14, '#1a2228', 3);
  box(g, cx + 2, lo - 40, 22, 14, '#1a2228', 3);
  g.fillStyle = 'rgba(255,241,184,.18)'; g.fillRect(cx - 54, lo - 21, 108, 3);
  g.fillStyle = '#ffd35c'; g.fillRect(cx + 50, lo - 17, 6, 5);
  // the shade under it, where his cameras can't see
  g.fillStyle = 'rgba(6,7,8,.5)';
  g.fillRect(cx - 58, lo + 6, 116, FL - lo - 6);
};
// Long grass, two layers: the back one behind you, the front one over you.
const grass = (g, x0, x1, now, front) => {
  const n = front ? 15 : 12;
  for (let i = 0; i < n; i++) {
    const r = Math.sin(i * 12.9898 + (front ? 4.1 : 0)) * 43758.5453 % 1, h = (front ? 46 : 60) + Math.abs(r) * 22;
    const x = x0 + (i + 0.5) * (x1 - x0) / n + r * 6;
    const lean = Math.sin(now / 700 + i * 0.9) * 4 + r * 8;
    g.fillStyle = INKC;
    g.beginPath(); g.moveTo(x - 8, FL + 2); g.quadraticCurveTo(x - 3, FL - h * 0.6, x + lean, FL - h - 3); g.quadraticCurveTo(x + 3, FL - h * 0.6, x + 8, FL + 2); g.fill();
    g.fillStyle = front ? (i % 2 ? '#56703c' : '#4a6334') : '#34472a';
    g.beginPath(); g.moveTo(x - 5.5, FL); g.quadraticCurveTo(x - 1.5, FL - h * 0.6, x + lean, FL - h); g.quadraticCurveTo(x + 1.5, FL - h * 0.6, x + 5.5, FL); g.fill();
  }
};

// ---------- the rest of the tips ----------
const shoot = (from, to) => (pid, step) => (step >= from && step < to ? S.KEY.SHOOT : 0);
Object.assign(TIPS, {
  // Area 1, the rules, in Big Juno's fight: his grenade blows you off the floor, and a heart goes.
  fall: {
    floors: [{ x: 110, y: FL, w: 300 }], you: [150, 1], hearts: true, keepFoes: true,
    init: (s, st) => { st.foeHearts = true; st.foeOf = 3; st.hearts[1] = 3; st.wind = 0; },
    foes: () => [juno(1, 330)], seq: [[8, []], [10, []], [1, [], (s) => { const n = S.throwNade(s, s.players[1], 'frag', s.players[0].x + 46); n.kf = 1; }], [86, []]],
    step: (s, st, step) => {
      st.wind = step >= 8 && step < 18 ? Math.min(1, (step - 7) / 8) : 0;
      const y = s.players[0];
      if (y.y > FL + 60 && !st.lost) { st.lost = true; st.hearts[0] = 4; Fx.trigger({ k: 'hit', x: y.x, y: FL + 20, f: 1 }); }
      if (y.y > 360) y.hidden = true;
    },
  },
  // Big Juno again: three knock-offs and he's out.
  ko: {
    floors: [{ x: 30, y: FL, w: 300 }], you: [80, 1], hearts: true, keepFoes: true, keys: ['J'],
    init: (s, st) => { st.foeHearts = true; st.foeOf = 3; st.hearts[1] = 3; },
    foes: () => [juno(1, 270)], seq: [[6, []], [16, ['J']], [22, []], [16, ['J']], [22, []], [16, ['J']], [34, []]],
    step: (s, st) => {
      const f = s.players.find((p) => p.id === 1);
      if (f && f.y > 330 && st.hearts[1] > 0) {
        st.hearts[1]--;
        if (st.hearts[1] > 0) Object.assign(f, { x: 270, y: 20, vx: 0, vy: 0, g: false, f: -1 });
        else f.hidden = true;
      }
    },
    front: (g, s, st) => { if (st.hearts[1] === 0) bang(g, 220, 70, 'KNOCKED OUT', '#ffd35c'); },
  },
  // Dec 10 (Adrian): the first gear is Big Juno's grenade on L. Yours throws you too, so you lob it and step back out of the blast.
  gear: { floors: [{ x: 20, y: FL, w: 400 }], you: [95, 1], l: S.MAFIA, keys: ['L'], foes: () => [soldier(1, 225)], seq: [[12, []], [1, ['L']], [3, []], [9, ['A']], [1, ['D']], [50, []]] },
  // Two skills (Area 5, with the rifle): L's grenade throws the near man, K and J the rifle the far one.
  two: { floors: [{ x: 10, y: FL, w: 420 }], you: [95, 1], l: S.MAFIA, keys: ['K', 'L', 'J'], foes: () => [soldier(1, 225)], seq: [[10, []], [1, ['L']], [3, []], [8, ['A']], [1, ['D']], [30, []], [1, [], (s) => s.players.push(soldier(2, 330))], [10, []], [1, ['K']], [12, []], [1, ['J']], [30, []]] },
  // Area 13, the Run, right to left: a dog on your heels, no gun; jump the first round, dash through the next.
  run: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [420, -1], noGun: true, keepFoes: true, keys: ['W', 'Shift'],
    init: (s, st) => { st.dog = 500; },
    step: (s, st) => { const p = s.players[0]; st.dog = Math.max(p.x + 54, st.dog - 7.4); },
    front: (g, s, st, now) => D.drawHound(g, st.dog, FL, -1, D.DOG.RUN, 1, 1, 1, now),
    foes: () => [soldier(1, 26, 1)], foeKeys: (pid, step) => (step === 0 || step === 11 ? S.KEY.SHOOT : 0),
    seq: [[11, ['A']], [1, ['A', 'W']], [8, ['A']], [1, ['A', 'Shift']], [13, ['A']]],
  },
  // Slam It: through the door, J right after, the dogs hit it.
  slam: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [120, 1], noGun: true, jNoShoot: true, keys: ['J'],
    init: (s, st) => { st.dogs = [{ x: -40 }, { x: -90 }]; st.shut = false; },
    seq: [[19, ['D']], [1, ['D', 'J']], [8, ['D']], [36, []]],
    step: (s, st, step, keys) => {
      if (keys.includes('J') && s.players[0].x > 222) st.shut = true;
      for (const d of st.dogs) {
        const stop = st.shut ? 196 : 1e9;
        d.x = Math.min(stop - (d === st.dogs[1] ? 26 : 0), d.x + 7.2);
        d.stopped = d.x >= stop - (d === st.dogs[1] ? 26 : 0) - 0.1;
      }
    },
    back: (g, s, st, now) => door(g, 220, FL, false),
    front: (g, s, st, now) => {
      if (st.shut) door(g, 220, FL, true);
      for (const d of st.dogs) D.drawHound(g, d.x, FL, 1, d.stopped ? D.DOG.BARK : D.DOG.RUN, 1, 1, 1, now);
    },
  },
  // Area 14: Harry's hook on L pulls him in and drops him behind you.
  hook: { floors: [{ x: 30, y: FL, w: 380 }], you: [130, 1], l: S.ANGLER, keys: ['L'], foes: () => [soldier(1, 330)], seq: [[12, []], [1, ['L']], [60, []]] },
  // Swing: hook a ring, swing over the gap, jump to let go.
  swing: {
    floors: [{ x: 10, y: FL, w: 150 }, { x: 330, y: FL, w: 100 }], you: [40, 1], l: S.ANGLER, keys: ['L', 'W'], lNoSkill: true,
    init: (s, st) => { st.ring = { x: 245, y: 40 }; st.on = false; },
    seq: [[12, ['D']], [1, ['D', 'W']], [6, ['D']], [1, ['L']], [22, []], [1, ['W']], [16, ['D']], [20, []]],
    step: (s, st, step, keys) => {
      const p = s.players[0];
      if (keys.includes('L') && !st.on) Object.assign(st, { on: true, a: Math.atan2(p.x - st.ring.x, p.y - st.ring.y), w: -0.06, r: Math.hypot(p.x - st.ring.x, p.y - st.ring.y) });
      if (keys.includes('W') && st.on) { st.on = false; p.vx = 7; p.vy = -12; st.pose = null; }
      if (st.on) {
        st.w += -Math.sin(st.a) * 0.012;
        st.a += st.w;
        Object.assign(p, { x: st.ring.x + Math.sin(st.a) * st.r, y: st.ring.y + Math.cos(st.a) * st.r, vx: -st.w * st.r * Math.cos(st.a), vy: 0, g: false, j: 1 });
        st.pose = { ground: false };
      }
    },
    back: (g, s, st) => {
      box(g, st.ring.x - 2, 0, 4, st.ring.y - 8, '#55555e', 1);
      g.strokeStyle = INKC; g.lineWidth = 7; g.beginPath(); g.arc(st.ring.x, st.ring.y, 9, 0, 7); g.stroke();
      g.strokeStyle = '#ffd35c'; g.lineWidth = 3.5; g.beginPath(); g.arc(st.ring.x, st.ring.y, 9, 0, 7); g.stroke();
      if (st.on) { const p = s.players[0]; g.strokeStyle = INKC; g.lineWidth = 4; g.beginPath(); g.moveTo(st.ring.x, st.ring.y); g.lineTo(p.x, p.y - 34); g.stroke(); g.strokeStyle = '#efe6cf'; g.lineWidth = 1.8; g.stroke(); }
    },
  },
  // Area 16, Vanish: his dogs can't see you while you're gone, asleep or awake.
  vanish: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [40, 1], l: S.SHADE, keys: ['L'],
    seq: [[8, ['D']], [1, ['D', 'L']], [52, ['D']], [20, []]],
    back: (g, s, st, now) => {
      D.drawHound(g, 190, FL, -1, D.DOG.SLEEP, 2, 1, 1, now);
      const near = Math.abs(s.players[0].x - 300) < 60;
      D.drawHound(g, 300, FL, -1, near ? D.DOG.SNIFF : D.DOG.STAND, 0, 1, 1, now);
      if (near) bang(g, 300, FL - 66, '?', '#efe6cf');
    },
  },
  // Cameras: a vanish won't fool them. Under his car while it's up on the lift, out while the cone is away (Dec 12: the grass went to Cover).
  cameras: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [30, 1], keys: ['D'],
    init: (s, st) => { st.cam = { x: 404, y: 16 }; st.a = 1.75; },
    seq: [[14, ['D']], [30, []], [16, ['D']], [2, []]],
    step: (s, st, step) => {
      const kf = [[0, 1.75], [10, 1.75], [20, 2.62], [38, 2.62], [47, 1.68], [62, 1.68], [71, 2.2], [90, 2.2], [99, 2.66], [130, 2.66]];
      let i = 0;
      while (i < kf.length - 2 && step >= kf[i + 1][0]) i++;
      const [[s0, a0], [s1, a1]] = [kf[i], kf[i + 1]];
      const u = Math.min(1, Math.max(0, (step - s0) / (s1 - s0)));
      st.a = a0 + (a1 - a0) * (0.5 - Math.cos(u * Math.PI) / 2);
    },
    back: (g, s, st, now) => { cone(g, st.cam.x, st.cam.y, st.a, 0.19, 330, false); carLift(g, 122); },
    front: (g, s, st, now) => wallCam(g, st.cam.x, st.cam.y, st.a),
  },
  // Cover (Dec 12): down in the long grass while the cone goes over, then on behind his steam while it's on the vent.
  cover: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [30, 1], keys: ['D'],
    init: (s, st) => { st.cam = { x: 404, y: 16 }; st.a = 1.75; },
    seq: [[24, ['D']], [34, []], [30, ['D']], [12, []]],
    step: (s, st, step) => {
      const kf = [[0, 1.75], [22, 1.75], [32, 2.45], [46, 2.45], [54, 2.1], [130, 2.1]];
      let i = 0;
      while (i < kf.length - 2 && step >= kf[i + 1][0]) i++;
      const [[s0, a0], [s1, a1]] = [kf[i], kf[i + 1]];
      const u = Math.min(1, Math.max(0, (step - s0) / (s1 - s0)));
      st.a = a0 + (a1 - a0) * (0.5 - Math.cos(u * Math.PI) / 2);
      st.step = step;
    },
    back: (g, s, st, now) => { cone(g, st.cam.x, st.cam.y, st.a, 0.19, 330, false); grass(g, 150, 230, now, 0); box(g, 297, FL - 14, 16, 14, '#4a4d50', 2); },
    front: (g, s, st, now) => {
      grass(g, 152, 228, now, 1);
      // the vent's steam from step 48: a few soft puffs, low and pale (his rule: no smoke filling the scene)
      const on = Math.min(1, Math.max(0, ((st.step ?? 0) - 48) / 6));
      if (on > 0) for (let i = 0; i < 7; i++) {
        const k = ((now / 900 + i / 7) % 1), x = 305 + Math.sin(i * 2.1 + now / 500) * 8, y = FL - 14 - k * 110, r = 12 + k * 14;
        g.fillStyle = `rgba(220,224,228,${(0.22 * on * (1 - k * 0.6)).toFixed(3)})`;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      wallCam(g, st.cam.x, st.cam.y, st.a);
    },
  },
  // Levers: J at the lever stops his press long enough to walk under it.
  levers: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [60, 1], jNoShoot: true, keys: ['J'],
    init: (s, st) => { st.t = 0; st.stop = 0; },
    seq: [[12, ['D']], [1, ['J']], [4, []], [30, ['D']], [20, []]],
    step: (s, st, step, keys) => { if (keys.includes('J')) st.stop = 60; if (st.stop > 0) st.stop--; else st.t++; },
    back: (g, s, st) => {
      const y = st.stop > 0 ? 40 : 40 + (Math.sin(st.t / 5) * 0.5 + 0.5) * 80;
      box(g, 246, 0, 8, y, '#55555e', 1);
      box(g, 220, y, 60, 26, '#6b6b74', 3);
      box(g, 124, FL - 40, 12, 40, '#3a3a40', 2);
      g.save(); g.translate(130, FL - 40); g.rotate(st.stop > 0 ? 0.6 : -0.6); box(g, -3, -26, 6, 26, '#9a7a3a', 2); g.restore();
    },
  },
  // Beams, as his beam hall has them: upright red beams between two boxes, floor to ceiling. A dash passes through.
  beams: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [50, 1], keys: ['Shift'],
    seq: [[18, ['D']], [1, ['D', 'Shift']], [12, ['D']], [24, []]],
    back: (g, s, st, now) => {
      [226, 268, 310].forEach((x, i) => {
        const fl = 0.85 + Math.sin(now / 37 + i) * 0.15;
        g.fillStyle = `rgba(255,60,40,${(0.16 * fl).toFixed(3)})`;
        g.fillRect(x - 5, FL - 150, 10, 150);
        g.fillStyle = `rgba(255,96,70,${(0.9 * fl).toFixed(3)})`;
        g.fillRect(x - 1, FL - 150, 2, 150);
        for (const y of [FL - 150, FL - 4]) { box(g, x - 8, y - 6, 16, 12, '#4a4d50', 2); g.fillStyle = '#c9a24a'; g.fillRect(x - 8, y - 1, 16, 2); }
      });
    },
  },
  // Lasers: they move together; walk in a gap and keep its pace, or dash through one (Dec 12).
  lasers: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [60, 1], keys: ['D', 'Shift'],
    init: (s, st) => { st.lx = 25; },
    seq: [[4, []], [20, ['D']], [1, ['D', 'Shift']], [4, ['D']], [26, []]],
    step: (s, st) => { st.lx += 6.5; },
    back: (g, s, st) => { for (const x0 of [-30, 120, 270, 420]) { const x = ((x0 + st.lx) % 600) - 40; g.fillStyle = '#ff5a4d'; g.fillRect(x, 0, 3, FL); g.fillStyle = 'rgba(255,90,77,.18)'; g.fillRect(x - 4, 0, 11, FL); } },
  },
  // Lock: J at his door works the lock.
  lock: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [80, 1], jNoShoot: true, keys: ['J'],
    init: (s, st) => { st.t = -1; },
    seq: [[20, ['D']], [1, ['J']], [40, []], [14, ['D']], [10, []]],
    step: (s, st, step, keys) => { if (keys.includes('J')) st.t = 0; else if (st.t >= 0) st.t++; },
    back: (g, s, st) => {
      const open = st.t > 34;
      box(g, 290, FL - 76, 50, 76, open ? '#141210' : '#5b4a3a', 2);
      box(g, 296, FL - 44, 10, 12, '#ffd35c', 2);
      if (st.t >= 0 && !open) for (let i = 0; i < 5; i++) { const up = st.t > i * 6; box(g, 236 + i * 12, FL - 120 - (up ? 8 : 0), 8, 18, up ? '#ffd35c' : '#efe6cf', 2); }
    },
  },
  // Area 16, Drop (Dec 12): vanish on the ledge, then down past the one on guard looking up the way you come and the one at his bowl.
  drop: {
    floors: [{ x: 10, y: FL - 90, w: 160 }, { x: 150, y: FL, w: 280 }], you: [40, 1, FL - 90], l: S.SHADE, keys: ['L'],
    seq: [[10, ['D']], [1, ['D', 'L']], [40, ['D']], [20, []]],
    back: (g, s, st, now) => {
      const seen = !(s.players[0].iv > 0);
      cone(g, 230, FL - 46, -2.6, 0.24, 180, false);
      D.drawHound(g, 250, FL, -1, D.DOG.STAND, 0, 1, 1, now);
      if (seen && s.players[0].x > 120) bang(g, 250, FL - 66, '!', '#ff5a4d');
      box(g, 362, FL - 10, 30, 10, '#8a8f96', 3);
      D.drawHound(g, 340, FL, 1, D.DOG.SNIFF, 2, 1, 1, now);
    },
  },
  // Area 14, Reel (Dec 12): back to the plate, hook the crate; it lands behind you, the plate goes down, his gate goes up.
  reel: {
    floors: [{ x: 10, y: FL, w: 420 }], you: [190, 1], l: S.ANGLER, keys: ['L'], lNoSkill: true,
    init: (s, st) => { st.t = -1; st.cx = 345; st.cy = FL; },
    seq: [[14, []], [1, ['L']], [62, []]],
    step: (s, st, step, keys) => {
      if (keys.includes('L') && st.t < 0) st.t = 0;
      else if (st.t >= 0) st.t++;
      const u = Math.min(1, Math.max(0, (st.t - 6) / 16));
      if (st.t >= 6) { st.cx = 345 + (110 - 345) * u; st.cy = FL - Math.sin(u * Math.PI) * 120; }
      if (st.t === 22) Fx.trigger({ k: 'land', x: 110, y: FL - 18, f: -1, v: 12 });
    },
    back: (g, s, st) => {
      const down = st.t >= 22, lift = Math.min(1, Math.max(0, (st.t - 26) / 20));
      box(g, 85, FL - (down ? 3 : 7), 50, down ? 3 : 7, down ? '#ffd35c' : '#c9a24a', 2);
      // his gate: iron bars from the roof, going up into it
      const gy = -lift * 150;
      box(g, 384, gy, 36, FL - 2, '#2b2b2e', 2);
      for (const bx of [392, 402, 412]) { g.fillStyle = '#55555e'; g.fillRect(bx - 2, gy, 4, FL - 4); }
    },
    front: (g, s, st) => {
      crate(g, st.cx, st.cy);
      if (st.t >= 0 && st.t < 22) {
        const p = s.players[0], hx = p.x + 12, hy = p.y - 32;
        const out = Math.min(1, st.t / 6), ex = hx + (st.cx - hx) * out, ey = hy + (st.cy - 20 - hy) * out;
        g.strokeStyle = INKC; g.lineWidth = 4; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke();
        g.strokeStyle = '#efe6cf'; g.lineWidth = 1.8; g.stroke();
      }
    },
  },
});

function setup(t) {
  const s = S.newGame();
  Object.assign(s, { pick: 0, floors: t.floors, pierce: t.pierce !== false });
  const you = body(0, S.SNIPER, t.you[0], t.you[2] ?? FL, t.you[1]);
  if (t.rifle) Object.assign(you, { gun: S.SNIPER_GUN, ammo: 5 });
  // Parker's rifle on K, the boss gear a tip shows (`l`) on L (save v14, Dec 10).
  Object.assign(you, { h1: S.SNIPER, h2: t.l ?? null });
  Object.assign(you, t.youSet ?? {});
  s.players.push(you, ...(t.foes?.() ?? []));
  return s;
}

function floorBlock(g, f) {
  const d = f.y < FL ? 12 : 46;
  g.fillStyle = '#060708';
  g.beginPath();
  g.roundRect(f.x - 3, f.y - 3, f.w + 6, d + 6, 6);
  g.fill();
  g.fillStyle = f.y < FL ? '#6b543a' : '#3a3026';
  g.beginPath();
  g.roundRect(f.x, f.y, f.w, d, 4);
  g.fill();
  g.fillStyle = f.y < FL ? '#8a6c47' : '#5b4932';
  g.fillRect(f.x, f.y, f.w, 7);
  g.fillStyle = 'rgba(255,241,184,.16)';
  g.fillRect(f.x + 2, f.y + 1, f.w - 4, 2);
}
function keycap(g, x, y, label, down) {
  g.font = '800 13px Sora, sans-serif';
  const w = Math.max(24, g.measureText(label).width + 14);
  const yy = y + (down ? 2 : 0);
  g.fillStyle = '#060708';
  g.beginPath();
  g.roundRect(x - w / 2, y - 12, w, 26, 6);
  g.fill();
  g.fillStyle = down ? '#ffd35c' : '#fff1b8';
  g.beginPath();
  g.roundRect(x - w / 2 + 2, yy - 10, w - 4, 20, 4);
  g.fill();
  g.fillStyle = '#1b1710';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(label, x, yy + 1);
  return w;
}
const look = (p, now, hitAt, flash) => ({
  hero: p.hero, color: p.id === 0 ? '#ff5a4d' : SOLDIER, x: p.x, y: p.y, f: p.f, vx: p.vx, vy: p.vy, j: p.j, ground: p.g, t: now + p.id * 300, gun: p.gun,
  netted: false, id: p.id, dash: p.ds > 0, stun: p.hk > 0, hung: false, rope: false, swing: false, kit: null, hitAgo: hitAt ? now - hitAt : 1e9,
  warm: 0, teeter: false, absorb: false, skin: false, blind: false, small: false, giant: false, shield: 0, guard: false, boots: false, heavy: false,
  golden: false, spin: 0, alpha: 1, flash: p.id === 0 ? flash : 0, flashGun: p.gun, throwing: 0, label: '', isMe: p.id === 0, tag: null, noGun: false,
  boss: false, soldier: !!p.so, brute: !!p.br, wind: 0,
});


// ---------- prompts: keycaps, pad buttons (pad.js: Cross J, Circle K, Square jump, Triangle L, L2 dash, the d-pad for moving), or the phone's own controls ----------
const PADFACE = { J: 'cross', K: 'circle', L: 'triangle', Space: 'square' };
function faceBtn(g, x, y, shape, down) {
  const yy = y + (down ? 2 : 0);
  g.fillStyle = INKC;
  g.beginPath(); g.arc(x, y + 1, 14, 0, 7); g.fill();
  g.fillStyle = down ? '#ffb92e' : '#fff1b8';
  g.beginPath(); g.arc(x, yy, 11.5, 0, 7); g.fill();
  g.strokeStyle = '#1b1710'; g.lineWidth = 2.6; g.lineJoin = 'round';
  g.beginPath();
  if (shape === 'cross') { g.moveTo(x - 5, yy - 5); g.lineTo(x + 5, yy + 5); g.moveTo(x + 5, yy - 5); g.lineTo(x - 5, yy + 5); }
  else if (shape === 'circle') g.arc(x, yy, 5.5, 0, 7);
  else if (shape === 'square') g.rect(x - 5, yy - 5, 10, 10);
  else { g.moveTo(x, yy - 6); g.lineTo(x + 6.5, yy + 5); g.lineTo(x - 6.5, yy + 5); g.closePath(); }
  g.stroke();
}
function dpad(g, x, y, on) {
  const arm = (dx, dy, lit) => {
    g.fillStyle = lit ? '#ffb92e' : '#efe6cf';
    g.beginPath(); g.roundRect(x + dx * 9 - 5, y + dy * 9 - 5, 10, 10, 2); g.fill();
    g.fillStyle = '#1b1710';
    g.beginPath();
    const cx = x + dx * 10, cy = y + dy * 10;
    g.moveTo(cx + dx * 3.5 - dy * 0, cy + dy * 3.5);
    g.lineTo(cx - dy * 3 - dx * 1.5, cy + dx * 3 - dy * 1.5);
    g.lineTo(cx + dy * 3 - dx * 1.5, cy - dx * 3 - dy * 1.5);
    g.fill();
  };
  g.fillStyle = INKC;
  g.beginPath(); g.roundRect(x - 7.5, y - 17, 15, 34, 3); g.roundRect(x - 17, y - 7.5, 34, 15, 3); g.fill();
  g.fillStyle = '#efe6cf'; g.fillRect(x - 5, y - 5, 10, 10);
  arm(0, -1, on.up); arm(0, 1, on.down); arm(-1, 0, on.left); arm(1, 0, on.right);
}
// The phone's controls as the game lays them out (style.css: the arrows bottom left; skills and dash on top, jump and shoot under the
// thumb, all one size; light grey and see-through), drawn at the stage's scale. What you press lights and rings.
const ICONS = {};
const iconFor = (id) => {
  if (ICONS[id]) return ICONS[id];
  const img = (ICONS[id] = new Image());
  img.src = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128">${window._gearLib}<use href="#gear-${id}"/></svg>`], { type: 'image/svg+xml' }));
  return img;
};
window._gearLib = (await (await fetch('gear-all.svg')).text()).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const JUMP_P = new Path2D('M24 9 39 26h-9v12H18V26H9z');
const DASH_P = new Path2D('M4 17h24a6 6 0 1 0-6-6M4 26h34a6 6 0 1 1-6 6M4 35h16a5 5 0 1 1-5 5');
const TOUCH_OF = { W: 'jump', Space: 'jump', S: 'down', A: 'left', D: 'right', J: 'shoot', K: 'skill', L: 'skill2', Shift: 'dash' };
function touchControls(g, view, t, held, press, now) {
  const R = view.x + view.w, B = view.y + view.h;
  const on = (c) => now - (press[c] ?? -1e9) < 260 || held.some((k) => TOUCH_OF[k] === c);
  const ring = (c, x, y, r) => {
    const a = (now - (press[c] ?? -1e9)) / 380;
    if (a < 0 || a > 1) return;
    g.strokeStyle = `rgba(255,241,184,${(1 - a) * 0.9})`;
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(x, y, r + a * 14, 0, 7); g.stroke();
  };
  const plate = (c, path) => {
    g.fillStyle = on(c) ? 'rgba(232,234,237,.55)' : 'rgba(222,224,228,.22)';
    g.strokeStyle = 'rgba(10,11,13,.55)';
    g.lineWidth = 1.5;
    path(); g.fill(); g.stroke();
  };
  // Only what this tip uses (Dec 10, Adrian): Vanish shows the vanish key and nothing else.
  const used = new Set((t.keys ?? []).map((k) => TOUCH_OF[k]).filter(Boolean));
  // the arrows, each where it sits on the pad
  const px = view.x + 40, py = B - 40;
  for (const [c, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
    if (!used.has(c)) continue;
    const x = px + dx * 22, y = py + dy * 22;
    plate(c, () => { g.beginPath(); g.roundRect(x - 10.5, y - 10.5, 21, 21, 5); });
    g.fillStyle = 'rgba(255,255,255,.92)';
    g.beginPath(); g.moveTo(x + dx * 6, y + dy * 6); g.lineTo(x - dy * 6 - dx * 4, y + dx * 6 - dy * 4); g.lineTo(x + dy * 6 - dx * 4, y - dx * 6 - dy * 4); g.fill();
    ring(c, x, y, 13);
  }
  // the right thumb, layout A (the mockup's PHONE_KEYS.A at half size): fire big, the rest on an arc round it
  const A = { shoot: [70, 56, 78], jump: [148, 40, 46], dash: [140, 94, 46], skill: [106, 132, 46], skill2: [56, 142, 46] };
  for (const [c, [cx, cy, d]] of Object.entries(A)) {
    if (!used.has(c)) continue;
    const x = R - 6 - cx * 0.5, y = B - 4 - cy * 0.5, r = d * 0.25, u = r / 13;
    plate(c, () => { g.beginPath(); g.arc(x, y, r, 0, 7); });
    g.save(); g.translate(x, y); g.scale(u, u);
    g.fillStyle = g.strokeStyle = 'rgba(255,255,255,.92)';
    if (c === 'shoot') { g.lineWidth = 1.8; g.beginPath(); g.arc(0, 0, 5, 0, 7); for (const [a, b] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { g.moveTo(a * 3, b * 3); g.lineTo(a * 9, b * 9); } g.stroke(); }
    else if (c === 'jump') { g.scale(0.36, 0.36); g.translate(-24, -24); g.fill(JUMP_P); }
    else if (c === 'dash') { g.scale(0.36, 0.36); g.translate(-21, -26); g.lineWidth = 4.5; g.lineCap = 'round'; g.stroke(DASH_P); }
    else { const id = c === 'skill' ? S.SNIPER : t.l; if (id !== undefined) { const im = iconFor(id); if (im.complete) g.drawImage(im, -10, -10, 20, 20); } }
    g.restore();
    ring(c, x, y, r);
  }
}
function prompts(g, mode, t, held, lit, you, now, view, press) {
  if (mode === 'touch') return touchControls(g, view, t, held, press, now);
  const ky = Math.max(view.y + 16, you.y - 80);
  if (mode === 'keys') {
    g.font = '800 13px Sora, sans-serif';
    const ws = (t.keys ?? []).map((l) => Math.max(24, g.measureText(l).width + 14));
    const tw = ws.reduce((a, b) => a + b, 0) + 6 * (ws.length - 1);
    // the row stays 12 px inside the stage, so no key is cut at its edge
    let kx = Math.min(Math.max(you.x - tw / 2, view.x + 12), view.x + view.w - tw - 12);
    (t.keys ?? []).forEach((l, i) => {
      keycap(g, kx + ws[i] / 2, ky, l, held.includes(l) || lit[l] > 0);
      kx += ws[i] + 6;
    });
    return;
  }
  const items = [];
  for (const l of t.keys ?? []) if ('WASD'.includes(l) && l.length === 1) { if (!items.includes('dpad')) items.push('dpad'); } else items.push(l);
  const wOf = (it) => (it === 'dpad' ? 34 : it === 'Shift' ? 34 : 28);
  const iw = items.reduce((a, it) => a + wOf(it), 0) + 6 * (items.length - 1);
  let kx = Math.min(Math.max(you.x - iw / 2, view.x + 12), view.x + view.w - iw - 12);
  const down = (l) => held.includes(l) || lit[l] > 0;
  for (const it of items) {
    const x = kx + wOf(it) / 2;
    if (it === 'dpad') dpad(g, x, ky, { up: down('W'), down: down('S'), left: down('A') || held.includes('A'), right: down('D') || held.includes('D') });
    else if (it === 'Shift') keycap(g, x, ky, 'L2', down(it));
    else faceBtn(g, x, ky, PADFACE[it], down(it));
    kx += wOf(it) + 6;
  }
}

// Plays one loop of a tip on the canvas in real time, recording picture and sound; resolves with the WebM as a data URL.
window.record = async (id, mode = 'keys') => {
  const t = TIPS[id];
  // a phone's card is wider and lower: more stage either side, where its controls sit
  const view = mode === 'touch' ? { x: -75, y: 30, w: 590, h: 190 } : { x: 0, y: 0, w: VW, h: 220 };
  const press = {}, wasHeld = new Set();
  A.unlockAudio();
  A.setMuted(false);
  const c = document.querySelector('canvas');
  [c.width, c.height] = mode === 'touch' ? [1180, 380] : [880, 440];
  const g = c.getContext('2d');
  const s = setup(t);
  const total = t.seq.reduce((a, [n]) => a + n, 0);
  const hit = new Map();
  const lit = {};
  let flash = 0, seg = 0, inSeg = 0, step = 0, held = [], slow = 0;
  const ice = (t.ice ?? []).map((x) => ({ x, broke: false }));
  const st = { hearts: [5, 5] };
  t.init?.(s, st);
  Fx.clearEffects();
  const tick = () => {
    const [, keys, at] = t.seq[seg];
    if (inSeg === 0 && at) at(s);
    held = keys;
    // a press starts a ring on the phone's control
    const nowC = new Set(keys.map((k) => TOUCH_OF[k]).filter(Boolean));
    for (const cc of nowC) if (!wasHeld.has(cc)) press[cc] = performance.now();
    wasHeld.clear();
    for (const cc of nowC) wasHeld.add(cc);
    for (const key of t.keys ?? []) lit[key] = keys.includes(key) ? 7 : Math.max(0, (lit[key] ?? 0) - 1);
    const you = s.players[0];
    const was = { g: you.g, j: you.j, ds: you.ds, vy: you.vy };
    const ys = new Map(s.players.map((p) => [p.id, p.y]));
    const bx = new Map((s.bullets ?? []).map((b) => [b.id, b.x]));
    S.step(s, (pid) => (pid === 0 ? keys.reduce((m, k) => m | K[k], 0) & (t.jNoShoot ? ~S.KEY.SHOOT : 255) & (t.lNoSkill ? ~S.KEY.SKILL2 : 255) : t.foeKeys?.(pid, step, s) ?? 0));
    if (!t.keepFoes) s.players = s.players.filter((p) => p.id === 0 || !(p.y < ys.get(p.id) - 60 || p.y > 520 || p.gone) || ((p.gone = true), false));
    t.step?.(s, st, step, keys);
    // what the client does on its own moves (client.js: the jump, the second jump, the landing)
    if (was.g && !you.g && you.vy < 0) Fx.trigger({ k: 'jump', x: you.x, y: you.y - 18, f: you.f });
    else if (!was.g && you.j < was.j) Fx.trigger({ k: 'jump2', x: you.x, y: you.y - 18, f: you.f });
    if (!was.g && you.g) Fx.trigger({ k: 'land', x: you.x, y: you.y - 18, f: you.f, v: Math.round(was.vy + 1.6) });
    for (const f of s.fx) {
      if (f.k === 'hit' || f.k === 'hitbig') hit.set(f.id, performance.now());
      if (f.k === 'hitbig' || (f.k === 'hit' && s.players[0].gun === S.SNIPER_GUN)) slow = 14;
      if (f.k === 'shot' && f.id === 0) flash = 4;
      Fx.trigger(f);
    }
    s.fx.length = 0;
    // a rifle round through the ice: it shatters (fx.js 'glass', as a man through a window)
    for (const b of s.bullets ?? []) for (const k of ice) if (!k.broke && (k.x - (bx.get(b.id) ?? b.x - b.vx)) * (k.x - b.x) <= 0) {
      k.broke = true;
      Fx.trigger({ k: 'glass', x: k.x, y: FL - 34, f: Math.sign(b.vx) });
    }
    if (flash > 0) flash--;
    if (++inSeg >= t.seq[seg][0]) {
      inSeg = 0;
      seg = Math.min(seg + 1, t.seq.length - 1);
    }
    step++;
  };
  const draw = (now) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, c.height);
    bg.addColorStop(0, '#141c2b');
    bg.addColorStop(1, '#0c0f16');
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    const k = c.width / view.w;
    const [sx, sy] = Fx.takeShake();
    g.setTransform(k, 0, 0, k, (sx - view.x) * k, (sy - view.y) * k);
    for (const f of t.floors) floorBlock(g, f);
    for (const ic of ice) if (!ic.broke) {
      g.fillStyle = '#060708';
      g.fillRect(ic.x - 21, FL - 71, 42, 71);
      g.fillStyle = '#9fd0e3';
      g.fillRect(ic.x - 18, FL - 68, 36, 65);
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.fillRect(ic.x - 13, FL - 62, 6, 50);
    }
    t.back?.(g, s, st, now);
    for (const p of s.players) Fx.noteHero(p.id, p.x, p.y, p.f, p.hero);
    for (const n of s.nets ?? []) Fx.drawNet(g, n, n.x, n.y, Fx.positionOf(n.o), now);
    for (const p of s.players.slice().reverse()) if (p.y < 600 && !p.hidden) {
      const o = look(p, now, hit.get(p.id), flash);
      if (p.iv > 0) o.alpha = 0.42;
      if (p.br) o.wind = st.wind ?? 0;
      if (t.noGun && p.id === 0) o.noGun = true;
      if (st.pose && p.id === 0) Object.assign(o, st.pose);
      H.stampHero(g, o);
      if (p.n > 0) Fx.drawSnare(g, p.x, p.y, p.n, now, p.nf);
    }
    for (const n of s.gifts ?? []) Fx.drawGift(g, n, n.x, n.y, now);
    for (const k of s.hooks ?? []) Fx.drawHook(g, k, k.x, k.y, Fx.positionOf(k.o));
    t.front?.(g, s, st, now);
    for (const b of s.bullets ?? []) Fx.drawBullet(g, b, b.x);
    Fx.drawEffects(g, now);
    const you = s.players[0];
    if (t.hearts) hearts(g, st, view);
    prompts(g, mode, t, held, lit, you, now, view, press);
  };
  // 30 frames a second of the fixed clock; the sim steps at 30 too (a third of that in the rifle's slow-mo), then 8 frames held at the end.
  let acc = 0, tail = 0, first = true;
  window._next = () => {
    if (!first) {
      if (step >= total && ++tail > 8) return null;
      VT += 1000 / 30;
      acc += 1000 / 30;
      const stepMs = (1000 / 30) * (slow > 0 ? 3 : 1);
      while (acc >= stepMs - 1e-6 && step < total) {
        tick();
        if (slow > 0) slow--;
        acc -= stepMs;
      }
    }
    first = false;
    draw(VT);
    return c.toDataURL('image/png');
  };
};
window.ready = true;
