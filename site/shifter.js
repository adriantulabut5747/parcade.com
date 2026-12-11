// Shifter, rebuilt (Dec 12, Adrian: "keep creature just revamped, new animations since he is jelly means jumping, landing and dashing are
// all different"; his picks, all five ideas). Still the one-eyed jelly with his belt in his team's colour, now soft through: a light rim,
// a darker core, bits hanging in him, bubbles rising, the belt sunk inside. The body is baked in six wobble shapes and moved live on
// springs: it settles with a jiggle, the top trails a run and swings past on a stop, it crouches and shoots up tall on a jump, splats flat
// and throws drops on a landing, and on a dash it melts into a low streak with smears behind and re-forms. The eye floats in the jelly a
// beat behind the body. A jelly arm grows out to hold the gun and sinks back in for his cast. Shrink: the arm brings up the flask, he
// swallows it into the top, it sinks to his core, and each of the three jolts (heroes.js `shrunk`) spits drops. Every shape, colour and
// number here is mine, unseen.
import { INK, GOLD, outlined, sprite, stamp } from './heroes.js';
import { SHIFTER } from './sim.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, u) => a + (b - a) * u;
const smooth = (u) => u * u * (3 - 2 * u);
const BOX = [-30, -64, 60, 70];
const JELLY = { body: ['#c8fff2', '#5fe8cc', '#20b49e', '#0b6f6c'], core: 'rgba(4,64,70,', rim: 'rgba(235,255,250,', drop: '#3fd4b6' };
const PALE = { body: ['#effffb', '#a8f6e4', '#55d8c0', '#1f988e'], core: 'rgba(10,90,96,', rim: 'rgba(255,255,255,', drop: '#8df0d8' };
const WOB = 6;
// Where his hand holds the gun (the shared gun sprite's grip is 7.4 in from its origin), just past his front.
export const SHIFTER_HAND = [22.5, -17];
const GUN_AT = [SHIFTER_HAND[0] - 7.4, SHIFTER_HAND[1] - 0.4];

// The body's outline for wobble phase ph (0-1): a soft dome, full shoulders, a lip spread on the floor.
function bodyPath(g, ph) {
  const a = Math.sin(ph * TAU);
  const b = Math.cos(ph * TAU);
  const c = Math.sin(ph * TAU * 2 + 1);
  g.moveTo(-17.5, -0.6);
  g.quadraticCurveTo(-21.5 - a * 0.6, -2.4, -19.6 - a * 0.5, -11);
  g.bezierCurveTo(-19.4 + b * 0.8, -27 + a, -14.6 + c * 0.6, -45.6, 0.4 + a * 0.7, -47.4 + b * 0.8);
  g.bezierCurveTo(13.6 + c * 0.5, -46.2, 18.8 - b * 0.7, -30 - a, 18 + b * 0.5, -11);
  g.quadraticCurveTo(21 + b * 0.6, -2.2, 17.2, -0.6);
  // The lip: three soft scallops where it sits on the floor.
  g.quadraticCurveTo(11.6, 1.2 + c * 0.4, 6, 0);
  g.quadraticCurveTo(0, 1.4 - c * 0.4, -6, 0);
  g.quadraticCurveTo(-11.6, 1.2 + a * 0.4, -17.5, -0.6);
  g.closePath();
}
function ellipse(g, fill, x, y, rx, ry, r = 0) {
  g.fillStyle = fill;
  g.beginPath();
  g.ellipse(x, y, rx, ry, r, 0, TAU);
  g.fill();
}
// One wobble shape baked: the jelly, its core and bits, the sunk belt, the light. No eye, no arm: those move live.
const bodySprite = (ph, color, pale) =>
  sprite(`shf|${ph}|${color}|${pale ? 1 : 0}`, BOX, (g) => {
    const P = pale ? PALE : JELLY;
    const u = ph / WOB;
    const f = g.createRadialGradient(-6, -36, 1, 1, -20, 34);
    f.addColorStop(0, P.body[0]);
    f.addColorStop(0.32, P.body[1]);
    f.addColorStop(0.78, P.body[2]);
    f.addColorStop(1, P.body[3]);
    g.beginPath();
    bodyPath(g, u);
    g.fillStyle = f;
    g.fill();
    g.save();
    g.beginPath();
    bodyPath(g, u);
    g.clip();
    // The darker core low in him, then a deeper heart in it.
    ellipse(g, P.core + '.26)', 1.6, -15, 12.5, 12);
    ellipse(g, P.core + '.22)', 2.4, -13, 7, 7.4);
    // The belt in his team's colour, seen through the jelly: drawn, then the jelly laid back over it.
    g.fillStyle = INK;
    g.fillRect(-24, -16.6, 48, 5.6);
    g.fillStyle = color;
    g.fillRect(-24, -15.8, 48, 4);
    outlined(g, GOLD, () => g.roundRect(-3.2, -16.8, 6, 6.2, 1.2), 1.1);
    g.fillStyle = 'rgba(20,40,40,.5)';
    g.fillRect(-1.4, -15, 2.4, 2.6);
    ellipse(g, pale ? 'rgba(200,255,240,.38)' : 'rgba(110,235,210,.34)', 0, -13.8, 22, 4.4);
    // The belt's line bends where the jelly's edge refracts it.
    g.strokeStyle = 'rgba(255,255,255,.25)';
    g.lineWidth = 0.7;
    g.beginPath();
    g.moveTo(-18, -15.6);
    g.quadraticCurveTo(0, -16.6, 18, -15.6);
    g.stroke();
    // Bits hanging in him, and bubbles that rise as the shapes cycle.
    for (const [x, y, r] of [[-9, -24, 0.9], [7.5, -8, 0.7], [-4, -6, 0.6], [11, -27, 0.55]]) ellipse(g, P.core + '.5)', x, y, r, r * 0.8, 0.6);
    for (const [x, y0, r, k] of [[-8.5, -9, 1.9, 0], [8.6, -6, 1.5, 0.4], [-11.5, -22, 1.1, 0.7], [2.5, -4, 1, 0.2]]) {
      const y = y0 - ((u + k) % 1) * 9;
      g.strokeStyle = P.rim + '.7)';
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(x + Math.sin((u + k) * TAU) * 0.8, y, r, 0, TAU);
      g.stroke();
      ellipse(g, P.rim + '.85)', x - r * 0.35, y - r * 0.4, r * 0.28, r * 0.22);
    }
    // Light: a soft band in from the top-left rim, a long shine, a hot spot; a darker band along the floor.
    g.strokeStyle = P.rim + '.45)';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-16.4, -14);
    g.bezierCurveTo(-16.2, -28, -12, -42, 0, -44.2);
    g.stroke();
    g.strokeStyle = 'rgba(0,50,52,.28)';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(16, -28);
    g.bezierCurveTo(17, -18, 16.6, -8, 12, -2);
    g.stroke();
    g.lineCap = 'butt';
    ellipse(g, P.rim + '.55)', -9.4, -33, 2.4, 6.6, 0.35);
    ellipse(g, P.rim + '.95)', -6.4, -40.4, 1.6, 1.1, 0.4);
    ellipse(g, 'rgba(0,40,42,.32)', 0, 0.2, 18, 2.6);
    g.restore();
    g.beginPath();
    bodyPath(g, u);
    g.strokeStyle = INK;
    g.lineWidth = 2;
    g.stroke();
  });
// The eye, baked: white with a soft shade low in it, its ink rim. The iris and pupil go on live.
const eyeSprite = () =>
  sprite('shf-eye', [-12, -12, 24, 24], (g) => {
    const f = g.createRadialGradient(-2, -3, 1, 0, 0, 10);
    f.addColorStop(0, '#ffffff');
    f.addColorStop(0.7, '#e6fbf6');
    f.addColorStop(1, '#a9dcd2');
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
function watch(o) {
  const id = o.id ?? -1;
  const t = o.t ?? 0;
  let W = live.get(id);
  const x = o.x ?? 0;
  const y = o.y ?? 0;
  if (!W || t < W.t || t - W.t > 600 || Math.hypot(x - W.x, y - W.y) > 160) {
    W = { t, x, y, g: o.ground !== false, fall: 0, vx: 0, s: 0, sv: 0, k: 0, kv: 0, ex: 0, ey: 0, evx: 0, evy: 0, arm: 1, dash: false, dashAt: -1e9, outAt: -1e9, landAt: -1e9, hitSeen: 1e9, jolt: 0, gulp: false, drops: [], splats: [] };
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
  const k = 1 - Math.exp(-dt0 / 0.06);
  const vx = W.vx + (((x - W.x) / dt0) - W.vx) * k;
  // Leaving the floor: a quick crouch, then the spring throws him tall.
  if (W.g && !ground && vy < -6) Object.assign(W, { s: -0.22, sv: 7.5 });
  // Coming down: flattened by how hard, drops thrown and a splat on the floor.
  if (!W.g && ground && W.fall > 3) {
    const hard = clamp((W.fall - 3) / 16, 0, 1);
    W.s = Math.min(W.s, -0.12 - hard * 0.3);
    W.sv = -2 - hard * 3;
    W.landAt = t;
    spill(W, x, y, 3 + Math.round(hard * 5), 1.4 + hard * 2.4, f);
    W.splats.push({ x, y, t, w: 18 + hard * 14 });
  }
  // The dash: melt on, re-form off.
  if (o.dash && !W.dash) W.dashAt = t;
  if (!o.dash && W.dash) {
    Object.assign(W, { s: -0.2, sv: 6, outAt: t });
    spill(W, x, y - 4, 3, 1.2, f);
  }
  if (o.dash) {
    // A drop left now and then on the streak.
    if (Math.random() < dt * 22) W.drops.push({ x: x - f * 14, y: y - 2, vx: -f * 40 * Math.random(), vy: -60 * Math.random(), t, r: 1 + Math.random() * 1.2, floor: y });
  }
  // Hit: a jiggle through the whole body.
  const ha = o.hitAgo ?? 1e9;
  if (ha < 200 && ha < W.hitSeen) W.sv += 5;
  W.hitSeen = ha;
  // The squash spring: rests at 0 on the floor, a little tall when moving fast up or down in the air, breathing when still.
  const target = !ground ? clamp(Math.abs(vy) * 0.009, 0, 0.13) : 0;
  const n = Math.ceil(dt / (1 / 240));
  const h = dt / n;
  // The lean: the top trails behind a run, and swings past and back on a stop.
  const lean = o.dash ? -0.34 : clamp(Math.abs(ovx) * 0.022, 0, 0.2) * Math.sign(ovx * f) + (!ground ? clamp(-vy * 0.004, -0.06, 0.06) : 0);
  // The eye follows the body on a soft spring of its own (world units), so it's a beat behind.
  for (let i = 0; i < n; i++) {
    W.sv += (170 * (target - W.s) - 7 * W.sv) * h;
    W.s += W.sv * h;
    W.kv += (120 * (lean - W.k) - 6.5 * W.kv) * h;
    W.k += W.kv * h;
    W.evx += ((x - W.ex) * 260 - W.evx * 15) * h;
    W.evy += ((y - W.ey) * 260 - W.evy * 15) * h;
    W.ex += W.evx * h;
    W.ey += W.evy * h;
  }
  if (Math.abs(x - W.ex) > 30 || Math.abs(y - W.ey) > 30) Object.assign(W, { ex: x, ey: y, evx: 0, evy: 0 });
  W.s = clamp(W.s, -0.5, 0.35);
  // The arm: in for his own cast and while dashing, out again after.
  const armTo = (o.cast && o.cast.g === SHIFTER) || o.dash || o.noGun ? 0 : 1;
  W.arm += (armTo - W.arm) * (1 - Math.exp(-dt / (armTo ? 0.09 : 0.05)));
  // Drops fall to the floor they left and flatten.
  for (const d of W.drops) {
    if (d.done) continue;
    d.vy += 900 * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    if (d.vy > 0 && d.y >= d.floor) Object.assign(d, { y: d.floor, done: t });
  }
  W.drops = W.drops.filter((d) => !d.done || t - d.done < 500);
  W.splats = W.splats.filter((s) => t - s.t < 520);
  Object.assign(W, { t, x, y, g: ground, fall: vy, vx, dash: !!o.dash });
  return W;
}
function spill(W, x, y, n, spd, f) {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const v = (60 + Math.random() * 80) * spd;
    W.drops.push({ x: x + (Math.random() - 0.5) * 22, y: y - 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: W.t, r: 1 + Math.random() * 1.6, floor: y });
  }
  for (const d of W.drops) d.floor ??= y;
}

// A drop: a bead in the air, a flat spot once it lands. Drawn in the hero's frame (mx: facing and size undone).
function drops(g, W, o, mx, my, P) {
  const t = o.t ?? 0;
  for (const s of W.splats) {
    const u = (t - s.t) / 520;
    const x = (s.x - o.x) * mx;
    const y = (s.y - o.y) * my;
    const w = s.w * (0.7 + u * 0.4) * Math.abs(mx);
    g.save();
    g.globalAlpha *= 1 - u;
    ellipse(g, INK, x, y + 0.2, w, 2.4 * my);
    ellipse(g, P.drop, x, y - 0.2, Math.max(0.5, w - 1.4), 1.5 * my);
    g.restore();
  }
  for (const d of W.drops) {
    const x = (d.x - o.x) * mx;
    const y = (d.y - o.y) * my;
    const k = d.done ? 1 - (t - d.done) / 500 : 1;
    g.fillStyle = INK;
    g.beginPath();
    if (d.done) g.ellipse(x, y, (d.r + 1.6) * Math.abs(mx), 1.2 * my * k + 0.3, 0, 0, TAU);
    else g.ellipse(x, y, (d.r + 0.8) * Math.abs(mx), (d.r + 0.8 + clamp(d.vy / 300, 0, 1.4)) * my, 0, 0, TAU);
    g.fill();
    g.fillStyle = P.drop;
    g.beginPath();
    if (d.done) g.ellipse(x, y - 0.1, (d.r + 0.8) * Math.abs(mx), 0.7 * my * k, 0, 0, TAU);
    else g.ellipse(x, y, d.r * Math.abs(mx), (d.r + clamp(d.vy / 300, 0, 1.4)) * my, 0, 0, TAU);
    g.fill();
  }
}

// The jelly arm from his front to the hand at h (out 0-1): a soft tube that thickens where it leaves him, a round hand.
function arm(g, out, hand, fill, sx) {
  if (out < 0.3) return;
  const root = [13 * sx, -18];
  const hx = lerp(root[0] - 2, hand[0], out);
  const hy = lerp(root[1], hand[1], out);
  const w = 3.8 * (0.6 + 0.4 * out);
  g.beginPath();
  g.moveTo(root[0] - 2, root[1] - 6.5);
  g.quadraticCurveTo(lerp(root[0], hx, 0.6), hy - w - 1, hx, hy - w);
  g.arc(hx, hy, w, -Math.PI / 2, Math.PI / 2);
  g.quadraticCurveTo(lerp(root[0], hx, 0.6), hy + w + 1, root[0] - 2, root[1] + 6.5);
  g.closePath();
  g.lineWidth = 2;
  g.strokeStyle = INK;
  g.stroke();
  g.fillStyle = fill;
  g.fill();
  // Its light along the top.
  g.strokeStyle = 'rgba(235,255,250,.5)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(root[0], root[1] - 4.4);
  g.quadraticCurveTo(lerp(root[0], hx, 0.6), hy - w + 0.4, hx - 0.6, hy - w + 1);
  g.stroke();
}

// The eye at (x, y) in the body's frame: the white, the iris looking (lx, ly), a lid while blinking or squinting, spirals when stunned.
function eye(g, x, y, lx, ly, o, sq) {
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
    // A blink, or the lid half down when he's hit.
    const t = o.t ?? 0;
    const shut = t % 3400 > 3270 ? 1 : (o.hitAgo ?? 1e9) < 360 ? 0.55 : 0;
    if (shut) {
      // The lid: the top of the eye filled down to its edge, in the jelly's colour.
      const edge = -9.2 + 18.4 * shut;
      g.save();
      g.beginPath();
      g.ellipse(0, 0, 8.4, 9.2, 0, 0, TAU);
      g.clip();
      g.fillStyle = '#2aae98';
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

// In a fight. Called with the canvas at his feet, facing right, already scaled to his size (stampHero). gun() stamps the held gun at the
// canvas's origin; size is that scale, so the drops he left can be put back where they fell.
export function stampShifter(g, o, color, gun, size = 1) {
  const W = watch(o);
  const t = o.t ?? 0;
  const P = o.skin ? PALE : JELLY;
  const f = o.f || 1;
  // The drops he left stay in the world: drawn in his frame with facing and size undone.
  drops(g, W, o, f / size, 1 / size, P);
  const dash = o.dash;
  const dms = t - W.dashAt;
  // Squash and stretch about the feet; a melt into a low streak while dashing.
  let sy = 1 + W.s + (W.g && !dash ? Math.sin(t * 0.0042) * 0.02 : 0);
  let sx = 1 - W.s * 0.62;
  if (dash) {
    const m = smooth(clamp(dms / 70, 0, 1));
    sy *= lerp(1, 0.52, m);
    sx *= lerp(1, 1.62, m);
  }
  // Running: a soft hop on each stride.
  const run = W.g && !dash && Math.abs(o.vx ?? 0) > 1;
  const hop = run ? Math.abs(Math.sin(((o.x ?? 0) * f) / 9)) : 0;
  if (run) {
    sy *= 1 + (hop - 0.5) * 0.06;
    sx *= 1 - (hop - 0.5) * 0.04;
  }
  const lift = run ? hop * 2.2 : 0;
  // The shape cycles faster on the move.
  const ph = Math.floor(t / (run || !W.g ? 90 : 210)) % WOB;
  const body = bodySprite(ph, color, !!o.skin);
  const shear = (gg) => gg.transform(1, 0, -W.k, 1, 0, 0);
  // Smears behind a dash: the same shape, fainter and further back.
  if (dash) {
    for (const [d, a] of [[30, 0.12], [20, 0.2], [10, 0.32]]) {
      g.save();
      g.globalAlpha *= a * clamp(dms / 60, 0, 1);
      g.translate(-d, 0);
      g.scale(sx * 1.1, sy * 0.92);
      shear(g);
      stamp(g, body);
      g.restore();
    }
  }
  const cs = o.cast && o.cast.g === SHIFTER ? o.cast.u : -1;
  // The jelly arm, under the body so it grows out of it (not squashed with it).
  if (cs < 0) {
    g.save();
    g.translate(0, -lift * 0.5);
    arm(g, W.arm, SHIFTER_HAND, P.body[1], sx);
    g.restore();
  }
  g.save();
  g.translate(0, -lift);
  g.scale(sx, sy);
  shear(g);
  stamp(g, body);
  // His cast: the flask in the arm, up over the top, pushed in and sinking to his core.
  if (cs >= 0) {
    let fx;
    let fy;
    let a = 1;
    if (cs < 0.3) {
      const u = smooth(cs / 0.3);
      fx = lerp(SHIFTER_HAND[0] - 2, 3, u);
      fy = lerp(SHIFTER_HAND[1] - 4, -54, u);
    } else {
      const u = smooth(clamp((cs - 0.3) / 0.28, 0, 1));
      fx = lerp(3, 1.5, u);
      fy = lerp(-54, -17, u);
      a = fy > -44 ? lerp(0.95, 0.3, clamp((cs - 0.42) / 0.2, 0, 1)) : 1;
    }
    if (cs < 0.62) {
      g.save();
      g.globalAlpha *= a;
      g.translate(fx, fy);
      g.rotate(cs < 0.3 ? -cs * 3 : Math.PI);
      stamp(g, flaskSprite());
      g.restore();
      // The jelly arm carrying it up, until it lets go.
      if (cs < 0.3) arm(g, 1, [fx - 1, fy + 3], P.body[1], 1);
    }
    // The gulp: once the flask is in, a jolt. Each of heroes.js's three jolts spits drops.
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
      spill(W, o.x ?? 0, o.y ?? 0, 4, 1.2, f);
    }
  } else {
    W.gulp = false;
    W.jolt = 0;
  }
  // The eye: a beat behind his body, pulled back on a dash, looking where he goes.
  const lagX = clamp((W.ex - (o.x ?? 0)) * f, -6, 6);
  const lagY = clamp(W.ey - (o.y ?? 0), -6, 6);
  const ex = 4.6 + lagX * 0.8 + W.k * 26;
  const ey = -30 + lagY * 0.6;
  const vy = o.vy ?? 0;
  eye(g, ex, ey, 1.4 + clamp(Math.abs(o.vx ?? 0) * 0.15, 0, 1), o.ground === false ? clamp(vy * 0.12, -1.6, 1.8) : 0, o, [sx, sy]);
  g.restore();
  // The gun over everything, where the hand holds it: bullets leave from the same place whatever the body does.
  if (cs < 0 && W.arm > 0.75 && !o.noGun) {
    g.save();
    g.translate(GUN_AT[0], GUN_AT[1] - lift * 0.5);
    gun();
    g.restore();
  }
}

// Portraits and films: at rest, the arm out with the gun (drawGun at y), the eye looking ahead.
export function shifterBody(g, o, bob, gunNo, draw) {
  const P = o.skin ? PALE : JELLY;
  const ph = Math.floor((o.t ?? 0) / 210) % WOB;
  g.save();
  g.translate(0, bob * 0.4);
  arm(g, 1, SHIFTER_HAND, P.body[1], 1);
  stamp(g, bodySprite(ph, o.color, !!o.skin));
  eye(g, 4.6, -30, 1.4, 0, o, [1, 1]);
  if (gunNo != null && draw) {
    g.translate(GUN_AT[0], 0);
    draw(g, gunNo, GUN_AT[1], o.t);
  }
  g.restore();
}
