// Loose parts on springs for the heroes redrawn Dec 12 (Santa, VI, Rime), the same physics as Mae's and Harry's, shared. Per player: a set of
// pendulums (a hat's tip, a sack, hair, a braid; each link pulled toward the one above it, so a swing runs down a chain) and a set of damped
// springs (a coat's hem). Harry's lesson (Dec 10): read the body's own point, never the hip, and smooth speed and its change over ~60 ms, so
// a room step or a pose change is never a jolt. Numbers per part are each hero's.
const GRAV = 900;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// PEND: [length, air drag, damping, limit, pull toward the link above]. SPR: [stiffness, damping, rest(vx, vy, ax, ay, f), lo, hi].
// Returns sway(o): the state, with th (each pendulum's angle off the world's down, + toward +x) and s (each spring's value).
export function swayer(PEND, SPR = []) {
  const M = new Map();
  return (o) => {
    const id = o.id ?? -1;
    const t = o.t ?? 0;
    const f = o.f || 1;
    const x = o.x ?? 0;
    const y = o.y ?? 0;
    let S = M.get(id);
    const dt0 = S ? (t - S.t) / 1000 : 0;
    // New, or back after a gap or a respawn: start at rest.
    if (!S || dt0 < 0 || dt0 > 0.5 || Math.hypot(x - S.x, y - S.y) > 120) {
      S = { t, x, y, vx: 0, vy: 0, ax: 0, ay: 0, f, th: PEND.map(() => 0), w: PEND.map(() => 0), s: SPR.map((p) => p[2](0, 0, 0, 0, f)), sv: SPR.map(() => 0) };
      M.set(id, S);
      if (M.size > 32) M.delete(M.keys().next().value);
      return S;
    }
    if (dt0 === 0) return S;
    const dt = Math.min(dt0, 0.05);
    const k = 1 - Math.exp(-dt0 / 0.06);
    const vx = S.vx + ((x - S.x) / dt0 - S.vx) * k;
    const vy = S.vy + ((y - S.y) / dt0 - S.vy) * k;
    const ax = S.ax + (clamp((vx - S.vx) / dt0, -3000, 3000) - S.ax) * k;
    const ay = S.ay + (clamp((vy - S.vy) / dt0, -3000, 3000) - S.ay) * k;
    Object.assign(S, { t, x, y, vx, vy, ax, ay, f });
    // Hung things are only ever pulled down from their root, a little even in free fall: they never stand up on it.
    const gy = Math.max(GRAV * 0.35, GRAV - ay);
    const rest = SPR.map((p) => p[2](vx, vy, ax, ay, f));
    const n = Math.ceil(dt / (1 / 240));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < SPR.length; j++) {
        S.sv[j] += (SPR[j][0] * (rest[j] - S.s[j]) - SPR[j][1] * S.sv[j]) * h;
        S.s[j] += S.sv[j] * h;
      }
      for (let j = 0; j < PEND.length; j++) {
        const [len, drag, damp, lim, pull] = PEND[j];
        const th = S.th[j];
        S.w[j] += ((-gy * Math.sin(th) - (ax + drag * vx) * Math.cos(th)) / len - damp * S.w[j] + (pull ? pull * (S.th[j - 1] - th) : 0)) * h;
        S.th[j] = th + S.w[j] * h;
        // A soft stop at the limit, so a hard turn never throws a part over its root.
        if (Math.abs(S.th[j]) > lim) {
          S.th[j] = Math.sign(S.th[j]) * lim;
          if (S.w[j] * S.th[j] > 0) S.w[j] *= -0.2;
        }
      }
    }
    for (let j = 0; j < SPR.length; j++) S.s[j] = clamp(S.s[j], SPR[j][3], SPR[j][4]);
    return S;
  };
}

// The world's down turned by th, carried into the canvas's frame (mirrored, flipped or rolled): a unit vector.
export function downIn(g, th) {
  const m = g.getTransform();
  const det = m.a * m.d - m.b * m.c || 1;
  const wx = Math.sin(th);
  const wy = Math.cos(th);
  const lx = (m.d * wx - m.c * wy) / det;
  const ly = (-m.b * wx + m.a * wy) / det;
  const l = Math.hypot(lx, ly) || 1;
  return [lx / l, ly / l];
}
// A direction bent toward d2 by k (0-1), normalised: hair and braids have some spring of their own.
export function bend(d, d2, k) {
  const x = d[0] + (d2[0] - d[0]) * k;
  const y = d[1] + (d2[1] - d[1]) * k;
  const l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
}
// A chain's joints from its root, one direction and length per link.
export function chain(root, dirs, lens) {
  const pts = [root];
  let p = root;
  dirs.forEach((d, i) => {
    p = [p[0] + d[0] * lens[i], p[1] + d[1] * lens[i]];
    pts.push(p);
  });
  return pts;
}
