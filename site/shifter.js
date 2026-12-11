// Shifter as a starfish (Dec 12, Adrian: "I dont like shifters appearance ... pink", then "Pink starfish"). Replaces the teal jelly
// from earlier that day. An original five-armed starfish, warm pink with a deeper core and rows of nubs down each arm, his one big eye,
// a belt in his team's colour. He stands on two arms, the front arm holds the gun, the other two sway. Every arm is on its own spring:
// the side arms lift in the air and flop on a landing, the legs pull in on a jump and splay on the floor, the top arm trails a run.
// He still squashes and stretches about his feet (tall on a jump, flat on a landing), waddles a foot at a time when he runs, and on a
// dash he cartwheels once round his middle and springs back upright. Shrink: the front arm lifts the flask over his top and presses it
// into his middle, where it glows, and each of the three jolts (heroes.js `shrunk`) jiggles him. Every shape, colour and number here is
// mine, unseen.
import { INK, GOLD, outlined, sprite, stamp } from './heroes.js';
import { SHIFTER } from './sim.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => u * u * (3 - 2 * u);
const PINK = { body: ['#ffe1e7', '#ff9cb6', '#ee6a8f', '#b93763'], core: 'rgba(150,24,66,', rim: 'rgba(255,244,247,', nub: '#ffd6e0', lid: '#e8618a' };
const PALE = { body: ['#fff3f6', '#ffc6d5', '#f794b1', '#d0577f'], core: 'rgba(170,50,90,', rim: 'rgba(255,255,255,', nub: '#ffe9ef', lid: '#f58fae' };
// The middle of the star and its arms: top, front (the gun arm), front leg, back leg, back. Angles in degrees, clockwise from right.
const CX = 0;
const CY = -21.5;
const LEN = 26.5;
const BASE = [-90, -18, 54, 126, 198];
const TIP = [4.4, 4.6, 5, 5, 4.4];
const VALLEY = 11.5;
// Where his hand holds the gun (the shared gun sprite's grip is 7.4 in from its origin), just past his front.
export const SHIFTER_HAND = [22.5, -17];
const GUN_AT = [SHIFTER_HAND[0] - 7.4, SHIFTER_HAND[1] - 0.4];

function ellipse(g, fill, x, y, rx, ry, r = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, r, 0, TAU);
  g.fill();
}
// The star's outline: round tips, soft valleys. arms: [{ a (radians), l, r }] in clockwise order; k scales it about the middle.
function starPath(g, arms, k = 1, valley = VALLEY) {
  const n = arms.length;
  for (let i = 0; i < n; i++) {
    const A = arms[i];
    const B = arms[(i + 1) % n];
    const tx = CX + Math.cos(A.a) * (A.l - A.r) * k;
    const ty = CY + Math.sin(A.a) * (A.l - A.r) * k;
    if (i === 0) g.moveTo(tx + Math.cos(A.a - Math.PI / 2) * A.r * k, ty + Math.sin(A.a - Math.PI / 2) * A.r * k);
    g.arc(tx, ty, A.r * k, A.a - Math.PI / 2, A.a + Math.PI / 2);
    let b = B.a;
    while (b <= A.a) b += TAU;
    const m = (A.a + b) / 2;
    const vx = CX + Math.cos(m) * valley * k;
    const vy = CY + Math.sin(m) * valley * k;
    const ux = CX + Math.cos(b) * (B.l - B.r) * k + Math.cos(b - Math.PI / 2) * B.r * k;
    const uy = CY + Math.sin(b) * (B.l - B.r) * k + Math.sin(b - Math.PI / 2) * B.r * k;
    const px = tx + Math.cos(A.a + Math.PI / 2) * A.r * k;
    const py = ty + Math.sin(A.a + Math.PI / 2) * A.r * k;
    // Two pulls toward the valley so it rounds in rather than running straight.
    g.bezierCurveTo(lerp(px, vx, 0.72), lerp(py, vy, 0.72), lerp(ux, vx, 0.72), lerp(uy, vy, 0.72), ux, uy);
  }
  g.closePath();
}
// The whole body at its arms: fill, deeper core, nubs, the belt, light and shade, the ink edge.
function drawStar(g, arms, P, color) {
  const f = g.createRadialGradient(CX - 8, CY - 10, 1, CX + 2, CY + 2, LEN + 4);
  f.addColorStop(0, P.body[0]);
  f.addColorStop(0.3, P.body[1]);
  f.addColorStop(0.75, P.body[2]);
  f.addColorStop(1, P.body[3]);
  g.beginPath();
  starPath(g, arms);
  g.fillStyle = f;
  g.fill();
  g.save();
  g.beginPath();
  starPath(g, arms);
  g.clip();
  // The deeper core: a smaller star of the same shape, then a soft heart in it.
  g.beginPath();
  starPath(g, arms, 0.62, VALLEY * 0.9);
  g.fillStyle = P.core + '.2)';
  g.fill();
  ellipse(g, P.core + '.16)', CX + 1, CY + 1, 9, 9);
  // A row of nubs down each arm, smaller toward the tip, each with its shadow.
  for (const A of arms) {
    const c = Math.cos(A.a);
    const s = Math.sin(A.a);
    for (let d = 10; d < A.l - 3; d += 3.6) {
      const r = 1.25 - (d / A.l) * 0.55;
      const x = CX + c * d;
      const y = CY + s * d;
      ellipse(g, P.core + '.35)', x + 0.35, y + 0.55, r * 1.1, r * 1.1);
      ellipse(g, P.nub, x, y, r, r);
    }
    // Two fainter rows either side.
    for (let d = 12; d < A.l - 6; d += 4.4) {
      for (const side of [-1, 1]) {
        const w = (1 - d / A.l) * 4.2;
        ellipse(g, P.rim + '.4)', CX + c * d - s * w * side, CY + s * d + c * w * side, 0.55, 0.55);
      }
    }
  }
  // The belt in his team's colour round his middle, bending with him.
  g.save();
  g.translate(CX, CY + 8);
  g.fillStyle = INK;
  g.beginPath();
  g.moveTo(-30, -2.8);
  g.quadraticCurveTo(0, 0.4, 30, -2.8);
  g.lineTo(30, 2.8);
  g.quadraticCurveTo(0, 6, -30, 2.8);
  g.closePath();
  g.fill();
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(-30, -2);
  g.quadraticCurveTo(0, 1.2, 30, -2);
  g.lineTo(30, 2);
  g.quadraticCurveTo(0, 5.2, -30, 2);
  g.closePath();
  g.fill();
  outlined(g, GOLD, () => g.roundRect(-3.4, -1.4, 6.4, 6.2, 1.2), 1.1);
  g.fillStyle = 'rgba(60,20,30,.5)';
  g.fillRect(-1.5, 0.4, 2.6, 2.6);
  g.restore();
  // Light on the top-left edges, shade low and right.
  g.lineCap = 'round';
  g.strokeStyle = P.rim + '.5)';
  g.lineWidth = 2.4;
  const [top, , , , back] = arms;
  g.beginPath();
  g.moveTo(CX + Math.cos(top.a) * (top.l - 3) - 3, CY + Math.sin(top.a) * (top.l - 3));
  g.quadraticCurveTo(CX - 7, CY - 9, CX + Math.cos(back.a) * (back.l - 4), CY + Math.sin(back.a) * (back.l - 4) - 2.6);
  g.stroke();
  g.strokeStyle = P.core + '.28)';
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(CX + 18, CY - 2);
  g.quadraticCurveTo(CX + 8, CY + 10, CX + 12, CY + 20);
  g.stroke();
  g.lineCap = 'butt';
  ellipse(g, P.rim + '.85)', CX + Math.cos(top.a) * (top.l - 7) - 1.6, CY + Math.sin(top.a) * (top.l - 7), 1.1, 2.4, 0.2);
  g.restore();
  g.beginPath();
  starPath(g, arms);
  g.strokeStyle = INK;
  g.lineWidth = 2;
  g.lineJoin = 'round';
  g.stroke();
}
const restArms = () => BASE.map((d, i) => ({ a: d * DEG, l: LEN, r: TIP[i] }));
// The front arm reaching to (x, y) in the body's frame, its round tip on that point.
function reach(arm, x, y) {
  const dx = x - CX;
  const dy = y - CY;
  arm.a = Math.atan2(dy, dx);
  arm.l = Math.hypot(dx, dy) + arm.r;
}

// The eye, baked: white with a soft shade low in it, its ink rim. The iris and pupil go on live.
const eyeSprite = () =>
  sprite('shf-eye', [-12, -12, 24, 24], (g) => {
    const f = g.createRadialGradient(-2, -3, 1, 0, 0, 10);
    f.addColorStop(0, '#ffffff');
    f.addColorStop(0.7, '#fbeef1');
    f.addColorStop(1, '#dcb3bd');
    outlined(g, f, () => g.ellipse(0, 0, 8.4, 9.2, 0, 0, TAU), 2);
  });
const irisSprite = () =>
  sprite('shf-iris', [-7, -8, 14, 16], (g) => {
    ellipse(g, '#0e7a6e', 0, 0, 4.8, 6.2);
    ellipse(g, '#2fb3a0', -0.6, -1.4, 3.4, 3.8);
    ellipse(g, INK, 0, 0, 3, 4.6);
    ellipse(g, '#ffffff', 1.2, -2.2, 1.3, 1.3);
    ellipse(g, 'rgba(255,255,255,.6)', -1.2, 2, 0.6, 0.6);
  });
// The flask he swallows (casts.js draws the same draught for anyone else carrying Shrink).
const flaskSprite = () =>
  sprite('shf-flask', [-6, -10, 12, 18], (g) => {
    outlined(g, '#c79a5a', () => g.roundRect(-1.6, -9, 3.2, 3, 0.8), 1);
    outlined(g, 'rgba(160,255,225,.92)', () => {
      g.moveTo(-1.6, -6);
      g.lineTo(1.6, -6);
      g.lineTo(1.8, -3);
      g.quadraticCurveTo(5, -1, 5, 2.6);
      g.quadraticCurveTo(5, 6.4, 0, 6.4);
      g.quadraticCurveTo(-5, 6.4, -5, 2.6);
      g.quadraticCurveTo(-5, -1, -1.8, -3);
      g.closePath();
    }, 1.3);
    ellipse(g, '#2ec4a6', 0, 3.4, 3.8, 2.4);
    ellipse(g, 'rgba(255,255,255,.8)', -2.4, 1.2, 0.7, 1.6, 0.3);
  });

// ---------- The live state, per player ----------
const live = new Map();
const DASH_MS = 260;
function watch(o) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  let W = live.get(id);
  const x = o.x ?? 0;
  const y = o.y ?? 0;
  if (!W || t < W.t || t - W.t > 600 || Math.hypot(x - W.x, y - W.y) > 160) {
    W = { t, x, y, g: o.ground !== false, fall: 0, s: 0, sv: 0, k: 0, kv: 0, ex: x, ey: y, evx: 0, evy: 0, arm: 1, dash: false, dashAt: -1e9, rot: 0, rv: 0, hitSeen: 1e9, jolt: 0, gulp: false, ao: [0, 0, 0, 0, 0], av: [0, 0, 0, 0, 0] };
    live.set(id, W);
    if (live.size > 32) live.delete(live.keys().next().value);
    return W;
  }
  const dt0 = (t - W.t) / 1000;
  if (dt0 <= 0) return W;
  const dt = Math.min(dt0, 0.05);
  const f = o.f || 1;
  const ground = o.ground !== false;
  const vy = o.vy ?? 0;
  const ovx = o.vx ?? 0;
  // Leaving the floor: a quick crouch, then he shoots up tall with his legs pulled in.
  if (W.g && !ground && vy < -6) {
    Object.assign(W, { s: -0.2, sv: 7.5 });
    W.av[2] += 3;
    W.av[3] -= 3;
  }
  // Coming down: flattened by how hard, the side arms flop down and the legs splay.
  if (!W.g && ground && W.fall > 3) {
    const hard = clamp((W.fall - 3) / 16, 0, 1);
    W.s = Math.min(W.s, -0.1 - hard * 0.22);
    W.sv = -1 - hard * 2;
    W.av[1] += 5 + hard * 6;
    W.av[4] -= 5 + hard * 6;
    W.av[2] -= 3 + hard * 4;
    W.av[3] += 3 + hard * 4;
    W.av[0] += (Math.random() - 0.5) * 4;
  }
  // The dash: a cartwheel; at the end whatever's left of the turn springs back upright.
  if (o.dash && !W.dash) W.dashAt = t;
  if (o.dash) W.rot = ((t - W.dashAt) / DASH_MS) * TAU;
  if (!o.dash && W.dash) {
    W.rot = (((W.rot % TAU) + TAU + Math.PI) % TAU) - Math.PI;
    W.rv = 0;
    Object.assign(W, { s: -0.16, sv: 5 });
    W.av[1] += 4;
    W.av[4] -= 4;
  }
  // Hit: a shake through every arm.
  const ha = o.hitAgo ?? 1e9;
  if (ha < 200 && ha < W.hitSeen) {
    W.sv += 4;
    for (let i = 0; i < 5; i++) W.av[i] += (Math.random() - 0.5) * 8;
  }
  W.hitSeen = ha;
  // Where each arm wants to be. Up for the side arms is less for the front, more for the back.
  const air = !ground && !o.dash;
  const rising = air && vy < 0;
  const lift = air ? (rising ? 0.28 : 0.46) : 0;
  const run = ground && !o.dash && Math.abs(ovx) > 1;
  const stride = run ? Math.sin((x * f) / 9) : 0;
  const tgt = [
    clamp(-ovx * f * 0.018, -0.2, 0.2) + (air ? clamp(vy * 0.012, -0.12, 0.12) : 0),
    -lift,
    (air ? (rising ? 0.13 : -0.1) : 0) + stride * 0.08,
    (air ? (rising ? -0.13 : 0.1) : 0) + stride * 0.08,
    lift + (run ? stride * 0.16 : 0),
  ];
  const target = !ground ? clamp(Math.abs(vy) * 0.009, 0, 0.13) : 0;
  const lean = o.dash ? 0 : clamp(Math.abs(ovx) * 0.018, 0, 0.16) * Math.sign(ovx * f) + (air ? clamp(-vy * 0.004, -0.06, 0.06) : 0);
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    W.sv += (170 * (target - W.s) - 7 * W.sv) * h;
    W.s += W.sv * h;
    W.kv += (120 * (lean - W.k) - 6.5 * W.kv) * h;
    W.k += W.kv * h;
    for (let j = 0; j < 5; j++) {
      W.av[j] += (130 * (tgt[j] - W.ao[j]) - 6 * W.av[j]) * h;
      W.ao[j] += W.av[j] * h;
    }
    if (!o.dash) {
      W.rv += (-320 * W.rot - 22 * W.rv) * h;
      W.rot += W.rv * h;
    }
    // The eye floats a beat behind the body.
    W.evx += ((x - W.ex) * 260 - W.evx * 15) * h;
    W.evy += ((y - W.ey) * 260 - W.evy * 15) * h;
    W.ex += W.evx * h;
    W.ey += W.evy * h;
  }
  if (Math.abs(x - W.ex) > 30 || Math.abs(y - W.ey) > 30) Object.assign(W, { ex: x, ey: y, evx: 0, evy: 0 });
  W.s = clamp(W.s, -0.5, 0.35);
  for (let j = 0; j < 5; j++) W.ao[j] = clamp(W.ao[j], -0.9, 0.9);
  // The gun arm: tucked for his own cast and while cartwheeling, out again after.
  const armTo = (o.cast && o.cast.g === SHIFTER) || o.dash || o.noGun ? 0 : 1;
  W.arm += (armTo - W.arm) * (1 - Math.exp(-dt / (armTo ? 0.08 : 0.04)));
  Object.assign(W, { t, x, y, g: ground, fall: vy, dash: !!o.dash });
  return W;
}

// The eye at (x, y) in the body's frame: the white, the iris looking (lx, ly), a lid while blinking or hit, spirals when stunned.
function eye(g, x, y, lx, ly, o, sq, P) {
  g.save();
  g.translate(x, y);
  g.scale(1 / Math.sqrt(sq[0]), 1 / Math.sqrt(sq[1]));
  stamp(g, eyeSprite());
  if (o.stun) {
    g.strokeStyle = INK;
    g.lineWidth = 1.4;
    g.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = i * 0.55 + (o.t ?? 0) * 0.012;
      const r = i * 0.27;
      g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    g.stroke();
  } else {
    stamp(g, irisSprite(), lx, ly);
    const t = o.t ?? 0;
    const shut = t % 3400 > 3270 ? 1 : (o.hitAgo ?? 1e9) < 360 ? 0.55 : 0;
    if (shut) {
      const edge = -9.2 + 18.4 * shut;
      g.save();
      g.beginPath();
      g.ellipse(0, 0, 8.4, 9.2, 0, 0, TAU);
      g.clip();
      g.fillStyle = P.lid;
      g.beginPath();
      g.moveTo(-10, -10);
      g.lineTo(10, -10);
      g.lineTo(10, edge);
      g.quadraticCurveTo(0, edge + 3, -10, edge);
      g.closePath();
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-9, edge);
      g.quadraticCurveTo(0, edge + 3, 9, edge);
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}
const EYE = [2.6, -27];

// In a fight. Called with the canvas at his feet, facing right, already scaled to his size (stampHero). gun() stamps the held gun at the
// canvas's origin.
export function stampShifter(g, o, color, gun) {
  const W = watch(o);
  const t = o.t ?? 0;
  const P = o.skin ? PALE : PINK;
  const dash = o.dash;
  // Squash and stretch about the feet, a breath when still.
  const sy = 1 + W.s + (W.g && !dash ? Math.sin(t * 0.0042) * 0.02 : 0);
  const sx = 1 - W.s * 0.62;
  // Running: a waddle, one foot lifted at a time, a little rock and hop.
  const run = W.g && !dash && Math.abs(o.vx ?? 0) > 1;
  const stride = run ? Math.sin(((o.x ?? 0) * (o.f || 1)) / 9) : 0;
  const lift = run ? Math.abs(stride) * 1.8 : 0;
  const arms = restArms();
  arms.forEach((A, i) => (A.a += W.ao[i]));
  if (run) {
    arms[2].l -= Math.max(0, stride) * 3.2;
    arms[3].l -= Math.max(0, -stride) * 3.2;
  }
  const cs = o.cast && o.cast.g === SHIFTER ? o.cast.u : -1;
  const rock = run ? stride * 0.06 : 0;
  // Into his frame: up by the hop, squashed about the feet, sheared by the lean, turned about his middle by the cartwheel and rock.
  const into = (gg, rot) => {
    gg.translate(0, -lift - sink);
    gg.scale(sx, sy);
    gg.transform(1, 0, -W.k, 1, 0, 0);
    gg.translate(CX, CY);
    gg.rotate(rot);
    gg.translate(-CX, -CY);
  };
  const rot = W.rot + rock;
  // Turned, no tip goes through the floor: he rides up on whichever arm is lowest.
  const sink = rot ? Math.max(0, ...BASE.map((d) => CY + Math.sin(d * DEG + rot) * LEN)) : 0;
  // The front arm on the gun: the hand's place worked back into his frame, so the gun stays put whatever the body does.
  if (W.arm > 0.02 && cs < 0) {
    const yl = (SHIFTER_HAND[1] + lift + sink) / sy;
    const xl = SHIFTER_HAND[0] / sx + W.k * yl;
    // Undo the rock about his middle.
    const c = Math.cos(-rot);
    const s = Math.sin(-rot);
    const px = CX + (xl - CX) * c - (yl - CY) * s;
    const py = CY + (xl - CX) * s + (yl - CY) * c;
    const hold = { ...arms[1] };
    reach(hold, px, py);
    arms[1].a = lerp(arms[1].a, hold.a, W.arm);
    arms[1].l = lerp(arms[1].l, hold.l, W.arm);
  }
  // His cast: the flask up over his top in the front arm, pressed into his middle, glowing there as it goes down.
  let flask = null;
  if (cs >= 0) {
    let fx;
    let fy;
    let a = 1;
    if (cs < 0.3) {
      const u = smooth(cs / 0.3);
      fx = lerp(SHIFTER_HAND[0] - 2, 9, u);
      fy = lerp(SHIFTER_HAND[1] - 4, -52, u);
    } else {
      const u = smooth(clamp((cs - 0.3) / 0.26, 0, 1));
      fx = lerp(9, CX + 2, u);
      fy = lerp(-52, CY + 2, u);
      a = lerp(1, 0.15, clamp((cs - 0.4) / 0.18, 0, 1));
    }
    if (cs < 0.58) flask = { x: fx, y: fy, a, r: cs < 0.3 ? -cs * 2 : lerp(-0.6, Math.PI, clamp((cs - 0.3) / 0.12, 0, 1)) };
    if (cs < 0.46) reach(arms[1], fx + 1, fy + 3);
    if (cs >= 0.36 && !W.gulp) {
      W.gulp = true;
      W.s = -0.16;
      W.sv = 5;
    }
    const jolt = Math.floor(clamp((cs - 0.55) / 0.35, 0, 1) * 3);
    if (jolt > W.jolt) {
      W.jolt = jolt;
      W.s = -0.2;
      W.sv = 4;
      for (let i = 0; i < 5; i++) W.av[i] += (i % 2 ? 1 : -1) * 4;
    }
  } else {
    W.gulp = false;
    W.jolt = 0;
  }
  // A faint wheel behind the cartwheel.
  if (dash) {
    const u = clamp((t - W.dashAt) / 60, 0, 1);
    for (const [d, a, back] of [[16, 0.14, 0.9], [8, 0.26, 0.45]]) {
      g.save();
      g.globalAlpha *= a * u;
      g.translate(-d, 0);
      into(g, rot - back);
      drawStar(g, restArms(), P, color);
      g.restore();
    }
  }
  g.save();
  into(g, rot);
  drawStar(g, arms, P, color);
  // The draught glowing in his middle once it's in.
  if (cs >= 0.4) {
    const u = clamp((cs - 0.4) / 0.5, 0, 1);
    ellipse(g, `rgba(120,240,210,${(0.5 * Math.sin(u * Math.PI)).toFixed(3)})`, CX + 1, CY + 2, 6 + u * 5, 6 + u * 5);
  }
  if (flask) {
    g.save();
    g.globalAlpha *= flask.a;
    g.translate(flask.x, flask.y);
    g.rotate(flask.r);
    stamp(g, flaskSprite());
    g.restore();
  }
  // The eye: a beat behind his body, looking where he goes.
  const f = o.f || 1;
  const lagX = clamp((W.ex - (o.x ?? 0)) * f, -6, 6);
  const lagY = clamp(W.ey - (o.y ?? 0), -6, 6);
  const vy = o.vy ?? 0;
  eye(g, EYE[0] + lagX * 0.7 + W.k * 20, EYE[1] + lagY * 0.5, 1.4 + clamp(Math.abs(o.vx ?? 0) * 0.15, 0, 1), o.ground === false ? clamp(vy * 0.12, -1.6, 1.8) : 0, o, [sx, sy], P);
  g.restore();
  // The gun over everything, where the hand holds it: bullets leave from the same place whatever the body does.
  if (cs < 0 && W.arm > 0.75 && !o.noGun) {
    g.save();
    g.translate(GUN_AT[0], GUN_AT[1]);
    gun();
    g.restore();
  }
}

// Portraits and films: at rest, the front arm out with the gun (drawGun at y), the eye looking ahead.
export function shifterBody(g, o, bob, gunNo, draw) {
  const P = o.skin ? PALE : PINK;
  const arms = restArms();
  reach(arms[1], SHIFTER_HAND[0], SHIFTER_HAND[1]);
  g.save();
  g.translate(0, bob * 0.4);
  drawStar(g, arms, P, o.color);
  eye(g, EYE[0], EYE[1], 1.4, 0, o, [1, 1], P);
  if (gunNo != null && draw) {
    g.translate(GUN_AT[0], 0);
    draw(g, gunNo, GUN_AT[1], o.t);
  }
  g.restore();
}
