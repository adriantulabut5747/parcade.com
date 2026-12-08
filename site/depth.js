// 2.5D on a scrolling road (docs/2.5d.md). Adrian, Nov 22: live perspective, the vanishing point follows the camera, so you see each
// floor's top, its front and the end facing the middle of the screen, and the ends turn as you walk past. Ken's Rise's numbers
// (kenrise.js), with VX the screen's middle each frame and VY fixed in the world, so a floor's top is always the same depth.
// Physics untouched: z = 0 is the play line, and a point there is drawn exactly where it is.
export const DZ = 16;
export const FOC = 1000;
export const VY = -300;
// Rooms (Area 2 on, Nov 22): a room's origin is its own (the War Room's floor is 0, the Counting House's 420), so its camera sits as
// high over its floor as the road's sits over its ground (420 - VY): every floor in every room shows the depth Area 1's ground does.
export const OVER = 720;
export const roomVY = (floor) => floor - OVER;
export const sOf = (z) => FOC / (FOC + z);
// In a room, a floor at y has its back edge at y + ROOM_BACK and its near edge at y + ROOM_FRONT (about -11.3 and +11.7).
export const ROOM_BACK = OVER * (sOf(DZ) - 1);
export const ROOM_FRONT = OVER * (sOf(-DZ) - 1);
// Thin pieces (Adrian, Nov 22: "make the vents thinner", overriding "every platform the same"): a duct's floor is DUCT_DZ deep each way,
// its top from y + DUCT_BACK to y + DUCT_FRONT (about -4.3 and +4.3).
export const DUCT_DZ = 6;
export const DUCT_BACK = OVER * (sOf(DUCT_DZ) - 1);
export const DUCT_FRONT = OVER * (sOf(-DUCT_DZ) - 1);
export const pr = (vx, x, y, z, vy = VY) => {
  const s = sOf(z);
  return [vx + (x - vx) * s, vy + (y - vy) * s];
};
// Where height y at depth z is drawn (x left out: for things baked flat across a whole room).
export const yAt = (y, z, vy = VY) => vy + (y - vy) * sOf(z);

// World-space drawing put on the plane at depth z (a front at -DZ, a prop at the back of its floor at about DZ - 5).
export function onPlane(g, vx, z, fn, vy = VY) {
  const s = sOf(z);
  g.save();
  g.translate(vx * (1 - s), vy * (1 - s));
  g.scale(s, s);
  fn();
  g.restore();
}

// A top, baked flat as seen from straight above: a sprite with box [x, 0, w, 2 * dz], row 0 the back edge (z = dz), the last row the
// front (z = -dz). Laid in `n` strips back to front, each scaled for its depth.
export function drawTop(g, vx, c, y, n = 8, vy = VY) {
  const [bx, , bw, bh] = c.box;
  const dz = bh / 2;
  const k = c.height / bh;
  for (let j = 0; j < n; j++) {
    const t0 = (j * bh) / n;
    const t1 = ((j + 1) * bh) / n;
    const s = sOf(dz - (t0 + t1) / 2);
    const y0 = vy + (y - vy) * sOf(dz - t0);
    const y1 = vy + (y - vy) * sOf(dz - t1);
    // The next strip covers the half pixel of overlap, so no seam shows.
    g.drawImage(c, 0, t0 * k, c.width, (t1 - t0) * k, vx + (bx - vx) * s, y0, bw * s, y1 - y0 + (j < n - 1 ? 0.5 : 0));
  }
}

// The faces of a block the camera sees: `pts` is its outline at z = 0 (world units, either winding) pushed from -dz to dz. Faces that
// look up (a floor's top, drawn by `drawTop`) and faces turned away are left out. Each: `q` the four screen corners (front a, front b,
// back b, back a), `n` the outward normal, `a` and `b` the edge's ends. Farthest first.
export function sides(vx, pts, dz = DZ, vy = VY) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    area += x0 * y1 - x1 * y0;
  }
  const sg = Math.sign(area);
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const n = [(sg * dy) / len, (-sg * dx) / len];
    if (n[1] < -0.9) continue;
    if (n[0] * (vx - a[0]) + n[1] * (vy - a[1]) <= 0) continue;
    out.push({ q: [pr(vx, a[0], a[1], -dz, vy), pr(vx, b[0], b[1], -dz, vy), pr(vx, b[0], b[1], dz, vy), pr(vx, a[0], a[1], dz, vy)], n, a, b, d: Math.abs((a[0] + b[0]) / 2 - vx) });
  }
  return out.sort((u, v) => v.d - u.d);
}
// A face from `sides`, filled flat (no gradient: drawn every frame), its edge stroked so neighbours leave no seam.
export function quad(g, q, c) {
  g.fillStyle = c;
  g.strokeStyle = c;
  g.lineWidth = 0.8;
  g.beginPath();
  g.moveTo(q[0][0], q[0][1]);
  for (let i = 1; i < 4; i++) g.lineTo(q[i][0], q[i][1]);
  g.closePath();
  g.fill();
  g.stroke();
}
