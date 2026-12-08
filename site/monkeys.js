// Area 9's monkeys. Redrawn Nov 26 (Adrian: no spread limbs, natural climbing, big and small, different coats), then revamped Dec 5
// (Adrian: the adults were too big, the animation and textures should look natural and real). From life: a small head on a deep chest,
// the rump a touch higher than the shoulders on all fours, arms a little longer than legs, long grasping hands and feet, the tail
// tapering. On all fours a lateral-sequence walk (hind, fore of the same side, then the other side), the spine flexing between hips and
// shoulders, the head steadier than the body, the tail swaying behind the step; climbing, a diagonal pair at a time, the body hitching
// up on each pull and swaying a little; sat, knees up; swinging, the legs lag the liana. Fur: the back lit, the underside in shade, a
// paler belly, a few fur strokes; a bare face with a brow ridge and dark eyes. Drawn in these units and shown at `MK` (an adult sat down
// is about 24 high against a man's 52); sizes past that are the caller's. Every shape and number mine, unseen.
import { sprite } from './heroes.js';
import { TAU } from './paint.js';

const INK = '#140f0b';
export const MK = 0.55;
// fur, dark (far limbs, tail, shade), lite (light on the back), face (bare skin), skin (its edge), belly, palm, cap (a darker crown).
export const COATS = [
  { fur: '#5a3f2a', dark: '#3b2818', lite: '#7c5c40', face: '#c99a74', skin: '#a8785a', belly: '#8c6a48', palm: '#7a5a42' },
  { fur: '#2e241d', dark: '#1b1511', lite: '#4a3c30', face: '#e6cfae', skin: '#c4a684', belly: '#d9bf96', palm: '#4a3a30', cap: '#16110d' },
  { fur: '#9a6a34', dark: '#6a461f', lite: '#c08a4c', face: '#e0b98c', skin: '#bf946c', belly: '#c49558', palm: '#7a5434' },
  { fur: '#7a6a55', dark: '#54483a', lite: '#9c8c74', face: '#d49a86', skin: '#b47a68', belly: '#a8977e', palm: '#8a6e60' },
  { fur: '#88421f', dark: '#5a2a12', lite: '#b05e30', face: '#4c3428', skin: '#33241c', belly: '#a65c32', palm: '#3e2a20', cap: '#4a200c' },
];
const ell = (g, c, x, y, rx, ry, a = 0) => {
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, TAU);
  g.fill();
};
// Several shapes as one body: the ink round all of them first, then the fills, so no outline crosses inside.
function blob(g, fill, shapes, w = 1.8) {
  g.lineJoin = 'round';
  g.strokeStyle = INK;
  g.lineWidth = w * 2;
  for (const s of shapes) {
    g.beginPath();
    s();
    g.stroke();
  }
  g.fillStyle = fill;
  for (const s of shapes) {
    g.beginPath();
    s();
    g.fill();
  }
}
function clipTo(g, shapes) {
  g.save();
  g.beginPath();
  for (const s of shapes) s();
  g.clip();
}
// The middle joint from a to b, bones l1 and l2, bent to side s.
function joint(a, b, l1, l2, s) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const d = Math.min(l1 + l2 - 0.01, Math.max(0.01, Math.hypot(dx, dy)));
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - k * k));
  const ux = dx / d;
  const uy = dy / d;
  return [a[0] + ux * k - uy * h * s, a[1] + uy * k + ux * h * s];
}
function path(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
}
// A limb: upper bone thick, lower thinner, light along the upper; the hand or foot long, laid along `ang` (default: on from the forearm),
// a thumb (or big toe) out from it.
function limb(g, C, a, b, l1, l2, s, far, w = 4.4, foot = false, ang) {
  const m = joint(a, b, l1, l2, s);
  const fur = far ? C.dark : C.fur;
  const an = ang ?? Math.atan2(b[1] - m[1], b[0] - m[0]);
  const pl = foot ? 3.8 : 3;
  const px = b[0] + Math.cos(an) * pl * 0.45;
  const py = b[1] + Math.sin(an) * pl * 0.45;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  path(g, [a, m, b]);
  g.strokeStyle = INK;
  g.lineWidth = w + 3;
  g.stroke();
  ell(g, INK, px, py, pl + 1.5, 2.6, an);
  g.strokeStyle = fur;
  g.lineWidth = w;
  path(g, [a, m]);
  g.stroke();
  g.lineWidth = w * 0.78;
  path(g, [m, b]);
  g.stroke();
  if (!far) {
    g.globalAlpha = 0.5;
    g.strokeStyle = C.lite;
    g.lineWidth = w * 0.3;
    path(g, [[a[0], a[1] - w * 0.22], [m[0], m[1] - w * 0.22]]);
    g.stroke();
    g.globalAlpha = 1;
  }
  const pc = far ? C.dark : C.palm;
  ell(g, pc, px, py, pl, 1.25, an);
  ell(g, pc, b[0] + Math.cos(an + 1.3) * 1.2, b[1] + Math.sin(an + 1.3) * 1.2, 1.3, 0.9, an + 1.3);
  return m;
}
// The tail along a bezier [x0, y0, c1x, c1y, c2x, c2y, x1, y1], tapering from the root to the tip.
function tail(g, C, p, w0 = 3.4, w1 = 1.3) {
  const at = (t) => {
    const u = 1 - t;
    return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]];
  };
  const pts = Array.from({ length: 15 }, (_, i) => at(i / 14));
  g.lineCap = 'round';
  for (const ink of [true, false]) {
    for (let i = 0; i < 14; i++) {
      const w = w0 + (w1 - w0) * (i / 13);
      g.strokeStyle = ink ? INK : C.dark;
      g.lineWidth = ink ? w + 2.6 : w;
      path(g, [pts[i], pts[i + 1]]);
      g.stroke();
    }
  }
}
// The body from hip H to shoulder S: a deep chest, a round rump, a waist between; bel: the belly patch's place from the middle.
// Lit along the top, shade gathering underneath, a few fur strokes down the back.
function torso(g, C, H, S, thick = 8.4, bel = [0, 4]) {
  const a = Math.atan2(S[1] - H[1], S[0] - H[0]);
  const len = Math.hypot(S[0] - H[0], S[1] - H[1]);
  const mx = (H[0] + S[0]) / 2;
  const my = (H[1] + S[1]) / 2;
  const along = (t) => [H[0] + (S[0] - H[0]) * t, H[1] + (S[1] - H[1]) * t];
  const ch = along(0.82);
  const ru = along(0.12);
  const shapes = [
    () => g.ellipse(ch[0], ch[1], thick * 1.08, thick * 1.12, a, 0, TAU),
    () => g.ellipse(ru[0], ru[1], thick * 0.96, thick * 0.98, a, 0, TAU),
    () => g.ellipse(mx, my, len / 2 + 1, thick * 0.84, a, 0, TAU),
  ];
  blob(g, C.fur, shapes);
  clipTo(g, shapes);
  ell(g, C.belly, mx + bel[0], my + bel[1], len * 0.42, thick * 0.62, a);
  g.globalAlpha = 0.5;
  ell(g, C.dark, mx, my + thick * 1.25, len * 0.9, thick * 0.8, a);
  g.globalAlpha = 0.55;
  ell(g, C.lite, mx, my - thick * 1.15, len * 0.62, thick * 0.42, a);
  g.globalAlpha = 0.45;
  g.strokeStyle = C.dark;
  g.lineWidth = 0.9;
  g.lineCap = 'round';
  for (const t of [0.22, 0.4, 0.58, 0.76]) {
    const [x, y] = along(t);
    const ox = x - Math.sin(a) * thick * 0.1;
    const oy = y - thick * 0.55;
    g.beginPath();
    g.moveTo(ox + Math.cos(a) * 2, oy + Math.sin(a) * 2);
    g.quadraticCurveTo(ox, oy + 1.2, ox - Math.cos(a) * 2.2, oy + 1.6 - Math.sin(a) * 2.2);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.restore();
}
// The crown's colour and the light on it, clipped to the skull.
function crown(g, C, skull) {
  clipTo(g, skull);
  if (C.cap) ell(g, C.cap, 0, -6.2, 7.4, 4.2);
  g.globalAlpha = 0.5;
  ell(g, C.lite, -0.6, -6.8, 5, 2);
  g.globalAlpha = 1;
  g.restore();
}
function eye(g, x, y, blink) {
  if (blink) {
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(x - 1.2, y + 0.2);
    g.lineTo(x + 1.2, y + 0.2);
    g.stroke();
    return;
  }
  ell(g, '#3a2412', x, y, 1.1, 1.2);
  ell(g, INK, x + 0.1, y + 0.1, 0.65, 0.75);
  ell(g, '#fff6e2', x + 0.45, y - 0.35, 0.32, 0.32);
}
// Facing you: small ears low on the sides, a round skull with full cheeks, the bare face under a brow ridge, the muzzle.
function headFront(g, C, x, y, blink, flip = false) {
  g.save();
  g.translate(x, y);
  if (flip) g.rotate(Math.PI);
  for (const d of [-1, 1]) {
    blob(g, C.fur, [() => g.ellipse(d * 6.6, 1, 2.3, 2.8, 0, 0, TAU)], 1.1);
    ell(g, C.skin, d * 6.7, 1.2, 1.3, 1.8);
  }
  const skull = [() => g.ellipse(0, -0.6, 6.6, 6.4, 0, 0, TAU), () => g.ellipse(0, 2.4, 6.2, 4.6, 0, 0, TAU)];
  blob(g, C.fur, skull, 1.6);
  crown(g, C, skull);
  g.fillStyle = C.face;
  g.beginPath();
  g.ellipse(-2.1, 0.9, 3, 3.4, 0, 0, TAU);
  g.ellipse(2.1, 0.9, 3, 3.4, 0, 0, TAU);
  g.ellipse(0, 3.6, 3.5, 2.8, 0, 0, TAU);
  g.fill();
  g.strokeStyle = C.skin;
  g.lineWidth = 0.7;
  g.stroke();
  g.strokeStyle = 'rgba(20,15,11,.55)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(-4.4, -1);
  g.quadraticCurveTo(-2.2, -2.6, 0, -1.5);
  g.quadraticCurveTo(2.2, -2.6, 4.4, -1);
  g.stroke();
  eye(g, -2.1, 0.5, blink);
  eye(g, 2.1, 0.5, blink);
  ell(g, 'rgba(255,240,220,.22)', 0, 3.6, 1.9, 1.1);
  ell(g, INK, -0.6, 3.3, 0.38, 0.3);
  ell(g, INK, 0.6, 3.3, 0.38, 0.3);
  g.strokeStyle = 'rgba(20,15,11,.55)';
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(-1.4, 5.1);
  g.quadraticCurveTo(0, 5.6, 1.4, 5.1);
  g.stroke();
  g.restore();
}
// Side on, facing +x: the ear behind, the skull and jaw, the bare face with its muzzle out in front, the brow over one eye.
function headSide(g, C, x, y, tilt, blink) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  blob(g, C.fur, [() => g.ellipse(-2.6, 0.8, 2.3, 2.8, 0, 0, TAU)], 1.1);
  ell(g, C.skin, -2.6, 1, 1.3, 1.8);
  const skull = [() => g.ellipse(0, 0, 6.4, 6.2, 0, 0, TAU), () => g.ellipse(3, 2.6, 4.2, 3.6, 0, 0, TAU)];
  blob(g, C.fur, skull, 1.6);
  crown(g, C, skull);
  blob(g, C.face, [() => g.ellipse(6.4, 3.2, 2.9, 2.3, 0.15, 0, TAU)], 0.8);
  g.fillStyle = C.face;
  g.beginPath();
  g.ellipse(3.6, 1.2, 3.2, 3.8, 0.1, 0, TAU);
  g.fill();
  ell(g, 'rgba(255,240,220,.22)', 6.8, 2.6, 1.6, 0.9, 0.15);
  g.strokeStyle = 'rgba(20,15,11,.55)';
  g.lineWidth = 0.9;
  g.beginPath();
  g.moveTo(2.2, -1.6);
  g.quadraticCurveTo(4.6, -3, 6.6, -1.4);
  g.stroke();
  eye(g, 4.8, 0, blink);
  ell(g, INK, 8.6, 2.5, 0.42, 0.35);
  g.lineWidth = 0.7;
  g.beginPath();
  g.moveTo(8.4, 4.4);
  g.lineTo(6, 4.8);
  g.stroke();
  g.restore();
}
// A paw's place in a walk: phase u, stance share st, stride A, lift: [forward offset, lift].
function gait(u, st, A, lift) {
  u = ((u % 1) + 1) % 1;
  if (u < st) return [A - (2 * A * u) / st, 0];
  const v = (u - st) / (1 - st);
  return [-A + 2 * A * (0.5 - 0.5 * Math.cos(v * Math.PI)), Math.sin(v * Math.PI) * lift];
}
const ARM = [9.6, 9.4];
const LEG = [8.6, 8.4];
const WALK_A = 7;
const WALK_ST = 0.62;
export const WALK_FR = 12;
export const CLIMB_FR = 8;
// How far one walk cycle carries it, and one climb cycle lifts it, in world units at size 1: frames by distance, so nothing slides.
export const WALK_STRIDE = ((2 * WALK_A) / WALK_ST) * MK;
export const CLIMB_STRIDE = 16 * MK;
// pose, frame, coat. Origins (in drawn units; times MK on screen): sit/eat/hold/crouch/walk/drop stand on y 0; hang holds the liana at
// (0, -40); feet hold it at (0, 0); climb has the trunk's left side at x 9, the body about y 0.
export const monkeySprite = (pose, fr = 0, c = 0) =>
  sprite(`msmk4${pose}${fr}c${c}`, [-22, -34, 44, 68], (g) => {
    g.scale(MK, MK);
    const C = COATS[c] ?? COATS[0];
    const blink = fr === 9;
    if (pose === 'walk' || pose === 'run') {
      const run = pose === 'run';
      const u = (fr % WALK_FR) / WALK_FR;
      const A = run ? 9 : WALK_A;
      const st = run ? 0.45 : WALK_ST;
      // Lateral sequence: near hind, near fore, far hind, far fore, a quarter apart.
      const hn = gait(u, st, A, 3.4);
      const fn = gait(u + 0.75, st, A, 3);
      const hf = gait(u + 0.5, st, A, 3.4);
      const ff = gait(u + 0.25, st, A, 3);
      // The spine flexes: hips and shoulders rise and fall out of step; the head rides steadier.
      const k = run ? 1.4 : 0.7;
      const hb = Math.cos(u * TAU * 2) * k;
      const sb = Math.cos(u * TAU * 2 + 1.6) * k;
      const H = [-9, -17 + hb];
      const S = [8, -14.5 + sb];
      const hip = (far) => [H[0] + (far ? 1.4 : 0), H[1] + 3];
      const sho = (far) => [S[0] + (far ? 1.4 : 0), S[1] + 3];
      const toe = (p) => (p[1] > 0.6 ? 0.7 : 0);
      limb(g, C, hip(1), [H[0] + hf[0] + 1.4, -hf[1]], ...LEG, -1, true, 4.6, true, toe(hf));
      limb(g, C, sho(1), [S[0] + 1 + ff[0] + 1.4, -ff[1]], ...ARM, 1, true, 4, false, toe(ff));
      const sw = Math.sin(u * TAU * 2 - 1);
      tail(g, C, [H[0] - 3, H[1] - 1, H[0] - 13, H[1] - 12 + sw, H[0] - 6, H[1] - 24, H[0] - 13 + sw * 1.6, H[1] - 29]);
      torso(g, C, H, S, 8.2, [0, 4.4]);
      limb(g, C, hip(0), [H[0] + hn[0], -hn[1]], ...LEG, -1, false, 4.6, true, toe(hn));
      limb(g, C, sho(0), [S[0] + 1 + fn[0], -fn[1]], ...ARM, 1, false, 4, false, toe(fn));
      headSide(g, C, S[0] + 7, S[1] - 7 - sb * 0.6, -0.05 + Math.sin(u * TAU * 2) * 0.03, blink);
      return;
    }
    if (pose === 'climb') {
      // Up a trunk whose left side is at x 9: a diagonal pair at a time (far hand with near foot), the reaching hand and foot coming
      // off the bark on the way up, the body hitching up on each pull and swaying a little, the head looking up.
      const u = (fr % CLIMB_FR) / CLIMB_FR;
      const sw = Math.sin(u * TAU);
      const cw = Math.cos(u * TAU);
      const lift = Math.cos(u * TAU * 2) * 1.3;
      const sway = sw * 0.7;
      const H = [1 + sway, 6 + lift];
      const S = [3 + sway * 0.5, -14 + lift];
      const bark = -1.2;
      tail(g, C, [H[0] - 3, H[1] + 2, H[0] - 10, H[1] + 14, H[0] - 2 + sway * 2, H[1] + 24, H[0] - 8 + sway * 3, H[1] + 32]);
      limb(g, C, [S[0], S[1] + 2], [9.5 - 1.8 * Math.max(0, cw), -29 - sw * 7], ...ARM, 1, true, 4, false, bark);
      limb(g, C, [H[0], H[1] + 1], [9 - 1.4 * Math.max(0, -cw), 15 + sw * 5], ...LEG, 1, true, 4.6, true, bark);
      torso(g, C, H, S, 7.8, [3.6, 0]);
      limb(g, C, [H[0] + 1, H[1] + 1], [9.5 - 1.4 * Math.max(0, cw), 12 - sw * 5], ...LEG, 1, false, 4.6, true, bark);
      headSide(g, C, S[0] + 2, S[1] - 8.5, -0.45 + sw * 0.08, blink);
      limb(g, C, [S[0] + 1, S[1] + 2], [9.5 - 1.8 * Math.max(0, -cw), -27 + sw * 7], ...ARM, 1, false, 4, false, bark);
      return;
    }
    if (pose === 'hang') {
      // From a liana at (0, -40): hands one above the other on it, the body hanging under, the legs together and trailing the swing
      // (fr 0, 1, 2: the swing's way), the tail curling.
      const sw = fr === 9 ? 0 : fr - 1;
      const S = [2, -26];
      const H = [3 - sw * 0.8, -6];
      const grip = -Math.PI / 2;
      tail(g, C, [H[0] - 2, H[1] + 1, H[0] - 10, H[1] + 10, H[0] - 4 - sw * 3, H[1] + 22, H[0] - 11 - sw * 4, H[1] + 24]);
      limb(g, C, [S[0] - 1, S[1] + 1], [0, -33], ...ARM, 1, true, 4, false, grip);
      limb(g, C, [H[0] - 1, H[1] + 2], [3 - sw * 4, 13], ...LEG, -1, true, 4.6, true, 0.3);
      torso(g, C, H, S, 7.6, [3.4, 0]);
      limb(g, C, [H[0], H[1] + 2], [6 - sw * 4, 11.5], ...LEG, -1, false, 4.6, true, 0.3);
      headSide(g, C, S[0] + 6, S[1] - 1.5, -0.3, blink);
      limb(g, C, [S[0] + 1, S[1] + 1], [0, -40], ...ARM, -1, false, 4, false, grip);
      return;
    }
    if (pose === 'feet') {
      // Upside down from a liana at (0, 0): feet and tail round it, the body hanging, the arms loose and close, a slow sway.
      const sw = Math.sin((fr / 4) * TAU) * 2;
      const H = [0, 15];
      const S = [0, 33];
      tail(g, C, [-1, 14, -8, 6, -6, -4, 0, -3]);
      limb(g, C, [-2, 16], [-3, 0], ...LEG, -1, true, 4.6, true, -Math.PI / 2);
      limb(g, C, [-2, 32], [-4 - sw * 0.5, 54], ...ARM, 1, true, 4);
      torso(g, C, H, S, 7.4, [0, 0]);
      limb(g, C, [2, 16], [3, 0], ...LEG, 1, false, 4.6, true, -Math.PI / 2);
      headFront(g, C, 0, 42, blink, true);
      limb(g, C, [2, 32], [5 + sw, 53], ...ARM, -1, false, 4);
      return;
    }
    if (pose === 'crouch') {
      // Bent to the ground, reaching forward with both hands: picking something up.
      const H = [-7, -15];
      const S = [6, -9];
      limb(g, C, [H[0] + 1.4, H[1] + 3], [-7, 0], ...LEG, -1, true, 4.6, true, 0);
      limb(g, C, [S[0] + 1.4, S[1] + 2], [13, 0], ...ARM, 1, true, 4, false, 0);
      tail(g, C, [H[0] - 3, H[1], H[0] - 14, H[1] - 6, H[0] - 10, H[1] - 20, H[0] - 18, H[1] - 22]);
      torso(g, C, H, S, 7.8, [0, 4]);
      limb(g, C, [H[0], H[1] + 3], [-4, 0], ...LEG, -1, false, 4.6, true, 0);
      headSide(g, C, S[0] + 7, S[1] - 3, 0.35, blink);
      limb(g, C, [S[0], S[1] + 2], [16, -1], ...ARM, 1, false, 4, false, 0.2);
      return;
    }
    if (pose === 'drop') {
      // Falling: tucked, knees up under it, hands a little forward and up to catch itself. Nothing flung out.
      const H = [0, -9];
      const S = [2, -26];
      limb(g, C, [H[0] - 1, H[1] + 1], [5, -1], ...LEG, -1, true, 4.6, true, 0.4);
      limb(g, C, [S[0] - 1, S[1] + 2], [9, -36], ...ARM, 1, true, 4);
      tail(g, C, [H[0] - 3, H[1] + 1, H[0] - 12, H[1] - 2, H[0] - 14, H[1] - 14, H[0] - 20, H[1] - 18]);
      torso(g, C, H, S, 7.8, [2, 0]);
      limb(g, C, [H[0], H[1] + 1], [8, 1], ...LEG, -1, false, 4.6, true, 0.4);
      headFront(g, C, 3, -34, blink);
      limb(g, C, [S[0] + 1, S[1] + 2], [12, -34], ...ARM, 1, false, 4);
      return;
    }
    // Sat: sit (fr 1 scratching its head, 2 looking off to the side), eat (fr 1 the hand down), hold (both hands in front, the caller
    // draws what's in them), sat on the ground (`ground`: the tail along it) or on a branch (the tail hanging, its tip curled).
    const ground = pose === 'hold' || pose === 'gsit';
    const H = [-3, -7];
    const S = [1, -24];
    if (ground) tail(g, C, [H[0] - 3, H[1] + 4, H[0] - 14, H[1] + 7, H[0] - 22, H[1] + 4, H[0] - 22, H[1] - 6]);
    else tail(g, C, [H[0] - 3, H[1] + 2, H[0] - 10, H[1] + 14, H[0] - 2, H[1] + 26, H[0] - 8, H[1] + 30]);
    // Knees drawn up high in front, the feet tucked in close under them; the far hand rests on its knee.
    const kf = limb(g, C, [H[0] + 2, H[1]], [5, -0.5], ...LEG, -1, true, 4.6, true, 0);
    limb(g, C, [S[0] + 1, S[1] + 2], pose === 'hold' ? [8, -15] : [kf[0] + 1.5, kf[1] - 1], ...ARM, 1, true, 4);
    torso(g, C, H, S, 8.2, [1.4, 1]);
    const kn = limb(g, C, [H[0] + 3, H[1] + 1], [7, 0], ...LEG, -1, false, 4.6, true, 0);
    const scratch = pose !== 'eat' && pose !== 'hold' && fr === 1;
    const side = (pose === 'sit' || pose === 'gsit') && fr === 2;
    if (side) headSide(g, C, 2, -33, -0.05, false);
    else headFront(g, C, 2, -33, blink);
    let hand;
    if (pose === 'eat') hand = fr === 1 ? [10, -12] : [5, -29];
    else if (pose === 'hold') hand = [10, -14];
    else if (scratch) hand = [-3, -41];
    else hand = [kn[0] + 2, kn[1] - 1];
    limb(g, C, [S[0] + 2, S[1] + 2], hand, ...ARM, scratch ? -1 : 1, false, 4);
    if (pose === 'eat') {
      ell(g, INK, hand[0] + 1, hand[1] - 2, 3.4, 3.2);
      ell(g, '#d3862e', hand[0] + 1, hand[1] - 2, 2.5, 2.3);
      ell(g, '#f0b660', hand[0] + 0.3, hand[1] - 2.8, 0.9, 0.7);
    }
  });
