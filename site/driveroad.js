// Area 18's Drive Room as a road (Dec 8; campaign.js DRIVE_ROAD, rules driverun.js): the chute film's room (driveroom.js) and what's left
// of its chute (ductrun.js), DY lower, its machines on the room's own clock (camp `dk`, its steps). Dec 8, later, "The Crane": the crane,
// its hook and what hangs on it, the crate, the two pendants; you at a pendant. The light, the yellow arrow (the next thing
// to do: a pendant, the crate hanging in a gap, the loading door), the hall's lens.
import { STEPS_PER_SEC } from './sim.js';
import { play, setBeds } from './audio.js';
import { glow, yellowArrow } from './paint.js';
import { benchLens, drawGrindBack, drawGrindFront, grindKo } from './workbench.js';
import { hero as sniperFig } from './climb.js';
import { BELTS, CRANE, CYL, DECK, DECK_X, EXIT, FLY, FLY_T, GAP_SHRED, GEARS, G_T, LAND, LEVERS, LOAD, MOUTH, PENDANTS, PLAT_A, PLAT_B, ROOM, SORT_X, TORN } from './drivemap.js';
import { drawHangar, hangArrow, lightHangar } from './hangart.js';
import { drawSort, earOf, lightSort } from './sortart.js';
export { squishAt } from './sortart.js';
import { DY, CABLES, bakeDrive, drawCable, drawCasting, drawCrane, drawDriveBack, drawDriveFront, drawPendant, lightDrive } from './driveroom.js';
import { CBOX, bakeChute } from './ductrun.js';

const STEP = 1000 / STEPS_PER_SEC;
let chute = null;
// The last two steps' crane, so it's drawn where it's heading (as client.js draws you).
let cur = null;
let prev = null;
// The room's clock in this frame: its last step and how far into the next the picture is (u, 0-1).
const clockOf = (camp, u) => ((camp?.dk ?? 0) + Math.min(1, Math.max(0, u))) * STEP;
const ahead = (a, b, u) => (b === undefined ? a : a + (a - b) * Math.min(1, Math.max(0, u)));
// Your hands at the pendant (facing it), from your feet; where the pendant hangs when nobody holds it.
const PEND_HANDS = [[9, -28], [11, -26]];
const PEND_UP = 48;

// A new step from the room: keep the last one; a clank when the hook takes or sets down a casting (the chain as it takes, the crate's
// knock as it's set down), the pendant's beeps as you take it and let go.
function track(camp) {
  if (!camp?.kr || cur?.dk === camp.dk) return;
  if (cur && cur.kr[5] !== camp.kr[5]) (play('clank'), play(camp.kr[5] < 0 ? 'boxdrop' : 'chain'));
  if (cur && cur.kr[2] !== camp.kr[2]) play(camp.kr[2] ? 'pendon' : 'pendoff');
  prev = cur?.dk === camp.dk - 1 ? cur : null;
  cur = { dk: camp.dk, kr: camp.kr, kl: camp.kl };
}

// What the room sounds like this frame (Dec 9, Adrian: "subtle ones ... rotating ones, piston movings, beepings"; mine, unheard). Beds:
// the hall's hum, nearer the flywheel louder; the crane's motor while it travels, the hoist while the hook goes up or down; the belts by
// the nearest. On the room's clock: the cylinder's exhaust at each end of its stroke, the flywheel's turn, gear 1's teeth meshing, the
// crane's warning beep while it travels. now: the room's clock (ms).
let heardAt = -1;
const crossed = (a, b, per, off = 0) => Math.floor((b - off) / per) !== Math.floor((a - off) / per);
function listen(seen, now) {
  const { mx, far, at } = earOf(seen);
  const k = cur?.kr;
  const pk = prev?.kr;
  const travel = !!(k && pk && k[0] !== pk[0]);
  const hoist = !!(k && pk && k[1] !== pk[1]);
  const belt = Math.max(0, ...BELTS.map(([x0, x1, y]) => far(Math.min(x1, Math.max(x0, mx)), y)));
  // Dec 9: past the torn wall the machines fall away (his pick for the Hangar: silence), the night's draft through its mouth comes up.
  const hall = Math.max(0, Math.min(1, (mx - TORN.x + 200) / 600));
  setBeds({
    works: (0.6 + 0.4 * far(FLY.x, FLY.y + DY)) * (1 - 0.85 * hall),
    draft: hall * (0.4 + 0.6 * Math.max(0, Math.min(1, (mx - MOUTH + 900) / 900))),
    crane: travel ? 0.3 + 0.7 * far(k[0], CRANE.rail) : 0,
    hoist: hoist ? 0.3 + 0.7 * far(k[0], k[1]) : 0,
    belt,
  });
  const was = heardAt;
  heardAt = now;
  if (was < 0 || now <= was || now - was > 500) return;
  if (crossed(was, now, FLY_T / 2, FLY_T / 4)) at('chuff', CYL.x, CYL.top + DY, 0.8);
  if (crossed(was, now, FLY_T)) at('whoom', FLY.x, FLY.y + DY);
  if (crossed(was, now, G_T / GEARS[0][3])) at('cog', GEARS[1][0], GEARS[1][1] + DY, 0.7);
  if (travel && crossed(was, now, 900)) at('beep', k[0], CRANE.rail, 0.9);
}

// Behind everyone. seen: the world the camera sees; q: the sharpness; u: how far into the next step; you: [x, y] where you're drawn,
// f your facing.
export function drawDriveRoad(g, seen, camp, q, u, you, f) {
  const now = clockOf(camp, u);
  track(camp);
  listen(seen, now);
  g.fillStyle = '#020203';
  g.fillRect(seen.l - 10, seen.t - 10, seen.w + 20, seen.h + 20);
  bakeDrive(q);
  if (chute?.px !== q) chute = bakeChute(q);
  g.save();
  g.translate(0, DY);
  drawDriveBack(g, now, q, { l: seen.l, r: seen.l + seen.w, t: seen.t - DY, b: seen.t + seen.h - DY });
  drawDriveFront(g);
  g.drawImage(chute.c, CBOX[0], CBOX[1], CBOX[2], CBOX[3]);
  // The film's ducked cable hangs in front of the chute.
  drawCable(g, CABLES[2], now);
  g.restore();
  // Past the far wall, the Sorting Line (Dec 8).
  drawSort(g, seen, camp, q, u, you);
  // Past its torn end wall, the Hangar (Dec 9).
  drawHangar(g, seen, camp, q, now);
  if (!cur) return;
  const k = cur.kr;
  const pk = prev?.kr;
  const cx = ahead(k[0], pk?.[0], u);
  const hy = ahead(k[1], pk?.[1], u);
  g.save();
  // Over either pit, what hangs low goes down behind its curb.
  const lip = DECK + 26 + DY;
  g.beginPath();
  g.rect(-1e4, -1e4, 4e4, 1e4 + lip);
  g.rect(-1e4, lip, 1e4 + ROOM[0], 1e4);
  g.rect(DECK_X[0], lip, PLAT_A.x1 - DECK_X[0], 1e4);
  g.rect(EXIT.x0, lip, 1e4, 1e4);
  g.clip();
  // Film units from here (road y - DY): the art's functions take them.
  g.translate(0, DY);
  cur.kl.forEach(([x, b], i) => {
    const p = prev?.kl?.[i];
    if (i !== k[5]) drawCasting(g, ahead(x, p?.[0], u), ahead(b, p?.[1], u) - DY);
  });
  const load = k[5] >= 0 ? [cx, hy + LOAD.chain + LOAD.h - DY] : null;
  if (load) drawCasting(g, load[0], load[1]);
  drawCrane(g, cx, hy - DY, load);
  // The pendants: each hanging by its platform, or the one you hold in your hands.
  PENDANTS.forEach((p, i) => {
    if (k[2] && k[3] === i && you) drawPendant(g, you[0] + f * PEND_HANDS[1][0], you[1] + PEND_HANDS[1][1] + 4 - DY, p.x);
    else drawPendant(g, p.x, p.y - PEND_UP - DY, p.x);
  });
  g.restore();
}

// You at the pendant, both hands on its box; o carries your facing (client.js).
export function drawYou(g, o, x, y, now) {
  sniperFig(g, x, y, { f: o.f, run: false, reach: PEND_HANDS }, now);
}

// Over everyone: the room's light, the arrow, the hall's lens. you: [x, y] where you're drawn.
export function drawDriveOver(g, eye, camp, u, now, you) {
  const t = clockOf(camp, u);
  g.save();
  g.translate(0, DY);
  lightDrive(g, t, { l: eye.l, r: eye.l + eye.w });
  g.restore();
  lightSort(g, eye, t);
  lightHangar(g, eye, now);
  // The arrow, none while you work the crane: before platform B, the crate once it hangs in the first gap, else pendant A; from B on, the
  // crate once it hangs in the last gap, else pendant B; on the exit ledge, the opening in the far wall.
  const k = camp?.kr;
  const c = camp?.kl?.[0];
  // Dec 8, later (Adrian: "a light on my hook so I can see"): the hook's lamp lights round it and down on what's under it.
  if (k && cur) {
    const hx = ahead(k[0], prev?.kr?.[0], u);
    const hy = ahead(k[1], prev?.kr?.[1], u);
    g.globalCompositeOperation = 'lighter';
    glow(g, '255,214,160', hx, hy + 6, 120, 0.22, 110);
    glow(g, '255,206,150', hx, hy + 150, 150, 0.12, 170);
    g.globalCompositeOperation = 'source-over';
  }
  if (k && !k[2] && c && you) {
    const hangs = (a, b) => k[5] === 0 && c[0] > a && c[0] < b;
    const crate = [c[0], c[1] - LOAD.h - 30];
    const pend = (i) => [PENDANTS[i].x, PENDANTS[i].y - PEND_UP - 40];
    // In the Sorting Line (Dec 8): on belt 1, the lever; on landing 1 the lever until it's thrown; then landing 2 (Dec 8, later: no second
    // lever); on the bottom row, the torn wall (Dec 9; was the hatch).
    const lever = [LEVERS[0][0], LEVERS[0][1] - 80];
    const dl = camp.dl ?? [0];
    // Dec 9: on the bottom row, the torn wall; in the Hangar, its way (hangart.js).
    const sortNext =
      you[0] > TORN.x ? hangArrow(you) : you[1] > LAND[0].y + 40 ? [TORN.x + 30, TORN.head - 30] : you[1] > LAND[0].y - 20 ? (!dl[0] && you[0] > LAND[0].x0 - 10 ? lever : [LAND[1].x0 + 50, LAND[1].y - 70]) : lever;
    const next =
      you[0] >= EXIT.x1 ? sortNext : you[0] >= EXIT.x0 ? [EXIT.x1 + 60, EXIT.y - 70] : you[0] >= PLAT_B.x0 ? (hangs(PLAT_B.x1, EXIT.x0) ? crate : pend(1)) : hangs(PLAT_A.x1, PLAT_B.x0) ? crate : pend(0);
    // Dec 8 (Adrian): pendant B shows its arrow from the start too; once you stand on B the arrow above takes over.
    const marks = you[0] < PLAT_B.x0 ? [next, pend(1)] : [next];
    marks.forEach(([ax, ay]) => {
      g.save();
      g.translate(ax, ay);
      g.scale(1.5, 1.5);
      yellowArrow(g, 0, 0, now);
      g.restore();
    });
  }
  benchLens(g, eye, now);
}

// ---------- The grinder bed (Dec 8, Adrian: Area 17's machines under every drop here, and its take: the body torn and thrown up, the
// blood, before you're back at the flag) ----------
// Area 17's bed (workbench.js, -520 to 1800 in its own units) drawn three times, each moved (dx, dy) and cut to the drops it lies under:
// the gear pit, the gap before platform A and the right pit as far as 2550; the rest of the right pit; under the Sorting Line, lower,
// under belt 3. `tag` keeps each copy's takes its own.
const BEDS = [
  { tag: 'a', dx: 750, dy: 0, spans: [[ROOM[0], DECK_X[0]], [DECK_X[1], PLAT_A.x0], [PLAT_A.x1, 2550]] },
  { tag: 'b', dx: 3070, dy: 0, spans: [[2550, EXIT.x0]] },
  // Dec 9 (Adrian: "this should be a grinder death too, make it look like a grinder"): under belt 2's gap, its three rollers in the gap,
  // its guard at the gap's catch line (sortrun.js GAP_SHRED). `ys`: only falls this high are its take.
  // Dec 9 (Adrian: the Sorting Line "boring"; the guards read as flat black slabs there): `cut` [top, bottom] in the bed's own units:
  // the machines and the guard drawn only that high, so these show the rollers and the guard's lip, the hall's pit glow under them.
  { tag: 'd', dx: (GAP_SHRED.x0 + GAP_SHRED.x1) / 2 - 1060, dy: GAP_SHRED.y - 512, spans: [[GAP_SHRED.x0 - 12, GAP_SHRED.x1 + 12]], ys: [0, GAP_SHRED.y + 100], cut: [380, 548] },
  // Under belt 3 only at the crates' gap, the one place you or a crate goes down (Dec 9; across the whole hall it was a ruled band).
  { tag: 'c', dx: 3850, dy: 280, spans: [[BELTS[3][0] - 70, BELTS[3][0] + 26]], cut: [380, 532] },
];
export function drawBeds(g, view, now, front) {
  const l = view.l;
  const r = view.l + view.w;
  for (const b of BEDS) {
    const seen = b.spans.filter(([a, c]) => c > l && a < r);
    if (!seen.length) continue;
    g.save();
    g.beginPath();
    for (const [a, c] of seen) g.rect(a, -1e4, c - a, 2e4);
    g.clip();
    g.translate(b.dx, b.dy);
    const v = { l: l - b.dx, t: view.t - b.dy, w: view.w, h: view.h };
    if (front) drawGrindFront(g, v, now, b.tag, b.cut);
    else {
      if (b.cut) {
        g.beginPath();
        g.rect(-1e4, b.cut[0], 4e4, b.cut[1] - b.cut[0]);
        g.clip();
      }
      drawGrindBack(g, v, now);
    }
    g.restore();
  }
}
// A fall into it (campaign.js's 'grind', sent as you go under the guard): the take in the copy under you.
export function grindAt(f, now, col) {
  const b = BEDS.find((d) => d.spans.some(([a, c]) => f.x >= a - 40 && f.x <= c + 40) && (!d.ys || (f.y >= d.ys[0] && f.y <= d.ys[1]))) ?? BEDS[0];
  grindKo({ x: f.x - b.dx, y: f.y - b.dy }, now, col, b.tag);
}

