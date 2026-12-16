// Area 1's climb (Adrian, Nov 16): at the back of the hotel, where nobody watches, the Sniper fires a grapnel up to the roof, climbs the
// wall on the rope, and the roof is yours to walk: J sets three charges on the War Room's glass, get clear, J blows it; then The Boss hears
// it (vault.js). Adrian's: the rope climb, special forces, a launcher (picked over throwing), "like a real action movie"; Nov 16, second
// pass: the climb in bounds (jump, then pull the rope); fourth pass: at the window, a story: William, Greg and the Illusionist waiting at
// the far end of the room, his men kicking the door in, a montage, the men shouting, the Illusionist's telekinesis, the last man flung
// through the window past you and down to the yard; the hands on the roof first and then the pull up, the roof playable and dressed as "the working roof" (factory.js), J
// for the charges (he walks there first, no cuts), then stand back, J only to detonate, the big blast kept. Mine, unconfirmed: every shot,
// timing, pose, sound, every move in the fight, the roof's numbers.
//
// The Climb (createClimb), ~31 s, then the roof:
//  A  Walk-in, low and wide: he comes out of the trees to the corner. Tilt up all five storeys to the parapet and the moon.
//  B  Insert, his thigh: the launcher out of its holster, the safety, the grapnel's three tines snapping open.
//  C  Still close-up: his eyes on the roof, his breath.
//  D  Medium: he brings it up and fires.
//  E  From the parapet looking down the wall: the hook comes up into frame, over, clanks on the roof, drags back and bites.
//  F  Insert: the tines on the coping, the line snapping taut.
//  G  Medium: two hard tugs, a boot on the wall.
//  H  The crane up beside him: bound after bound, a kick out from the brick, two pulls in the air, boots back on the wall.
//  I  A breath under the window; the wall fades away on the long corner room (a cutaway, in place). At
//     its far end the Illusionist sits with his cards, William tinkers, Greg hidden behind him: waiting. The clock. The door's kicked
//     in: six men in fedoras, some in dark glasses, the front row on one knee, drum guns up: "Hands up." He doesn't look up. "Light them
//     up!" William's thrown puck unfolds into a shield of light and takes the whole rain of fire. Empty, they fumble their reloads; he
//     looks up; William whistles; Greg goes first, then a montage of whip pans: William's shockwave, the cards, the guns pulled out of
//     their hands, every man thrown back to the door. He stands, lifts them with his mind, slams
//     three into the ceiling and the floor, draws the last across the room ("Wait. Please, wait.") and flings him: through the side
//     window over you, slow through the glass, then down into the yard. The wall comes back; he watches the body in the snow; climbs on.
//  J  Up again; the camera rises past him over the coping: his gloves land on the stone first, then he presses up, a knee, over.
//  K  He rises on the deck; the bars slide away and the camera eases into the one you play with.
// The roof: walk and jump (the game's run and jumps); J anywhere: he walks to the glass, kneels, three charges, a beep each; then a tip
// to get clear; past FAR the controls lock, the detonator comes up, J only. Then:
//  N  The click, the charges beeping faster, he stands his ground; the boom, his forearm over his face: a hit-stop, slow motion,
//     the fireball, glass and bars and burning pieces in the air, a ring of snow across the deck, his shadow thrown long; in on the fire
//     as one shard of the glass tumbles at the lens and flares white (the dinner opens on the wine glass's glint in the same spot).
// The Way Down (createRopeIn) is no longer played (the hotel's War Room film starts on the glass going).
// Painted in road units on a 960 x 540 frame scaled to cover the screen (like drop.js); the wall baked once while it's black (again, under
// the blast's white, without the glass); the rest live. Only the `now` it's given (cineNow); K asks to skip (client.js). No canvas filter
// or shadowBlur; no gradient made per frame.
import { ffRate, ringPrompt, missCard } from './paint.js';
import { audioReady, play, playAt, deafen, setMusicRate, setSong } from './audio.js';
import { drawBars } from './entrance.js';
import { drawGun, stamp } from './heroes.js';
import { KEY, DID, PISTOL } from './sim.js';
import { O, INK, STATES, SNIPER_C, backpack, slungRifle, sniperBody, stand, hand, inked, angOf, walkPose } from './sniper.js';
import { DROP_ROAD } from './campaign.js';
import * as Snow from './snow.js';
import * as F from './factory.js';
import { prompt, light, subtitle, readMs, gameYou } from './film.js';
import { ROOM_F, drawArmchair } from './hotel.js';
import { mafiaBody, seatedPose, drawFedora } from './boss.js';
import { drawHound, GREG_SIZE } from './fx.js';
import { euanBody } from './euan.js';
import { williamBody } from './william.js';
import * as D from './depth.js';
import { drawFireball, drawShock, drawBlastLight, blastLit, drawThrownShadow, drawDebris, drawEmbers, drawHoleFire, drawShard, drawGlint, GLINT_AT } from './roofblast.js';
const EMPTY = typeof location !== 'undefined' && new URLSearchParams(location.search).has('empty');

const DW = 960;
const DH = 540;
const TAU = Math.PI * 2;
const ease = (u) => u * u * (3 - 2 * u);
const easeOut = (u) => 1 - (1 - u) ** 3;
const easeIn = (u) => u * u * u;
const clamp01 = (u) => Math.max(0, Math.min(1, u));
const mix = (a, b, u) => a + (b - a) * u;
const span = (t, a, b) => clamp01((t - a) / (b - a));
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u));
const lerpP = (a, b, u) => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
const PHONE = !!document.documentElement?.classList.contains('touch');
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
};
function line(g, color, w, list) {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(list[0][0], list[0][1]);
  for (let i = 1; i < list.length; i++) g.lineTo(list[i][0], list[i][1]);
  g.stroke();
}
function oval(g, color, x, y, rx, ry, a = 0) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, TAU);
  g.fill();
}
function ink(g, fill, draw, w = 1.2) {
  g.beginPath();
  draw();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = w;
  g.lineJoin = 'round';
  g.stroke();
}
const glow = F.glow;
function addGlow(g, rgb, x, y, r, a, ry = r) {
  g.globalCompositeOperation = 'lighter';
  glow(g, rgb, x, y, r, a, ry);
  g.globalCompositeOperation = 'source-over';
}

// ---------- The place, in road units (the road's own: the corner at its `wall`, the ground its `yard`) ----------
const X0 = DROP_ROAD.snow.wall;
const G = DROP_ROAD.snow.yard;
const PAR = G + F.PARAPET;
const ONY = G + F.ON;
const DECK = PAR - 5;
const HATCH = { x0: X0 + F.HOLE.x, x1: X0 + F.HOLE.x + F.HOLE.w, y: ONY + 6 };
const HATCH_C = [(HATCH.x0 + HATCH.x1) / 2, HATCH.y - 18];
const TANK_X = X0 + F.TANK.x;
const TANK_LEG = TANK_X + 6;
const HOOK_AT = [X0 + 12, PAR - 3];
const WIN = (() => {
  const w = F.winAt(F.LIT.storey, F.LIT.bay);
  return { x: X0 + w.x, y: G + w.y, w: w.w, h: w.h };
})();
const STAND_X = X0 - 26;
// Kneeling at the hatch: where he kneels and where his hand puts each charge (body units).
const KNEEL_X = X0 + F.HOLE.x - 2;
const CHARGE_SPOTS = [[17, -11], [26, -15], [10, -15]];
const WALL_X = X0 - 1;

// ---------- The timeline (ms). One table; a taken name throws (docs/cutscenes.md) ----------
const T = {};
const at = (k, v) => {
  if (k in T) throw new Error(`climb.js: ${k} is taken`);
  T[k] = v;
  return v;
};
// Nov 27, later (Adrian: the opening was boring; an assassin's way in, a faster and professional hook; his pick of three, "Snuff the
// light"): low and quick out of the road to the corner; the pistol up, one suppressed round, the lamp over the back door goes and the
// corner with it; the launcher from the hip without a stop; one clack on the coping; a tug; on the rope. No close-ups. Mine: every beat.
at('WALK', 0);
at('STOP', 1300);
at('SNUFF_UP', 1350);
at('SNUFF', 1750);
at('DRAW', 2250);
at('FIRE', 2550);
at('HOOK', 2600);
at('BITE', 3150);
at('TAUT', 3300);
at('TUG', 3450);
at('ONWALL', 3770);
at('CLIMB', 4300);
// Up the wall in bounds (Adrian, Nov 16: "jumping then pulling the rope", smooth and cool): a kick off the brick, two pulls hand over
// hand while he's out from the wall, boots back on it. BOUND ms and about BOUND_UP units a bound. Mine.
// Nov 17 (Adrian: the climb looked unrealistic, smooth it): the hand that holds stays put on the rope while he rises past it, the other
// reaches up over it; he never stops dead between bounds, he swings out and back on the rope like a weight on it; a little slower.
const BOUND = 600;
const BOUND_UP = 44;
// Where a hand takes the rope (high, over his head) and where it's let go (low, at his chest), body units.
const GRIP_HI = [9.6, -46];
const GRIP_LO = [9.4, -26];
// Where he stops on the wall: his head just under the sill of the corner room's side window (the fight below).
const STOP_Y = G - 300;
// Where his boots are on the wall when he reaches for the coping (so a hand lands on it within an arm).
const TOP_Y = PAR + 32;
const stretch = (y0, y1) => ({ y0, y1, n: Math.max(1, Math.round((y0 - y1) / BOUND_UP)) });
const S1 = stretch(G - 10, STOP_Y);
const S2 = stretch(STOP_Y, TOP_Y);
// The dodge (Nov 27, later, Adrian): the last man comes out of the window at you in slow motion and Dash (Shift; the dash button on a
// phone) gets you out of his way for DODGE_MS; miss it and he takes you a storey down the rope (DROP) and you climb it back, Space a bound.
const DODGE_MS = 2500;
const DROP = F.STOREY;
const S3 = stretch(STOP_Y + DROP, STOP_Y);
// The lamp over the back door (factory.js LAMP), the one he shoots out, and the pistol's angle to it from where he stands.
const LAMP_W = [X0 + F.LAMP.x, G + F.LAMP.y];
const LAMP_AIM = Math.atan2(LAMP_W[1] + 4 - (G - 29), LAMP_W[0] - X0 + 26);
// The launcher's muzzle when he fires from the hip.
const MUZ = [X0 - 26 + 14, G - 31];
at('PAUSE', T.CLIMB + S1.n * BOUND);
// A shot behind the window above him; he freezes and looks up; the wall fades away on the room (the fight, below: FT, from FIGHT).
at('FIGHT', T.PAUSE + 700);
// After your J on the detonator (ms since it; past BOOM the slow motion stretches the world, not these). Dec 15, second pass (Adrian:
// "too fast, I prefer seeing the roof explode, remove the falling sign"; his picks from my rated list: he walks away, the explosion
// rebuilt with sound and ringing ears; later, his: no walk, he stays down on one knee, no arm up): the click, the charges beeping faster,
// he holds his kneel facing the glass as the camera whips low and wide (WHIP); BOOM, a hit-stop under the flash (STOP, ms after it), slow to SLOW, back to speed by EASE. Third pass (Adrian: the
// flying thing must be one of the blast's own pieces of glass, at the moment it goes, sold by the camera; his pick: the glint match
// cut): from PUSH the camera pushes in on the fire while one shard out of the burst tumbles at the lens; it fills the frame, its edge
// flares (FLARE) and the dinner opens on the wine glass's glint in the same spot (roofblast.js drawShard, drawGlint). Times mine.
const N = { CLICK: 0, BEEPS: [180, 400, 580, 720, 820, 900], WHIP: 380, BOOM: 1000, STOP: 130, SLOW: 1700, EASE: 2400, PUSH: 1500, FLARE: 3400 };
// The walk to the corner, at a walk.
const WALK_FROM = STAND_X - 180;

// ---------- The roof you play on (Adrian, Nov 16) ----------
// Played like an area, not a film (Adrian, Nov 17): the game's run, jump and double jump, dash (Shift), J shoots the pistol; J by the glass
// puts the three charges on it (he walks there first), then get clear: past FAR from the glass, J and only J fires them. No Skip while
// it's yours. Numbers mine; the dash's cooldown is shorter than the game's, there's no HUD to show it.
const RUN_V = 195;
const DASH_D = 110;
const DASH_MS = 170;
const DASH_CD = 1000;
const WALK_V = 92;
const GRAV = 1440;
const JUMP_V = [480, 420];
// Adrian, Nov 16: the detonator comes up close enough that the charges stay in the shot, and he can't run further than that.
const FAR = 250;
// J sets the charges only this close to the glass (on a PC).
const NEAR = 110;
const ROOF_L = X0 + 14;
const ROOF_R = X0 + F.FACADE_W - 14;
// Hidden walls inside the deck's ends, so he can never step past it and fall through (the deck's ends are open: x > a).
const BAR_L = ROOF_L + 12;
const BAR_R = ROOF_R - 12;
const FLOORS = [[ROOF_L, ROOF_R, DECK], ...F.ROOF_TOPS.map(([a, b, top]) => [X0 + a, X0 + b, G + top])];
// Kneeling at the glass from its right side, facing left (the charges' spots mirror).
const KNEEL_R = X0 + F.HOLE.x + F.HOLE.w + 2;
// The coping where his gloves land (near, far).
const C1 = [X0 + 1, PAR - 1];
const C2 = [X0 + 7, PAR - 2];


// ---------- The Sniper in his climbing kit, on the game's own body (sniper.js) ----------
// His campaign look, red scarf: a harness, the launcher in a thigh holster, the rope bag at his hip that empties as the line pays out, a
// coil over his shoulder once he's hauled it up, the chest pouch with three charges, the detonator on its strap.
export const LOOK = { color: '#ff5a4d', warm: false };
const STRAP = '#3a3d44';
let rigNow = null;
function harness(h, P, r, st) {
  const T0 = O.torso;
  h.save();
  h.translate(r.hip[0], r.hip[1]);
  h.rotate(P.lean);
  h.lineCap = 'round';
  for (const [a, b] of [[[1.4, -T0 + 0.6], [3.6, -1]], [[-3.4, -T0 + 0.8], [-4, -1]]]) {
    line(h, INK, 2.5, [a, b]);
    line(h, STRAP, 1.4, [a, b]);
  }
  line(h, INK, 2.6, [[-4.6, -1.2], [6, -1.2]]);
  line(h, STRAP, 1.4, [[-4.6, -1.2], [6, -1.2]]);
  inked(h, '#c9a24a', () => h.arc(5.4, 0.4, 1.4, 0, TAU), 0.6);
  // The chest pouch and its three charges.
  inked(h, '#34363c', () => h.roundRect(0.4, -T0 * 0.6, 6.2, 5.4, 1), 1.1);
  for (let i = 0; i < 3; i++) {
    const x = 1 + i * 1.9;
    if (i < st.pouch) {
      inked(h, '#5a5e66', () => h.rect(x, -T0 * 0.6 - 1.8, 1.5, 2.6), 0.6);
      h.fillStyle = '#e3d18e';
      h.fillRect(x, -T0 * 0.6 - 0.9, 1.5, 0.5);
    }
  }
  if (st.det) {
    inked(h, '#15171a', () => h.roundRect(2.4, -T0 * 0.94, 2.6, 3.2, 0.5), 0.8);
    oval(h, st.led ? '#ff4a30' : '#3a1210', 3.6, -T0 * 0.94 + 1, 0.55, 0.55);
  }
  // The rope bag at the back of his hip, fuller or flatter.
  if (st.bag > 0.02) inked(h, '#3e4249', () => h.roundRect(-8.4, -6, 5 + st.bag * 2, 5 + st.bag * 2.4, 1.6), 1);
  // A coil over the far shoulder, across the chest.
  if (st.coil) {
    h.strokeStyle = INK;
    h.lineWidth = 3;
    h.beginPath();
    h.ellipse(-0.5, -T0 * 0.55, 6.4, 8.4, 0.5, 0, TAU);
    h.stroke();
    h.strokeStyle = '#c8b88a';
    h.lineWidth = 1.6;
    h.stroke();
  }
  h.restore();
  // The leg loops, and the holster on the near thigh with the launcher in it.
  for (const i of [1, 0]) {
    const L = r.legs[i];
    const m = lerpP(r.hips[i], L.j, 0.32);
    h.save();
    h.translate(m[0], m[1]);
    h.rotate(angOf(r.hips[i], L.j));
    inked(h, i ? '#26282d' : STRAP, () => h.rect(-0.8, -2.9, 1.6, 5.8), 0.8);
    if (i === 0 && st.holster) {
      inked(h, '#2c2e33', () => h.roundRect(1, -3, 7.4, 5.2, 1.2), 0.9);
      if (st.launcherIn) inked(h, '#4a4e56', () => h.roundRect(-0.6, -4.2, 3.6, 3, 0.8), 0.8);
    }
    h.restore();
  }
}
function kit(st) {
  return {
    id: 'climb',
    maxK: PHONE ? 10 : 20,
    back: (h, P, r, t, look) => {
      backpack(h, P, r);
      SNIPER_C.back(h, P, r, t, { ...look, slung: false, noBag: true, noGear: true, holster: !st.pistol });
      if (st.slung) slungRifle(h, P, r, t);
      harness(h, P, r, st);
    },
    front: (h, r, shape) => {
      rigNow = r;
      SNIPER_C.front(h, r, st.shape ?? shape);
    },
    head: (h, face, blink, lk, skin) => SNIPER_C.head(h, face, blink, lk, skin),
  };
}

// The launcher in body units, its grip at 0, pointing along +x: an olive tube, pistol grip, a reel, a gas bottle under, the grapnel in its
// muzzle (tines 0 folded to 1 open). gone: fired, only the line's end at the muzzle.
function launcher(g, tines, gone) {
  ink(g, '#26282d', () => g.rect(-1.6, 0, 3.2, 5), 0.7);
  ink(g, '#4a4e56', () => g.roundRect(-3, -3.2, 17, 4.6, 1.4), 0.9);
  g.fillStyle = 'rgba(255,255,255,.14)';
  g.fillRect(-2, -2.8, 15, 0.8);
  ink(g, '#2c3036', () => g.roundRect(2, 1.4, 8, 2.4, 1), 0.7);
  ink(g, '#2c3036', () => g.arc(4, -4.8, 2.6, 0, TAU), 0.8);
  oval(g, '#c8b88a', 4, -4.8, 1.6, 1.6);
  ink(g, '#26282d', () => g.rect(13.6, -3.6, 2.4, 5.4), 0.7);
  if (!gone) grapnel(g, 16, -0.9, 0, tines, 0.55);
  else line(g, '#c8b88a', 0.7, [[16, -0.9], [18, -0.6]]);
}
// The grapnel: a steel shank, a ring at its tail, three tines that swing out from the shank to hooks (open 0-1). In whatever units g has.
function grapnel(g, x, y, a, open, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  g.lineCap = 'round';
  line(g, INK, 3.2, [[-1, 0], [9, 0]]);
  line(g, '#8a8e96', 1.8, [[-1, 0], [9, 0]]);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.arc(-2.2, 0, 1.4, 0, TAU);
  g.stroke();
  for (const k of [-1, 0, 1]) {
    const ang = k * (0.15 + open * 0.95) + (k === 0 ? 0 : 0);
    const len = 6;
    const bx = 9;
    const ex = bx - Math.cos(ang) * len * (0.25 + open * 0.75) + (k === 0 ? 2 * (1 - open) : 0);
    const ey = Math.sin(ang) * len * (0.25 + open * 0.75) * (k === 0 ? 0.4 : 1) - (k === 0 ? open * 3 : 0);
    const tip = [ex - 1.6 * open, ey + (k === 0 ? -1.6 : Math.sign(k) * 1.6) * open];
    for (const [c, w] of [[INK, 2.6], ['#b8bcc4', 1.3]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(bx, 0);
      g.quadraticCurveTo((bx + ex) / 2 + open, (ey) * 0.4, ex, ey);
      g.lineTo(tip[0], tip[1]);
      g.stroke();
    }
  }
  g.lineCap = 'butt';
  g.restore();
}
// A rope through points, ink then tan, with a little twist on it.
function rope(g, pts, w = 1) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [c, lw] of [[INK, 2.4 * w], ['#c8b88a', 1.2 * w]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }
  g.lineCap = 'butt';
}
// A sagging or whipping line from a to b: n points, a sag, a wave of amplitude amp travelling along it.
function lineBetween(a, b, sag, amp = 0, ph = 0, n = 14) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = mix(a[0], b[0], u);
    const y = mix(a[1], b[1], u) + sag * 4 * u * (1 - u);
    const nx = -(b[1] - a[1]);
    const ny = b[0] - a[0];
    const d = Math.hypot(nx, ny) || 1;
    const w = amp * Math.sin(u * 9 + ph) * Math.sin(u * Math.PI);
    out.push([x + (nx / d) * w, y + (ny / d) * w]);
  }
  return out;
}

// ---------- Poses (body units, facing right, feet at 0) ----------
function crouchP(depth = 1) {
  const P = stand();
  P.hy = -O.hipH + 7 * depth;
  P.feet = [{ x: 7, y: 0, ang: 0, st: true }, { x: -7, y: 0, ang: 0.5 * depth, st: true }];
  P.lean = 0.22 * depth;
  P.face = 'focus';
  return P;
}
// From standing (0) down onto one knee (1), smoothly: the hip lowers and the back knee goes down to the deck.
function kneelIn(k) {
  const a = stand();
  const b = kneelP();
  const P = stand();
  P.hy = mix(a.hy, b.hy, k);
  P.feet = a.feet.map((f, i) => ({ ...b.feet[i], x: mix(f.x, b.feet[i].x, k), y: mix(f.y, b.feet[i].y, k), ang: mix(f.ang || 0, b.feet[i].ang, k) }));
  P.lean = mix(a.lean || 0, b.lean, k);
  P.face = 'focus';
  return P;
}
function kneelP() {
  const P = stand();
  P.hy = -10.5;
  P.feet = [{ x: 8, y: 0, ang: 0, st: true }, { x: -9, y: -1.5, ang: 1.25, st: false }];
  P.lean = 0.18;
  P.face = 'focus';
  return P;
}
// On the wall: sat back in the harness, both boots flat on the brick. step 0-1 through a step cycle; which foot is lifting alternates.
function wallP(step, still = false) {
  const P = stand();
  P.hy = -O.hipH;
  const a = still ? 0 : bump(step % 1);
  const which = Math.floor(step) % 2;
  P.feet = [
    { x: 15, y: -15 - (which === 0 ? a * 5 : 0), ang: -1.42, st: false },
    { x: 14.5, y: -8.5 - (which === 1 ? a * 5 : 0), ang: -1.38, st: false },
  ];
  P.lean = -0.06;
  P.face = 'focus';
  return P;
}
// His hands on the line at the foot of the wall, before the first pull: [far, near], the near one high (it holds first).
const START_HANDS = [GRIP_LO, GRIP_HI];
const WALL_A = [14.6, -12];
const WALL_ROT = -0.2;
// A body point (units) to the world, for a man on the wall with his boots at W.
const wallToWorld = (W, b, rot = WALL_ROT) => {
  const dx = b[0] - WALL_A[0];
  const dy = b[1] - WALL_A[1];
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [W[0] + dx * c - dy * s, W[1] + dx * s + dy * c];
};
// And back: a world point to body units for that man.
const worldToWall = (W, p, rot = WALL_ROT) => {
  const dx = p[0] - W[0];
  const dy = p[1] - W[1];
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  return [dx * c + dy * s + WALL_A[0], -dx * s + dy * c + WALL_A[1]];
};

// ---------- The scene ----------
// Shared between both films: the baked wall, the sky, the camera, the hero, the post effects.
function filmKit(view0) {
  let B = null;
  let sig = '';
  let wall = null;
  let sky = null;
  let vignette = null;
  let grain = null;
  let px = 1;
  let glassGone = false;
  return {
    get B() {
      return B;
    },
    get px() {
      return px;
    },
    setup(g, view, q) {
      const s = Math.max(view.w / DW, view.h / DH);
      const ox = view.l + (view.w - DW * s) / 2;
      const oy = view.t + (view.h - DH * s) / 2;
      B = { a: q * s, e: (ox - view.l) * q, f: (oy - view.t) * q, s, view, q };
      const key = `${view.w},${view.h},${q}`;
      if (key !== sig) {
        sig = key;
        wall = null;
        sky = null;
        vignette = null;
        px = Math.min(PHONE ? 1.4 : 2.6, q * s * 2.2);
      }
    },
    // The back wall, baked once, sharp enough for the close shots.
    wall() {
      if (wall) return wall;
      const box = [-30, F.PARAPET - 270, F.FACADE_W + 60, -F.PARAPET + 290];
      const k = Math.min(px, 3900 / box[2]);
      const c = canvas(box[2] * k, box[3] * k);
      const g = c.getContext('2d');
      g.scale(k, k);
      g.translate(-box[0], -box[1]);
      F.paintBack(g, { roof: true, hole: glassGone });
      wall = { c, box };
      return wall;
    },
    // The roof glass blown: baked again without it (one canvas, so no second big bake held in memory).
    unglass() {
      glassGone = true;
      wall = null;
      this.wall();
    },
    sky() {
      if (sky) return sky;
      const w = 1500;
      const h = 900;
      const k = Math.min(px, 1.4);
      const c = canvas(w * k, h * k);
      const g = c.getContext('2d');
      g.scale(k, k);
      Snow.snowBackdrop(g, { w, h, l: 0, t: 0 }, 0, 0, w, h);
      sky = { c, w, h };
      return sky;
    },
    // c: { x, y, z, roll } the world point in the middle of the frame and the frame pixels per unit.
    camera(g, c) {
      const z = c.z;
      g.setTransform(B.a * z, 0, 0, B.a * z, B.e + B.a * (DW / 2 - c.x * z), B.f + B.a * (DH / 2 - c.y * z));
      if (c.roll) {
        g.translate(c.x, c.y);
        g.rotate(c.roll);
        g.translate(-c.x, -c.y);
      }
    },
    frameSpace(g) {
      g.setTransform(B.a, 0, 0, B.a, B.e, B.f);
    },
    world(g) {
      g.setTransform(B.q, 0, 0, B.q, -B.view.l * B.q, -B.view.t * B.q);
    },
    // The visible world, a little wider (for culling).
    seen(c) {
      const hw = DW / 2 / c.z + 80;
      const hh = DH / 2 / c.z + 80;
      return { l: c.x - hw, r: c.x + hw, t: c.y - hh, b: c.y + hh };
    },
    post(g, view, t, opts = {}) {
      const q = B.q;
      this.world(g);
      if (!vignette) {
        vignette = canvas(view.w * q * 0.5, view.h * q * 0.5);
        const vg = vignette.getContext('2d');
        const rr = Math.hypot(vignette.width, vignette.height) / 2;
        const v = vg.createRadialGradient(vignette.width / 2, vignette.height / 2, rr * 0.4, vignette.width / 2, vignette.height / 2, rr);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(0.7, 'rgba(0,0,0,.32)');
        v.addColorStop(1, 'rgba(0,0,0,.78)');
        vg.fillStyle = v;
        vg.fillRect(0, 0, vignette.width, vignette.height);
      }
      g.globalAlpha = opts.vig ?? 1;
      g.drawImage(vignette, view.l, view.t, view.w, view.h);
      g.globalAlpha = 1;
      if (!PHONE && opts.grain !== false) {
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
        g.globalAlpha = 0.05;
        g.translate(Math.floor(Math.random() * 160), Math.floor(Math.random() * 160));
        g.fillStyle = grain;
        g.fillRect(view.l - 160, view.t - 160, view.w + 160, view.h + 160);
        g.restore();
      }
      if (opts.flash > 0) {
        g.fillStyle = `rgba(255,248,232,${Math.min(1, opts.flash).toFixed(3)})`;
        g.fillRect(view.l - 20, view.t - 20, view.w + 40, view.h + 40);
      }
      if (opts.black > 0) {
        g.fillStyle = `rgba(0,0,0,${Math.min(1, opts.black).toFixed(3)})`;
        g.fillRect(view.l - 40, view.t - 40, view.w + 80, view.h + 80);
      }
      drawBars(g, view, opts.bars ?? 1);
    },
  };
}

// The world around the corner: sky (far, slow), the road's own forest and snow (snow.js), the wall, the floors, the live bits.
function drawPlace(g, K, c, now, opts = {}) {
  const v = K.seen(c);
  // Sky in frame space, sliding a little with the camera.
  K.frameSpace(g);
  const sky = K.sky();
  const sx = -((c.x - X0) * 0.04) - 200;
  const sy = -((c.y - 200) * 0.06) - 60;
  g.drawImage(sky.c, sx, sy, sky.w, sky.h);
  K.camera(g, c);
  const road = DROP_ROAD;
  Snow.drawSnowWorld(g, road, null, v.l, v.r, now);
  const w = K.wall();
  g.drawImage(w.c, X0 + w.box[0], G + w.box[1], w.box[2], w.box[3]);
  Snow.drawSnowFloors(g, road, v.l, v.r);
  Snow.drawSnowLive(g, road, null, v.l, v.r, now);
  F.chimneySmoke(g, X0, G, now);
  if (opts.hole) drawHole(g, now, opts.hole);
}

// The War Room's glass blown (the wall is baked again without the lantern): the curb's ends left, a ragged mouth between them with the
// room's warm light coming up out of it, its rim hot and then dull, bent glazing bars, a few panes still in their stubs; smoke out of it.
function drawHole(g, now, age) {
  const cx = (HATCH.x0 + HATCH.x1) / 2;
  const foot = G + F.LANTERN.foot;
  const cy = foot + 2;
  const hot = Math.max(0, 1 - age / 4000);
  oval(g, 'rgba(8,6,6,.6)', cx, cy, 66, 9);
  ink(g, '#2a2c32', () => g.rect(HATCH.x0 - 6, foot, 14, 8), 1.2);
  ink(g, '#2a2c32', () => g.rect(HATCH.x1 - 8, foot, 14, 8), 1.2);
  g.fillStyle = '#0c0604';
  g.beginPath();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * TAU;
    const rr = 1 + Math.sin(k * 2.7) * 0.16 + Math.sin(k * 5.1) * 0.1;
    g.lineTo(cx + Math.cos(a) * 36 * rr, cy + Math.sin(a) * 6 * rr);
  }
  g.closePath();
  g.fill();
  g.strokeStyle = hot > 0.02 ? `rgba(255,${Math.round(120 + hot * 90)},60,${(0.3 + hot * 0.6).toFixed(2)})` : 'rgba(90,60,40,.7)';
  g.lineWidth = 1.6;
  g.stroke();
  // The room's light, straight up out of the mouth.
  oval(g, 'rgba(255,214,150,.55)', cx, cy, 26, 3.4);
  addGlow(g, '255,200,130', cx, cy - 26, 46, 0.34 + Math.sin(now / 600) * 0.03, 40);
  // Bent bars and the panes left in them, on both ends.
  for (const [x, d] of [[HATCH.x0 + 2, 1], [HATCH.x1 - 2, -1]]) {
    for (let k = 0; k < 3; k++) {
      const tip = [x + d * (6 + k * 7), foot - 10 - k * 5 + (k === 1 ? 6 : 0)];
      line(g, INK, 2.2, [[x + d * k * 4, foot], tip]);
      line(g, '#4a505a', 1, [[x + d * k * 4, foot], tip]);
    }
    g.fillStyle = 'rgba(205,228,255,.5)';
    g.beginPath();
    g.moveTo(x, foot);
    g.lineTo(x + d * 6, foot - 10);
    g.lineTo(x + d * 10, foot);
    g.closePath();
    g.fill();
  }
  if (hot > 0.02) addGlow(g, '255,140,60', cx, cy - 6, 70, hot * 0.5, 24);
  for (let i = 0; i < 10; i++) {
    const a = ((now + i * 650) % 6500) / 6500;
    glow(g, '70,66,64', cx + Math.sin(a * 4 + i) * 12 + a * 40, cy - a * 220, 14 + a * 50, (1 - a) * 0.4 * Math.min(1, a * 6));
  }
}

// Snow falling in two depths in frame space, and breath.
function snowfall(g, K, now, k = 1) {
  K.frameSpace(g);
  for (const [n, sp, sz, a] of [[90, 0.03, 1.4, 0.5], [40, 0.07, 2.6, 0.75]]) {
    g.fillStyle = `rgba(240,246,255,${a})`;
    for (let i = 0; i < n; i++) {
      const fx = (i * 0.618034) % 1;
      const fy = (i * 0.414214 + 0.17) % 1;
      const kk = 0.6 + ((i * 0.37) % 1) * 0.8;
      const x = ((((fx * DW - now * sp * 0.5 * kk + Math.sin(now / 900 + i) * 16) % DW) + DW) % DW);
      const y = (fy * DH + now * sp * kk * k) % DH;
      g.fillRect(x, y, sz * kk, sz * kk);
    }
  }
}

// Him, drawn whole on the game's body at world feet x, y. o: { f, P, walkD, run, reach, held, aim, tines, gone, face, tilt, look, st, rot,
// pivot, wall (boots at the wall point instead), s }.
export function hero(g, x, y, o, t) {
  // &empty (the map card stills, Dec 16, Adrian: never the player in a card): films draw no you.
  if (EMPTY) return;
  g.save();
  g.translate(x, y);
  // His bandanna's tail (sniper.js TAIL_AT): this spot is his feet, unturned and unscaled.
  const tail = { M0: g.getTransform(), x, y, mx: 1, my: 1, f: o.f ?? 1, s: o.s ?? 1, id: o.id ?? 'film', t };
  if (o.wall) {
    g.rotate(o.wallRot ?? WALL_ROT);
    g.translate(-WALL_A[0], -WALL_A[1]);
  } else if (o.rot) {
    const py = o.pivot ?? -24;
    g.translate(0, py);
    g.rotate(o.rot * (o.f ?? 1));
    g.translate(0, -py);
  }
  g.scale((o.s ?? 1) * (o.f ?? 1), o.s ?? 1);
  const P = o.P ? { ...o.P, face: o.face ?? o.P.face, tilt: o.tilt ?? o.P.tilt ?? 0, look: o.look ?? 0 } : undefined;
  const st = { pouch: 3, det: true, led: false, holster: true, launcherIn: true, bag: 1, coil: false, pistol: false, ...o.st };
  // o.gun: something else in his hands (Parker's rifle, raid.js); st.slung: the rifle on his back.
  const gunIn = o.gun !== undefined ? o.gun : st.pistol ? PISTOL : null;
  sniperBody(g, { t, pose: P, walkD: o.walkD ?? null, run: o.run, vx: o.vx ?? 0, aim: o.aim ?? null, tail }, 0, 0, false, LOOK, o.reach ?? null, gunIn, drawGun, kit({ ...st, shape: o.held || o.reach ? 'grip' : undefined }));
  const r = rigNow;
  if (r && o.held) {
    const H = r.nearArm.e;
    const Fh = r.farArm.e;
    const a = angOf(r.nearArm.j, H);
    if (o.held === 'launcher') {
      g.save();
      g.translate(H[0], H[1]);
      g.rotate(o.aim ?? 0);
      launcher(g, o.tines ?? 0, o.gone);
      g.restore();
      hand(g, H, O.handR, 'grip', a, true);
      if (o.support) hand(g, Fh, O.handR * 0.94, 'grip', angOf(r.farArm.j, Fh), false);
    } else if (o.held === 'charge') {
      g.save();
      g.translate(H[0], H[1]);
      g.rotate(0.3);
      inked(g, '#5a5e66', () => g.rect(-1.2, -3.6, 2.4, 4.8), 0.6);
      g.fillStyle = '#e3d18e';
      g.fillRect(-1.2, -2.4, 2.4, 0.7);
      g.restore();
      hand(g, H, O.handR, 'grip', a, true);
    } else if (o.held === 'det') {
      g.save();
      g.translate(H[0], H[1] - 1);
      inked(g, '#15171a', () => g.roundRect(-1.6, -3.6, 3.2, 4.4, 0.6), 0.6);
      oval(g, o.led ? '#ff4a30' : '#3a1210', 0, -2.8, 0.6, 0.6);
      // Its flip cover, up once armed.
      g.fillStyle = '#b8261c';
      if (o.cover) g.fillRect(-1.4, -5.6, 2.8, 2);
      else g.fillRect(-1.4, -3.9, 2.8, 0.9);
      g.restore();
      hand(g, H, O.handR, 'grip', a, true);
    } else if (o.held === 'radio') {
      // The Boss's handset (raid.js): upright in the fist, the antenna up, a sheen down its side, the grille, its light red while you
      // talk; the fingers drawn back over it.
      g.save();
      g.translate(H[0] + 0.4, H[1] - 2.2);
      g.rotate(o.radioA ?? -0.12);
      line(g, '#0a0a0c', 1.1, [[1.4, -6.6], [2.2, -15]]);
      oval(g, '#0a0a0c', 2.25, -15.3, 0.8, 0.8);
      inked(g, '#3a3f47', () => g.roundRect(-2.6, -7, 5.2, 11.6, 1.2), 0.75);
      g.fillStyle = '#565d68';
      g.fillRect(-2, -6.3, 1.1, 10.2);
      inked(g, '#22262c', () => g.roundRect(-1.4, -5.6, 3.4, 4.2, 0.5), 0.4);
      for (let i = 0; i < 3; i++) line(g, 'rgba(120,130,140,.8)', 0.35, [[-0.9, -4.7 + i * 1.2], [1.5, -4.7 + i * 1.2]]);
      inked(g, '#16181c', () => g.rect(0.6, -8.4, 1.4, 1.5), 0.3);
      oval(g, o.led ? '#ff5a3a' : '#4a1612', -1.5, -0.4, 0.6, 0.6);
      if (o.led) light(g, '255,80,50', -1.5, -0.4, 2.6, 0.7);
      // A red light on top by the antenna, clear of the fist: a slow blink, quick while you talk (Adrian, Nov 20: alive).
      const blink = o.led ? t % 360 < 180 : t % 1100 < 170;
      oval(g, blink ? '#ff4030' : '#3a1210', -1.3, -7.7, 0.55, 0.55);
      if (blink) light(g, '255,70,50', -1.3, -7.7, 2.4, 0.65);
      g.restore();
      hand(g, H, O.handR, 'grip', a, true);
    }
  }
  // o.paper: the hit list folded in the far fist, hanging from its top edge, the fist back over it.
  if (r && o.paper) {
    const Fh = r.farArm.e;
    g.save();
    g.translate(Fh[0], Fh[1] + 0.6);
    g.rotate(o.paperA ?? 0.15);
    inked(g, '#e8dcc0', () => g.rect(-2.6, -1, 5.2, 7.2), 0.45);
    g.fillStyle = 'rgba(80,60,40,.45)';
    for (let i = 0; i < 4; i++) g.fillRect(-1.8, 1.2 + i * 1.3, 3.4 - (i % 2), 0.35);
    g.fillStyle = 'rgba(0,0,0,.18)';
    g.fillRect(-2.6, 2.4, 5.2, 0.35);
    g.restore();
    hand(g, Fh, O.handR * 0.94, 'grip', angOf(r.farArm.j, Fh), false);
  }
  g.restore();
  return r;
}
// A body point (units, facing f) to the world, for a man standing at x, y (no rotation).
const bodyToWorld = (x, y, f, b) => [x + b[0] * f, y + b[1]];

// ---------- Bits that fly: debris, sparks, smoke, snow chunks ----------
function makeBits() {
  const bits = [];
  const puffs = [];
  return {
    bits,
    puffs,
    clear() {
      bits.length = 0;
      puffs.length = 0;
    },
    add(b) {
      bits.push({ a: 0, va: 0, life: 4000, floor: DECK - Math.random() * F.DECK_D * 0.7, age: 0, ...b });
    },
    puff(p) {
      puffs.push({ age: 0, life: 2600, grow: 0.03, ...p });
    },
    // dt in ms, already slowed by the speed ramp. Gravity in units / ms^2.
    step(dt) {
      const gk = 0.0012;
      for (const b of bits) {
        b.age += dt;
        if (b.rest) continue;
        b.vy += gk * dt * (b.light ? 0.25 : 1);
        b.vx *= b.light ? Math.pow(0.998, dt) : 1;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.va * dt;
        if (b.y > b.floor && b.vy > 0 && !b.through) {
          b.y = b.floor;
          b.vy *= -0.32;
          b.vx *= 0.55;
          b.va *= 0.5;
          if (Math.abs(b.vy) < 0.03) b.rest = true;
        }
      }
      for (const p of puffs) {
        p.age += dt;
        p.x += (p.vx ?? 0) * dt;
        p.y += (p.vy ?? 0) * dt;
        p.vx = (p.vx ?? 0) * Math.pow(0.999, dt);
        p.vy = (p.vy ?? 0) * Math.pow(0.9985, dt) - 0.00002 * dt;
        p.r += p.grow * dt;
      }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].age > bits[i].life) bits.splice(i, 1);
      for (let i = puffs.length - 1; i >= 0; i--) if (puffs[i].age > puffs[i].life) puffs.splice(i, 1);
    },
    draw(g) {
      for (const p of puffs) {
        const u = p.age / p.life;
        const a = (p.a ?? 0.5) * (1 - u) * Math.min(1, p.age / 120);
        if (p.hot) {
          const heat = Math.max(0, 1 - p.age / (p.hot ?? 400));
          addGlow(g, heat > 0.5 ? '255,220,150' : '255,120,40', p.x, p.y, p.r, a * heat);
          glow(g, '60,54,50', p.x, p.y, p.r * 1.1, a * (1 - heat) * 0.8);
        } else glow(g, p.rgb ?? '86,82,80', p.x, p.y, p.r, a);
      }
      for (const b of bits) {
        const fade = Math.min(1, (b.life - b.age) / 400);
        if (fade <= 0) continue;
        g.globalAlpha = fade;
        if (b.k === 'spark') {
          addGlow(g, '255,190,90', b.x, b.y, 3.5, 0.9);
          g.fillStyle = '#fff4c8';
          g.fillRect(b.x - 0.8, b.y - 0.8, 1.6, 1.6);
        } else if (b.k === 'glass') {
          g.save();
          g.translate(b.x, b.y);
          g.rotate(b.a);
          g.fillStyle = 'rgba(205,228,255,.82)';
          g.beginPath();
          g.moveTo(-b.w / 2, b.h / 2);
          g.lineTo(b.w / 2, b.h / 3);
          g.lineTo(0, -b.h / 2);
          g.closePath();
          g.fill();
          g.fillStyle = 'rgba(255,255,255,.9)';
          g.fillRect(-b.w / 2, b.h / 2 - 0.5, b.w * 0.6, 0.5);
          g.restore();
        } else if (b.k === 'snow') {
          oval(g, '#eef3fa', b.x, b.y, b.w, b.w * 0.8);
        } else {
          g.save();
          g.translate(b.x, b.y);
          g.rotate(b.a);
          ink(g, b.c, () => g.rect(-b.w / 2, -b.h / 2, b.w, b.h), 0.8);
          g.restore();
        }
        g.globalAlpha = 1;
      }
    },
  };
}

// ---------- The climb's poses ----------
const PIV = [0, -24];
const rotP = (a, p) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
// The upright origin that draws a body exactly where wall mode (boots at W, turned rot) draws it, so the two can hand over.
function wallOrigin(W, rot) {
  const v = rotP(rot, [PIV[0] - WALL_A[0], PIV[1] - WALL_A[1]]);
  return [W[0] + v[0] - PIV[0], W[1] + v[1] - PIV[1]];
}
// A world point to body units for an upright body at O turned rot (about the hip, facing right).
function toBody(O, rot, p) {
  const v = rotP(-rot, [p[0] - O[0] - PIV[0], p[1] - O[1] - PIV[1]]);
  return [v[0] + PIV[0], v[1] + PIV[1]];
}
function blendP(a, b, u) {
  const P = { ...b };
  P.hy = mix(a.hy, b.hy, u);
  P.lean = mix(a.lean ?? 0, b.lean ?? 0, u);
  P.feet = b.feet.map((f, i) => ({ ...f, x: mix(a.feet[i].x, f.x, u), y: mix(a.feet[i].y, f.y, u), ang: mix(a.feet[i].ang, f.ang, u) }));
  return P;
}
// A bound, u 0-1: sunk on the wall loading, kicked out with the knees coming up, legs reaching back for the brick, the plant.
// Nov 17: every curve soft at both ends (sin²), so one bound runs into the next with no kinks; the knees bend on the wall between bounds
// (load, land meet there), but not before the first or after the last (first, last), so the stretch starts and ends in wallP's stance.
function boundP(u, first = false, last = false) {
  const P = stand();
  const sq = (v) => Math.sin(Math.PI * v) ** 2;
  const fly = sq(span(u, 0.06, 0.94));
  const sink = sq(span(u, -0.14, 0.14)) * (first ? ease(span(u, 0, 0.1)) : 1);
  const land = sq(span(u, 0.86, 1.14)) * (last ? 1 - ease(span(u, 0.9, 1)) : 1);
  const tuck = sq(span(u, 0.16, 0.8));
  const bend = Math.max(sink, land);
  P.hy = -O.hipH + 3.5 * bend;
  P.feet = [
    { x: 15 - 6 * tuck, y: -15 + 6 * tuck - 2 * bend, ang: -1.42 + 0.6 * tuck, st: false },
    { x: 14.5 - 4.5 * tuck, y: -8.5 + 4 * tuck - 1.5 * bend, ang: -1.38 + 0.5 * tuck, st: false },
  ];
  P.lean = -0.06 - 0.1 * fly;
  P.face = fly > 0.3 ? 'effort' : 'focus';
  return P;
}
// Hanging off the coping: boots on the brick, arms up.
function hangP() {
  const P = stand();
  P.hy = -O.hipH + 2;
  P.feet = [{ x: 9, y: -9, ang: -1.25, st: false }, { x: 8.5, y: -2.5, ang: -1.1, st: false }];
  P.lean = -0.04;
  P.face = 'effort';
  return P;
}
const mixCam = (a, b, u) => ({ x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z: mix(a.z, b.z, u), roll: mix(a.roll ?? 0, b.roll ?? 0, u), hand: mix(a.hand ?? 0, b.hand ?? 0, u) });
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// The camera that follows you on the roof.
const followCam = (x, y, f) => ({ x: clamp(x + 70 * f, X0 + 175, X0 + F.FACADE_W - 175), y: DECK - 62 + (y - DECK) * 0.35, z: PHONE ? 1.65 : 1.75, hand: 0 });

// ---------- The fight in the window (Adrian, Nov 16, fifth pass; Nov 17, seventh pass) ----------
// The corner room of the 4th storey, shown in place as a cutaway (the wall fades away), its side window in the
// corner wall right over where he hangs. William and the Illusionist wait at the far end of the long room, Greg hidden behind William. His
// men try the door, kick it in, and come in like men who've done it before (Adrian, Nov 17: slower, realistic): the point man peeks round
// the jamb, clears left, swings right and only then sees them; he waves the rest in and they come one by one, guns up, to their spots,
// each his own man (his gun, his hair, his stance). William throws a puck (slow motion, the camera riding it); landed, it slowly unfolds
// into a shield of light; they open fire for a long time (Nov 17: magazines don't empty in a blink) and it takes all of it, the rounds
// glancing off it into the ceiling and the floor or dropping flattened at its foot. Empty, they fumble their reloads, each his own way;
// William whistles; Greg goes first, then the montage, every man thrown back to the door, hats flying off and bouncing (Nov 17); the
// Illusionist stands, lifts them with his mind, slams them, draws the last one across the room and flings him through the window: over
// your head, down into the yard, his hat coming down on its own near him in the snow.
// Adrian's: the waiting, the men entering in poses with big guns, fedoras and glasses, hands up, the rain of fire, William's shield like
// a hero suit's tech, the panicked reload, the whistle, Greg first, the montage, the men talking, the telekinesis, the last one flung
// through the window; (sixth pass) the curtain gone, the throw in slow motion with the camera riding the puck, and its slow
// transformation into the shield; (seventh) the peek and clearing, the varied men, longer fire, the bullets glancing off, hats and bodies
// with weight, the hat in the snow. Mine, unconfirmed: the room, every move, timing, line, gun and look.
// Nov 27, later (Adrian: the room didn't fit the new wall): its right end cut through the pier between the fifth and sixth bays (not
// through a window), the cut faces in the wall's own stone and brick (sectionFaces), the War Room's light over it (roomLightMap).
const RM = { x0: X0, x1: X0 + 870, wall: 12, floor: G - F.STOREY * 3, ceil: G - F.STOREY * 4 + 4 };
// 2.5D (Nov 22): the floor's top from its back edge (where the wall stands) to its front edge, the men on RM.floor between.
// Every room's floor the same depth (depth.js `ROOM_BACK`/`ROOM_FRONT`, Nov 22, with Area 2's rooms).
RM.back = RM.floor + D.ROOM_BACK;
RM.front = RM.floor + D.ROOM_FRONT;
RM.sill = RM.floor - 30;
RM.head = RM.floor - 90;
const FIGHT_LOOK = { color: '#c8423a', warm: false };
const DOOR = { x: X0 + 120, w: 40, h: 80 };
// Where they stand in the doorway, and how fast they walk in (units/ms).
const IN_X = DOOR.x + 20;
const IN_V = 0.24;
const ILL_X = X0 + 690;
const WIL_X = X0 + 742;
const GREG_X = WIL_X + 8;
const TABLE_X = X0 + 636;
// The shield: where the puck lands and the lens stands (its face bulging toward them).
const SHX = X0 + 606;
const SH_H = 84;
// His men: the suit (id), dark glasses, the hair under the hat (boss.js `hair`), the gun, how he stands on his spot (x).
const MEN = [
  { id: 0, shades: true, hair: 0, gun: 'drum', stance: 'kneel', x: X0 + 392 },
  { id: 2, hair: 1, gun: 'shotgun', stance: 'crouch', x: X0 + 352 },
  { id: 1, shades: true, hair: 2, gun: 'drum', stance: 'hip', x: X0 + 316 },
  { id: 0, hair: 3, gun: 'revolver', stance: 'side', x: X0 + 278 },
  { id: 1, shades: true, hair: 4, gun: 'stick', stance: 'ads', x: X0 + 240 },
  { id: 2, hair: 5, gun: 'pistol', stance: 'nervous', x: X0 + 192, last: true },
];
// Gun units from the hand (fore: the other hand on it; muz: the muzzle; port: where the brass leaves), rate (ms a round), rounds.
const GUNS = {
  drum: { fore: [7.6, 2.6], muz: [24.6, -1.4], port: [3, -3.4], rate: 92, n: 32, kick: 1.4, brass: true },
  stick: { fore: [7.6, 2.6], muz: [24.6, -1.4], port: [3, -3.4], rate: 88, n: 20, burst: 5, gap: 330, kick: 1.2, brass: true },
  shotgun: { fore: [12, 1.8], muz: [30.6, -2.1], port: [0, -3.4], rate: 560, n: 5, kick: 3.6, pellets: 5 },
  revolver: { fore: null, muz: [11.4, -2.1], rate: 380, n: 7, kick: 2.2 },
  pistol: { fore: null, muz: [10.2, -1.9], port: [-2, -3.2], rate: 430, n: 6, kick: 1.8, brass: true },
};

// The fight's timeline (ms from FIGHT). Nov 27, later (Adrian's pick A): the same beats cut hard, about a third shorter.
// Dec 15 (Adrian: players skip, the climb too long; his picks): the room fades in on the two at the table just before "Hands up";
// everything before it (the wait, the rattle, the kick, the peek, "Clear.") is SKIP ms of the old timeline that's never played, so
// its beats sit below zero. FADE: the wall fading off the room.
const FADE = 900;
const SKIP = 5630 - FADE;
const FT = { WAIT: 900 - SKIP, CARD: 1700 - SKIP, GROWL: 2100 - SKIP, RATTLE: 2400 - SKIP, KICK: 2800 - SKIP };
FT.PEEK = FT.KICK + 600;
FT.CLEAR_L = FT.PEEK + 1300;
FT.CLEAR_R = FT.CLEAR_L + 600;
FT.CALL = FT.CLEAR_R + 600;
FT.STACK = FT.CALL + 300;
// When each man is through the door and walking, and when he's on his spot.
const STACK_GAP = 220;
const inAt = (i) => FT.STACK + (i - 1) * STACK_GAP;
const goAt = (i) => (i === 0 ? FT.CALL + 500 : inAt(i) + (i === 1 ? 1000 : 440));
const arriveAt = (i) => goAt(i) + (MEN[i].x - IN_X - 4) / IN_V;
FT.SET = Math.max(...MEN.map((m, i) => arriveAt(i))) + 300;
FT.SAY2 = FT.SET + 400;
FT.THROW = FT.SAY2 + 550;
FT.RELEASE = FT.THROW + 200;
FT.LAND = FT.RELEASE + 1100;
FT.OPEN = FT.LAND + 2400;
FT.FIRE = FT.LAND + 2200;
FT.FIRE_END = FT.FIRE + 3200;
FT.LOOK_UP = FT.FIRE_END + 500;
FT.WHISTLE = FT.LOOK_UP + 400;
FT.FOLD = FT.WHISTLE + 200;
FT.GREG = FT.WHISTLE + 250;
FT.GREG_HIT = FT.WHISTLE + 1000;
FT.WAVE = FT.GREG_HIT + 500;
FT.WAVE_HIT = FT.WAVE + 200;
FT.CARDS = FT.WAVE + 600;
FT.CARDS_HIT = FT.CARDS + 150;
FT.MAG = FT.CARDS + 700;
FT.STAND = FT.MAG + 600;
FT.LIFT = FT.STAND + 500;
// Dec 15 (Adrian): no slam; the ones he lifted hang till the last man is flung, then drop.
FT.PULL = FT.LIFT + 800;
FT.HELD = FT.PULL + 900;
FT.FLING = FT.HELD + 900;
// The last man's flight: across the room in a blink, slow through the glass, then he drops straight at you (Nov 27, later: the dodge).
const FLING_FAST = 240;
const FLY_A = X0 + 470;
const FLY_B = X0 + 20;
const FLY_TO = X0 - 6;
const FLY_SLOW = 600;
// How far out from the wall he drifts as he falls, and how much further he's thrown once he's hit you.
const DRIFT = 60;
const KNOCK = 40;
FT.GLASS = Math.round(FT.FLING + FLING_FAST + ((FLY_B - (X0 + 6)) / (FLY_B - FLY_TO)) * FLY_SLOW);
FT.OUT = FT.FLING + FLING_FAST + FLY_SLOW;
const FALL_Y0 = RM.floor - 58;
const FALL_S = Math.sqrt((2 * (G - 8 - FALL_Y0)) / GRAV);
// Where he'd meet you: his underside at your head (STOP_Y - 44).
const HIT_S = Math.sqrt((2 * (STOP_Y - 56 - FALL_Y0)) / GRAV);
FT.DODGE = FT.OUT + 50;
FT.HIT = Math.round(FT.OUT + HIT_S * 1000);
// Dec 5: `?campaign=1&climb=1&at=dodge` starts a beat before the window man comes at you (dev preview of the dodge's ring).
export const dodgeAt = () => T.FIGHT + FT.DODGE - 2500;
FT.GROUND = Math.round(FT.OUT + FALL_S * 1000);
FT.END = FT.GROUND + 1500;
// Two rounds that glance back at the nervous one's feet and the door frame by him: he flinches.
const RICO_NEAR = [FT.FIRE + 1100, FT.FIRE + 2300];
// What his men say (subtitles). Mine; Dec 6 (Adrian) took four of my rewrites and kept the rest. Dec 15 (Adrian): six of the twelve cut
// ("Clear.", "What is that thing?", "Why won't it break?", "Keep shooting!", "Get back to the door!", "Put me down!").
const FIGHT_LINES = [
  [FT.CLEAR_R + 400, 'Hands up, both of you, slowly.'],
  [FT.SAY2, 'I said hands up!'],
  [FT.FIRE - 1000, 'Open fire!'],
  [FT.FIRE_END + 200, 'I’m out, reloading!'],
  [FT.WHISTLE + 500, 'Shoot the dog!'],
  [FT.PULL + 300, 'Wait. Please, wait.'],
];
// ---------- His men, on keys ----------
// A key: t (ms from FIGHT), x, lift (hips over standing), r (turn about the hips), p (peek, ready, wave, walk, aim, hit, down, up, float),
// face, f (facing; a change turns him over 140 ms), d (0 in the corridor behind the door, 1 in the room), lean, look, a (alpha), gun
// (false once it's gone), e (the ease into this key). Each holds its pose until the next key.
const LIE = -Math.PI / 2;
const KEY_ = (t, x, o = {}) => ({ t, x, lift: 0, r: 0, p: 'aim', face: 'angry', e: 'io', f: 1, d: 1, lean: 0, look: 0, ...o });
const EASES = { io: ease, in: easeIn, out: easeOut, lin: (u) => u };
// Shot back like a bullet hit him: thrown up and back turning, down on his back hard, a bounce, a second contact, a slide to rest.
const knock = (t, x0, x1, face = 'hurt') => [
  KEY_(t, x0, { p: 'hit', face }),
  KEY_(t + 260, mix(x0, x1, 0.55), { p: 'hit', face, lift: 22, r: -1.15, e: 'out' }),
  KEY_(t + 470, x1 + 10, { p: 'down', face: 'ko', lift: -16, r: LIE - 0.28, e: 'in' }),
  KEY_(t + 600, x1 + 2, { p: 'down', face: 'ko', lift: -9, r: LIE + 0.14, e: 'out' }),
  KEY_(t + 720, x1 - 6, { p: 'down', face: 'ko', lift: -18, r: LIE - 0.06, e: 'in' }),
  KEY_(t + 1100, x1 - 18, { p: 'down', face: 'ko', lift: -18, r: LIE, e: 'out' }),
];
// Lifted off the floor where he lies, turned upright, kicking.
const lifted = (t, x, lift) => [KEY_(t, x, { p: 'down', face: 'ko', lift: -18, r: LIE }), KEY_(t + 700, x + 6, { p: 'float', face: 'surprised', lift, r: -0.25, e: 'out' })];
// Dropped when his hold lets go (Dec 15: was slammed into the ceiling first): down onto the floor, a bounce off it.
const DROP_MS = 340;
const dropped = (t, x, lift) => [
  KEY_(t, x, { p: 'float', face: 'surprised', lift, r: -0.25 }),
  KEY_(t + DROP_MS, x - 4, { p: 'down', face: 'ko', lift: -16, r: LIE - 0.2, e: 'in' }),
  KEY_(t + DROP_MS + 120, x - 6, { p: 'down', face: 'ko', lift: -10, r: LIE + 0.1, e: 'out' }),
  KEY_(t + DROP_MS + 280, x - 8, { p: 'down', face: 'ko', lift: -18, r: LIE, e: 'in' }),
];
// Disarmed by the magnet: hands up, backing to the door.
const disarmed = (x, to) => [KEY_(FT.MAG, x, { p: 'aim', face: 'grit' }), KEY_(FT.MAG + 200, x, { p: 'up', face: 'worried', gun: false }), KEY_(FT.MAG + 500, x, { p: 'up', face: 'worried', gun: false }), KEY_(FT.MAG + 1000, to, { p: 'walk', face: 'worried', e: 'lin', gun: false }), KEY_(FT.LIFT, to, { p: 'up', face: 'worried', gun: false })];
// In: the point man peeks round the jamb (gun first), looks, steps into the doorway, clears left, swings right and sees them, waves the
// rest in, then walks to his spot covering them. The others come out of the corridor's dark one by one; the second buttonhooks the left
// corner; each walks in with his gun up to his spot.
function entryKeys(i) {
  const m = MEN[i];
  const walkIn = [KEY_(goAt(i), IN_X + 4, { p: 'walk', face: 'focus' }), KEY_(arriveAt(i), m.x, { p: 'walk', face: 'focus', e: 'lin' }), KEY_(arriveAt(i) + 90, m.x, { p: 'aim', face: 'focus', e: 'lin' }), KEY_(FT.SET - 200, m.x, { p: 'aim', face: 'angry' })];
  if (i === 0) {
    const J = DOOR.x + DOOR.w + 7;
    return [
      KEY_(FT.PEEK - 600, J + 6, { p: 'peek', d: 0, f: -1, face: 'focus' }),
      KEY_(FT.PEEK, J, { p: 'peek', d: 0, f: -1, lean: 0.36, face: 'focus' }),
      KEY_(FT.PEEK + 350, J, { p: 'peek', d: 0, f: -1, lean: 0.4, look: -1, face: 'focus' }),
      KEY_(FT.PEEK + 700, J, { p: 'peek', d: 0, f: -1, lean: 0.4, look: 1, face: 'focus' }),
      KEY_(FT.PEEK + 950, J + 5, { p: 'peek', d: 0, f: -1, lean: 0.05, face: 'focus' }),
      KEY_(FT.CLEAR_L - 300, IN_X + 6, { p: 'ready', d: 0.15, f: -1, face: 'focus', e: 'in' }),
      KEY_(FT.CLEAR_L, IN_X, { p: 'ready', f: -1, face: 'focus', e: 'out' }),
      KEY_(FT.CLEAR_L + 550, IN_X - 4, { p: 'ready', f: -1, face: 'focus' }),
      KEY_(FT.CLEAR_R, IN_X, { p: 'ready', face: 'focus' }),
      KEY_(FT.CLEAR_R + 160, IN_X + 4, { p: 'ready', face: 'surprised', e: 'out' }),
      KEY_(FT.CALL, IN_X + 4, { p: 'wave', face: 'angry' }),
      ...walkIn,
    ];
  }
  const t = inAt(i);
  const ks = [KEY_(t, IN_X + 2, { p: 'ready', d: 0, a: 0, face: 'focus' }), KEY_(t + 160, IN_X + 2, { p: 'ready', d: 0.1, a: 1, face: 'focus' }), KEY_(t + 420, IN_X + 4, { p: 'ready', face: 'focus' })];
  if (i === 1) ks.push(KEY_(t + 440, IN_X + 2, { p: 'ready', f: -1, face: 'focus' }), KEY_(t + 900, IN_X + 4, { p: 'ready', face: 'focus' }));
  return [...ks, ...walkIn];
}
MEN[0].keys = [...entryKeys(0), ...knock(FT.GREG_HIT, MEN[0].x, X0 + 210)];
MEN[1].keys = [...entryKeys(1), ...knock(FT.WAVE_HIT, MEN[1].x, X0 + 128, 'surprised')];
MEN[2].keys = [...entryKeys(2), ...knock(FT.CARDS_HIT, MEN[2].x, X0 + 176), ...lifted(FT.LIFT, X0 + 158, 40), ...dropped(FT.FLING + 40, X0 + 164, 40)];
MEN[3].keys = [...entryKeys(3), ...knock(FT.CARDS_HIT + 40, MEN[3].x, X0 + 104), ...lifted(FT.LIFT + 120, X0 + 86, 30), ...dropped(FT.FLING + 80, X0 + 92, 30)];
MEN[4].keys = [...entryKeys(4), ...disarmed(MEN[4].x, X0 + 214), KEY_(FT.LIFT + 700, X0 + 218, { p: 'float', face: 'surprised', lift: 46, r: -0.2, e: 'out' }), ...dropped(FT.FLING + 120, X0 + 218, 46)];
MEN[5].keys = [...entryKeys(5), ...disarmed(MEN[5].x, X0 + 112), KEY_(FT.LIFT + 700, X0 + 114, { p: 'float', face: 'surprised', lift: 40, r: -0.2, e: 'out' }), KEY_(FT.PULL, X0 + 114, { p: 'float', face: 'surprised', lift: 40, r: -0.2 }), KEY_(FT.HELD, FLY_A, { p: 'float', face: 'worried', lift: 34, r: 0.1, e: 'io' }), KEY_(FT.FLING, FLY_A, { p: 'float', face: 'worried', lift: 34, r: 0.1 })];
// Dec 15: every key in time order (the cut timeline packs them closer; a key out of order would jump).
for (const m of MEN) if (m.keys.some((k, i) => i && k.t < m.keys[i - 1].t)) throw new Error(`climb.js: man ${MEN.indexOf(m)}'s keys out of order`);
// Every round each man fires (ms from FIGHT): the drums long and steady, the stick in bursts, the pump a shell at a time, the revolvers
// left and right, the nervous one's pistol ragged and empty first.
MEN.forEach((m, i) => {
  const gun = GUNS[m.gun];
  let t = FT.FIRE + 120 + [0, 260, 60, 200, 140, 90][i];
  m.shots = [];
  for (let k = 0; k < gun.n; k++) {
    m.shots.push(Math.round(t));
    t += gun.rate * (m.stance === 'nervous' ? 1 + 0.35 * Math.sin(k * 2.1) : 1);
    if (gun.burst && (k + 1) % gun.burst === 0) t += gun.gap;
  }
});
const lastShot = (i, ft) => {
  const s = MEN[i].shots;
  let k = -1;
  while (k + 1 < s.length && s[k + 1] <= ft) k++;
  return k;
};
const firing = (i, ft) => ft >= MEN[i].shots[0] - 60 && ft < MEN[i].shots.at(-1) + 90;
const reloading = (i, ft) => ft >= MEN[i].shots.at(-1) + 220;
function manAt(keys, ft) {
  if (ft < keys[0].t) return null;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= ft) i++;
  const a = keys[i];
  const b = keys[i + 1] ?? a;
  const u = b === a ? 0 : EASES[b.e](span(ft, a.t, b.t));
  // A change of facing turns him through edge-on, quickly.
  const pf = keys[i - 1]?.f ?? a.f;
  let f = a.f;
  if (pf !== a.f && ft - a.t < 140) {
    f = mix(pf, a.f, ease((ft - a.t) / 140));
    f = Math.sign(f || a.f) * Math.max(0.08, Math.abs(f));
  }
  return { x: mix(a.x, b.x, u), lift: mix(a.lift, b.lift, u), r: mix(a.r, b.r, u), d: mix(a.d, b.d, u), lean: mix(a.lean, b.lean, u), look: mix(a.look, b.look, u), p: a.p, f, face: a.face, gun: a.gun, since: ft - a.t, prev: keys[i - 1]?.p, a: mix(a.a ?? 1, b.a ?? 1, u) };
}
// ---------- Their guns ----------
// Gun units, the hand at GRIP_IN (sniper.js's GRIP_IN_GUN), pointing +x. GS: what the art shows for the man being drawn (the pump's slide,
// the cylinder swung out).
const GRIP_IN = [7.4, 0.4];
let GS = { pump: 0, open: 0 };
export function gunArt(h, gun, y = 0) {
  const base = gun.endsWith('E') ? gun.slice(0, -1) : gun;
  const empty = base !== gun;
  if (base === 'drum' || base === 'stick') {
    // The Thompson: walnut stock, the receiver, the pistol grip, the drum or the stick, the front grip, the finned barrel.
    ink(h, '#5a3620', () => h.roundRect(-10, y - 2.4, 11, 4.2, 1.4), 0.8);
    h.fillStyle = 'rgba(255,220,170,.18)';
    h.fillRect(-9, y - 2, 9, 0.8);
    ink(h, '#2a2c32', () => h.rect(0, y - 3, 17, 4.6), 0.8);
    h.fillStyle = 'rgba(220,226,236,.2)';
    h.fillRect(1, y - 2.6, 15, 0.7);
    ink(h, '#4a2e1a', () => h.rect(5.8, y + 1.2, 3, 5), 0.7);
    if (!empty && base === 'drum') {
      ink(h, '#1c1e22', () => h.arc(11.6, y + 5.6, 4.6, 0, TAU), 0.8);
      oval(h, '#3a3e46', 11.6, y + 5.6, 1.4, 1.4);
    }
    if (!empty && base === 'stick') ink(h, '#1c1e22', () => {
      h.moveTo(10.2, y + 1.4);
      h.lineTo(13, y + 1.4);
      h.lineTo(14.8, y + 11.4);
      h.lineTo(12, y + 11.8);
      h.closePath();
    }, 0.7);
    ink(h, '#4a2e1a', () => h.roundRect(14, y + 1, 2.8, 4.4, 0.8), 0.6);
    ink(h, '#3a3e46', () => h.rect(17, y - 2.4, 12, 2.8), 0.7);
    for (let x = 18; x < 28; x += 1.6) line(h, '#1c1e22', 0.5, [[x, y - 2.4], [x, y + 0.4]]);
    ink(h, '#2a2c32', () => h.rect(29, y - 2.8, 3, 3.6), 0.6);
  } else if (base === 'shotgun') {
    // The pump: a long walnut stock, the receiver, the barrel over its magazine tube, the slide (GS.pump back).
    ink(h, '#5a3620', () => {
      h.moveTo(-13, y - 1.4);
      h.lineTo(1, y - 2.6);
      h.lineTo(1, y + 1.6);
      h.quadraticCurveTo(-6, y + 1.8, -12.6, y + 3.6);
      h.closePath();
    }, 0.8);
    ink(h, '#2a2c32', () => h.rect(0.6, y - 3, 9.4, 4.4), 0.8);
    ink(h, '#4a2e1a', () => h.rect(5.8, y + 1.2, 2.6, 3.4), 0.6);
    ink(h, '#3a3e46', () => h.rect(9.6, y - 2.8, 28.4, 1.6), 0.6);
    ink(h, '#2a2c32', () => h.rect(9.6, y - 0.9, 21, 1.5), 0.5);
    const p = GS.pump;
    ink(h, '#5a3620', () => h.roundRect(16 + p, y - 1.5, 8, 3.6, 1), 0.7);
    for (let x = 17 + p; x < 23.5 + p; x += 1.3) line(h, 'rgba(0,0,0,.45)', 0.4, [[x, y - 1.2], [x, y + 1.8]]);
  } else if (base === 'revolver') {
    // A heavy revolver: walnut grip, the frame, the cylinder (swung out to load), the barrel, the hammer.
    ink(h, '#5a3620', () => {
      h.moveTo(5.2, y + 0.6);
      h.lineTo(8.8, y + 0.6);
      h.lineTo(7.6, y + 6.2);
      h.lineTo(4.2, y + 5.6);
      h.closePath();
    }, 0.7);
    ink(h, '#3a3e46', () => h.rect(5, y - 2.8, 6.4, 3.6), 0.7);
    if (GS.open) ink(h, '#2a2c32', () => h.roundRect(8, y + 1.4, 4.4, 4, 1.2), 0.7);
    else ink(h, '#2a2c32', () => h.roundRect(8.4, y - 3.2, 4.4, 4.2, 1.2), 0.7);
    ink(h, '#3a3e46', () => h.rect(12.6, y - 2.6, 6.2, 1.8), 0.6);
    h.fillStyle = 'rgba(220,226,236,.3)';
    h.fillRect(12.8, y - 2.4, 5.8, 0.5);
    line(h, INK, 1.2, [[5.6, y - 2.8], [4.4, y - 4.4]]);
  } else {
    // The .45: the slide, its serrations, the frame and guard, the grip; with the magazine out, the empty well.
    ink(h, '#2a2c32', () => h.rect(4.2, y - 3, 13.4, 3), 0.7);
    for (let x = 5; x < 8.5; x += 0.9) line(h, 'rgba(0,0,0,.5)', 0.35, [[x, y - 2.8], [x, y - 0.4]]);
    h.fillStyle = 'rgba(220,226,236,.25)';
    h.fillRect(4.6, y - 2.8, 12.6, 0.5);
    ink(h, '#3a3e46', () => h.rect(5.2, y, 8, 1.4), 0.6);
    ink(h, '#4a2e1a', () => {
      h.moveTo(5.4, y + 1);
      h.lineTo(8.8, y + 1);
      h.lineTo(8, y + 6.4);
      h.lineTo(4.8, y + 6);
      h.closePath();
    }, 0.7);
    if (empty) oval(h, '#08080a', 6.6, y + 6, 1.2, 0.6);
  }
}
// The shield's face at height y over the floor (its lens bulges left toward them).
const shieldX = (y) => SHX - 18 * Math.sin(Math.PI * clamp01((RM.floor - y) / SH_H));
// Where each man's muzzles were last drawn (world), for his rounds.
const MUZ_AT = [];
const add2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
// His hands, gun and pose for everything but being thrown about (body units, facing right).
function armsOf(m, i, s, clock, ft) {
  const gun = GUNS[m.gun];
  const one = !gun.fore;
  let P = { ...stand(Math.sin(clock / 640 + i)), face: s.face };
  let near = [8, -27];
  let far = null;
  let far2 = null;
  let aim = -0.03;
  let art = m.gun;
  let extra = null;
  const twoUp = () => {
    near = one ? [13.5, -30] : [7.6, -27];
    if (m.gun === 'revolver') far2 = [12.5, -28.5];
    else if (one) far = [near[0] - 1.2, near[1] + 1.6];
  };
  if (s.p === 'walk') {
    // Walking in: the game's walk by distance, gun up over it.
    P = { ...walkPose(Math.abs(s.x - X0)), face: s.face };
    twoUp();
  } else if (s.p !== 'aim') {
    // Peeking, ready, waving: up and alert, knees soft, gun at the shoulder.
    P.hy += 2.5;
    P.lean = s.lean + 0.06;
    P.look = s.look;
    twoUp();
    if (s.p === 'wave') {
      // Two chops of the free hand: in, now.
      const w = 0.5 + 0.5 * Math.sin(s.since / 110);
      far = [mix(2, 13, w), mix(-46, -36, w)];
      far2 = null;
    }
  } else {
    // On his spot, his own stance, settling into it.
    const k = ease(clamp01((ft - arriveAt(i) - 90) / 320));
    const wide = (a, b) => [{ ...P.feet[0], x: mix(P.feet[0].x, a, k) }, { ...P.feet[1], x: mix(P.feet[1].x, b, k) }];
    if (m.stance === 'kneel') {
      P = blendP(P, { ...STATES.kneel[1](0), face: s.face }, k);
      near = [8, -27 + O.hipH * 0.42 * k];
      aim = -0.05;
    } else if (m.stance === 'crouch') {
      P = blendP(P, { ...crouchP(1), face: s.face }, k);
      near = [9.5, -27 + 7.5 * k];
      aim = -0.07;
    } else if (m.stance === 'hip') {
      P.feet = wide(9, -8);
      P.lean = -0.12 * k;
      // Under the arm at the ribs, not down at the waist (Adrian, Dec 14).
      near = lerpP([8, -27], [7.5, -25.5], k);
      aim = -0.06;
    } else if (m.stance === 'side') {
      P.feet = wide(9, -9);
      P.lean = 0.04;
      near = lerpP([13.5, -30], [17, -32], k);
      far2 = lerpP([12.5, -28.5], [15.6, -30], k);
      aim = 0;
    } else if (m.stance === 'ads') {
      P.lean = 0.13 * k;
      P.tilt = 0.2 * k;
      near = [7.2, -28.6];
      aim = -0.03;
    } else {
      // The nervous one: one hand out with the pistol, shaking; the other clutching his tie.
      P.lean = -0.05;
      near = lerpP([13.5, -30], [16.5, -31], k);
      near = [near[0] + Math.sin(clock / 37) * 0.5, near[1] + Math.sin(clock / 29) * 0.6];
      far = lerpP([12.3, -28.4], [3.5, -24.5], k);
      aim = Math.sin(clock / 41) * 0.03;
    }
    if (firing(i, ft) && s.gun !== false) {
      const ks = lastShot(i, ft);
      const since = ks >= 0 ? ft - m.shots[ks] : 1e9;
      const rec = Math.exp(-since / (m.gun === 'shotgun' ? 70 : 42));
      if (m.gun === 'revolver' && ks % 2) far2 = [far2[0] - rec * gun.kick, far2[1] + rec * 0.5];
      else near = [near[0] - rec * gun.kick, near[1] + rec * 0.5];
      aim -= rec * (one ? 0.2 : 0.05);
      if (m.gun === 'drum' || m.gun === 'stick') aim += Math.sin(clock / 23 + i * 2) * 0.03;
      if (m.gun === 'shotgun') GS.pump = -5.5 * bump(span(since, 150, 430));
      P.face = ['angry', 'grit', 'angry', 'focus', 'focus', 'worried'][i];
    } else if (reloading(i, ft) && s.gun !== false) {
      // Out: each fumbles his own way, faster than his hands can go.
      P.face = Math.floor(clock / 300 + i) % 2 ? 'worried' : 'surprised';
      const j = Math.sin(clock / 45 + i);
      if (m.gun === 'drum' || m.gun === 'stick') {
        aim = 0.5 + Math.sin(clock / 70 + i) * 0.06;
        near = [7, near[1] + 3];
        far = add2(near, rotP(aim, [4.2, 6.6 + j * 2.2]));
        far[0] += Math.sin(clock / 33 + i) * 1.4;
        art = `${m.gun}E`;
        extra = m.gun;
      } else if (m.gun === 'shotgun') {
        aim = -0.55;
        near = [7, near[1] + 1];
        far = add2(near, rotP(aim, [5, 4]));
        far[0] += Math.sin(clock / 55) * 1.6;
        extra = 'shell';
      } else if (m.gun === 'revolver') {
        aim = 1.1;
        near = [7, -22];
        far2 = null;
        far = [6.2, -21.4 + j];
        GS.open = 1;
        extra = 'rounds';
      } else {
        aim = 0.7;
        near = [7, -23];
        far = [near[0] + 1, near[1] + 6 + j * 1.8];
        art = 'pistolE';
        extra = 'mag';
      }
    }
    // The nervous one flinches from the rounds glancing back at him.
    if (m.stance === 'nervous') {
      const fl = Math.max(...RICO_NEAR.map((t) => bump(span(ft, t, t + 650))));
      if (fl > 0) {
        P.lean -= 0.22 * fl;
        P.hy += 3 * fl;
        near = [near[0] - 4 * fl, near[1] + 2 * fl];
        P.face = 'surprised';
      }
    }
  }
  if (!one && !far) far = add2(near, rotP(aim, gun.fore));
  return { P, near, far: far ?? [6, -15], far2, aim, art, extra };
}
// A man: where he stands, his pose, his gun, his hands. Keeps his muzzles (world) while he's firing.
function drawMan(g, i, s, clock, ft) {
  if (!s || s.a <= 0.01) return;
  const m = MEN[i];
  g.save();
  if (s.a < 1) g.globalAlpha = s.a;
  // Still in the corridor: only what shows through the doorway; the frame opens as he steps through.
  if (s.d < 1) {
    const k = clamp01((s.d - 0.2) / 0.6);
    g.beginPath();
    g.rect(DOOR.x - 400 * k, RM.back - DOOR.h - 40 * k, DOOR.w + 800 * k, RM.floor - RM.back + DOOR.h + 40 * k + 2);
    g.clip();
  }
  g.translate(s.x, RM.floor - 24 - s.lift);
  g.rotate(s.r);
  g.translate(0, 24);
  const sc = mix(0.9, 1, clamp01(s.d));
  g.scale(sc * s.f, sc);
  const o = { id: m.id, t: clock + i * 377, fedora: ft < HAT_OFF[i], shades: !!m.shades, hair: m.hair };
  GS = { pump: 0, open: 0 };
  let reach;
  let gun = null;
  if (s.p === 'hit') {
    o.pose = { ...STATES.hit[1](3), face: s.face };
    reach = [[-6, -36], [-4, -40]];
  } else if (s.p === 'down') {
    o.pose = { ...stand(), face: 'ko' };
    reach = [[-8, -10], [8, -12]];
  } else if (s.p === 'up') {
    o.pose = { ...stand(Math.sin(clock / 200 + i)), face: s.face };
    reach = [[5, -42], [8, -40]];
  } else if (s.p === 'float') {
    // Floating: legs kicking, arms clawing at nothing.
    o.pose = { ...STATES.air[1](Math.floor(clock / 90 + i) % 7), face: s.face };
    reach = [[6 + Math.sin(clock / 70 + i) * 4, -34 + Math.cos(clock / 90) * 4], [10 + Math.cos(clock / 80 + i) * 4, -30 + Math.sin(clock / 60) * 4]];
  } else if (s.gun === false) {
    o.pose = { ...walkPose(Math.abs(s.x - X0)), face: s.face };
    reach = [[5, -42], [8, -40]];
  } else {
    const A = armsOf(m, i, s, clock, ft);
    o.pose = A.P;
    o.aim = A.aim;
    reach = [A.far, A.near];
    gun = A.art;
    // Behind his hands: the second revolver, the drum or stick he's jamming at it, a shell, a magazine.
    if (A.far2) {
      g.save();
      const gp = rotP(A.aim, GRIP_IN);
      g.translate(A.far2[0] - gp[0], A.far2[1] - gp[1]);
      g.rotate(A.aim);
      gunArt(g, 'revolver', 0);
      g.restore();
      reach = [A.far2, A.near];
    }
    if (A.extra === 'drum') ink(g, '#1c1e22', () => g.arc(A.far[0] + 1, A.far[1] + 2.4, 4.4, 0, TAU), 0.8);
    else if (A.extra === 'stick') ink(g, '#1c1e22', () => g.rect(A.far[0] - 1, A.far[1], 2.8, 9), 0.7);
    else if (A.extra === 'shell') ink(g, '#b8261c', () => g.rect(A.far[0] - 1, A.far[1] - 1.6, 2.4, 3.6), 0.5);
    else if (A.extra === 'mag') ink(g, '#2a2c32', () => g.rect(A.far[0] - 1, A.far[1] - 1, 2.2, 5), 0.5);
    else if (A.extra === 'rounds') for (let k = 0; k < 3; k++) oval(g, '#c9a24a', A.far[0] + k * 1.1 - 1, A.far[1] - 1.5, 0.5, 0.9);
    if (firing(i, ft)) {
      const w = (p) => [s.x + p[0] * s.f, RM.floor - s.lift + p[1]];
      MUZ_AT[i] = [w(add2(A.near, rotP(A.aim, GUNS[m.gun].muz))), A.far2 ? w(add2(A.far2, rotP(A.aim, GUNS[m.gun].muz))) : null];
    }
  }
  mafiaBody(g, o, 0, 0, false, FIGHT_LOOK, reach, gun, gunArt);
  g.restore();
}
// The last man's hips once flung: across the room in a blink, slow through the window, then straight down at you at full speed (thrown
// further out once he's hit you: flingMiss), then the snow: a bounce, a roll onto his back, a slide.
let flingMiss = false;
function flungHip(ft) {
  if (ft < FT.FLING + FLING_FAST) {
    const u = easeIn(span(ft, FT.FLING, FT.FLING + FLING_FAST));
    return { p: [mix(FLY_A, FLY_B, u), FALL_Y0], rot: mix(0.1, -1.45, easeOut(span(ft, FT.FLING, FT.FLING + 160))) };
  }
  if (ft < FT.OUT) return { p: [mix(FLY_B, FLY_TO, span(ft, FT.FLING + FLING_FAST, FT.OUT)), FALL_Y0], rot: -1.45 };
  const s = Math.min(FALL_S, (ft - FT.OUT) / 1000);
  const k = 3.2;
  const hs = flingMiss ? Math.max(0, s - HIT_S) : 0;
  const p = [FLY_TO - (DRIFT / k) * (1 - Math.exp(-k * s)) - KNOCK * (1 - Math.exp(-5 * hs)), FALL_Y0 + 0.5 * GRAV * s * s];
  const rot = -1.45 - Math.PI * 0.68 * (s / FALL_S);
  if (ft < FT.GROUND) return { p, rot };
  const e = ft - FT.GROUND;
  return { p: [p[0] - 24 * easeOut(clamp01(e / 650)), p[1] - 9 * bump(span(e, 0, 280)) - 2.5 * bump(span(e, 280, 440))], rot: mix(rot, -1.5 * Math.PI, easeOut(clamp01(e / 520))), e };
}
function drawFlung(g, ft, clock) {
  const h = flungHip(ft);
  const landed = ft >= FT.GROUND + 120;
  // The dent he made in the snow.
  if (ft >= FT.GROUND) {
    const u = easeOut(clamp01((ft - FT.GROUND) / 300));
    oval(g, 'rgba(110,130,170,.4)', h.p[0] + 6, G - 0.6, 30 * u, 3 * u);
    oval(g, '#eef3fa', h.p[0] + 6, G + 1.6, 34 * u, 1.6 * u);
  }
  g.save();
  g.translate(h.p[0], h.p[1]);
  g.rotate(h.rot);
  g.translate(0, 24);
  mafiaBody(g, { id: MEN[5].id, t: clock, fedora: ft < HAT_OFF[5], hair: MEN[5].hair, pose: { ...(landed ? stand() : STATES.hit[1](3)), face: landed ? 'ko' : 'surprised' } }, 0, 0, false, FIGHT_LOOK, landed ? [[-8, -10], [8, -12]] : [[-6, -36], [-4, -40]], null, null);
  g.restore();
}

// ---------- Their hats (Nov 17, Adrian: the hats fall with real physics; the last one's lands in the snow near him, on its own) ----------
// When each comes off (ms from FIGHT) and how it leaves (units/ms, radians/ms). Then a little simulation, run once per hat: gravity, air
// (much more of it outside, where it sways and drifts down), the ceiling and the side wall inside, bounces on the floor that die out,
// settling upright or crown-down and rocking to rest. Sampled every 20 ms.
const HAT_OFF = [FT.GREG_HIT, FT.WAVE_HIT, FT.CARDS_HIT, FT.CARDS_HIT + 40, FT.FLING + 120 + DROP_MS, FT.GLASS];
const HAT_V = [[-0.16, -0.36, -0.02], [-0.42, -0.22, -0.034], [-0.1, -0.42, 0.024], [-0.22, -0.3, -0.03], [0.03, 0.06, 0.012], [-0.3, -0.05, -0.012]];
const HAT_CROWN = 13;
function hatStart(i) {
  if (i === 5) {
    const h = flungHip(FT.GLASS);
    const p = rotP(h.rot, [1, -21]);
    return [h.p[0] + p[0], h.p[1] + p[1]];
  }
  const s = manAt(MEN[i].keys, HAT_OFF[i]);
  const p = rotP(s.r, [s.f, -21]);
  return [s.x + p[0], RM.floor - 24 - s.lift + p[1]];
}
const hatCache = [];
function hatPath(i) {
  if (hatCache[i]) return hatCache[i];
  const out = i === 5;
  let [x, y] = hatStart(i);
  let [vx, vy, va] = HAT_V[i];
  let a = 0;
  let rest = null;
  const floor = out ? G - 0.5 : RM.floor - 1.2;
  const pts = [];
  const DT = 5;
  for (let t = 0; t <= 6000; t += DT) {
    if (t % 20 === 0) pts.push([x, y, a]);
    if (rest) {
      const u = t - rest.t;
      a = rest.to + (rest.a0 - rest.to) * Math.exp(-u / 220) * Math.cos(u / 70);
      x = rest.x + rest.vx * 90 * (1 - Math.exp(-u / 90));
      continue;
    }
    vy += 0.00144 * DT * (out ? 0.45 : 0.75);
    if (out) {
      vy = Math.min(vy, 0.3);
      vx = vx * 0.993 + Math.sin((t + 40) / 120) * 0.0035;
      va = va * 0.995 + Math.sin(t / 170) * 0.0006;
    } else vx *= 0.9975;
    x += vx * DT;
    y += vy * DT;
    a += va * DT;
    if (!out) {
      if (y < RM.ceil + 10 && vy < 0) {
        y = RM.ceil + 10;
        vy = -vy * 0.3;
      }
      if (x < RM.x0 + 16 && vx < 0) {
        x = RM.x0 + 16;
        vx = -vx * 0.4;
      }
    }
    const up = Math.cos(a) > 0;
    const fy = up ? floor : floor - HAT_CROWN;
    if (y >= fy && vy > 0) {
      y = fy;
      vy = -vy * (out ? 0.12 : 0.34);
      vx *= out ? 0.3 : 0.55;
      va = va * 0.35 + vx * 0.03;
      if (Math.abs(vy) < 0.05) rest = { t, a0: a, to: up ? Math.round(a / TAU) * TAU : Math.round((a - Math.PI) / TAU) * TAU + Math.PI, x, vx };
    }
  }
  hatCache[i] = pts;
  return pts;
}
function hatAt(i, age) {
  const p = hatPath(i);
  const k = Math.max(0, age / 20);
  const j = Math.min(p.length - 1, Math.floor(k));
  const b = p[Math.min(p.length - 1, j + 1)];
  const u = k - Math.floor(k);
  return [mix(p[j][0], b[0], u), mix(p[j][1], b[1], u), mix(p[j][2], b[2], u)];
}
function drawHat(g, i, ft) {
  if (ft < HAT_OFF[i]) return;
  const [x, y, a] = hatAt(i, ft - HAT_OFF[i]);
  const floor = i === 5 ? G : RM.floor;
  const near = clamp01(1 - (floor - y) / 50);
  if (near > 0) oval(g, `rgba(0,0,0,${(0.3 * near).toFixed(2)})`, x, floor - 0.4, 11 * near + 2, 1.4);
  g.save();
  g.translate(x, y);
  g.rotate(a);
  drawFedora(g);
  g.restore();
  // In the snow: a lip of it round the brim once it's down.
  if (i === 5 && floor - y < 2) oval(g, '#eef3fa', x + 1, G + 0.8, 15, 1.8);
}

// ---------- William's shield ----------
// Adrian (Nov 16): the camera close on William as he throws it, slow motion, following the small gadget through the air; landed, it slowly
// and awesomely becomes a shield. Mine, unconfirmed, every stage: a brass puck tumbling end over end; a skid and a small bounce; three
// lights blink on round its rim; three claws snap out and bite the floor; its shell splits and hinges open on a gold core; a mast
// telescopes up in four sections, each locking with a flash; six brass ribs swing up off the floor like a fan opening and lock to the
// lens's line; the rim traces itself up the ribs; the field fills in hex cells from the floor; one bright pulse when it's whole. Bullets
// reach it and glance off (Nov 17); on the whistle it all folds back down. Gold and cream, the room's own light: no colour of its own.
const SEG = SH_H / 4;
const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
// The puck's path: from his hand at the release, a slow tumbling arc (the world slowed), a skid, a small bounce, flat and still.
const PUCK_A = () => [WIL_X - 17, RM.floor - 22];
const PUCK_B = [SHX + 4, RM.floor - 2.6];
function puckAt(ft) {
  const u = span(ft, FT.RELEASE, FT.LAND);
  const a = PUCK_A();
  if (u < 0.84) {
    const v = u / 0.84;
    return { x: mix(a[0], PUCK_B[0] + 18, v), y: mix(a[1], PUCK_B[1], v) - Math.sin(v * Math.PI) * 28, flip: v * TAU * 2 };
  }
  const v = (u - 0.84) / 0.16;
  return { x: mix(PUCK_B[0] + 18, PUCK_B[0], easeOut(v)), y: PUCK_B[1] - Math.sin(v * Math.PI) * 4 * (1 - v), flip: 0 };
}
function drawPuck(g, x, y, flip, lights, shell, core, clock) {
  const c = Math.cos(flip);
  const th = 1.6;
  g.save();
  g.translate(x, y);
  // The body: two-tone brass, a dark band, rivets; seen end over end while it tumbles.
  ink(g, '#6a5230', () => g.ellipse(0, th / 2, 7.4, Math.max(0.6, Math.abs(c) * 2.8) + th * Math.abs(Math.sin(flip)), 0, 0, TAU), 0.9);
  ink(g, '#b08a4a', () => g.ellipse(0, 0, 7.4, Math.max(0.5, Math.abs(c) * 2.8), 0, 0, TAU), 0.8);
  g.fillStyle = '#3a2a16';
  g.fillRect(-6.4, -0.3, 12.8, 0.6);
  for (const dx of [-5, -2.5, 2.5, 5]) oval(g, '#e8c878', dx, -Math.abs(c) * 1.2, 0.35, 0.3);
  // The three lights round the rim.
  for (let k = 0; k < 3; k++) {
    const on = lights > k / 3 + 0.05;
    const lx = -4 + k * 4;
    oval(g, on ? '#fff0c0' : '#4a3a20', lx, 1.2, 0.8, 0.5);
    if (on) addGlow(g, '255,226,150', lx, 1.2, 4, 0.6 + 0.3 * Math.sin(clock / 90 + k));
  }
  // The shell hinging open: two halves of the top swinging back off a gold core.
  if (shell > 0) {
    addGlow(g, '255,214,140', 0, -2, 6 + core * 10, 0.5 + 0.5 * core);
    oval(g, '#fff4d0', 0, -1.6, 1.6 + core, 1.1 + core * 0.6);
    for (const d of [-1, 1]) {
      g.save();
      g.translate(d * 6.6, -0.6);
      g.rotate(-d * shell * 1.9);
      ink(g, '#b08a4a', () => g.ellipse(-d * 3.4, 0, 3.4, 1.4, 0, Math.PI, TAU), 0.7);
      g.restore();
    }
  }
  g.restore();
}
function drawShield(g, ft, clock) {
  if (ft < FT.RELEASE) return;
  const Z = RM.floor;
  const tl = ft - FT.LAND;
  const fold = ease(span(ft, FT.FOLD, FT.FOLD + 420));
  const B = PUCK_B;
  // In the air.
  if (tl < 0) {
    const p = puckAt(ft);
    // A faint trail of where it's been, in the slowed air.
    for (let k = 1; k <= 4; k++) {
      const q = puckAt(ft - k * 40);
      glow(g, '255,226,160', q.x, q.y, 3, 0.12 * (1 - k / 5));
    }
    drawPuck(g, p.x, p.y, p.flip, 0, 0, 0, clock);
    return;
  }
  // Landed: dust off the skid.
  if (tl < 500) for (let k = 0; k < 5; k++) glow(g, '200,180,150', B[0] + 10 + k * 4 - tl * 0.01, Z - 2 - tl * 0.008 * (k % 3), 4 + tl * 0.012, 0.3 * (1 - tl / 500));
  const lights = clamp01((tl - 100) / 300) * (1 - fold);
  const claws = ease(span(tl, 350, 520)) * (1 - fold);
  const shell = ease(span(tl, 560, 980)) * (1 - fold);
  const core = 0.5 + 0.5 * Math.sin(clock / 120);
  for (const d of [-1, 0, 1]) {
    if (!claws) break;
    const tip = [B[0] + d * (6 + claws * 5), Z + 0.2];
    line(g, INK, 2, [[B[0] + d * 4, B[1] + 1], [B[0] + d * (5 + claws * 3), Z - 1.6], tip]);
    line(g, '#8a6a3a', 1, [[B[0] + d * 4, B[1] + 1], [B[0] + d * (5 + claws * 3), Z - 1.6], tip]);
    if (tl > 520 && tl < 640) addGlow(g, '255,220,150', tip[0], tip[1], 5, 1 - (tl - 520) / 120);
  }
  // The mast: four sections, each sliding up with a little overshoot and locking with a flash.
  let top = Z - 3;
  for (let k = 0; k < 4; k++) {
    const m = backOut(span(tl, 1000 + k * 130, 1000 + (k + 1) * 130)) * (1 - fold);
    if (m <= 0) break;
    const y0 = top;
    top -= SEG * m;
    ink(g, k % 2 ? '#7a5e36' : '#6a5230', () => g.rect(B[0] - 1.8 + k * 0.3, top, 3.6 - k * 0.6, y0 - top + 0.6), 0.6);
    const lock = 1000 + (k + 1) * 130;
    if (tl > lock && tl < lock + 120) {
      addGlow(g, '255,236,190', B[0], top, 7, 1 - (tl - lock) / 120);
      g.fillStyle = '#fff4d0';
      g.fillRect(B[0] - 3, top - 0.4, 6, 0.8);
    }
  }
  // The ribs: lying flat along the floor toward them, then swinging up one after another into the lens's line.
  const ribs = [];
  for (let k = 0; k < 6; k++) {
    const y = Z - (SH_H * (k + 1)) / 6;
    const P = [shieldX(y), y];
    const L = Math.hypot(P[0] - B[0], P[1] - (Z - 3));
    const end = Math.atan2(P[1] - (Z - 3), P[0] - B[0]);
    const u = backOut(span(tl, 1450 + k * 70, 1450 + k * 70 + 260));
    if (u <= 0 || fold >= 1) continue;
    const a = mix(Math.PI, end, u * (1 - fold));
    const tip = [B[0] + Math.cos(a) * L, Z - 3 + Math.sin(a) * L];
    line(g, INK, 1.8, [[B[0], Z - 3], tip]);
    line(g, '#b08a4a', 0.8, [[B[0], Z - 3], tip]);
    oval(g, '#fff0c0', tip[0], tip[1], 0.9, 0.9);
    ribs.push(tip);
  }
  // Once it's whole, the shield proper.
  const rim = clamp01((tl - 1850) / 350) * (1 - fold);
  const fill = clamp01((tl - 2000) / 400) * (1 - fold);
  const n = 24;
  const lens = [];
  for (let k = 0; k <= n; k++) {
    const y = Z - (k / n) * SH_H;
    lens.push([shieldX(y), y]);
  }
  if (fill > 0) {
    g.save();
    g.beginPath();
    lens.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
    for (let k = n; k >= 0; k--) g.lineTo(SHX + 3 - 4 * Math.sin((Math.PI * k) / n), lens[k][1]);
    g.closePath();
    g.globalAlpha = Math.min(1, fill * 1.2);
    g.fillStyle = 'rgba(255,226,160,.16)';
    g.fill();
    g.clip();
    const lit = Z - SH_H * fill;
    for (let row = 0; row < 14; row++) {
      for (let col = 0; col < 4; col++) {
        const cx = SHX - 20 + col * 6 + (row % 2) * 3;
        const cy = Z - 3 - row * 6;
        if (cy < lit) continue;
        const fresh = clamp01(1 - (cy - lit) / 14);
        const pulse = 0.18 + 0.12 * Math.sin(clock / 260 + row * 0.7 + col) + fresh * 0.6;
        g.strokeStyle = `rgba(255,236,190,${Math.min(1, pulse).toFixed(2)})`;
        g.lineWidth = 0.5 + fresh * 0.6;
        g.beginPath();
        for (let q = 0; q < 6; q++) {
          const a = (q / 6) * TAU + Math.PI / 6;
          g.lineTo(cx + Math.cos(a) * 3.2, cy + Math.sin(a) * 3.2);
        }
        g.closePath();
        g.stroke();
      }
    }
    // The filling front, bright; then a slow sheen going up it.
    if (fill < 1) {
      g.fillStyle = 'rgba(255,250,230,.6)';
      g.fillRect(SHX - 30, lit - 1, 40, 2);
    }
    const sh = ((clock / 1400) % 1) * (SH_H + 30);
    g.fillStyle = 'rgba(255,250,230,.18)';
    g.fillRect(SHX - 30, Z - sh, 40, 6);
    g.restore();
    g.globalAlpha = 1;
    addGlow(g, '255,220,160', SHX - 8, Z - SH_H / 2, 46, 0.22 * fill, SH_H * 0.7);
  }
  if (rim > 0) {
    const m = Math.max(1, Math.round(n * rim));
    line(g, 'rgba(255,240,200,.95)', 1.4, lens.slice(0, m + 1));
    line(g, 'rgba(201,162,74,.9)', 0.6, lens.slice(0, m + 1).map(([x, y]) => [x + 1.4, y]));
    const tip = lens[m];
    if (rim < 1) addGlow(g, '255,236,190', tip[0], tip[1], 10, 0.9);
  }
  // Whole: one bright pulse off it.
  const done = tl - (FT.OPEN - FT.LAND);
  if (done > 0 && done < 600 && fold === 0) {
    const e = done / 600;
    addGlow(g, '255,240,210', SHX - 8, Z - SH_H / 2, 60 + e * 40, 0.7 * (1 - e), SH_H * 0.8);
    g.strokeStyle = `rgba(255,240,210,${(0.7 * (1 - e)).toFixed(2)})`;
    g.lineWidth = 1.2;
    g.beginPath();
    g.ellipse(SHX - 8, Z - SH_H / 2, 14 + e * 40, SH_H * 0.55 + e * 30, 0, 0, TAU);
    g.stroke();
  }
  drawPuck(g, B[0], B[1], 0, lights, shell, core, clock);
}
// ---------- The rain of fire (Nov 17, Adrian: the rounds reach the shield and glance off it) ----------
// Every round is a tracer from the muzzle that runs all the way into the lens (never cut short: its last frame is drawn on the glass),
// a flash and a lit hex cell where it lands, a ripple; then two in three glance off it, reflected off the lens's curve with some scatter,
// into the ceiling, the floor, the side wall or the damask behind them, a spark and a puff of plaster where they end and a hole left
// there; the rest drop flattened at its foot and pile up. Brass spills and bounces on the floor, smoke hangs off every muzzle, a haze
// builds in the room. All from the shot list, so a seek shows the same thing.
const rnd1 = (k) => {
  const v = Math.sin(k * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};
const shotGeo = new Map();
const RICO_V = 2.2;
function geoOf(i, k, j) {
  const key = i * 100000 + k * 10 + j;
  const had = shotGeo.get(key);
  if (had) return had;
  const mzs = MUZ_AT[i];
  const mz = mzs && (MEN[i].gun === 'revolver' && k % 2 ? mzs[1] ?? mzs[0] : mzs[0]);
  if (!mz) return null;
  const Z = RM.floor;
  const r1 = rnd1(i * 131 + k * 7.13 + j * 3.7);
  const r2 = rnd1(i * 71 + k * 3.31 + j * 9.1);
  const hy = clamp(mz[1] + (r1 - 0.5) * (MEN[i].gun === 'shotgun' ? 34 : 40), Z - SH_H + 8, Z - 5);
  const hx = shieldX(hy) - 1;
  const dist = Math.max(1, Math.hypot(hx - mz[0], hy - mz[1]));
  // The lens's normal there, and the round reflected off it.
  const v = (Z - hy) / SH_H;
  const dXdy = (18 * Math.PI * Math.cos(Math.PI * v)) / SH_H;
  const nl = Math.hypot(1, dXdy);
  const n = [-1 / nl, dXdy / nl];
  const d = [(hx - mz[0]) / dist, (hy - mz[1]) / dist];
  const dn = d[0] * n[0] + d[1] * n[1];
  const rr = rotP((r2 - 0.5) * 1.3, [d[0] - 2 * dn * n[0], d[1] - 2 * dn * n[1]]);
  // Where it ends: the ceiling, the floor, the side wall, or (after a while in the air) the wall behind them.
  let ts = 240;
  let kind = 'wall';
  if (rr[1] < 0) {
    const tc = (RM.ceil + 11 - hy) / (rr[1] * RICO_V);
    if (tc < ts) [ts, kind] = [tc, 'ceil'];
  } else if (rr[1] > 0) {
    const tf = (Z - 0.6 - hy) / (rr[1] * RICO_V);
    if (tf < ts) [ts, kind] = [tf, 'floor'];
  }
  if (rr[0] < 0) {
    const tw = (RM.x0 + 13 - hx) / (rr[0] * RICO_V);
    if (tw < ts) [ts, kind] = [tw, 'side'];
  }
  const s = { mz, hx, hy, dist, fly: dist / 3, rr, ts, kind, end: [hx + rr[0] * RICO_V * ts, hy + rr[1] * RICO_V * ts], rico: j === 0 ? r2 < 0.66 : r2 < 0.2, r1, r2 };
  shotGeo.set(key, s);
  return s;
}
function hexAt(g, x, y, r, a) {
  g.strokeStyle = `rgba(255,240,205,${Math.min(1, a).toFixed(2)})`;
  g.lineWidth = 0.9;
  g.beginPath();
  for (let q = 0; q < 6; q++) {
    const t = (q / 6) * TAU + Math.PI / 6;
    g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r);
  }
  g.closePath();
  g.stroke();
}
// A round's end on a wall: sparks thrown back off it, a puff, and the hole it leaves.
function strike(g, p, kind, e, seed) {
  const hole = kind === 'floor' ? () => line(g, 'rgba(20,12,8,.7)', 0.8, [[p[0] - 2, p[1] - 0.3], [p[0] + 2, p[1] - 0.6]]) : () => {
    oval(g, 'rgba(8,5,3,.85)', p[0], p[1], 0.9, 0.8);
    oval(g, 'rgba(230,214,190,.28)', p[0] - 0.4, p[1] - 0.5, 1.5, 1.1);
  };
  hole();
  if (e > 320) return;
  const u = e / 320;
  const nrm = kind === 'ceil' ? [0, 1] : kind === 'floor' ? [0, -1] : kind === 'side' ? [1, 0] : [0.3 * (rnd1(seed) - 0.5), -0.3];
  if (u < 0.3) addGlow(g, '255,220,150', p[0], p[1], 6, 1 - u / 0.3);
  g.fillStyle = `rgba(255,236,180,${(1 - u).toFixed(2)})`;
  for (let q = 0; q < 5; q++) {
    const a = Math.atan2(nrm[1], nrm[0]) + (rnd1(seed + q) - 0.5) * 2.2;
    const dd = e * 0.05 * (0.6 + rnd1(seed * 3 + q) * 0.8);
    g.fillRect(p[0] + Math.cos(a) * dd, p[1] + Math.sin(a) * dd + (e / 1000) ** 2 * 300, 0.9, 0.9);
  }
  if (kind !== 'floor') glow(g, '210,196,170', p[0] + nrm[0] * 3, p[1] + nrm[1] * 3 + e * 0.01, 3 + e * 0.03, 0.4 * (1 - u));
}
// A spent case: up and back off the gun, a bounce on the floor, then lying there.
function casing(x0, y0, age, r) {
  const g0 = 0.0012;
  const Z = RM.floor - 0.7;
  const vx = -(0.02 + r * 0.03);
  const vy = -0.15 - r * 0.05;
  const t1 = (-vy + Math.sqrt(vy * vy + 2 * g0 * Math.max(0, Z - y0))) / g0;
  if (age < t1) return [x0 + vx * age, y0 + vy * age + 0.5 * g0 * age * age, age / 30];
  const vy1 = -0.3 * (vy + g0 * t1);
  const t2 = (-2 * vy1) / g0;
  const x1 = x0 + vx * t1;
  if (age < t1 + t2) {
    const a = age - t1;
    return [x1 + vx * 0.5 * a, Z + vy1 * a + 0.5 * g0 * a * a, age / 30];
  }
  return [x1 + vx * 0.5 * t2, Z, 0];
}
// A tracer from tail p0 to head p1, w its width: a wedge from nothing to the head in orange, a shorter white-hot core.
function tracer(g, p0, p1, w) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const wedge = (from, width, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(from[0], from[1]);
    g.lineTo(p1[0] + nx * width, p1[1] + ny * width);
    g.arc(p1[0], p1[1], width, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
    g.closePath();
    g.fill();
  };
  wedge(p0, 1.5 * w, 'rgba(255,150,60,.35)');
  wedge(lerpP(p0, p1, 0.35), 0.9 * w, 'rgba(255,196,110,.8)');
  wedge(lerpP(p0, p1, 0.7), 0.55 * w, 'rgba(255,252,236,1)');
}
function drawFire(g, ft, clock) {
  const Z = RM.floor;
  let slugs = 0;
  for (let i = 0; i < MEN.length; i++) {
    const m = MEN[i];
    const gun = GUNS[m.gun];
    const last = lastShot(i, ft);
    const pel = gun.pellets ?? 1;
    for (let k = 0; k <= last; k++) {
      const age = ft - m.shots[k];
      for (let j = 0; j < pel; j++) {
        const s = geoOf(i, k, j);
        if (!s) continue;
        if (age < s.fly + 18) {
          // In flight; its last frame lies on the glass.
          const u = Math.min(1, age / s.fly);
          const u0 = Math.max(0, u - Math.min(1, 46 / s.dist));
          const p0 = [mix(s.mz[0], s.hx, u0), mix(s.mz[1], s.hy, u0)];
          const p1 = [mix(s.mz[0], s.hx, u), mix(s.mz[1], s.hy, u)];
          // Nov 30 (Adrian: better bullets): a tracer, not a ruled line: a tail tapering to nothing, an orange body, a white-hot head
          // with its glow; pellets thinner.
          tracer(g, p0, p1, j === 0 ? 1 : 0.55);
          if (j === 0) addGlow(g, '255,200,120', p1[0], p1[1], 5, 0.8);
          continue;
        }
        const e = age - s.fly;
        // On the lens: the flash with a flare across it, the cell it lit, a ripple.
        if (e < 90) {
          addGlow(g, '255,236,190', s.hx, s.hy, j ? 5 : 9, 1 - e / 90);
          if (j === 0) line(g, `rgba(255,232,190,${(0.5 * (1 - e / 90)).toFixed(2)})`, 0.6, [[s.hx - 16, s.hy], [s.hx + 10, s.hy]]);
        }
        if (e < 260) hexAt(g, s.hx - 2, s.hy, 3.2, (1 - e / 260) * 0.9);
        if (j === 0 && e < 300) {
          const q = e / 300;
          g.strokeStyle = `rgba(255,240,200,${(0.7 * (1 - q)).toFixed(2)})`;
          g.lineWidth = 0.8;
          g.beginPath();
          g.ellipse(s.hx, s.hy, 2 + q * 5, 4 + q * 12, 0, Math.PI * 0.5, Math.PI * 1.5);
          g.stroke();
        }
        if (s.rico) {
          // Glancing off: a streak on its new line, then its end.
          if (e < s.ts + 20) {
            const hd = Math.min(e, s.ts);
            const a = [s.hx + s.rr[0] * RICO_V * Math.max(0, hd - 14), s.hy + s.rr[1] * RICO_V * Math.max(0, hd - 14)];
            const b = [s.hx + s.rr[0] * RICO_V * hd, s.hy + s.rr[1] * RICO_V * hd];
            line(g, `rgba(255,236,190,${(0.85 - 0.4 * (hd / s.ts)).toFixed(2)})`, j ? 0.5 : 0.8, [a, b]);
          } else if (j === 0 || e < s.ts + 320) strike(g, s.end, s.kind, e - s.ts, i * 31 + k);
        } else {
          // Flattened, down the lens's face to its foot; then lying in the pile there.
          const y = s.hy + 0.5 * 0.0011 * e * e;
          if (y < Z - 0.8) {
            g.fillStyle = '#a8a294';
            g.fillRect(s.hx - 0.6 + e * 0.004, y, 1.4, 0.9);
          } else slugs++;
        }
      }
      // Brass out of the port, bouncing; the pump's red shell a moment after.
      if (gun.brass && age < 2400 && MUZ_AT[i]?.[0]) {
        const p = [MUZ_AT[i][0][0] - (gun.muz[0] - gun.port[0]), MUZ_AT[i][0][1] - 1.4];
        const c = casing(p[0], p[1], age, rnd1(i * 17 + k));
        g.save();
        g.translate(c[0], c[1]);
        g.rotate(c[2] + k);
        g.fillStyle = '#c9a24a';
        g.fillRect(-0.9, -0.4, 1.8, 0.8);
        g.restore();
      } else if (gun.brass && MUZ_AT[i]?.[0] && k % 2 === 0) {
        const c = casing(MUZ_AT[i][0][0] - (gun.muz[0] - gun.port[0]), MUZ_AT[i][0][1] - 1.4, 1e5, rnd1(i * 17 + k));
        g.fillStyle = 'rgba(201,162,74,.85)';
        g.fillRect(c[0] - 0.9, Z - 1.1, 1.8, 0.8);
      }
      if (m.gun === 'shotgun' && MUZ_AT[i]?.[0] && age > 300) {
        const c = casing(MUZ_AT[i][0][0] - gun.muz[0], MUZ_AT[i][0][1] - 1.6, age - 300, rnd1(i * 23 + k));
        g.save();
        g.translate(c[0], c[1]);
        g.rotate(c[2]);
        g.fillStyle = '#b8261c';
        g.fillRect(-1.3, -0.6, 2.6, 1.2);
        g.fillStyle = '#c9a24a';
        g.fillRect(0.7, -0.6, 0.6, 1.2);
        g.restore();
      }
      // Smoke off the muzzle, every other round, rising and spreading.
      if (k % 2 === 0 && age < 1800 && MUZ_AT[i]?.[0]) {
        const mz = MUZ_AT[i][k % 4 === 2 && MUZ_AT[i][1] ? 1 : 0];
        glow(g, '150,144,138', mz[0] + age * 0.006, mz[1] - age * 0.012, 3 + age * 0.011, 0.16 * (1 - age / 1800));
      }
    }
    // The flash at the muzzle, every round: a cone of fire and a flare.
    if (firing(i, ft) && last >= 0 && MUZ_AT[i]) {
      const e = ft - m.shots[last];
      const mz = m.gun === 'revolver' && last % 2 && MUZ_AT[i][1] ? MUZ_AT[i][1] : MUZ_AT[i][0];
      const big = m.gun === 'shotgun' ? 1.8 : 1;
      if (e < 50) {
        const a = 1 - e / 50;
        addGlow(g, '255,214,140', mz[0] + 2, mz[1], 10 * big, a);
        line(g, `rgba(255,226,170,${(0.45 * a).toFixed(2)})`, 0.7, [[mz[0] - 18, mz[1]], [mz[0] + 26 * big, mz[1]]]);
        g.fillStyle = `rgba(255,246,210,${a.toFixed(2)})`;
        g.beginPath();
        g.moveTo(mz[0], mz[1] - 1.8 * big);
        g.lineTo(mz[0] + 10 * big, mz[1]);
        g.lineTo(mz[0], mz[1] + 1.8 * big);
        g.closePath();
        g.fill();
      }
    }
  }
  // The pile of flattened rounds at the lens's foot.
  g.fillStyle = '#9a968c';
  for (let q = 0; q < Math.min(70, slugs); q++) g.fillRect(SHX - 22 + rnd1(q * 5.3) * 16, Z - 1 - (q % 3) * 0.6, 1.4, 0.8);
  // The two that come back at the nervous one: off the lens, into the floor at his feet and the door frame by him.
  RICO_NEAR.forEach((t, q) => {
    const e = ft - t;
    if (e < 0) return;
    const from = [shieldX(Z - 30 - q * 20), Z - 30 - q * 20];
    const to = q ? [DOOR.x + DOOR.w + 2, Z - 54] : [MEN[5].x + 16, Z - 0.6];
    if (e < 160) {
      const u = e / 160;
      line(g, 'rgba(255,236,190,.9)', 0.9, [lerpP(from, to, Math.max(0, u - 0.12)), lerpP(from, to, u)]);
    } else strike(g, to, q ? 'side' : 'floor', e - 160, 900 + q);
  });
}
// The gunsmoke hanging in the room from the first rounds until long after.
function drawHaze(g, ft, clock) {
  const d = clamp01((ft - FT.FIRE) / 2500) * (1 - span(ft, FT.FIRE_END + 2500, FT.FIRE_END + 9000));
  if (d <= 0) return;
  for (let k = 0; k < 7; k++) glow(g, '128,118,108', X0 + 150 + k * 72 + Math.sin(clock / 3000 + k) * 22, RM.floor - 52 - (k % 3) * 14 - Math.sin(clock / 2100 + k) * 4, 74, 0.3 * d, 34);
}

// ---------- The room ----------
let roomPic = null;
// Baked once, rich: oxblood damask, a picture rail, panelling with highlights, a parquet edge and a long red rug with a gold border, a
// coffered ceiling, a crystal chandelier and two sconces, a marble fireplace, his portrait (the hat, the red band), a bookcase, a
// sideboard of decanters, the low table and the armchair at the far end, a wall clock; the cut slabs dark so it reads as a section.
// Nov 30 (Adrian: "it looks so cheap", the flooring, walls, tables, the cropped carpet, the fire, the painting; triple A): rebuilt in the
// War Room's way. The wall: oxblood damask printed in two tones, a moulded cornice with dentils, a picture rail throwing its shadow, a
// raised-panel walnut wainscot (every panel bevelled, lit from above), a skirting; the chimney breast standing out round the fireplace.
// The floor's top (2.5D): oak boards running back to the room's vanishing point, staggered joints, the runner laid on them in perspective
// with its border, medallions and fringed ends. A marble fireplace (pilasters, frieze, shelf with its top, the firebox's brick and soot,
// the grate and logs, the brass fender, the hearth), a moonlit landscape in a gilt frame over it, the Boss's portrait under a picture
// light, a brass chandelier with candles and drops, tulip sconces, a sideboard with decanters, a panelled door in its architrave, the
// bookcase in depth, the side table and a wing chair for the Illusionist. Every shape and colour mine, unseen.
const WOOD = { d: '#1e120b', m: '#3a2416', l: '#55361f', hi: 'rgba(255,214,160,.16)' };
// A raised panel: the frame's sunk edge, four bevels (top and left catch the light), the field.
function panel(g, x, y, w, h, c = WOOD) {
  g.fillStyle = 'rgba(0,0,0,.35)';
  g.fillRect(x - 0.6, y - 0.6, w + 1.2, h + 1.2);
  const b = Math.min(3, w / 5, h / 5);
  const q = (list, f) => {
    g.beginPath();
    g.moveTo(list[0][0], list[0][1]);
    for (const p of list.slice(1)) g.lineTo(p[0], p[1]);
    g.closePath();
    g.fillStyle = f;
    g.fill();
  };
  q([[x, y], [x + w, y], [x + w - b, y + b], [x + b, y + b]], '#5f3d24');
  q([[x, y], [x + b, y + b], [x + b, y + h - b], [x, y + h]], '#4c311d');
  q([[x + w, y], [x + w, y + h], [x + w - b, y + h - b], [x + w - b, y + b]], '#24160d');
  q([[x, y + h], [x + w, y + h], [x + w - b, y + h - b], [x + b, y + h - b]], '#1c110a');
  g.fillStyle = c.m;
  g.fillRect(x + b, y + b, w - b * 2, h - b * 2);
  // Grain along the field, faint.
  for (let k = 1; k < 4; k++) line(g, 'rgba(20,10,4,.22)', 0.4, [[x + b + 1, y + b + ((h - b * 2) * k) / 4 + Math.sin(x + k) * 0.6], [x + w - b - 1, y + b + ((h - b * 2) * k) / 4 + Math.cos(x * 0.7 + k) * 0.6]]);
  g.fillStyle = c.hi;
  g.fillRect(x + b, y + b, w - b * 2, 0.8);
}
// A moulding running along: a stack of [height, colour] bands, top down, from y.
function moulding(g, x0, x1, y, bands) {
  for (const [h, c] of bands) {
    g.fillStyle = c;
    g.fillRect(x0, y, x1 - x0, h);
    y += h;
  }
  return y;
}
// A soft shadow under a ledge on the wall (no ruled edge): dark at the top, gone in h.
function underShade(g, x0, x1, y, h, a = 0.4) {
  const f = g.createLinearGradient(0, y, 0, y + h);
  f.addColorStop(0, `rgba(6,2,2,${a})`);
  f.addColorStop(1, 'rgba(6,2,2,0)');
  g.fillStyle = f;
  g.fillRect(x0, y, x1 - x0, h);
}
// A gilt frame round (x, y, w, h): carved outer edge, a lit top-left bevel, a dark sight edge.
function gilt(g, x, y, w, h, t = 4) {
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.fillRect(x + 1.5, y + 2, w + 1, h + 1.5);
  g.fillStyle = '#7a5a22';
  g.fillRect(x, y, w, h);
  g.fillStyle = '#d9b44a';
  g.fillRect(x, y, w, 1.2);
  g.fillRect(x, y, 1.2, h);
  g.fillStyle = '#b8902e';
  g.fillRect(x + 1.2, y + 1.2, w - 2.4, t - 1.6);
  g.fillRect(x + 1.2, y + 1.2, t - 1.6, h - 2.4);
  g.fillStyle = '#5a3e14';
  g.fillRect(x + 1.2, y + h - t + 0.4, w - 2.4, t - 1.6);
  g.fillRect(x + w - t + 0.4, y + 1.2, t - 1.6, h - 2.4);
  // Beads along the frame.
  g.fillStyle = 'rgba(255,236,170,.55)';
  for (let px = x + 3; px < x + w - 2; px += 2.4) g.fillRect(px, y + t - 1.2, 0.8, 0.8);
  // Corner ornaments.
  for (const [cx, cy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    oval(g, '#c9a24a', cx, cy, 2.6, 2.6);
    oval(g, 'rgba(255,240,190,.7)', cx - 0.6, cy - 0.7, 1, 1);
  }
  g.fillStyle = '#120b06';
  g.fillRect(x + t - 0.6, y + t - 0.6, w - t * 2 + 1.2, h - t * 2 + 1.2);
}
function bakeRoom() {
  if (roomPic) return roomPic;
  const box = [RM.x0 - 16, RM.ceil - 14, RM.x1 - RM.x0 + 34, RM.floor - RM.ceil + 32];
  // Nov 30: 5 a unit on a PC, the close shots push in past 4x (one bake, ~3.4 Mpx).
  const k = PHONE ? 2.5 : 5;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  const { x0, x1, ceil } = RM;
  const floor = RM.back;
  const H = floor - ceil;
  const rnd = (() => {
    let s = 7741;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  })();
  const fx = x0 + 450;
  const px = x0 + 560;
  // The wall: oxblood, the damask printed in a dark shadow and a gold top, offset, so it reads raised.
  g.fillStyle = '#2e1412';
  g.fillRect(x0, ceil, x1 - x0, H);
  const motif = (x, y, s, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(x, y - 5 * s);
    g.bezierCurveTo(x + 4 * s, y - 2 * s, x + 4 * s, y + 2 * s, x, y + 5 * s);
    g.bezierCurveTo(x - 4 * s, y + 2 * s, x - 4 * s, y - 2 * s, x, y - 5 * s);
    g.fill();
    g.beginPath();
    g.ellipse(x, y - 6.6 * s, 1 * s, 1.3 * s, 0, 0, TAU);
    g.ellipse(x - 3.2 * s, y + 4.2 * s, 1.4 * s, 0.8 * s, 0.6, 0, TAU);
    g.ellipse(x + 3.2 * s, y + 4.2 * s, 1.4 * s, 0.8 * s, -0.6, 0, TAU);
    g.fill();
  };
  for (let y = ceil + 22, row = 0; y < floor - 40; y += 12, row++) {
    for (let x = x0 + 8 + (row % 2) * 9; x < x1; x += 18) {
      motif(x + 0.6, y + 0.7, 0.9, 'rgba(10,2,2,.35)');
      motif(x, y, 0.9, 'rgba(201,150,90,.11)');
      oval(g, 'rgba(201,162,74,.12)', x + 9, y + 6, 0.7, 0.7);
    }
  }
  // The chimney breast stands out a little round the fireplace: lighter, its edges turning away in a soft shade.
  const cb0 = fx - 70;
  const cb1 = fx + 70;
  g.fillStyle = 'rgba(255,200,160,.05)';
  g.fillRect(cb0, ceil, cb1 - cb0, H);
  for (const [xa, dir] of [[cb0, 1], [cb1, -1]]) {
    const f = g.createLinearGradient(xa, 0, xa + dir * 7, 0);
    f.addColorStop(0, 'rgba(0,0,0,.4)');
    f.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = f;
    g.fillRect(Math.min(xa, xa + dir * 7), ceil, 7, H);
    g.fillStyle = 'rgba(255,220,180,.12)';
    g.fillRect(xa + (dir > 0 ? 0 : -0.8), ceil, 0.8, H);
  }
  // The cornice: a dark cove, dentils with lit tops, a gold bead, an ogee; its shadow on the wall under it.
  let y = moulding(g, x0, x1, ceil, [[4, '#170c08'], [2, '#3c2414'], [1, 'rgba(255,214,150,.3)']]);
  for (let x = x0 + 1; x < x1; x += 5) {
    g.fillStyle = '#4a2e1a';
    g.fillRect(x, y, 3.2, 3.6);
    g.fillStyle = 'rgba(255,220,170,.28)';
    g.fillRect(x, y, 3.2, 0.7);
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(x + 3.2, y, 1.8, 3.6);
  }
  y = moulding(g, x0, x1, y + 3.6, [[1, '#c9a24a'], [2.2, '#3a2214'], [1.2, '#2a180e']]);
  underShade(g, x0, x1, y, 8, 0.5);
  // The picture rail just under the cornice, its shadow.
  const rail = ceil + 19;
  moulding(g, x0, x1, rail, [[0.8, 'rgba(255,214,160,.35)'], [1.6, '#4a2e1a'], [0.8, '#1a0e08']]);
  underShade(g, x0, x1, rail + 3.2, 4, 0.35);
  // The wainscot: chair rail, raised panels between stiles, the skirting. Panels 34 apart, spaced round the door and the fireplace.
  const wt = floor - 40;
  g.fillStyle = WOOD.d;
  g.fillRect(x0, wt, x1 - x0, 40);
  const skip = [[DOOR.x - 10, DOOR.x + DOOR.w + 10], [fx - 46, fx + 46]];
  for (let x = x0 + 6; x < x1 - 34; x += 36) {
    if (skip.some(([a, b]) => x + 32 > a && x < b)) continue;
    panel(g, x, wt + 7, 30, 21);
  }
  y = moulding(g, x0, x1, wt - 3, [[0.8, 'rgba(255,220,170,.4)'], [2.2, '#5a3a22'], [1, '#2a180e'], [0.8, '#c9a24a'], [1, '#1a0e08']]);
  underShade(g, x0, x1, wt, 4, 0.3);
  // The skirting: a board with a lit bead, its foot dark where it meets the boards.
  moulding(g, x0, x1, floor - 9, [[0.8, 'rgba(255,220,170,.35)'], [1.4, '#4a2e1a'], [5.6, '#2a190f'], [1.2, '#140a05']]);
  // The floor's top: oak boards running back to the room's vanishing point (vx), each its own tone, joints staggered; a sheen by the fire.
  const fb = RM.back;
  const ff = RM.front;
  const vx = (x0 + x1) / 2;
  const s = D.sOf(-D.DZ) / D.sOf(D.DZ);
  const toFront = (x) => vx + (x - vx) * s;
  g.fillStyle = '#3a2416';
  g.fillRect(x0 - 2, fb, x1 - x0 + 4, ff - fb);
  const BW = 9;
  for (let x = x0 - 30, i = 0; x < x1 + 30; x += BW, i++) {
    const t = rnd();
    g.fillStyle = t < 0.25 ? '#45291a' : t < 0.5 ? '#3c2416' : t < 0.75 ? '#4a2e1c' : '#352013';
    g.beginPath();
    g.moveTo(x, fb);
    g.lineTo(x + BW, fb);
    g.lineTo(toFront(x + BW), ff);
    g.lineTo(toFront(x), ff);
    g.closePath();
    g.fill();
    line(g, 'rgba(10,5,2,.6)', 0.35, [[x, fb], [toFront(x), ff]]);
    // A butt joint across the board somewhere along it.
    const u = 0.2 + rnd() * 0.6;
    const yy = fb + (ff - fb) * u;
    const xa = x + (toFront(x) - x) * u;
    const xb = x + BW + (toFront(x + BW) - x - BW) * u;
    line(g, 'rgba(10,5,2,.5)', 0.35, [[xa, yy], [xb, yy]]);
    g.fillStyle = 'rgba(255,220,170,.06)';
    g.fillRect(Math.min(xa, xb), yy + 0.4, Math.abs(xb - xa), 0.5);
  }
  // The back edge sits in the skirting's shadow, the front edge catches the light (the brightest line, docs/art-upgrade.md).
  underShade(g, x0 - 2, x1 + 2, fb, 4, 0.55);
  g.fillStyle = 'rgba(255,220,170,.22)';
  g.fillRect(x0 - 2, ff - 1, x1 - x0 + 4, 1);
  // The runner, laid in perspective, from by the door to past the fireplace: fringe, border, field, medallions.
  const ra = x0 + 186;
  const rb = x0 + 664;
  const ry0 = fb + (ff - fb) * 0.2;
  const ry1 = fb + (ff - fb) * 0.86;
  const at = (x, v) => {
    const yy = ry0 + (ry1 - ry0) * v;
    const u = (yy - fb) / (ff - fb);
    return [x + (toFront(x) - x) * u, yy];
  };
  const quadAt = (xa, xb, va, vb, fill) => {
    const p = [at(xa, va), at(xb, va), at(xb, vb), at(xa, vb)];
    g.beginPath();
    g.moveTo(...p[0]);
    for (const q of p.slice(1)) g.lineTo(...q);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  };
  // Its shadow on the boards, then the rug.
  quadAt(ra + 1, rb + 1, 0.06, 1.08, 'rgba(0,0,0,.35)');
  quadAt(ra, rb, 0, 1, '#4a1410');
  quadAt(ra + 2, rb - 2, 0.12, 0.88, '#1c0c0a');
  quadAt(ra + 3, rb - 3, 0.18, 0.82, '#7a1d16');
  quadAt(ra + 3, rb - 3, 0.18, 0.24, '#8e261c');
  // The border's pattern: small gold lozenges both long edges; the field's medallions, squashed by the floor's angle.
  for (let x = ra + 5; x < rb - 4; x += 5) {
    for (const v of [0.06, 0.94]) {
      const [cx, cy] = at(x, v);
      g.fillStyle = 'rgba(217,180,74,.7)';
      g.beginPath();
      g.moveTo(cx - 1.6, cy);
      g.lineTo(cx, cy - 0.7);
      g.lineTo(cx + 1.6, cy);
      g.lineTo(cx, cy + 0.7);
      g.closePath();
      g.fill();
    }
  }
  for (let x = ra + 30; x < rb - 20; x += 56) {
    const [cx, cy] = at(x, 0.5);
    g.save();
    g.translate(cx, cy);
    g.scale(1, 0.32);
    g.fillStyle = '#5a140f';
    g.beginPath();
    g.moveTo(0, -14);
    g.lineTo(18, 0);
    g.lineTo(0, 14);
    g.lineTo(-18, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(217,180,74,.65)';
    g.lineWidth = 1.4;
    g.stroke();
    g.fillStyle = '#c9a24a';
    g.beginPath();
    g.arc(0, 0, 4, 0, TAU);
    g.fill();
    g.fillStyle = '#1c0c0a';
    g.beginPath();
    g.arc(0, 0, 2, 0, TAU);
    g.fill();
    g.restore();
  }
  // The nap's sheen along it, toward the fire.
  quadAt(fx - 90, fx + 90, 0.2, 0.5, 'rgba(255,170,110,.08)');
  // Fringe at both ends: cream threads splaying out over the boards.
  for (const [xe, d] of [[ra, -1], [rb, 1]]) {
    for (let v = 0.02; v < 0.99; v += 0.05) {
      const [cx, cy] = at(xe, v);
      line(g, 'rgba(232,218,184,.85)', 0.5, [[cx, cy], [cx + d * (2.6 + Math.sin(v * 40) * 0.8), cy + 0.3]]);
    }
  }
  // The section below the floor's front edge, the corner and the pier: the wall's own stone (unchanged).
  // ---- The door: architrave, its head, the transom's dark glass (the leaf is live, roomLight).
  {
    const dx = DOOR.x;
    const top = floor - DOOR.h;
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(dx - 9, top - 14, DOOR.w + 20, DOOR.h + 14);
    for (const ax of [dx - 7, dx + DOOR.w]) {
      g.fillStyle = '#4a2e1a';
      g.fillRect(ax, top - 2, 7, DOOR.h + 2);
      g.fillStyle = 'rgba(255,220,170,.3)';
      g.fillRect(ax, top - 2, 0.9, DOOR.h + 2);
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(ax + 5.4, top - 2, 1.6, DOOR.h + 2);
      g.fillStyle = '#2a190f';
      g.fillRect(ax - 1, floor - 9, 9, 9);
    }
    moulding(g, dx - 10, dx + DOOR.w + 10, top - 12, [[0.8, 'rgba(255,220,170,.4)'], [3, '#5a3a22'], [1, '#c9a24a'], [5, '#3a2416'], [2.2, '#1a0e08']]);
    g.fillStyle = '#0a0604';
    g.fillRect(dx, top, DOOR.w, DOOR.h);
  }
  // ---- The sideboard (2.5D): its top seen from above, two doors, brass pulls, legs; decanters, glasses, a silver tray.
  {
    const sx = x0 + 212;
    const sw = 64;
    const st = floor - 30;
    oval(g, 'rgba(0,0,0,.35)', sx + sw / 2, floor + 1, sw * 0.55, 2.4);
    g.fillStyle = 'rgba(0,0,0,.35)';
    g.fillRect(sx + 3, st - 10, sw - 2, 16);
    ink(g, '#2a190f', () => g.rect(sx, st, sw, 24), 1);
    panel(g, sx + 3, st + 4, sw / 2 - 4.5, 16);
    panel(g, sx + sw / 2 + 1.5, st + 4, sw / 2 - 4.5, 16);
    for (const kx of [sx + sw / 2 - 3, sx + sw / 2 + 3]) oval(g, '#c9a24a', kx, st + 12, 0.9, 0.9);
    // The top: a thick slab with its upper face showing.
    ink(g, '#5a3a22', () => {
      g.moveTo(sx - 3, st);
      g.lineTo(sx + sw + 3, st);
      g.lineTo(sx + sw + 1, st - 4);
      g.lineTo(sx - 1, st - 4);
      g.closePath();
    }, 0.8);
    g.fillStyle = 'rgba(255,220,170,.3)';
    g.fillRect(sx - 2, st - 0.8, sw + 4, 0.8);
    for (const lx of [sx + 3, sx + sw - 5]) ink(g, '#1e120b', () => g.rect(lx, st + 24, 2.4, floor - st - 24), 0.6);
    ink(g, '#9aa0aa', () => g.ellipse(sx + 46, st - 3, 12, 2, 0, 0, TAU), 0.6);
    // Decanters: cut glass over amber, a lit edge, stoppers.
    for (const [dxx, hh, liq] of [[sx + 10, 15, '#8a4a18'], [sx + 21, 12, '#5a1a14'], [sx + 41, 13, '#a8701c']]) {
      ink(g, liq, () => {
        g.moveTo(dxx - 3.6, st - 4);
        g.lineTo(dxx + 3.6, st - 4);
        g.quadraticCurveTo(dxx + 4.4, st - hh * 0.6, dxx + 1.4, st - hh * 0.75);
        g.lineTo(dxx + 1.2, st - hh);
        g.lineTo(dxx - 1.2, st - hh);
        g.lineTo(dxx - 1.4, st - hh * 0.75);
        g.quadraticCurveTo(dxx - 4.4, st - hh * 0.6, dxx - 3.6, st - 4);
        g.closePath();
      }, 0.6);
      g.fillStyle = 'rgba(255,240,210,.5)';
      g.fillRect(dxx - 2.6, st - hh * 0.6, 0.8, hh * 0.4);
      oval(g, 'rgba(220,235,255,.7)', dxx, st - hh - 1.4, 1.6, 1.6);
    }
    for (const gx of [sx + 50, sx + 54]) {
      ink(g, 'rgba(200,220,235,.35)', () => g.rect(gx - 1.4, st - 9, 2.8, 4), 0.4);
      line(g, 'rgba(200,220,235,.5)', 0.5, [[gx, st - 5], [gx, st - 3.4]]);
    }
  }
  // ---- The fireplace: hearth, pilasters, frieze, shelf, firebox (brick, soot, the grate and its logs), the brass fender.
  {
    // A mantel a third of the wall's height (the men are 58 tall, the wall 95).
    const top = floor - 42;
    const ow = 30;
    const oh = 26;
    // The hearth stone on the floor's top, its front edge lit.
    g.beginPath();
    g.moveTo(fx - 52, fb);
    g.lineTo(fx + 52, fb);
    g.lineTo(toFront(fx + 52) - 4, fb + (ff - fb) * 0.34);
    g.lineTo(toFront(fx - 52) + 4, fb + (ff - fb) * 0.34);
    g.closePath();
    g.fillStyle = '#2a2622';
    g.fill();
    g.fillStyle = 'rgba(220,210,190,.25)';
    g.fillRect(fx - 50, fb + (ff - fb) * 0.34 - 0.8, 100, 0.8);
    // The surround's shadow on the breast, then the marble.
    g.fillStyle = 'rgba(0,0,0,.4)';
    g.fillRect(fx - 44, top - 4, 92, floor - top + 4);
    const marble = (x, yy, w, h, dark = 0) => {
      const f = g.createLinearGradient(x, 0, x + w, 0);
      f.addColorStop(0, dark ? '#bfb5a2' : '#e6ddca');
      f.addColorStop(0.5, dark ? '#a99f8c' : '#d6ccb6');
      f.addColorStop(1, dark ? '#8e8574' : '#b8ad97');
      g.fillStyle = f;
      g.fillRect(x, yy, w, h);
      for (let v = 0; v < 3; v++) {
        g.strokeStyle = 'rgba(140,126,108,.18)';
        g.lineWidth = 0.35;
        g.beginPath();
        let vx2 = x + rnd() * w;
        g.moveTo(vx2, yy);
        for (let yy2 = yy; yy2 < yy + h; yy2 += 4) g.lineTo((vx2 += (rnd() - 0.5) * 3), yy2);
        g.stroke();
      }
    };
    // Pilasters: a plinth, the fluted shaft, a capital.
    for (const pxx of [fx - 40, fx + 28]) {
      marble(pxx, top + 10, 12, floor - top - 10);
      for (let fl = 0; fl < 3; fl++) {
        g.fillStyle = 'rgba(90,80,64,.3)';
        g.fillRect(pxx + 2.4 + fl * 3.2, top + 16, 1.2, floor - top - 26);
        g.fillStyle = 'rgba(255,250,236,.35)';
        g.fillRect(pxx + 3.6 + fl * 3.2, top + 16, 0.6, floor - top - 26);
      }
      marble(pxx - 1.5, floor - 8, 15, 8, 1);
      marble(pxx - 1.5, top + 8, 15, 4, 1);
      g.strokeStyle = 'rgba(40,32,24,.6)';
      g.lineWidth = 0.6;
      g.strokeRect(pxx, top + 10, 12, floor - top - 10);
    }
    // The frieze between them, a carved shell in its middle.
    marble(fx - 28, top + 4, 56, 12);
    g.fillStyle = 'rgba(110,96,78,.4)';
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(fx, top + 14);
      g.lineTo(fx + i * 2.6 - 1, top + 7);
      g.lineTo(fx + i * 2.6 + 1, top + 7);
      g.closePath();
      g.fill();
    }
    // The shelf: its top face from above, its front edge lit, the moulding under it.
    g.beginPath();
    g.moveTo(fx - 48, top + 2);
    g.lineTo(fx + 48, top + 2);
    g.lineTo(fx + 46, top - 3);
    g.lineTo(fx - 46, top - 3);
    g.closePath();
    g.fillStyle = '#efe7d6';
    g.fill();
    marble(fx - 48, top + 2, 96, 3, 1);
    g.fillStyle = 'rgba(255,252,240,.8)';
    g.fillRect(fx - 48, top + 1.6, 96, 0.8);
    underShade(g, fx - 44, fx + 44, top + 5, 3, 0.45);
    // The firebox: an arched opening, brick inside going black with soot toward the top, the grate and logs.
    const o0 = fx - ow / 2;
    const oy = floor - oh;
    g.save();
    g.beginPath();
    g.moveTo(o0, floor);
    g.lineTo(o0, oy + 10);
    g.quadraticCurveTo(fx, oy - 6, o0 + ow, oy + 10);
    g.lineTo(o0 + ow, floor);
    g.closePath();
    g.clip();
    g.fillStyle = '#1a0d08';
    g.fillRect(o0, oy - 6, ow, oh + 6);
    for (let yy = oy - 4, row = 0; yy < floor; yy += 4, row++) for (let xx = o0 - (row % 2) * 4; xx < o0 + ow; xx += 8) {
      g.fillStyle = rnd() < 0.5 ? '#3a1a10' : '#30150c';
      g.fillRect(xx + 0.5, yy + 0.5, 7, 3);
    }
    const soot = g.createLinearGradient(0, oy - 6, 0, floor);
    soot.addColorStop(0, 'rgba(0,0,0,.95)');
    soot.addColorStop(0.6, 'rgba(0,0,0,.4)');
    soot.addColorStop(1, 'rgba(255,120,40,.25)');
    g.fillStyle = soot;
    g.fillRect(o0, oy - 6, ow, oh + 6);
    // The embers' bed and the logs on the dogs (the flames are live).
    oval(g, 'rgba(255,120,40,.55)', fx, floor - 4, 14, 3);
    ink(g, '#3a2414', () => g.roundRect(fx - 13, floor - 9, 26, 5, 2.4), 0.7);
    ink(g, '#2e1c10', () => g.roundRect(fx - 9, floor - 13, 20, 5, 2.4), 0.7);
    oval(g, '#ff9a3a', fx + 6, floor - 6.5, 2, 1);
    oval(g, '#ffcf6a', fx - 3, floor - 10.6, 1.6, 0.8);
    g.restore();
    // The opening's edge, cut in the marble.
    g.strokeStyle = 'rgba(40,30,20,.8)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(o0, floor);
    g.lineTo(o0, oy + 10);
    g.quadraticCurveTo(fx, oy - 6, o0 + ow, oy + 10);
    g.lineTo(o0 + ow, floor);
    g.stroke();
    // The brass fender along the hearth's front.
    const fy = fb + (ff - fb) * 0.28;
    line(g, INK, 2.4, [[toFront(fx - 40), fy], [toFront(fx + 40), fy]]);
    line(g, '#c9a24a', 1.2, [[toFront(fx - 40), fy - 0.2], [toFront(fx + 40), fy - 0.2]]);
    line(g, 'rgba(255,240,190,.7)', 0.4, [[toFront(fx - 38), fy - 0.6], [toFront(fx + 38), fy - 0.6]]);
    for (const e of [-40, 40]) oval(g, '#d9b44a', toFront(fx + e), fy - 1.2, 1.6, 1.6);
    // On the shelf: two brass candlesticks and a bronze clock.
    for (const cx of [fx - 36, fx + 36]) {
      ink(g, '#b8902e', () => g.rect(cx - 0.9, top - 12, 1.8, 9), 0.4);
      ink(g, '#b8902e', () => g.ellipse(cx, top - 3, 3, 1, 0, 0, TAU), 0.4);
      ink(g, '#efe6d0', () => g.rect(cx - 0.8, top - 18, 1.6, 6), 0.3);
    }
    ink(g, '#5a4220', () => g.roundRect(fx - 6, top - 13, 12, 10, [5, 5, 1, 1]), 0.6);
    oval(g, '#efe6d0', fx, top - 8.4, 3, 3);
    line(g, '#1a1410', 0.4, [[fx, top - 8.4], [fx, top - 10.6]]);
  }
  // ---- Over the shelf: a moonlit mountain in a gilt frame (oils: the sky, the range, a lake, a lit window on the far shore).
  {
    const w = 50;
    const h = 28;
    const gx = fx - w / 2;
    const gy = floor - 76;
    gilt(g, gx, gy, w, h, 3.4);
    g.save();
    g.beginPath();
    g.rect(gx + 3.4, gy + 3.4, w - 6.8, h - 6.8);
    g.clip();
    // Laid out on a 58 x 38 canvas, scaled into the frame.
    g.translate(gx, gy);
    g.scale(w / 58, h / 38);
    g.translate(-gx, -gy);
    const sky = g.createLinearGradient(0, gy + 4, 0, gy + h - 4);
    sky.addColorStop(0, '#141c30');
    sky.addColorStop(0.6, '#2e3a58');
    sky.addColorStop(1, '#1a2034');
    g.fillStyle = sky;
    g.fillRect(gx, gy, w, h);
    oval(g, 'rgba(240,232,200,.9)', gx + 42, gy + 11, 2.6, 2.6);
    oval(g, 'rgba(240,232,200,.12)', gx + 42, gy + 11, 8, 8);
    const ridge = (yb, c, pk) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(gx, gy + h);
      g.lineTo(gx, yb);
      for (const [dx2, dy] of pk) g.lineTo(gx + dx2, gy + dy);
      g.lineTo(gx + w, yb);
      g.lineTo(gx + w, gy + h);
      g.closePath();
      g.fill();
    };
    ridge(gy + 24, '#3a4664', [[10, 18], [20, 12], [27, 17], [36, 10], [46, 19]]);
    // Snow on the peaks, lit from the moon's side.
    g.fillStyle = 'rgba(220,228,240,.75)';
    for (const [dx2, dy] of [[20, 12], [36, 10]]) {
      g.beginPath();
      g.moveTo(gx + dx2, gy + dy);
      g.lineTo(gx + dx2 + 4, gy + dy + 4);
      g.lineTo(gx + dx2 - 3, gy + dy + 4);
      g.closePath();
      g.fill();
    }
    ridge(gy + 28, '#1e2638', [[6, 25], [16, 22], [30, 26], [42, 21], [52, 25]]);
    g.fillStyle = '#26324c';
    g.fillRect(gx, gy + 29, w, 6);
    g.fillStyle = 'rgba(240,232,200,.35)';
    g.fillRect(gx + 39, gy + 30, 6, 0.6);
    g.fillRect(gx + 40, gy + 32, 4, 0.5);
    oval(g, '#ffcf7a', gx + 14, gy + 28, 0.6, 0.6);
    g.restore();
    // Its picture light, brass, over the frame.
    ink(g, '#b8902e', () => g.roundRect(gx + w / 2 - 9, gy - 5, 18, 3, 1.4), 0.5);
    line(g, '#b8902e', 0.8, [[gx + w / 2, gy - 2], [gx + w / 2, gy + 1]]);
  }
  // ---- The Boss's portrait: a dark ground, his shoulders in black, the white shirt and tie, his face, mustache and hat.
  {
    const w = 28;
    const h = 36;
    const gx = px - w / 2;
    const gy = floor - 78;
    gilt(g, gx, gy, w, h, 3.2);
    g.save();
    g.beginPath();
    g.rect(gx + 3.2, gy + 3.2, w - 6.4, h - 6.4);
    g.clip();
    // Painted for a 34 x 44 frame, scaled about its middle.
    g.translate(px, gy + h / 2);
    g.scale(w / 34, h / 44);
    g.translate(-px, -(gy + h / 2));
    g.translate(0, (h - 44) / 2);
    const bg = g.createRadialGradient(px - 3, gy + 16, 2, px, gy + 22, 26);
    bg.addColorStop(0, '#3a3424');
    bg.addColorStop(1, '#100e0a');
    g.fillStyle = bg;
    g.fillRect(gx, gy, w, h);
    const cy = gy + 21;
    // Shoulders and lapels.
    g.fillStyle = '#16161a';
    g.beginPath();
    g.moveTo(px - 15, gy + h);
    g.quadraticCurveTo(px - 14, cy + 9, px - 4, cy + 7);
    g.lineTo(px + 4, cy + 7);
    g.quadraticCurveTo(px + 14, cy + 9, px + 15, gy + h);
    g.closePath();
    g.fill();
    g.fillStyle = '#e8e2d2';
    g.beginPath();
    g.moveTo(px - 3.4, cy + 7);
    g.lineTo(px + 3.4, cy + 7);
    g.lineTo(px, cy + 15);
    g.closePath();
    g.fill();
    g.fillStyle = '#7a1612';
    g.beginPath();
    g.moveTo(px - 1, cy + 8);
    g.lineTo(px + 1, cy + 8);
    g.lineTo(px + 1.4, cy + 14);
    g.lineTo(px, cy + 15.5);
    g.lineTo(px - 1.4, cy + 14);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.08)';
    g.fillRect(px - 14, cy + 11, 3, 10);
    // The face: lit from the left, his mustache, the eyes in the hat's shade.
    const face = g.createRadialGradient(px - 2, cy - 1, 1, px, cy, 8);
    face.addColorStop(0, '#e2b892');
    face.addColorStop(1, '#8a5a3c');
    g.fillStyle = face;
    g.beginPath();
    g.ellipse(px, cy, 6.4, 7.4, 0, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(30,14,8,.45)';
    g.fillRect(px - 6, cy - 4, 12, 2.4);
    oval(g, '#14100c', px - 2.4, cy - 1.6, 0.8, 0.7);
    oval(g, '#14100c', px + 2.4, cy - 1.6, 0.8, 0.7);
    g.fillStyle = '#1c140e';
    g.beginPath();
    g.moveTo(px - 4.6, cy + 3.6);
    g.quadraticCurveTo(px, cy + 1.4, px + 4.6, cy + 3.6);
    g.quadraticCurveTo(px, cy + 2.8, px - 4.6, cy + 3.6);
    g.fill();
    // His hat: brim and crown, the red band.
    g.fillStyle = '#121216';
    g.beginPath();
    g.ellipse(px, cy - 6, 10, 2, 0, 0, TAU);
    g.fill();
    g.fillRect(px - 6, cy - 14, 12, 8);
    g.fillStyle = '#9a1c16';
    g.fillRect(px - 6, cy - 8.4, 12, 1.6);
    g.fillStyle = 'rgba(255,255,255,.12)';
    g.fillRect(px - 5.4, cy - 13.4, 1.2, 6);
    g.restore();
    // Its picture light and the pool it throws on the frame's top.
    ink(g, '#b8902e', () => g.roundRect(px - 8, gy - 6, 16, 3, 1.4), 0.5);
  }
  // ---- The clock: walnut case, brass bezel, a face with its ticks.
  {
    const cx = x0 + 330;
    const cy = ceil + 42;
    oval(g, 'rgba(0,0,0,.4)', cx + 1, cy + 1.6, 10, 10);
    ink(g, '#3a2214', () => g.arc(cx, cy, 10, 0, TAU), 0.9);
    ink(g, '#c9a24a', () => g.arc(cx, cy, 8, 0, TAU), 0.6);
    oval(g, '#eee4cc', cx, cy, 6.6, 6.6);
    for (let i = 0; i < 12; i++) line(g, '#2a2018', i % 3 ? 0.4 : 0.8, [[cx + Math.cos((i / 12) * TAU) * 5.2, cy + Math.sin((i / 12) * TAU) * 5.2], [cx + Math.cos((i / 12) * TAU) * 6.2, cy + Math.sin((i / 12) * TAU) * 6.2]]);
    line(g, '#14100e', 0.9, [[cx, cy], [cx, cy - 4.4]]);
    line(g, '#14100e', 0.7, [[cx, cy], [cx + 3.4, cy + 1.2]]);
    oval(g, 'rgba(255,255,255,.35)', cx - 2.4, cy - 3, 2, 1.2, -0.6);
  }
  // ---- Sconces: brass plate, the arm, a frosted tulip.
  for (const sx of [x0 + 186, x0 + 300, x0 + 640]) {
    oval(g, 'rgba(0,0,0,.35)', sx + 1, floor - 60, 4, 7);
    ink(g, '#9a7428', () => g.ellipse(sx, floor - 62, 2.6, 5, 0, 0, TAU), 0.5);
    line(g, INK, 2, [[sx, floor - 60], [sx + 1, floor - 66]]);
    line(g, '#c9a24a', 1, [[sx, floor - 60], [sx + 1, floor - 66]]);
    ink(g, '#f6e2b0', () => {
      g.moveTo(sx - 4.4, floor - 72);
      g.quadraticCurveTo(sx - 4, floor - 66, sx + 1, floor - 66);
      g.quadraticCurveTo(sx + 6, floor - 66, sx + 6.4, floor - 72);
      g.closePath();
    }, 0.6);
  }
  // ---- The chandelier: ceiling rose, chain, a brass hub, six curved arms to candle cups, drops.
  {
    const chx = x0 + 400;
    const hy = ceil + 30;
    oval(g, '#3a2414', chx, ceil + 11, 7, 2);
    for (let yy = ceil + 12; yy < hy - 4; yy += 2.4) oval(g, '#b8902e', chx, yy, 0.8, 1.1);
    for (const [ax, ay] of [[-18, -2], [-11, 1], [-4, 2], [4, 2], [11, 1], [18, -2]]) {
      g.strokeStyle = INK;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(chx, hy);
      g.quadraticCurveTo(chx + ax * 0.6, hy + 7, chx + ax, hy + ay);
      g.stroke();
      g.strokeStyle = '#c9a24a';
      g.lineWidth = 0.9;
      g.stroke();
      ink(g, '#b8902e', () => g.ellipse(chx + ax, hy + ay, 2, 0.8, 0, 0, TAU), 0.4);
      ink(g, '#f1e8d2', () => g.rect(chx + ax - 0.7, hy + ay - 5, 1.4, 4.4), 0.3);
      // Drops under each cup.
      for (const dd of [-1.2, 1.2]) {
        line(g, 'rgba(230,240,255,.5)', 0.3, [[chx + ax + dd, hy + ay + 0.6], [chx + ax + dd, hy + ay + 3.6]]);
        oval(g, 'rgba(240,248,255,.85)', chx + ax + dd, hy + ay + 4.2, 0.6, 0.9);
      }
    }
    ink(g, '#c9a24a', () => g.ellipse(chx, hy, 3.6, 2.6, 0, 0, TAU), 0.6);
    ink(g, '#b8902e', () => {
      g.moveTo(chx - 2, hy + 2);
      g.quadraticCurveTo(chx, hy + 9, chx + 2, hy + 2);
      g.closePath();
    }, 0.5);
    for (let i = -3; i <= 3; i++) {
      line(g, 'rgba(230,240,255,.45)', 0.3, [[chx + i * 3, hy + 3], [chx + i * 3, hy + 7 + Math.abs(i) * 0.8]]);
      oval(g, 'rgba(240,248,255,.9)', chx + i * 3, hy + 7.6 + Math.abs(i) * 0.8, 0.7, 1.1);
    }
  }
  // ---- The bookcase at the far end, standing out from the wall: its side, shelves, books leaning and lying.
  {
    const bx = x1 - 44;
    const bt = ceil + 26;
    g.fillStyle = 'rgba(0,0,0,.45)';
    g.fillRect(bx - 4, bt, 4, floor - bt);
    ink(g, '#2a190f', () => g.rect(bx, bt, 40, floor - bt), 1);
    g.fillStyle = '#4a2e1a';
    g.fillRect(bx, bt, 3, floor - bt);
    g.fillRect(bx + 37, bt, 3, floor - bt);
    g.fillStyle = 'rgba(255,220,170,.25)';
    g.fillRect(bx, bt, 0.8, floor - bt);
    for (let yy = bt + 4; yy < floor - 10; yy += 16) {
      g.fillStyle = '#120a06';
      g.fillRect(bx + 3, yy, 34, 13);
      let xx = bx + 4;
      while (xx < bx + 35) {
        const lie = rnd() < 0.1;
        const bw = lie ? 9 : 2 + rnd() * 2.2;
        const hh = lie ? 2.6 : 8 + rnd() * 4;
        const col = ['#5a1a14', '#1e3a2a', '#2a2a40', '#6a4a20', '#1a1a1a', '#4a3a28'][Math.floor(rnd() * 6)];
        g.fillStyle = col;
        g.fillRect(xx, yy + 13 - hh, Math.min(bw, bx + 36 - xx), hh);
        g.fillStyle = 'rgba(217,180,74,.45)';
        if (!lie) g.fillRect(xx, yy + 13 - hh + 2, Math.min(bw, bx + 36 - xx), 0.5);
        g.fillStyle = 'rgba(255,230,190,.12)';
        g.fillRect(xx, yy + 13 - hh, 0.5, hh);
        xx += bw + 0.3;
      }
      g.fillStyle = '#4a2e1a';
      g.fillRect(bx + 3, yy + 13, 34, 2.4);
      g.fillStyle = 'rgba(255,220,170,.22)';
      g.fillRect(bx + 3, yy + 13, 34, 0.6);
    }
  }
  // ---- The side table by his chair (a round top seen from above, its pedestal, a lamp), on the floor's middle line with the men.
  const mid = RM.floor;
  {
    oval(g, 'rgba(0,0,0,.45)', TABLE_X, mid + 0.5, 15, 2.2);
    ink(g, '#2a190f', () => {
      g.moveTo(TABLE_X - 2, mid - 15);
      g.lineTo(TABLE_X + 2, mid - 15);
      g.lineTo(TABLE_X + 3, mid - 3);
      g.lineTo(TABLE_X + 9, mid);
      g.lineTo(TABLE_X - 9, mid);
      g.lineTo(TABLE_X - 3, mid - 3);
      g.closePath();
    }, 0.8);
    ink(g, '#4a2e1a', () => g.ellipse(TABLE_X, mid - 17, 15, 3.4, 0, 0, TAU), 0.9);
    oval(g, 'rgba(255,220,170,.18)', TABLE_X - 4, mid - 18, 7, 1.2);
    ink(g, '#2a190f', () => g.rect(TABLE_X - 15, mid - 17, 30, 2.4), 0.6);
    // The lamp: brass stem, a pleated cream shade.
    ink(g, '#b8902e', () => g.ellipse(TABLE_X + 8, mid - 19.5, 3, 1, 0, 0, TAU), 0.4);
    line(g, '#b8902e', 1.2, [[TABLE_X + 8, mid - 20], [TABLE_X + 8, mid - 30]]);
    ink(g, '#ecd6a4', () => {
      g.moveTo(TABLE_X + 3, mid - 30);
      g.lineTo(TABLE_X + 13, mid - 30);
      g.lineTo(TABLE_X + 11, mid - 38);
      g.lineTo(TABLE_X + 5, mid - 38);
      g.closePath();
    }, 0.6);
    for (let i = 1; i < 4; i++) line(g, 'rgba(150,110,60,.35)', 0.3, [[TABLE_X + 3 + i * 2.5, mid - 30], [TABLE_X + 5 + i * 1.5, mid - 38]]);
    // His cards and a glass.
    ink(g, '#0d0d10', () => g.rect(TABLE_X - 11, mid - 19.5, 6, 1.6), 0.3);
    ink(g, 'rgba(200,220,235,.35)', () => g.rect(TABLE_X - 3, mid - 23, 2.6, 4), 0.3);
  }
  // ---- His wing chair: oxblood leather, button tufting on the back, rolled arms, turned feet, a soft sheen.
  {
    const cx = ILL_X + 4;
    oval(g, 'rgba(0,0,0,.45)', cx, mid + 0.5, 26, 2.4);
    ink(g, '#3e1410', () => {
      g.moveTo(cx - 20, mid - 16);
      g.quadraticCurveTo(cx - 24, mid - 50, cx - 14, mid - 58);
      g.quadraticCurveTo(cx, mid - 62, cx + 14, mid - 58);
      g.quadraticCurveTo(cx + 24, mid - 50, cx + 20, mid - 16);
      g.closePath();
    }, 1.4);
    for (let r2 = 0; r2 < 3; r2++) for (let c2 = -2; c2 <= 2; c2++) {
      const bx2 = cx + c2 * 6 + (r2 % 2) * 3 - 1.5;
      const by2 = mid - 52 + r2 * 8;
      if (Math.abs(bx2 - cx) > 15) continue;
      oval(g, 'rgba(0,0,0,.45)', bx2, by2, 0.9, 0.9);
      oval(g, 'rgba(255,190,160,.1)', bx2 - 1.6, by2 - 1.4, 2, 1);
    }
    oval(g, 'rgba(255,200,170,.12)', cx - 8, mid - 46, 4, 9, 0.2);
    ink(g, '#521a14', () => g.roundRect(cx - 22, mid - 24, 44, 11, 4), 1.2);
    oval(g, 'rgba(255,200,170,.14)', cx - 6, mid - 22, 12, 1.4);
    for (const d of [-1, 1]) {
      ink(g, '#4a1712', () => g.roundRect(cx + d * 22 - 6, mid - 34, 12, 22, 5), 1.1);
      ink(g, '#5c1e16', () => g.ellipse(cx + d * 22, mid - 33, 6.4, 3.4, 0, 0, TAU), 0.8);
    }
    for (const d of [-17, 17]) ink(g, '#24160d', () => g.roundRect(cx + d - 1.6, mid - 13, 3.2, 13, 1.4), 0.6);
  }
  sectionFaces(g, rnd, ff);
  roomPic = { c, box };
  return roomPic;
}
// The wall the cutaway goes through, in its own materials (factory.js paintBack): the slabs over and under the room faced with the string
// course's cut stone (its top lit, a drip's shadow, joints, frost); the corner's quoins up the left end round the side window's reveal; the
// pier's brick cut on the right, its bricks left toothed so no edge runs plumb. Mine, unseen.
const PALE = ['#9a9486', '#8a8577', '#77725f'];
function stoneBand(g, x0, x1, y0, y1, rnd) {
  const f = g.createLinearGradient(0, y0, 0, y1);
  f.addColorStop(0, '#b7b1a1');
  f.addColorStop(0.25, PALE[0]);
  f.addColorStop(0.3, PALE[1]);
  f.addColorStop(1, PALE[2]);
  g.fillStyle = f;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = 'rgba(205,216,236,.16)';
  g.fillRect(x0, y0, x1 - x0, 0.8);
  g.fillStyle = 'rgba(20,18,14,.5)';
  g.fillRect(x0, y1 - 1.2, x1 - x0, 1.2);
  for (let x = x0 + 30 + rnd() * 30; x < x1; x += 60 + rnd() * 40) {
    g.fillStyle = 'rgba(30,26,20,.45)';
    g.fillRect(x, y0 + 1, 0.9, y1 - y0 - 2);
    g.fillStyle = 'rgba(205,216,236,.1)';
    g.fillRect(x + 0.9, y0 + 1, 0.6, y1 - y0 - 2);
  }
  g.fillStyle = 'rgba(200,214,236,.22)';
  g.fillRect(x0, y0 - 0.6, x1 - x0, 1);
}
function sectionFaces(g, rnd, ff) {
  const { x0, x1, ceil } = RM;
  // Over the ceiling and under the floor's front edge: the courses.
  stoneBand(g, x0 - 16, x1 + 18, ceil - 14, ceil, rnd);
  stoneBand(g, x0 - 16, x1 + 18, ff, RM.floor + 18, rnd);
  g.fillStyle = 'rgba(6,6,10,.4)';
  g.fillRect(x0, ceil, x1 - x0, 3);
  // The corner: quoins, long and short in turn, round the side window's reveal.
  for (let y = ff, k = 0; y > ceil; k++) {
    const h = k % 2 ? 16 : 22;
    const top = Math.max(ceil, y - h);
    if (!(top < RM.sill && y > RM.head)) {
      const w = (k % 2 ? 10 : 16) + RM.wall;
      const f = g.createLinearGradient(0, top, 0, y);
      f.addColorStop(0, PALE[0]);
      f.addColorStop(1, PALE[1]);
      g.fillStyle = f;
      g.fillRect(x0 - 16, top, w + 2, y - top);
      g.fillStyle = 'rgba(20,18,14,.5)';
      g.fillRect(x0 - 16, y - 1.2, w + 2, 1.2);
      g.fillStyle = 'rgba(205,216,236,.22)';
      g.fillRect(x0 - 16, top, w + 2, 0.9);
      // The block's inner face, in the room's shade.
      g.fillStyle = 'rgba(10,8,8,.45)';
      g.fillRect(x0 - 14 + w, top, 2, y - top);
    }
    y = top;
  }
  // The pier on the right: brick in section, running bond, each course stopping where its last brick ends.
  for (let y = ceil, row = 0; y < ff; y += 7, row++) {
    const len = 12 + (row % 2 ? 8 : 0) + Math.floor(rnd() * 3) * 2;
    for (let x = x1, j = 0; x < x1 + len; x += 8, j++) {
      const t = rnd();
      g.fillStyle = t < 0.3 ? '#4a2f2a' : t < 0.6 ? '#3e2723' : '#45302c';
      g.fillRect(x + 0.6, y + 0.6, Math.min(8, x1 + len - x) - 1.2, 5.8);
      g.fillStyle = 'rgba(150,170,210,.08)';
      g.fillRect(x + 0.6, y + 0.6, Math.min(8, x1 + len - x) - 1.2, 0.8);
    }
    g.fillStyle = 'rgba(14,10,10,.6)';
    g.fillRect(x1, y, len, 0.6);
  }
  // The plaster skin on the pier's room side.
  g.fillStyle = '#3a2a24';
  g.fillRect(x1 - 1.5, ceil, 2, ff - ceil);
}
// The War Room's way (hotel.js bakeWarLight): one low map of the room's light, multiplied over the room and everyone in it. Warm under the
// chandelier, the sconces and the fire; the door's end and the corners deep; the side window's cold light in at the corner.
let roomMap = null;
function roomLightMap() {
  if (roomMap) return roomMap;
  const box = [RM.x0, RM.ceil, RM.x1 - RM.x0, RM.front - RM.ceil + 2];
  const k = 0.5;
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  // Nov 30: deeper ambient and corners, so the pools read (the War Room's contrast).
  g.fillStyle = 'rgb(70,62,78)';
  g.fillRect(box[0], box[1], box[2], box[3]);
  g.globalCompositeOperation = 'lighter';
  glow(g, '255,196,130', RM.x0 + 400, RM.ceil + 40, 230, 0.6, 95);
  glow(g, '255,206,150', RM.x0 + 400, RM.floor - 6, 200, 0.45, 30);
  for (const sx of [RM.x0 + 186, RM.x0 + 300, RM.x0 + 640]) glow(g, '255,190,120', sx, RM.floor - 70, 80, 0.6, 64);
  // Round 2 (rate): the door's end lifted out of the black, its frame and the sideboard readable.
  glow(g, '200,170,140', RM.x0 + 150, RM.floor - 40, 130, 0.3, 60);
  glow(g, '255,150,80', RM.x0 + 450, RM.floor - 14, 140, 0.75, 70);
  glow(g, '255,170,100', RM.x0 + 450, RM.front, 150, 0.4, 16);
  glow(g, '255,214,160', RM.x0 + 560, RM.floor - 80, 34, 0.45, 30);
  glow(g, '255,214,160', RM.x0 + 450, RM.floor - 70, 40, 0.3, 22);
  glow(g, '255,200,140', RM.x0 + 690, RM.floor - 30, 150, 0.4, 70);
  glow(g, '255,206,150', TABLE_X + 8, RM.floor - 34, 60, 0.45, 50);
  glow(g, '140,160,210', RM.x0 + 14, (RM.head + RM.sill) / 2, 70, 0.45, 60);
  g.globalCompositeOperation = 'multiply';
  // Dark up under the ceiling and down in the far corners.
  const top = g.createLinearGradient(0, RM.ceil, 0, RM.ceil + 30);
  top.addColorStop(0, 'rgb(120,110,120)');
  top.addColorStop(1, 'rgb(255,255,255)');
  g.fillStyle = top;
  g.fillRect(box[0], RM.ceil, box[2], 30);
  return (roomMap = { c, box });
}
function lightRoom(g) {
  const m = roomLightMap();
  g.globalCompositeOperation = 'multiply';
  g.drawImage(m.c, m.box[0], m.box[1], m.box[2], m.box[3]);
  g.globalCompositeOperation = 'source-over';
}
// The side window in the corner wall: whole (cold blue, snow beyond) or blown out (a few shards left in the frame).
function sideWindow(g, broken) {
  const x = RM.x0;
  const w = RM.wall;
  // The reveal through the corner wall: stone, the lintel over it, the sill under it (the facade's stoneWin), the frame bronze.
  g.fillStyle = PALE[1];
  g.fillRect(x - 16, RM.head - 8, w + 16, 8);
  g.fillStyle = 'rgba(205,216,236,.25)';
  g.fillRect(x - 16, RM.head - 8, w + 16, 0.8);
  g.fillStyle = '#b4ae9e';
  g.fillRect(x - 18, RM.sill, w + 18, 2.4);
  g.fillStyle = PALE[1];
  g.fillRect(x - 18, RM.sill + 2.4, w + 18, 4);
  g.fillStyle = 'rgba(20,18,14,.55)';
  g.fillRect(x - 18, RM.sill + 6, w + 18, 1);
  g.fillStyle = '#120e0c';
  g.fillRect(x - 14, RM.head, 3, RM.sill - RM.head);
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.strokeRect(x - 12, RM.head + 1, w + 10, RM.sill - RM.head - 2);
  g.strokeStyle = '#7a5a30';
  g.lineWidth = 1.5;
  g.strokeRect(x - 12, RM.head + 1, w + 10, RM.sill - RM.head - 2);
  if (!broken) {
    g.fillStyle = 'rgba(70,96,140,.55)';
    g.fillRect(x - 11, RM.head + 2, w + 8, RM.sill - RM.head - 4);
    line(g, '#6a4c28', 1.3, [[x - 11, (RM.head + RM.sill) / 2], [x + w - 3, (RM.head + RM.sill) / 2]]);
    g.fillStyle = 'rgba(220,235,255,.35)';
    g.fillRect(x - 9, RM.head + 4, 1, RM.sill - RM.head - 8);
  } else {
    g.fillStyle = 'rgba(200,225,255,.6)';
    for (const [y, d] of [[RM.head, 1], [RM.sill, -1]]) {
      g.beginPath();
      g.moveTo(x + 2, y);
      g.lineTo(x + w - 2, y);
      g.lineTo(x + w / 2, y + d * 9);
      g.closePath();
      g.fill();
    }
  }
}
// The room's live light: the chandelier and sconces breathing, dust in the chandelier's light, the fire, the door (tried, then kicked
// in), the corridor's light once it's open.
function roomLight(g, ft, clock) {
  const fl = 0.9 + Math.sin(clock / 120) * 0.04 + Math.sin(clock / 47) * 0.03;
  addGlow(g, '255,206,140', RM.x0 + 400, RM.ceil + 34, 150, 0.22 * fl, 70);
  for (const sx of [RM.x0 + 186, RM.x0 + 300, RM.x0 + 640]) addGlow(g, '255,200,130', sx, RM.floor - 70, 34, 0.35 * fl, 26);
  g.fillStyle = 'rgba(255,230,180,.5)';
  for (let k = 0; k < 18; k++) {
    const a = ((clock / 9000 + k * 0.137) % 1);
    g.fillRect(RM.x0 + 340 + ((k * 37) % 120) + Math.sin(a * 6 + k) * 8, RM.ceil + 40 + a * 60, 0.7, 0.7);
  }
  // The fire (Nov 30, Adrian: reuse a good one): the brazier's flames (snow.js), in the firebox on the logs.
  const fx = RM.x0 + 450;
  g.save();
  g.beginPath();
  g.moveTo(fx - 15, RM.back);
  g.lineTo(fx - 15, RM.back - 18);
  g.quadraticCurveTo(fx, RM.back - 34, fx + 15, RM.back - 18);
  g.lineTo(fx + 15, RM.back);
  g.closePath();
  g.clip();
  g.translate(fx, RM.back - 9);
  g.scale(1.05, 0.85);
  Snow.flames(g, 0, 0, clock, 7, 18);
  g.restore();
  addGlow(g, '255,150,70', fx, RM.back - 14, 70, 0.42 * fl, 34);
  // Its light flickering on the hearth, the fender and the runner.
  addGlow(g, '255,140,60', fx, (RM.back + RM.front) / 2, 110 * fl, 0.16, 10);
  const open = easeOut(span(ft, FT.KICK, FT.KICK + 160));
  // Locked: the handle tried, the door shaking in its frame.
  const rattle = ft > FT.RATTLE && ft < FT.RATTLE + 420 ? Math.sin((ft - FT.RATTLE) / 18) * 0.7 : 0;
  const lw = DOOR.w * (1 - open * 0.85);
  const lx = DOOR.x - DOOR.w * 0.15 * open + rattle;
  ink(g, '#3a2214', () => g.rect(lx, RM.back - DOOR.h, lw, DOOR.h), 1);
  // Four raised panels on the leaf, squeezed as it swings open; the knob and its plate.
  if (lw > 8) {
    const pw = (lw - 9) / 2;
    for (const [px2, py2, ph] of [[3, 4, 34], [6 + pw, 4, 34], [3, 44, 30], [6 + pw, 44, 30]]) panel(g, lx + px2, RM.back - DOOR.h + py2, pw, ph);
  }
  if (!open) {
    ink(g, '#9a7428', () => g.roundRect(DOOR.x + DOOR.w - 8 + rattle, RM.back - 46, 3, 10, 1), 0.4);
    oval(g, '#d9b44a', DOOR.x + DOOR.w - 6.5 + rattle, RM.back - 40 + (rattle ? 0.8 : 0), 1.6, 1.6);
  }
  if (open > 0) {
    g.fillStyle = `rgba(255,214,150,${(0.25 * open).toFixed(2)})`;
    g.fillRect(DOOR.x + lw - DOOR.w * 0.15 * open, RM.back - DOOR.h, DOOR.w - lw, DOOR.h);
    addGlow(g, '255,214,150', DOOR.x + DOOR.w / 2, RM.floor - 30, 70, 0.3 * open, 40);
    // Splinters off the frame and plaster dust where the lock tore out.
    const e = ft - FT.KICK;
    if (e < 1600) glow(g, '200,180,150', DOOR.x + DOOR.w + 6, RM.floor - 40 - e * 0.01, 10 + e * 0.03, 0.4 * (1 - e / 1600));
  }
  // The rain of fire lights the room from the guns.
  if (ft > FT.FIRE && ft < FT.FIRE_END) addGlow(g, '255,206,140', RM.x0 + 300, RM.floor - 40, 170, 0.12 + 0.08 * Math.abs(Math.sin(clock / 37)), 60);
}
// Everything inside the room (drawn in the cutaway layer). fxIn: the room's own bits (drums, dust).
function drawFight(g, ft, clock, fxIn) {
  const p = bakeRoom();
  g.drawImage(p.c, p.box[0], p.box[1], p.box[2], p.box[3]);
  sideWindow(g, ft >= FT.GLASS);
  roomLight(g, ft, clock);
  const Z = RM.floor;
  // Greg: hidden behind William, low, until the whistle; then the run, the leap onto the talker, riding him down to the floor.
  {
    let x = GREG_X;
    let y = Z;
    let frame = 2;
    let rot = 0;
    const go = FT.WHISTLE + 250;
    const onto = MEN[0].x + 6;
    if (ft >= go && ft < go + 420) {
      x = mix(GREG_X, X0 + 470, easeIn(span(ft, go, go + 420)));
      frame = Math.floor(clock / 70) % 2;
    } else if (ft >= go + 420 && ft < FT.GREG_HIT + 100) {
      const u = span(ft, go + 420, FT.GREG_HIT + 100);
      x = mix(X0 + 470, onto, u);
      y = Z - Math.sin(u * Math.PI) * 30;
      frame = 3;
      rot = -0.25 * Math.sin(u * Math.PI);
    } else if (ft >= FT.GREG_HIT + 100) {
      const s = manAt(MEN[0].keys, ft);
      x = mix(onto, s.x + 14, ease(span(ft, FT.GREG_HIT + 100, FT.GREG_HIT + 700))) + Math.sin(clock / 40) * 0.6 * (ft < FT.GREG_HIT + 1800 ? 1 : 0);
    }
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    drawHound(g, 0, 0, -1, frame, 0, GREG_SIZE * (ft < go ? 0.9 : 1));
    g.restore();
  }
  // His men, their hats once they're off.
  MEN.forEach((m, i) => {
    if (!(m.last && ft >= FT.FLING)) drawMan(g, i, manAt(m.keys, ft), clock, ft);
  });
  for (let i = 0; i < 5; i++) drawHat(g, i, ft);
  drawShield(g, ft, clock);
  drawFire(g, ft, clock);
  // The Illusionist: seated with his cards; the crown card down; not looking up, even in the fire; then he does; the fan of cards;
  // standing; his hand lifting them, the draw, the fling.
  {
    const stood = ease(span(ft, FT.STAND, FT.STAND + 500));
    const flick = Math.max(bump(span(ft, FT.CARD - 200, FT.CARD + 200)), bump(span(ft, FT.SAY2 - 350, FT.SAY2)), bump(span(ft, FT.CARDS - 200, FT.CARDS + 260)));
    const raise = ease(span(ft, FT.LIFT - 200, FT.LIFT + 200)) * (1 - ease(span(ft, FT.PULL - 160, FT.PULL + 40)) * 0.5);
    const draw = ease(span(ft, FT.PULL, FT.HELD));
    const fling = ease(span(ft, FT.FLING - 60, FT.FLING + 100));
    let near = lerpP([9, -18], [15, -24], flick);
    near = lerpP(near, [12, -40], raise);
    near = lerpP(near, [7, -32], draw * (1 - fling));
    near = lerpP(near, [17, -27], fling);
    const seat = { ...seatedPose(), face: flick > 0.3 || raise > 0.3 ? 'focus' : 'calm' };
    const look = ft > FT.LOOK_UP ? ease(span(ft, FT.LOOK_UP, FT.LOOK_UP + 300)) : 0;
    const P = stood < 1 ? { ...seat, hy: mix(seat.hy, -O.hipH, stood), tilt: mix(0.14, -0.04, look) } : { ...stand(Math.sin(clock / 900)), face: 'calm', tilt: -0.06 + 0.12 * bump(span(ft, FT.HELD + 300, FT.FLING - 100)) };
    g.save();
    g.translate(ILL_X, Z);
    g.scale(-1, 1);
    euanBody(g, { t: clock, pose: P }, 0, 0, false, FIGHT_LOOK, [[7, -17], near], null, null);
    g.restore();
    const hand = [ILL_X - near[0], Z + near[1]];
    if (ft < FT.LOOK_UP && flick < 0.1) {
      const k = (clock % 520) / 520;
      ink(g, '#0d0d10', () => g.rect(ILL_X - 8 - k * 4, Z - 20 - Math.sin(k * Math.PI) * 4, 2.4, 3.4), 0.3);
    }
    if (ft > FT.CARD) {
      ink(g, '#0d0d10', () => g.rect(TABLE_X - 2, Z - 20.5, 5, 2.4), 0.3);
      g.fillStyle = '#d9b45a';
      g.fillRect(TABLE_X - 1, Z - 20, 3, 0.8);
    }
    if (ft > FT.LOOK_UP + 200 && ft < FT.LOOK_UP + 900) light(g, '255,214,120', ILL_X - 4, Z - 44, 10, 0.8 * bump(span(ft, FT.LOOK_UP + 200, FT.LOOK_UP + 900)));
    const power = ft > FT.LIFT - 200 && ft < FT.FLING + 300 ? Math.min(1, (ft - FT.LIFT + 200) / 300) * (ft > FT.FLING ? 1 - (ft - FT.FLING) / 300 : 1) : 0;
    if (power > 0) {
      for (let k = 0; k < 6; k++) {
        const a = ((clock / 700 + k / 6) % 1);
        glow(g, '8,6,10', hand[0] + Math.sin(a * 6 + k) * 6, hand[1] - a * 18, 6 + a * 10, 0.55 * power * (1 - a));
        oval(g, `rgba(255,214,120,${(0.9 * power * (1 - a)).toFixed(2)})`, hand[0] + Math.cos(a * 9 + k) * 9, hand[1] - a * 22, 0.7, 0.7);
      }
      MEN.forEach((m, i) => {
        const s = manAt(m.keys, ft);
        if (!s || s.p !== 'float' || (m.last && ft >= FT.FLING)) return;
        const tgt = [s.x, Z - 30 - s.lift];
        for (let j = 0; j < 2; j++) {
          const pts = [];
          for (let q = 0; q <= 12; q++) {
            const u = q / 12;
            const pp = lerpP(hand, tgt, u);
            pts.push([pp[0], pp[1] + Math.sin(u * 9 + clock / 120 + i + j * 2) * 3 * Math.sin(u * Math.PI)]);
          }
          line(g, `rgba(255,214,120,${(0.22 * power).toFixed(2)})`, 0.6, pts);
        }
        glow(g, '8,6,10', tgt[0], tgt[1], 26, 0.45 * power, 30);
        for (let k = 0; k < 4; k++) {
          const a = ((clock / 900 + k / 4 + i * 0.1) % 1);
          oval(g, `rgba(255,214,120,${(0.8 * power).toFixed(2)})`, tgt[0] + Math.cos(a * TAU) * 16, tgt[1] + Math.sin(a * TAU) * 22, 0.8, 0.8);
        }
      });
    }
  }
  // William: tinkering by the bookcase; the glance; the puck thrown underhand; the whistle; the glove out (the shockwave); the yank.
  {
    const wind = ease(span(ft, FT.THROW, FT.RELEASE - 60));
    const out = ease(span(ft, FT.RELEASE - 80, FT.RELEASE + 60)) * (1 - ease(span(ft, FT.LAND + 300, FT.LAND + 900)));
    const toss = Math.max(wind * (1 - out), out);
    const whistle = bump(span(ft, FT.WHISTLE - 200, FT.WHISTLE + 500));
    const thrust = bump(span(ft, FT.WAVE - 200, FT.WAVE + 500));
    const yank = bump(span(ft, FT.MAG, FT.MAG + 700));
    const tinker = ft < FT.GROWL + 200 ? 1 : 0;
    let near = [9 + Math.sin(clock / 200) * tinker, -19];
    near = lerpP(near, [2, -11], wind * (1 - out));
    near = lerpP(near, [18, -22], out);
    near = lerpP(near, [9, -40], whistle);
    near = lerpP(near, [18, -26], thrust);
    near = lerpP(near, [3, -26], yank);
    const far = tinker ? [10, -20] : [6, -15];
    const glance = ease(span(ft, FT.GROWL + 100, FT.GROWL + 400));
    const P = { ...stand(Math.sin(clock / 760)), face: thrust > 0.3 ? 'grit' : yank > 0.3 || toss > 0.3 ? 'focus' : 'calm', lean: 0.2 * thrust - 0.1 * yank + 0.12 * toss, tilt: tinker ? 0.25 * (1 - glance) : 0, hy: -O.hipH + 3 * toss };
    g.save();
    g.translate(WIL_X, Z);
    g.scale(-1, 1);
    williamBody(g, { t: clock, pose: P, skin: true }, 0, 0, false, FIGHT_LOOK, [far, near], null, null);
    g.restore();
    const hx = WIL_X - near[0];
    const hy = Z + near[1];
    if (ft >= FT.THROW && ft < FT.RELEASE) drawPuck(g, hx - 2, hy + 2.5, 0, 0, 0, 0, clock);
    ink(g, '#8a6a3a', () => g.roundRect(hx - 3.6, hy - 3, 7.2, 6, 1.4), 0.8);
    line(g, '#3a3e46', 1.4, [[hx + 3.6, hy - 1], [hx + 7, hy - 1]]);
    line(g, '#3a3e46', 1.4, [[hx + 3.6, hy + 1.4], [hx + 7, hy + 1.4]]);
    if (tinker) {
      g.save();
      g.translate(WIL_X - 10, Z - 20);
      g.rotate(clock / 300);
      g.fillStyle = '#c9a24a';
      for (let k = 0; k < 8; k++) {
        g.rotate(TAU / 8);
        g.fillRect(-0.7, -3.6, 1.4, 1.4);
      }
      oval(g, '#c9a24a', 0, 0, 2.6, 2.6);
      g.restore();
    }
    // The whistle: two short lines off his fingers.
    if (whistle > 0.5) for (let k = 0; k < 2; k++) line(g, `rgba(255,240,210,${(whistle - 0.5).toFixed(2)})`, 0.8, [[hx - 5 - k * 3, hy - 3 + k * 4], [hx - 9 - k * 3, hy - 5 + k * 5]]);
    const w = ft - FT.WAVE;
    if (w > 0 && w < 400) {
      const wx = hx - 6 - w * 2.4;
      if (wx > RM.x0 + 60) {
        for (let k = 0; k < 3; k++) {
          g.strokeStyle = `rgba(255,236,200,${(0.7 - k * 0.2).toFixed(2)})`;
          g.lineWidth = 2.2 - k * 0.6;
          g.beginPath();
          g.ellipse(wx + k * 14, hy, 8 + k * 2, 22 + k * 3, 0, Math.PI * 0.6, Math.PI * 1.4);
          g.stroke();
        }
        addGlow(g, '255,220,170', wx, hy, 26, 0.4, 30);
        line(g, 'rgba(255,236,200,.35)', 0.8, [[wx - 30, hy], [wx + 40, hy]]);
      }
      if (w < 30) addGlow(g, '255,236,200', hx - 6, hy, 30, 1 - w / 30);
    }
    if (ft > FT.MAG && ft < FT.MAG + 900) {
      for (const i of [4, 5]) {
        const s = manAt(MEN[i].keys, FT.MAG);
        const u = easeIn(span(ft, FT.MAG + 80, FT.MAG + 600));
        const pp = lerpP([s.x + 14, Z - 27], [hx - 4, hy + (i - 4) * 4], u);
        g.save();
        g.translate(pp[0], pp[1] - Math.sin(u * Math.PI) * 10);
        g.rotate(u * 7 + i);
        gunArt(g, MEN[i].gun, 0);
        g.restore();
      }
      for (let k = 0; k < 3; k++) {
        const r = ((clock / 6 + k * 10) % 30) + 4;
        g.strokeStyle = `rgba(255,214,150,${(0.6 * (1 - r / 34)).toFixed(2)})`;
        g.lineWidth = 1;
        g.beginPath();
        g.arc(hx - 4, hy, r, Math.PI * 0.7, Math.PI * 1.3);
        g.stroke();
      }
    }
  }
  for (const [i, d] of [[2, 0], [3, 40]]) {
    const at = FT.CARDS + d - 10;
    const u = span(ft, at, at + 150);
    if (u <= 0 || u >= 1) continue;
    const s = manAt(MEN[i].keys, at);
    const from = [ILL_X - 15, Z - 24];
    const to = [s.x + 6, Z - 30];
    const pp = lerpP(from, to, u);
    line(g, 'rgba(20,18,24,.5)', 1.2, [lerpP(from, to, Math.max(0, u - 0.3)), pp]);
    ink(g, '#0d0d10', () => g.rect(pp[0] - 2, pp[1] - 1.4, 4, 2.8), 0.5);
  }
  lightRoom(g);
  drawHaze(g, ft, clock);
  fxIn.draw(g);
}
// Where the fight's camera looks, keyed (ms from FIGHT). Keys close together are whip pans; the rest slow moves. After the fling it
// rides with him.
const ZF = RM.floor;
const AT_TWO = { x: X0 + 664, y: ZF - 44, z: 2.6, hand: 0.5 };
const AT_DOOR = { x: DOOR.x + 22, y: ZF - 48, z: 2.6, hand: 0.6 };
// Keys before 0 belong to the beats SKIP cut (Dec 15); they're kept so the timeline reads whole, and never reached.
const FIGHT_KEYS = [
  // The handle tried: a whip to the door; it's kicked in, a pull back; the slow push in on the peek; with him as he clears left, right.
  [FT.RATTLE - 60, { ...AT_TWO, x: X0 + 668, z: 2.9 }],
  [FT.RATTLE + 200, AT_DOOR],
  [FT.KICK, { ...AT_DOOR, z: 2.8 }],
  [FT.KICK + 220, { ...AT_DOOR, x: DOOR.x + 26, y: ZF - 50, z: 2.3, hand: 1.0 }],
  [FT.PEEK - 300, { ...AT_DOOR, x: DOOR.x + 30, y: ZF - 52, z: 2.6, hand: 0.5 }],
  [FT.PEEK + 500, { ...AT_DOOR, x: DOOR.x + 38, y: ZF - 56, z: 3.7, hand: 0.4 }],
  [FT.CLEAR_L - 300, { ...AT_DOOR, x: DOOR.x + 30, y: ZF - 54, z: 3.4, hand: 0.4 }],
  [FT.CLEAR_L + 200, { x: DOOR.x - 8, y: ZF - 50, z: 2.7, hand: 0.6 }],
  [FT.CLEAR_R - 80, { x: DOOR.x - 4, y: ZF - 50, z: 2.75, hand: 0.6 }],
  [FT.CLEAR_R + 120, { x: DOOR.x + 30, y: ZF - 50, z: 2.8, hand: 0.6 }],
  // What he sees: a whip down the room onto the two, who don't look up.
  [FT.CLEAR_R + 330, { x: X0 + 690, y: ZF - 46, z: 3.0, hand: 0.4 }],
  [FT.CALL - 100, { x: X0 + 694, y: ZF - 46, z: 3.15, hand: 0.4 }],
  // Back: the rest coming in, a slow move along them; low on the front row.
  [FT.CALL + 160, { x: X0 + 214, y: ZF - 56, z: 2.0, hand: 0.9 }],
  [FT.SET - 500, { x: X0 + 300, y: ZF - 56, z: 2.05, hand: 0.8 }],
  [FT.SET, { x: X0 + 360, y: ZF - 42, z: 2.9, hand: 0.6 }],
  [FT.SAY2 - 250, { x: X0 + 366, y: ZF - 42, z: 3.0, hand: 0.6 }],
  [FT.SAY2 - 30, { x: X0 + 690, y: ZF - 46, z: 3.0, hand: 0.4 }],
  [FT.THROW - 300, { x: X0 + 694, y: ZF - 46, z: 3.1, hand: 0.4 }],
  // In close on William for the throw; the slow motion and the ride with the puck are fightCam's.
  [FT.THROW - 50, { x: WIL_X - 22, y: ZF - 32, z: 4.4, hand: 0.3 }],
  [FT.RELEASE, { x: WIL_X - 26, y: ZF - 30, z: 4.6, hand: 0.3 }],
  [FT.OPEN, { x: SHX - 30, y: ZF - 46, z: 2.6, hand: 0.4 }],
  // The rain of fire: wide; the lens taking it; along the guns; him not looking up; the empties.
  [FT.OPEN + 260, { x: X0 + 420, y: ZF - 52, z: 1.65, hand: 1.2 }],
  [FT.FIRE + 1300, { x: X0 + 432, y: ZF - 52, z: 1.75, hand: 1.2 }],
  [FT.FIRE + 1480, { x: X0 + 600, y: ZF - 46, z: 3.2, hand: 0.9 }],
  // Dec 15: these four were still timed for the longer rain of fire before Nov 27, past the empties (so the reload shot never showed).
  [FT.FIRE + 2000, { x: X0 + 606, y: ZF - 46, z: 3.5, hand: 0.9 }],
  [FT.FIRE + 2180, { x: X0 + 330, y: ZF - 40, z: 3.0, hand: 0.7 }],
  [FT.FIRE + 2650, { x: X0 + 220, y: ZF - 42, z: 3.1, hand: 0.7 }],
  [FT.FIRE + 2830, { x: X0 + 700, y: ZF - 50, z: 3.6, hand: 0.4 }],
  [FT.FIRE_END - 200, { x: X0 + 698, y: ZF - 50, z: 3.8, hand: 0.4 }],
  [FT.FIRE_END, { x: X0 + 310, y: ZF - 44, z: 2.7, hand: 0.6 }],
  [FT.LOOK_UP - 100, { x: X0 + 300, y: ZF - 42, z: 3.1, hand: 0.6 }],
  [FT.LOOK_UP + 60, { x: X0 + 690, y: ZF - 48, z: 4.2, hand: 0.3 }],
  [FT.LOOK_UP + 350, { x: X0 + 690, y: ZF - 48, z: 4.3, hand: 0.3 }],
  [FT.WHISTLE, { x: X0 + 738, y: ZF - 50, z: 3.3, hand: 0.4 }],
  [FT.WHISTLE + 250, { x: X0 + 738, y: ZF - 50, z: 3.3, hand: 0.4 }],
  [FT.WHISTLE + 450, { x: X0 + 560, y: ZF - 46, z: 2.4, hand: 1 }],
  [FT.GREG_HIT + 50, { x: X0 + 400, y: ZF - 44, z: 2.6, hand: 1 }],
  [FT.GREG_HIT + 350, { x: X0 + 310, y: ZF - 40, z: 2.7, hand: 0.8 }],
  [FT.WAVE - 100, { x: X0 + 700, y: ZF - 46, z: 2.8, hand: 0.8 }],
  [FT.WAVE + 50, { x: X0 + 700, y: ZF - 46, z: 2.8, hand: 0.8 }],
  [FT.WAVE + 230, { x: X0 + 280, y: ZF - 46, z: 2.5, hand: 1 }],
  [FT.WAVE + 450, { x: X0 + 230, y: ZF - 46, z: 2.5, hand: 0.8 }],
  [FT.CARDS - 20, { x: X0 + 460, y: ZF - 50, z: 1.9, hand: 0.8 }],
  [FT.CARDS + 550, { x: X0 + 440, y: ZF - 50, z: 1.9, hand: 0.6 }],
  [FT.MAG - 50, { x: X0 + 430, y: ZF - 56, z: 1.6, hand: 0.6 }],
  [FT.MAG + 550, { x: X0 + 420, y: ZF - 56, z: 1.6, hand: 0.5 }],
  [FT.STAND, { x: X0 + 688, y: ZF - 50, z: 3.2, hand: 0.4 }],
  [FT.STAND + 500, { x: X0 + 688, y: ZF - 54, z: 3.4, hand: 0.4 }],
  [FT.LIFT + 200, { x: X0 + 340, y: ZF - 60, z: 1.55, hand: 0.6 }],
  [FT.LIFT + 650, { x: X0 + 330, y: ZF - 62, z: 1.75, hand: 0.5 }],
  [FT.PULL, { x: X0 + 290, y: ZF - 56, z: 2.0, hand: 0.6 }],
  [FT.HELD, { x: X0 + 540, y: ZF - 56, z: 2.5, hand: 0.5 }],
  [FT.FLING, { x: X0 + 556, y: ZF - 56, z: 2.9, hand: 0.3 }],
];
if (FIGHT_KEYS.some(([t], i) => i && t <= FIGHT_KEYS[i - 1][0])) throw new Error('climb.js: FIGHT_KEYS out of order at ' + FIGHT_KEYS.findIndex(([t], i) => i && t <= FIGHT_KEYS[i - 1][0]) + ': ' + FIGHT_KEYS.map(([t]) => t).join(' '));
// The cutaway's opacity: the wall fading away at the start, and back over the room once he's out of the window.
const cutA = (ft) => (ft < 0 ? 0 : ft < FADE ? ease(ft / FADE) : ft < FT.GLASS + 40 ? 1 : 1 - ease(span(ft, FT.GLASS + 40, FT.GLASS + 260)));

// Back on the climb once the fight's done. Over the top (Adrian: hands on the roof first, then he pulls himself up): one glove on the
// coping, the other, the press up, a knee on the stone, over onto the deck, up. Then the roof is yours.
at('GO2', T.FIGHT + FT.END);
at('TOP', T.GO2 + S2.n * BOUND);
at('HAND1', T.TOP + 240);
at('HAND2', T.TOP + 580);
at('HAUL', T.HAND2 + 480);
at('KNEE', T.HAUL + 720);
at('OVER', T.KNEE + 380);
at('RISE', T.OVER + 460);
at('PLAY', T.RISE + 1000);

// ---------- The Climb ----------
// onDone runs once: (true) at the end, (false) on a skip. from / freeze: a dev seek (?at=ms&hold=1); past T.PLAY it starts on the roof.
export function createClimb(name, onDone, from = 0, freeze = false, enterAt = null) {
  void name;
  F.setGlassOut(false);
  F.setSignDown(false);
  const K = filmKit();
  let t = 0;
  let clock = 0;
  let last = null;
  let held = 0;
  let started = false;
  let done = false;
  let firedAt = -1;
  let kick = 0;
  // A flash on the hardest hits (the kick-in, the shockwave, the slam, the glass), decaying.
  let pop = 0;
  shotGeo.clear();
  MUZ_AT.length = 0;
  let baked = false;
  const fxIn = makeBits();
  let fightClock = 0;
  let buf = null;
  const fx = makeBits();
  const fired = new Set();
  // A skip forward marks every cue it jumps over as done without playing it (quietTo).
  let quietTo = -Infinity;
  const once = (k, when, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      if (when >= quietTo) fn();
    }
  };
  // The dodge: { at, res: null | 'ok' | 'miss', resAt, slideAt, caught, rc (the climb back's own clock), want, k, up }.
  let dodge = null;
  flingMiss = false;
  const dodgeLive = () => ph === 'film' && !!dodge && (!dodge.res || (dodge.rc != null && !dodge.up));
  const now1 = (k, fn) => !fired.has(k) && (fired.add(k), fn());
  const finish = (ended) => {
    if (done) return;
    done = true;
    setMusicRate(1);
    setSong('none');
    onDone(ended);
  };
  // ph: film (the climb), walk (the roof, yours), plant (the charges, his), back (yours again: get clear), ready (J only), boom.
  let ph = 'film';
  let pAt = 0;
  const me = { x: X0 + 30, y: DECK, vx: 0, vy: 0, f: 1, ground: true, jumps: 0, walkD: 0, stepD: 0, dash: 0, dashCd: 0, shotAt: -1e9 };
  // Your pistol rounds on the roof: out into the night, gone in a moment.
  const shots = [];
  const playing = () => ph === 'walk' || ph === 'plant' || ph === 'back' || ph === 'ready';
  let plant = null;
  let placed = 0;
  let cam = null;
  let bars = 1;
  let lastCam = null;
  const prints = [];
  const enter = (p) => {
    ph = p;
    pAt = clock;
  };
  const inPh = () => clock - pAt;
  // After your J: ms since the press.
  const after = () => (firedAt < 0 ? -1 : clock - firedAt);
  const boomed = () => after() >= N.BOOM;
  // The speed ramp after the boom: 50 ms of it at speed, a hit-stop, slow, easing back.
  const warp = () => {
    const u = after() - N.BOOM;
    if (u < 50) return 1;
    if (u < 50 + N.STOP) return 0.04;
    if (u < N.SLOW) return 0.3;
    return mix(0.3, 1, ease(clamp01((u - N.SLOW) / (N.EASE - N.SLOW))));
  };
  // The world's ms since the boom (slowed with it): what the fire, the pieces and his walk run on.
  let bclock = 0;
  // The boom's camera, on a critically damped spring (bcam, its velocity bvel).
  let bcam = null;
  const bvel = { x: 0, y: 0, z: 0, roll: 0 };
  // Dev (?campaign=1&climb=1&at=38000&boom): starts him ready by the glass, charges set, and fires by itself, for stills.
  const DEV_BOOM = typeof location !== 'undefined' && /[?&]boom(&|=|$)/.test(location.search);

  // ---------- Where he is on the wall ----------
  // A bound: he rises through every bound without ever stopping dead (u - sin(2πu)/2π: slow on the wall, fastest out in the air), and
  // swings out from the wall and back softly at both ends.
  function boundAt(tt, t0, S) {
    const k = clamp01((tt - t0) / (S.n * BOUND)) * S.n;
    const i = Math.min(S.n - 1, Math.floor(k));
    const u = k - i;
    const rise = u - Math.sin(TAU * u) / TAU;
    return { y: mix(S.y0, S.y1, (i + rise) / S.n), lin: mix(S.y0, S.y1, k / S.n), u, i, out: Math.sin(Math.PI * span(u, 0.06, 0.94)) ** 2, still: false, first: i === 0, last: i === S.n - 1 };
  }
  function wallAt(tt) {
    if (tt < T.PAUSE) return boundAt(tt, T.CLIMB, S1);
    if (tt < T.GO2) return { y: STOP_Y, lin: STOP_Y, u: 0, i: 0, out: 0, still: true };
    if (tt < T.TOP) return boundAt(tt, T.GO2, S2);
    return { y: TOP_Y, lin: TOP_Y, u: 0, i: 0, out: 0, still: true };
  }
  const wallRot = (w) => WALL_ROT - 0.26 * w.out + (w.dr ?? 0);
  const wallPos = (w) => [WALL_X - 10 * w.out + (w.dx ?? 0), w.y];
  // Where he is, the dodge taken in: swung out of the man's way and back; or knocked a storey down the rope, then climbing it back.
  function wallNow(tt) {
    const w = wallAt(tt);
    if (!dodge || tt < T.PAUSE || tt >= T.GO2) return w;
    if (dodge.res === 'ok') {
      const c = clock - dodge.resAt;
      const k = c < 200 ? easeOut(c / 200) : c < 650 ? 1 : 1 - ease(span(c, 650, 1500));
      return { ...w, dx: -64 * k, dr: -0.5 * k, swing: k };
    }
    if (dodge.res === 'miss' && dodge.slideAt != null && !dodge.up) {
      if (dodge.rc != null) return boundAt(dodge.rc, 0, S3);
      const c = clock - dodge.slideAt;
      const y = STOP_Y + DROP * easeOut(clamp01(c / 600)) + Math.sin(clamp01((c - 600) / 300) * Math.PI) * 3;
      return { ...w, y, lin: y, slide: 1 };
    }
    return w;
  }
  const climbingBack = (tt) => !!dodge && dodge.rc != null && !dodge.up && tt < T.GO2;
  // The rope: straight from the coping down through his chest, swinging out with him.
  const COPE = [X0 + 4, PAR + 2];
  function ropeX(w, y) {
    const B = wallToWorld(wallPos(w), [9.5, -36], wallRot(w));
    return COPE[0] + ((y - COPE[1]) * (B[0] - COPE[0])) / (B[1] - COPE[1] || 1);
  }
  // Hand over hand, two pulls a bound. In pull k the holding hand (near on even k, far on odd) keeps the height on the rope it took at the
  // pull's start while he rises past it; the other lets go low and reaches up to where the next pull takes hold. Heights in the world.
  const PULL = BOUND / 2;
  function gripY(t0, S, k) {
    if (k < 0) return S === S2 ? gripY(T.CLIMB, S1, 2 * S1.n - 1) : wallToWorld(wallPos(boundAt(t0, t0, S)), GRIP_LO)[1];
    const w = boundAt(t0 + Math.min(k, 2 * S.n) * PULL, t0, S);
    return wallToWorld(wallPos(w), GRIP_HI, wallRot(w))[1];
  }
  // Both hands in body units ([far, near]) for the body w.
  function handsOn(tt, t0, S, w) {
    const kk = clamp((tt - t0) / PULL, 0, 2 * S.n);
    const k = Math.min(2 * S.n - 1, Math.floor(kk));
    const e = ease(span(kk - k, 0.05, 0.85));
    const hold = gripY(t0, S, k);
    const ry = mix(gripY(t0, S, k - 1), gripY(t0, S, k + 1), e);
    const W = wallPos(w);
    const rot = wallRot(w);
    const hb = worldToWall(W, [ropeX(w, hold), hold], rot);
    const rb = worldToWall(W, [ropeX(w, ry) - 2.6 * Math.sin(Math.PI * e), ry], rot);
    return k % 2 === 0 ? [rb, hb] : [hb, rb];
  }
  // Where he starts (Adrian, Nov 17): where you were on the road when it ended, near the wall or not, facing your way, and the road's
  // camera; he walks from there to the corner while the camera moves into the film's. Without it (a dev seek), the old walk in.
  const AT = enterAt ?? { x: WALK_FROM, y: G, f: 1 };
  // Nov 27, later: quick and low, not a walk.
  const walkMs = enterAt ? Math.min(T.STOP - 100, (Math.abs(STAND_X - AT.x) / 150) * 1000) : T.STOP - 100;
  function heroIn(tt) {
    const d = STAND_X - AT.x;
    const u = walkMs > 1 ? span(tt, 0, walkMs) : 1;
    const x = mix(AT.x, STAND_X, enterAt ? ease(u) * 0.25 + u * 0.75 : easeOut(u) * 0.3 + u * 0.7);
    const walking = walkMs > 1 && tt < walkMs;
    const s = tt / 1000;
    const y = Math.min(G, AT.y + 0.5 * GRAV * s * s);
    return { x, y, walking, air: y < G - 0.5, f: walking ? (d < 0 ? -1 : 1) : tt < 300 && Math.abs(d) < 3 ? AT.f : 1 };
  }
  // The top: the upright origin and turn while he hangs, presses up, kneels, steps over.
  const O_HANG = [X0 - 9, PAR + 47];
  const O_PRESS = [X0 - 3, PAR + 15];
  const O_KNEE = [X0 + 6, PAR - 2];
  const O_DECK = [X0 + 30, DECK];
  function topAt(tt) {
    const start = wallOrigin([WALL_X, TOP_Y], WALL_ROT);
    const h = ease(span(tt, T.TOP, T.HAND1 + 120));
    if (tt < T.HAUL) return { O: lerpP(start, O_HANG, h), rot: mix(WALL_ROT, 0, h) };
    if (tt < T.KNEE) return { O: lerpP(O_HANG, O_PRESS, ease(span(tt, T.HAUL, T.KNEE))), rot: 0 };
    if (tt < T.OVER) return { O: lerpP(O_PRESS, O_KNEE, ease(span(tt, T.KNEE, T.OVER))), rot: 0 };
    const v = span(tt, T.OVER, T.RISE);
    const p = lerpP(O_KNEE, O_DECK, easeOut(v));
    return { O: [p[0], p[1] - Math.sin(v * Math.PI) * 9], rot: 0 };
  }

  function drawFilmHero(g, tt) {
    // In quick and low; the pistol up at the lamp, one round, away again.
    if (tt < T.DRAW) {
      const h = heroIn(tt);
      if (h.walking || h.air) {
        const P = h.air ? STATES.air[1](4) : null;
        return hero(g, h.x, h.y, { f: h.f, P: P ?? undefined, walkD: h.walking ? Math.abs(h.x - AT.x) : null, run: h.walking, face: 'focus' }, clock);
      }
      const up = ease(span(tt, T.SNUFF_UP, T.SNUFF_UP + 260)) * (1 - ease(span(tt, T.SNUFF + 220, T.DRAW - 30)));
      const kickU = tt > T.SNUFF ? Math.exp(-(tt - T.SNUFF) / 80) : 0;
      const P = { ...stand(Math.sin(clock / 700)), lean: -0.02 - kickU * 0.06, face: 'focus' };
      const gun = up > 0.04;
      // Both hands on it at arm's length along the aim (lastcall.js aimReach's numbers).
      const a = mix(0.9, LAMP_AIM, up) - kickU * 0.14;
      const near = [1.75 + Math.cos(a) * 14, -28.5 + Math.sin(a) * 14];
      const far = [mix(-1.5, near[0] + Math.cos(a) - 1, up), mix(-15, near[1] + Math.sin(a) + 1.8, up)];
      return hero(g, h.x, G, { f: 1, P, st: { pistol: gun }, aim: gun ? a : null, reach: gun ? [far, near] : null, tilt: -0.14 * up }, clock);
    }
    // The launcher from the hip, open as it comes up, fired without a stop.
    if (tt < T.HOOK) {
      const REST = [7, -13];
      const HIP = [9.6, -19.5];
      const up = ease(span(tt, T.DRAW, T.DRAW + 220));
      const near = lerpP(REST, HIP, up);
      const tines = ease(span(tt, T.DRAW + 100, T.DRAW + 260));
      const kickU = tt > T.FIRE ? Math.exp(-(tt - T.FIRE) / 90) : 0;
      const P = { ...stand(Math.sin(clock / 700)), lean: -0.05 - kickU * 0.12, face: 'grit' };
      return hero(g, STAND_X, G, { f: 1, P, reach: [[6, -14], [near[0] - kickU * 1.2, near[1] + kickU * 0.8]], held: 'launcher', aim: mix(0.9, -1.22, up) - kickU * 0.12, tines, gone: tt >= T.FIRE, tilt: -0.18 * up, st: { launcherIn: false } }, clock);
    }
    // At the foot of the line until the bite; one tug; the boot onto the wall.
    if (tt < T.CLIMB) {
      const grab = ease(span(tt, T.HOOK, T.TAUT));
      const tug = bump(span(tt, T.TUG, T.TUG + 300));
      const onWall = ease(span(tt, T.ONWALL, T.CLIMB));
      if (onWall > 0.5) {
        const W = [WALL_X, mix(G - 2, G - 10, onWall)];
        return hero(g, W[0], W[1], { wall: true, P: wallP(0, true), reach: START_HANDS, face: 'focus' }, clock);
      }
      const P = { ...stand(Math.sin(clock / 700)), lean: -0.08 - tug * 0.18, face: tug > 0.3 ? 'effort' : 'focus' };
      if (onWall > 0) P.feet = [{ x: mix(4, 10, onWall * 2), y: -mix(0, 8, onWall * 2), ang: -0.6 * onWall * 2, st: false }, P.feet[1]];
      const reach = [lerpP([6, -14], [8.4, -36 + tug * 7], grab), lerpP([7, -13], [8.6, -44 + tug * 7], grab)];
      return hero(g, STAND_X + onWall * 6, G, { f: 1, P, reach, st: { launcherIn: true } }, clock);
    }
    const st = { bag: 0.15 };
    // On the wall: the bounds, the hold at the window.
    if (tt < T.TOP) {
      const w = wallNow(tt);
      const W = wallPos(w);
      // Knocked down the rope: the climb back is yours (Space a bound).
      if (climbingBack(tt)) return hero(g, W[0], W[1], { wall: true, wallRot: wallRot(w), P: boundP(w.u, w.first, w.last), reach: handsOn(dodge.rc, 0, S3, w), st }, clock);
      if (w.still) {
        // A breath under the window, a look up at its light; up at the man coming out of the glass at him; the dodge (swung out on the
        // rope) or the hit (down the rope); he watches the man hit the snow.
        const ft = tt - T.FIGHT;
        const up = ease(span(tt, T.PAUSE + 300, T.PAUSE + 900)) * (1 - ease(span(ft, FT.END - 700, FT.END)));
        const look = ease(span(ft, FT.GLASS - 200, FT.GLASS + 100));
        const down = ease(span(ft, FT.HIT + 100, FT.GROUND)) * (1 - ease(span(ft, FT.GROUND + 700, FT.END - 300)));
        const tilt = -0.32 * up * (1 - down) - 0.14 * look * (1 - down) + 0.4 * down;
        const sw = w.swing ?? 0;
        const P = sw > 0 ? blendP(wallP(0, true), boundP(0.5), sw) : wallP(0, true);
        const hurt = w.slide != null;
        const face = hurt ? 'hurt' : look > 0.3 && dodge && !dodge.res ? 'grit' : 'focus';
        return hero(g, W[0], W[1], { wall: true, wallRot: wallRot(w), P, reach: hurt ? START_HANDS : handsOn(T.PAUSE, T.CLIMB, S1, w), face, tilt, st }, clock);
      }
      const two = tt >= T.PAUSE;
      return hero(g, W[0], W[1], { wall: true, wallRot: wallRot(w), P: boundP(w.u, w.first, w.last), reach: handsOn(tt, two ? T.GO2 : T.CLIMB, two ? S2 : S1, w), st }, clock);
    }
    // Over the top, upright, hands placed on the coping in world units.
    if (tt < T.RISE) {
      const { O: Or, rot } = topAt(tt);
      let P;
      let reach;
      if (tt < T.HAUL) {
        P = blendP(wallP(0, true), hangP(), ease(span(tt, T.TOP, T.HAND1 + 120)));
        const base = handsOn(T.TOP, T.GO2, S2, wallAt(T.TOP));
        reach = [lerpP(base[0], toBody(Or, rot, C2), ease(span(tt, T.TOP + 200, T.HAND2))), lerpP(base[1], toBody(Or, rot, C1), ease(span(tt, T.TOP, T.HAND1)))];
      } else if (tt < T.OVER) {
        const k = tt < T.KNEE ? 0 : ease(span(tt, T.KNEE, T.OVER));
        P = { ...crouchP(0.5 + k * 0.5), lean: 0.3 + 0.15 * k, face: 'effort' };
        P.feet = [{ x: mix(9, 8, k), y: mix(-5, 0, k), ang: mix(-1, 0, k), st: k > 0.8 }, { x: mix(4, -8, k), y: mix(0, -2, k), ang: mix(-0.5, 1.2, k), st: false }];
        reach = [lerpP(toBody(Or, 0, C2), [9, -15], k), lerpP(toBody(Or, 0, C1), [7, -14], k)];
      } else {
        P = { ...crouchP(0.9), face: 'grit' };
        reach = [[10, -20], [8, -16]];
      }
      return hero(g, Or[0], Or[1], { f: 1, P, reach, rot, pivot: PIV[1], st }, clock);
    }
    // Up from the crouch, a look along the roof.
    const rise = ease(span(tt, T.RISE, T.RISE + 450));
    const P = { ...(rise < 1 ? crouchP(1 - rise) : stand(Math.sin(clock / 700))), face: 'focus' };
    return hero(g, O_DECK[0], DECK, { f: 1, P, look: Math.sin(span(tt, T.RISE + 400, T.PLAY) * Math.PI) * 0.8, st }, clock);
  }

  // You on the roof.
  function drawMe(g) {
    const st = { bag: 0.15, pouch: 3 - placed, det: ph !== 'ready' && ph !== 'boom' };
    if (ph === 'plant' && plant?.at >= 0) {
      const tt = clock - plant.at;
      const k = ease(span(tt, 0, 300)) * (1 - ease(span(tt, 1750, 2050)));
      const P = { ...(k < 1 ? crouchP(k) : kneelP()), face: 'focus' };
      const press = plant.chg.map((c) => bump(span(tt, c - 300, c + 120)));
      let near = [9, -14];
      let held = null;
      press.forEach((p, i) => {
        if (p > 0) {
          near = lerpP([9, -14], CHARGE_SPOTS[i], p);
          held = tt < plant.chg[i] ? 'charge' : null;
        }
      });
      return hero(g, me.x, me.y, { f: me.f, P, reach: [[7, -16], near], held, st }, clock);
    }
    if (ph === 'ready' || ph === 'boom') {
      // Dec 15, fourth pass (Adrian: "keep him sitting, on one knee"; the arm over the face rejected): down on one knee from the moment
      // he's ready to the white, the detonator in his near hand. On the flash he ducks into it: shoulders down and forward, chin down,
      // eyes off the glare, the fist with the detonator dropped onto his front knee; the blast rocks him back; then the head comes
      // back up and he watches it burn. No arm goes up (his arms are short against the big head).
      const rt = ph === 'ready' ? inPh() : 1e6;
      const u = ph === 'boom' ? after() : -1e6;
      const down = ease(span(rt, 0, 380));
      const P = kneelIn(down);
      const detUp = ease(span(rt, 200, 600));
      const press = firedAt >= 0 ? bump(span(u, N.CLICK, N.CLICK + 260)) : 0;
      const duck = ease(span(u, N.BOOM - 40, N.BOOM + 110)) * (1 - ease(span(u, N.BOOM + 700, N.BOOM + 1400)));
      const rock = ph === 'boom' && boomed() ? bump(span(bclock, 0, 700)) : 0;
      const breath = Math.sin(clock / 900) * 0.4;
      P.lean += 0.3 * duck - 0.12 * rock;
      P.face = duck > 0.3 ? 'grit' : 'focus';
      const hold = [10, -22 + breath - press * 1.2];
      // The fist on the front knee (the front foot's knee, within the arm's reach from the near shoulder).
      const knee = [11, -11];
      const near = lerpP(lerpP([8, -14], hold, detUp), knee, ease(span(u, N.BOOM - 40, N.BOOM + 140)));
      const far = lerpP([7, -18 + breath], [6, -12], duck);
      return hero(g, me.x, me.y, { f: -side(), P, reach: [far, near], held: detUp > 0.2 ? 'det' : null, cover: rt > 450, led: Math.floor(clock / 400) % 2 === 0, st, look: -0.2 - 0.6 * duck, tilt: 0.32 * duck - 0.06 * rock }, clock);
    }
    if (ph === 'walk' || ph === 'back') return game.draw(g, me, clock);
    // A shot just fired: the pistol out, level.
    const gun = clock - me.shotAt < 350 ? { st: { ...st, pistol: true }, aim: 0 } : { st };
    if (!me.ground) return hero(g, me.x, me.y, { f: me.f, P: STATES.air[1](clamp(Math.round(3 + me.vy / 160), 0, 6)), ...gun }, clock);
    if (Math.abs(me.vx) > 20) return hero(g, me.x, me.y, { f: me.f, walkD: me.walkD, run: Math.abs(me.vx) > 130, ...gun }, clock);
    return hero(g, me.x, me.y, { f: me.f, P: { ...stand(Math.sin(clock / 700)), face: 'focus' }, ...gun }, clock);
  }

  // ---------- The rope and the hook ----------
  function hookPos(tt) {
    // From the hip up the corner in one arc, over the coping, and it bites first time (Nov 27, later: one clack).
    const Cp = [X0 - 34, PAR - 70];
    if (tt < T.BITE) {
      const u = easeOut(span(tt, T.FIRE, T.BITE));
      const a = lerpP(MUZ, Cp, u);
      const b = lerpP(Cp, HOOK_AT, u);
      const p = lerpP(a, b, u);
      const v = [b[0] - a[0], b[1] - a[1]];
      return { p, a: Math.atan2(v[1], v[0]), open: 1, flying: true };
    }
    return { p: HOOK_AT, a: Math.PI * 0.62, open: 1 };
  }
  function drawLine(g, tt, handPts) {
    if (tt < T.FIRE) return;
    const h = hookPos(tt);
    const coping = [X0 + 4, PAR + 2];
    if (tt < T.BITE) {
      // The line streaming out behind the hook, whipping.
      rope(g, lineBetween(MUZ, h.p, 30 * (1 - span(tt, T.FIRE, T.BITE)), 9 * (1 - span(tt, T.FIRE, T.BITE + 300)), tt / 40, 18), 0.9);
    } else if (tt < T.CLIMB) {
      // Slack until it's pulled taut; then hanging straight down the corner to his hands, a tail on the snow.
      const taut = ease(span(tt, T.BITE, T.TAUT + 200));
      const shake = tt > T.TAUT ? Math.exp(-(tt - T.TAUT) / 160) * Math.sin((tt - T.TAUT) / 18) * 3 : 0;
      const handTop = handPts?.[0] ?? [STAND_X + 12, G - 30];
      if (tt < T.BITE) rope(g, lineBetween(h.p, handTop, 60, 4, tt / 80, 16));
      else {
        rope(g, [h.p, coping]);
        rope(g, lineBetween(coping, handTop, mix(40, 0, taut), shake, tt / 30, 16));
      }
      const tail = handPts?.[1] ?? handTop;
      rope(g, lineBetween(tail, [STAND_X - 30, G], 20, 0, 0, 10));
    } else if (tt < T.TOP && handPts) {
      // Taut from the hook down the corner through his hands, the tail swinging under him.
      rope(g, [h.p, coping]);
      rope(g, [coping, handPts[0]]);
      rope(g, [handPts[0], handPts[1]]);
      rope(g, lineBetween(handPts[1], [WALL_X - 20 + Math.sin(clock / 500) * 6, G + 4], 18, 0, 0, 10));
    } else {
      // Let go: it hangs from the coping down the corner, swaying a little.
      rope(g, [h.p, coping]);
      rope(g, lineBetween(coping, [WALL_X - 3 + Math.sin(clock / 900) * 3, G + 2], 10, 0, 0, 12));
    }
    grapnel(g, h.p[0], h.p[1], h.a, h.open, 1.7);
  }

  // ---------- Sounds ----------
  function sounds() {
    // Quiet until the lamp's gone; the music comes in under the hook.
    for (let i = 0; 150 + i * 240 < walkMs; i++) once(`step${i}`, 150 + i * 240, () => play('snowstep'));
    once('up', T.SNUFF_UP, () => play('holster'));
    once('snuff', T.SNUFF, () => ((kick = 1.2), play('silenced')));
    once('bulb', T.SNUFF + 50, () => {
      play('bulb');
      for (let i = 0; i < 12; i++) fx.add({ k: 'glass', x: LAMP_W[0] + (Math.random() - 0.5) * 8, y: LAMP_W[1] + 6, vx: (Math.random() - 0.5) * 0.12, vy: -0.05 + Math.random() * 0.08, va: (Math.random() - 0.5) * 0.06, w: 1 + Math.random() * 2, h: 1 + Math.random() * 1.5, floor: G - Math.random() * 3, life: 4000 });
      for (let i = 0; i < 10; i++) {
        const a = Math.PI * (0.1 + Math.random() * 0.8);
        fx.add({ k: 'spark', x: LAMP_W[0], y: LAMP_W[1] + 5, vx: Math.cos(a) * 0.12, vy: Math.sin(a) * 0.1, light: true, life: 300 + Math.random() * 400, through: true });
      }
    });
    once('away', T.SNUFF + 300, () => play('cloth'));
    // Dec 6 (Adrian): the film on Juno's record, a part for each beat (audio.js): the climb, the breath, the room, the door, the men's
    // fire (the chorus, on through Parcademy's strike: the brass hook there was too loud and jolly, his call), the dodge slowed, the climb on.
    once('song', T.DRAW, () => setSong('junoclimb'));
    once('draw', T.DRAW, () => play('holster'));
    for (let i = 0; i < 3; i++) once(`tine${i}`, T.DRAW + 110 + i * 50, () => play('clip'));
    once('fire', T.FIRE, () => ((kick = 10), play('grapnel')));
    once('line', T.FIRE + 60, () => play('lineout'));
    once('bite', T.BITE, () => ((kick = 6), play('hookbite'), play('clank')));
    once('taut', T.TAUT, () => play('twang'));
    once('tug1', T.TUG + 60, () => play('grab'));
    // Each bound: the kick, the pulls, the boots back on the brick (a little snow off it).
    for (const [t0, S, k] of [[T.CLIMB, S1, 'a'], [T.GO2, S2, 'b']]) {
      for (let i = 0; i < S.n; i++) {
        const b = t0 + i * BOUND;
        once(`kick${k}${i}`, b + 0.08 * BOUND, () => play('cloth'));
        once(`pull${k}${i}`, b + 0.04 * BOUND, () => play('grab'));
        once(`pullb${k}${i}`, b + 0.54 * BOUND, () => play('grab'));
        once(`plant${k}${i}`, b + 0.93 * BOUND, () => {
          kick = 2;
          play('scuff');
          const y = mix(S.y0, S.y1, (i + 1) / S.n);
          for (let j = 0; j < 6; j++) fx.add({ k: 'snow', x: WALL_X + 2, y: y - 6 - j * 2, vx: -0.04 - Math.random() * 0.08, vy: 0.02, w: 1 + Math.random() * 1.4, light: true, through: true, life: 900 });
        });
      }
    }
    // The fight behind the window.
    once('quiet', T.PAUSE, () => setSong('junohold'));
    once('rest', T.PAUSE + 100, () => play('exhale'));
    const F0 = T.FIGHT;
    // A body hitting the floor hard: the thud, the boards shaking, dust off them where he lands.
    const fall = (i) => {
      kick = Math.max(kick, 4);
      play('bodyfall');
      const s = manAt(MEN[i].keys, t - T.FIGHT);
      if (s) for (let k = 0; k < 7; k++) fxIn.puff({ x: s.x + (k - 3) * 7, y: RM.floor - 2, vx: (k - 3) * 0.015, vy: -0.012, r: 4, grow: 0.02, a: 0.35, rgb: '190,170,140', life: 1000 });
    };
    const cues = [
      ['mw', 0, () => setSong('junowait')],
      ['cd', FT.CARD, () => play('cardflick')],
      ['gw', FT.GROWL, () => play('growl')],
      // The way in: the handle tried twice, the kick, the peek, clear left, clear right (a hammer back), the wave, their steps.
      ['er0', FT.RATTLE, () => play('clip')],
      ['er1', FT.RATTLE + 200, () => ((kick = 1), play('clip'))],
      ['kk', FT.KICK, () => {
        kick = 7;
        pop = 0.12;
        play('door');
        play('slam');
        setSong('junofire');
        for (let k = 0; k < 8; k++) fxIn.add({ k: 'chip', x: DOOR.x + DOOR.w + 2, y: RM.floor - 42 + (Math.random() - 0.5) * 10, vx: 0.04 + Math.random() * 0.12, vy: -0.08 - Math.random() * 0.1, va: (Math.random() - 0.5) * 0.04, w: 1 + Math.random() * 3, h: 0.8, c: '#6a4a2c', floor: RM.floor - 1, life: 5000 });
      }],
      ['ep', FT.PEEK - 300, () => play('cloth')],
      ['el', FT.CLEAR_L - 250, () => play('cloth')],
      ['er', FT.CLEAR_R, () => play('cloth')],
      ['eh', FT.CLEAR_R + 260, () => play('detclick')],
      ['ew', FT.CALL, () => play('cloth')],
      ...Array.from({ length: Math.floor((FT.SET - FT.STACK) / 300) }, (_, k) => [`es${k}`, FT.STACK + k * 300, () => play('step')]),
      ['kn', FT.SET - 300, () => (play('cloth'), play('rack'))],
      ['ws', FT.THROW, () => play('cloth')],
      ['rl', FT.RELEASE, () => (play('slowin'), play('whoosh'))],
      ['pk', FT.LAND, () => ((kick = 3), play('clank'))],
      ...[0, 1, 2].map((k) => [`lt${k}`, FT.LAND + 120 + k * 100, () => play('beep')]),
      ['cl', FT.LAND + 380, () => play('clampcable')],
      ['sh', FT.LAND + 580, () => play('unfold')],
      ...[0, 1, 2, 3].map((k) => [`ms${k}`, FT.LAND + 1000 + (k + 1) * 130, () => ((kick = 1.5), play('clip'))]),
      ['rb', FT.LAND + 1450, () => play('lever')],
      ['fh', FT.LAND + 1900, () => (play('hum'), play('charge'))],
      ['so', FT.OPEN - 250, () => play('slowout')],
      ['ok', FT.OPEN, () => play('chime')],
      ['mgun', FT.FIRE, () => setSong('junogun')],
      // The rain of fire: the drums' long rattle, every pump, revolver and pistol round on its own, the rounds glancing off.
      ...Array.from({ length: 4 }, (_, k) => [`f${k}`, FT.FIRE + 120 + k * 800, () => play('typewriter')]),
      ...MEN.flatMap((m, i) => (m.gun === 'drum' || m.gun === 'stick' ? [] : m.shots.map((s, k) => [`s${i}_${k}`, s, () => ((kick = Math.max(kick, m.gun === 'shotgun' ? 4 : 2.6)), play('shot'))]))),
      ...Array.from({ length: 12 }, (_, k) => [`pg${k}`, FT.FIRE + 300 + k * 250, () => play('ping')]),
      ...RICO_NEAR.map((t, k) => [`rn${k}`, t + 140, () => ((kick = Math.max(kick, 3)), play('ping'))]),
      ...MEN.map((m, i) => [`em${i}`, m.shots.at(-1) + 90, () => play('tick')]),
      ...MEN.map((m, i) => [`rl${i}`, m.shots.at(-1) + 220 + i * 50, () => {
        play('clip');
        // What drops out: the empty drum or stick, the pistol's magazine, the revolvers' cases.
        const mz = MUZ_AT[i]?.[0];
        if (!mz) return;
        const drop = (o) => fxIn.add({ k: 'chip', x: mz[0] - 14, y: mz[1] + 4, vx: (Math.random() - 0.5) * 0.05, vy: 0.02, va: (Math.random() - 0.5) * 0.02, floor: RM.floor - 1.5, life: 30000, ...o });
        if (m.gun === 'drum') drop({ w: 6, h: 6, c: '#1c1e22', floor: RM.floor - 3 });
        else if (m.gun === 'stick' || m.gun === 'pistol') drop({ w: 2, h: m.gun === 'stick' ? 9 : 5, c: '#1c1e22' });
        else if (m.gun === 'revolver') for (let k = 0; k < 12; k++) drop({ x: mz[0] - 12 + Math.random() * 4, w: 1.6, h: 0.8, c: '#c9a24a', vx: (Math.random() - 0.5) * 0.08 });
      }]),
      ['lu', FT.LOOK_UP + 200, () => play('glint')],
      ['wh', FT.WHISTLE, () => play('whistle')],
      ['sg', FT.WHISTLE + 200, () => play('sting')],
      ['fd', FT.FOLD, () => play('lever')],
      ['gb', FT.WHISTLE + 300, () => play('bark')],
      ['gh', FT.GREG_HIT, () => ((kick = 7), (pop = 0.1), play('hitbig'))],
      ['gf', FT.GREG_HIT + 470, () => fall(0)],
      ['wv', FT.WAVE, () => ((kick = 5), play('whump'))],
      ['wi', FT.WAVE_HIT, () => ((kick = 8), (pop = 0.18), play('hitbig'))],
      ['wf', FT.WAVE_HIT + 470, () => fall(1)],
      ['c1', FT.CARDS, () => play('cardflick')],
      ['c2', FT.CARDS + 40, () => play('cardflick')],
      ['h1', FT.CARDS_HIT, () => ((kick = 4), play('hit'))],
      ['h2', FT.CARDS_HIT + 40, () => play('hit')],
      ['cf', FT.CARDS_HIT + 470, () => fall(2)],
      ['cg', FT.CARDS_HIT + 510, () => fall(3)],
      ['mg', FT.MAG, () => play('maghum')],
      ['gc', FT.MAG + 600, () => play('clank')],
      ['sd', FT.STAND, () => play('cloth')],
      ['lf', FT.LIFT, () => (play('whisper'), play('drone'))],
      ['pl', FT.PULL, () => play('whoosh')],
      ['fl', FT.FLING, () => ((kick = 10), play('swoosh'), play('whoosh'))],
      // Dec 15: the three he held drop as the last one goes (the slam's gone).
      ...[2, 3, 4].map((i) => [`dr${i}`, FT.FLING + (i - 1) * 40 + DROP_MS, () => fall(i)]),
      ['gl', FT.GLASS, () => {
        kick = 8;
        pop = 0.16;
        play('glass');
        play('crash');
        for (let i = 0; i < 44; i++) fx.add({ k: 'glass', x: X0 + 4, y: RM.head + Math.random() * (RM.sill - RM.head), vx: -0.12 - Math.random() * 0.35, vy: -0.12 + Math.random() * 0.18, va: (Math.random() - 0.5) * 0.05, w: 2 + Math.random() * 4, h: 2 + Math.random() * 3, floor: G - Math.random() * 4, life: 5000 });
      }],
      ['gd', FT.GROUND, () => {
        kick = 5;
        play('bodyfall');
        play('snowland');
        const x = flungHip(FT.GROUND).p[0];
        for (let i = 0; i < 10; i++) fx.puff({ x: x + (i - 5) * 6, y: G - 4, vx: (i - 5) * 0.02, vy: -0.02, r: 6, grow: 0.025, a: 0.5, rgb: '235,240,250', life: 1100 });
      }],
    ];
    // Cues below zero belong to the beats SKIP cut (Dec 15): never played.
    for (const [k, at0, fn] of cues) if (at0 >= 0) once(k, F0 + at0, fn);
    once('back', T.GO2 - 300, () => (play('exhale'), setSong('junoclimb')));
    for (const [k, when, p] of [['hand1', T.HAND1, C1], ['hand2', T.HAND2, C2]]) {
      once(k, when, () => {
        kick = 3;
        play('grab');
        for (let j = 0; j < 8; j++) fx.add({ k: 'snow', x: p[0] + (Math.random() - 0.5) * 6, y: p[1] - 1, vx: (Math.random() - 0.5) * 0.12, vy: -0.08 - Math.random() * 0.08, w: 1 + Math.random() * 1.6, light: true, through: true, life: 800 });
      });
    }
    once('haul', T.HAUL + 100, () => play('exhale'));
    once('knee', T.KNEE, () => play('cloth'));
    once('over', T.RISE - 40, () => ((kick = 4), play('snowland')));
  }

  // The blast: glass, its steel bars, sparks, the snow blown off the roof, the fireball, the smoke.
  function blast() {
    const [cx, cy] = HATCH_C;
    for (let i = 0; i < 90; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
      const v = 0.25 + Math.random() * 0.65;
      const bar = i % 9 === 0;
      fx.add({ k: bar ? 'chip' : 'glass', x: cx + (Math.random() - 0.5) * 60, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.15, va: (Math.random() - 0.5) * 0.04, w: bar ? 9 + Math.random() * 12 : 2.5 + Math.random() * 5, h: bar ? 1.8 : 2 + Math.random() * 4, c: '#2a2e34', life: 5000 + Math.random() * 3000 });
    }
    for (let i = 0; i < 40; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      const v = 0.3 + Math.random() * 0.7;
      fx.add({ k: 'spark', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, light: true, life: 900 + Math.random() * 900, through: true });
    }
    // The snow blown off the deck: fine (Dec 15: bigger flakes read as white dots).
    for (let i = 0; i < 60; i++) {
      const d = i % 2 ? 1 : -1;
      fx.add({ k: 'snow', x: cx + d * (10 + Math.random() * 30), y: DECK - 6 - Math.random() * 10, vx: d * (0.2 + Math.random() * 0.4), vy: -0.05 - Math.random() * 0.15, w: 0.6 + Math.random() * 0.9, light: true, life: 1600 + Math.random() * 800, through: true });
      fx.puff({ x: cx + d * (20 + i * 4), y: DECK - 8, vx: d * 0.12, vy: -0.01, r: 10, grow: 0.03, a: 0.32, rgb: '220,230,245', life: 1400 });
    }
    // Dec 15: the fireball and its smoke are roofblast.js's now (the glowing "hot" puffs read as suns, the grey ones greyed its heart).
  }

  // ---------- The camera ----------
  const drift = (amp, k = 1) => [amp * (Math.sin(clock / 830 * k) * 0.6 + Math.sin(clock / 370 * k + 1.3) * 0.4), amp * (Math.sin(clock / 970 * k + 2.1) * 0.6 + Math.cos(clock / 430 * k) * 0.4)];
  const climbCam = (w) => ({ x: X0 + 46, y: w.lin - 40, z: 1.8, roll: -0.012, hand: 1.2 });
  const TWO = { x: X0 + 40, y: STOP_Y - 62, z: 2.2, hand: 0.5 };
  // The fight's camera: the pan off him onto the room, its keys, then riding with the last man out of the window, down to the snow, and
  // back up to him.
  const keyCam = (ft) => {
    let i = 0;
    while (i < FIGHT_KEYS.length - 2 && FIGHT_KEYS[i + 1][0] <= ft) i++;
    const [a, A] = FIGHT_KEYS[i];
    const [b, B] = FIGHT_KEYS[i + 1];
    return mixCam(A, B, ease(span(ft, a, b)));
  };
  function fightCam(ft) {
    // Dec 15: off him straight onto the two at the table, where the keys pick up.
    if (ft < FADE) return mixCam(TWO, keyCam(FADE), ease(ft / FADE));
    if (ft >= FT.RELEASE && ft < FT.OPEN) {
      const start = FIGHT_KEYS.find((k) => k[0] === FT.RELEASE)[1];
      const ride = (p) => ({ x: p.x - 4, y: p.y - 6, z: 5.4, roll: -0.03, hand: 0.25 });
      if (ft < FT.LAND) return mixCam(start, ride(puckAt(ft)), ease(span(ft, FT.RELEASE, FT.RELEASE + 350)));
      const tl = ft - FT.LAND;
      const close = { x: PUCK_B[0] + 2, y: RM.floor - 9, z: 5.8, roll: 0, hand: 0.2 };
      if (tl < 400) return mixCam(ride(puckAt(FT.LAND)), close, ease(tl / 400));
      return mixCam(close, FIGHT_KEYS.find((k) => k[0] === FT.OPEN)[1], ease(span(tl, 900, FT.OPEN - FT.LAND)));
    }
    if (ft < FT.FLING) return keyCam(ft);
    // The fling: the camera snaps along with him down the room, then slows with him at the glass.
    const h = flungHip(Math.min(ft, FT.GLASS)).p;
    const ride = { x: h[0] + 34, y: h[1] - 6, z: mix(2.6, 3.2, ease(span(ft, FT.FLING + FLING_FAST, FT.GLASS))), hand: 0.3 };
    if (ft < FT.GLASS) return mixCam(FIGHT_KEYS.at(-1)[1], ride, ease(span(ft, FT.FLING, FT.FLING + 110)));
    const OUTC = { x: X0 - 40, y: RM.floor - 30, z: 2.6, hand: 0.4 };
    if (ft < FT.OUT) return mixCam(ride, OUTC, ease(span(ft, FT.GLASS, FT.OUT)));
    // Held on him and the man while you dodge; then down with the man to the snow, a beat on him, and back to you (wherever you are).
    const GROUNDC = { x: X0 - 70, y: G - 60, z: 1.6, hand: 0.5 };
    const RESTC = { x: X0 - 76, y: G - 34, z: 2.3, hand: 0.4 };
    if (ft < FT.HIT + 100) return OUTC;
    if (ft < FT.GROUND + 200) return mixCam(OUTC, GROUNDC, ease(span(ft, FT.HIT + 100, FT.GROUND + 200)));
    if (ft < FT.GROUND + 900) return mixCam(GROUNDC, RESTC, ease(span(ft, FT.GROUND + 200, FT.GROUND + 900)));
    return mixCam(RESTC, climbCam(wallNow(T.FIGHT + ft)), ease(span(ft, FT.GROUND + 900, FT.END)));
  }

  const HANDS = { x: X0 + 134, y: PAR - 22, z: 3.4, hand: 0.4 };
  const DECKC = { x: X0 + 90, y: DECK - 44, z: 2.4, hand: 0.6 };
  function shotAt(tt) {
    // A: wide and low on the corner and the lamp's pool, from the road's own camera; he comes in fast and puts it out.
    const A0 = { x: X0 + 74, y: G - 92, z: mix(1.45, 1.55, span(tt, T.STOP, T.DRAW)), hand: 0.4 };
    if (tt < T.DRAW) {
      if (!enterAt) return A0;
      // From the road's own camera (its centre and zoom), moving into the film's.
      const R0 = { x: enterAt.cx, y: enterAt.cy, z: enterAt.z / K.B.s, hand: 0 };
      return mixCam(R0, A0, ease(span(tt, 0, T.STOP)));
    }
    // B: in on him in the dark as the launcher comes up; C: up the corner with the hook, held on the coping as it bites; D: down again.
    const MED = { x: STAND_X + 24, y: G - 52, z: 2.5, hand: 0.6 };
    if (tt < T.HOOK) return mixCam(A0, MED, ease(span(tt, T.DRAW, T.DRAW + 300)));
    const COPEC = { x: X0 + 12, y: PAR + 34, z: 2.2, hand: 0.4 };
    if (tt < T.BITE) {
      const hy = hookPos(tt).p[1];
      return mixCam(MED, { x: X0 + 6, y: Math.max(hy + 36, COPEC.y), z: 2.0, hand: 0.3 }, ease(span(tt, T.HOOK, T.HOOK + 160)));
    }
    if (tt < T.TAUT + 100) return mixCam({ x: X0 + 6, y: COPEC.y + 2, z: 2.0, hand: 0.3 }, COPEC, ease(span(tt, T.BITE, T.TAUT + 100)));
    const GS = { x: STAND_X + 12, y: G - 66, z: 2.5, hand: 1 };
    if (tt < T.CLIMB) return mixCam(COPEC, GS, ease(span(tt, T.TAUT + 100, T.TAUT + 520)));
    // H: the crane up beside him while he bounds, eased in from G.
    if (tt < T.PAUSE) return mixCam(GS, climbCam(wallAt(tt)), ease(span(tt, T.CLIMB, T.CLIMB + 800)));
    // I: on him as he freezes and looks up; the fight (the wall fades away on the room); the man out of the window, down; back up.
    if (tt < T.FIGHT) return mixCam(climbCam(wallAt(T.PAUSE - 1)), TWO, ease(span(tt, T.PAUSE, T.FIGHT)));
    if (tt < T.GO2) return fightCam(tt - T.FIGHT);
    // J: up with him, then up past him over the coping onto the roof: the gloves come into the frame first.
    if (tt < T.HAND1) return mixCam(climbCam(wallAt(Math.min(tt, T.TOP - 1))), HANDS, ease(span(tt, T.TOP - 700, T.HAND1)));
    const H2 = { ...HANDS, z: HANDS.z + span(tt, T.HAND1, T.KNEE) * 0.25 };
    if (tt < T.KNEE) return H2;
    if (tt < T.RISE) return mixCam(H2, DECKC, ease(span(tt, T.KNEE, T.RISE)));
    // K: into the camera you play with.
    return mixCam(DECKC, followCam(O_DECK[0], DECK, 1), ease(span(tt, T.RISE, T.PLAY)));
  }
  // Which side of the glass he got clear on: 1 right, -1 left. The detonator shots mirror to it.
  const side = () => (me.x < HATCH_C[0] ? -1 : 1);
  // N, on one spring (Dec 15): a snap in on his thumb; a whip low and wide as he turns, him and the glass both in it, held through the
  // boom with a roll in it; then a slow pull out wide on the roof burning.
  function boomShot(u, dt) {
    const s = side();
    let want;
    let tau;
    if (u < N.WHIP) {
      want = { x: me.x - 10 * s, y: me.y - 22, z: 5.2, roll: 0 };
      tau = 110;
    } else if (u < N.PUSH) {
      // The glass at one side of the frame, him at the other third standing his ground.
      const ahead = me.x + s * 40;
      const d = Math.abs(ahead - HATCH_C[0]);
      const z = clamp(960 / (d * 1.55), 1.4, 2.3);
      const e = u - N.BOOM;
      want = { x: HATCH_C[0] + (ahead - HATCH_C[0]) * 0.56, y: DECK - 125 / z, z, roll: e > 0 ? -0.035 * s * Math.exp(-e / 900) : 0 };
      tau = 240;
    } else {
      // A slow push as the shard comes: the fire on the left third, him on the right holding his guard (he stays in, Dec 15).
      want = { x: HATCH_C[0] + s * 125, y: G + F.LANTERN.foot - 64, z: 2.4, roll: -0.02 * s };
      tau = 900;
    }
    if (!bcam) bcam = { roll: 0, ...(cam ?? want) };
    // Critically damped (smooth-damp): no overshoot, no instant moves.
    const w = 2 / tau;
    const x = w * dt;
    const ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    for (const k of ['x', 'y', 'z', 'roll']) {
      const ch = bcam[k] - want[k];
      const tmp = (bvel[k] + w * ch) * dt;
      bvel[k] = (bvel[k] - w * tmp) * ex;
      bcam[k] = want[k] + (ch + tmp) * ex;
    }
    return { ...bcam, hand: 0.3 };
  }
  function playCam() {
    if (ph === 'plant' && plant) {
      if (plant.at < 0) return { x: (me.x + HATCH_C[0]) / 2, y: DECK - 40, z: 2.4, hand: 0.6 };
      return { x: plant.x + 18 * plant.f, y: DECK - 24, z: 3.3, hand: 0.4 };
    }
    if (ph === 'ready') return { x: me.x - 90 * side(), y: me.y - 42, z: 1.95, hand: 0.4 };
    return followCam(me.x, me.y, me.f);
  }

  // ---------- The roof, yours ----------
  const game = gameYou(FLOORS);
  const nearGlass = () => Math.abs(me.x - HATCH_C[0]) < NEAR;
  const onTop = (x, y) => FLOORS.some(([a, b, top]) => x > a && x < b && Math.abs(y - top) < 0.5);
  function move(dt, want, jump, top = RUN_V) {
    const s = dt / 1000;
    if (me.dash > 0) {
      // Dashing: straight and level the way he faces.
      me.dash = Math.max(0, me.dash - dt);
      me.vx = (me.f * DASH_D * 1000) / DASH_MS;
      me.vy = 0;
    } else {
      me.vx += (want * top - me.vx) * Math.min(1, dt / (me.ground ? 70 : 150));
      if (want) me.f = want;
      if (jump && (me.ground || me.jumps < 2)) {
        me.vy = -JUMP_V[me.ground ? 0 : 1];
        me.jumps = me.ground ? 1 : 2;
        me.ground = false;
        play(me.jumps === 1 ? 'hop' : 'hop2');
      }
      me.vy = Math.min(720, me.vy + GRAV * s);
    }
    const y0 = me.y;
    const x0 = me.x;
    // Getting clear, he stops at FAR on either side of the glass.
    const minX = ph === 'back' ? Math.max(BAR_L, HATCH_C[0] - FAR) : BAR_L;
    const maxX = ph === 'back' ? Math.min(BAR_R, HATCH_C[0] + FAR) : BAR_R;
    me.x = clamp(me.x + me.vx * s, minX, maxX);
    if (me.x === minX || me.x === maxX) me.vx = 0;
    if (!me.ground) {
      me.y += me.vy * s;
      if (me.vy >= 0) {
        for (const [a, b, top] of FLOORS) {
          if (me.x > a && me.x < b && y0 <= top + 0.5 && me.y >= top) {
            me.y = top;
            if (me.vy > 260) {
              play('snowland');
              for (let j = 0; j < 6; j++) fx.puff({ x: me.x + (j - 2.5) * 4, y: top - 2, vx: (j - 2.5) * 0.02, vy: -0.01, r: 4, grow: 0.012, a: 0.4, rgb: '230,238,250', life: 600 });
            }
            me.vy = 0;
            me.ground = true;
            me.jumps = 0;
            break;
          }
        }
      }
    } else if (!onTop(me.x, me.y)) {
      me.ground = false;
      me.jumps = 1;
      me.vy = 0;
    }
    stepped(Math.abs(me.x - x0));
  }
  // Feet: the walk cycle's distance, a step sound, prints in the snow on the deck.
  function stepped(d) {
    me.walkD += d;
    // Dec 11 (Adrian: tons of footsteps in a dash): no steps through the dive and handspring (~650 ms), the dash has its own sound.
    if (!me.ground || clock - (me.dashAt ?? -1e9) < 650) return void (me.stepD = 0);
    me.stepD += d;
    if (me.stepD < 26) return;
    me.stepD = 0;
    play('snowstep');
    if (me.y === DECK) {
      prints.push({ x: me.x + (prints.length % 2 ? 3 : -3), at: clock });
      if (prints.length > 60) prints.shift();
    }
  }
  // J with nothing to use: the pistol, level, the way he faces.
  function shoot() {
    if (clock - me.shotAt < 220) return;
    me.shotAt = clock;
    game.shot();
    shots.push({ x: me.x + me.f * 26, y: me.y - 29, f: me.f, at: clock });
    play('shot');
    kick = Math.max(kick, 1.2);
  }
  // Walking the roof and getting clear: the game's own moves (film.js gameYou, Adrian Nov 17), its sounds and snow.
  function gameMove(dt, keys, pressed) {
    const x0 = me.x;
    const minX = ph === 'back' ? Math.max(BAR_L, HATCH_C[0] - FAR) : BAR_L;
    const maxX = ph === 'back' ? Math.min(BAR_R, HATCH_C[0] + FAR) : BAR_R;
    const did = game.step(me, dt, keys, pressed, minX, maxX);
    if (did & DID.DASH) {
      me.dashAt = clock;
      play('dash');
      for (let j = 0; j < 5; j++) fx.puff({ x: me.x - me.f * j * 4, y: me.y - 3, vx: -me.f * 0.03, vy: -0.01, r: 4, grow: 0.015, a: 0.4, rgb: '230,238,250', life: 600 });
    }
    if (did & DID.JUMP) play('hop');
    if (did & DID.JUMP2) play('hop2');
    if (did & DID.LAND) {
      play('snowland');
      for (let j = 0; j < 6; j++) fx.puff({ x: me.x + (j - 2.5) * 4, y: me.y - 2, vx: (j - 2.5) * 0.02, vy: -0.01, r: 4, grow: 0.012, a: 0.4, rgb: '230,238,250', life: 600 });
    }
    stepped(Math.abs(me.x - x0));
  }
  function playStep(dt, keys, pressed) {
    for (const b of shots) b.x += (b.f * 2600 * dt) / 1000;
    while (shots.length && clock - shots[0].at > 400) shots.shift();
    if (ph === 'walk') {
      gameMove(dt, keys, pressed);
      if (pressed & KEY.SHOOT && !nearGlass()) shoot();
      if (pressed & KEY.SHOOT && nearGlass()) {
        // He takes over: to the glass from whichever side you're on, the charges, up.
        const side = me.x < HATCH_C[0] ? -1 : 1;
        plant = { x: side < 0 ? KNEEL_X : KNEEL_R, f: side < 0 ? 1 : -1, at: -1, chg: [450, 850, 1250] };
        enter('plant');
        play('cloth');
      }
    } else if (ph === 'plant') {
      if (!me.ground) move(dt, 0, false);
      else if (plant.at < 0) {
        const d = plant.x - me.x;
        if (me.ground && Math.abs(d) < 3) {
          me.x = plant.x;
          me.vx = 0;
          me.f = plant.f;
          plant.at = clock;
          play('cloth');
        } else move(dt, Math.sign(d), false, Math.min(WALK_V, 30 + Math.abs(d) * 4));
      } else {
        const tt = clock - plant.at;
        plant.chg.forEach((c, i) => {
          if (tt >= c) now1(`chg${i}`, () => ((placed = i + 1), play('clip'), play('beep')));
        });
        if (tt > 2150) {
          enter('back');
          me.vx = 0;
        }
      }
    } else if (ph === 'back') {
      gameMove(dt, keys, pressed);
      if (pressed & KEY.SHOOT) shoot();
      if (me.ground && Math.abs(me.x - HATCH_C[0]) >= FAR - 0.5) {
        enter('ready');
        setSong('junohold');
        play('cloth');
      }
    } else if (ph === 'ready') {
      // Locked: he skids to a stop, gets low, the detonator out; J and only J.
      me.vx *= Math.pow(0.8, dt / 16);
      me.x = clamp(me.x + (me.vx * dt) / 1000, BAR_L, BAR_R);
      if (inPh() > 260) now1('detcover', () => play('detclick'));
      if (inPh() > 650 && (pressed & KEY.SHOOT || (DEV_BOOM && inPh() > 900))) {
        firedAt = clock;
        enter('boom');
      }
    }
  }
  function boomStep(dt) {
    const u = after();
    if (u >= N.CLICK + 120) now1('click', () => (play('detclick'), setSong('none')));
    // The charges answer, faster and faster.
    N.BEEPS.forEach((b, i) => u >= b && now1(`beep${i}`, () => play('beep')));
    if (u >= N.BOOM - 40) now1('duck', () => play('cloth'));
    if (u >= N.BOOM && !fired.has('blasted')) {
      fired.add('blasted');
      kick = 26;
      play('roofboom');
      play('blast');
      play('glass');
      play('rumble');
      deafen(1900);
      blast();
      // The roof baked again without its glass, under the flash (the sign stays up: Adrian, Dec 15).
      K.unglass();
      F.setGlassOut(true);
    }
    const e = u - N.BOOM;
    if (e >= 900) now1('debris', () => play('crumble'));
    // The ears coming back: the fire, a dog below, the glass still falling.
    for (let k = 0; k < 6; k++) if (e >= 1500 + k * 420) now1(`fire${k}`, () => play('crackle'));
    if (e >= 2300) now1('bark', () => playAt('bark', -side() * 0.4, 0.35));
    if (e >= 2600) now1('tinkle', () => playAt('glass', -side() * 0.3, 0.3));
    // The shard coming: the air off it, then its glint.
    if (u >= N.FLARE - 900) now1('shard', () => play('whoosh'));
    if (u >= N.FLARE - 380) now1('glint', () => play('glint'));
  }

  // ---------- Drawing ----------
  function drawCharges(g) {
    if (!plant || boomed()) return;
    for (let i = 0; i < placed; i++) {
      const x = plant.x + CHARGE_SPOTS[i][0] * plant.f;
      const y = DECK + CHARGE_SPOTS[i][1];
      ink(g, '#5a5e66', () => g.rect(x - 3.5, y - 3, 7, 4), 0.8);
      g.fillStyle = '#e3d18e';
      g.fillRect(x - 3.5, y - 2, 7, 0.9);
      const on = Math.floor((clock + i * 130) / (ph === 'ready' ? 250 : 500)) % 2 === 0;
      oval(g, on ? '#ff4a30' : '#3a1210', x + 2, y - 3.4, 0.9, 0.9);
      if (on) addGlow(g, '255,60,40', x + 2, y - 3.4, 6, 0.5);
    }
  }
  // The glass's marker while it's yours to walk to: a small gold chevron bobbing over the lantern.
  function drawMarker(g) {
    if (ph !== 'walk') return;
    const x = HATCH_C[0];
    const y = G + F.LANTERN.ridge - 22 + Math.sin(clock / 300) * 2.5;
    ink(g, '#c9a24a', () => {
      g.moveTo(x - 6, y - 4);
      g.lineTo(x, y + 3);
      g.lineTo(x + 6, y - 4);
      g.lineTo(x + 6, y - 1);
      g.lineTo(x, y + 6);
      g.lineTo(x - 6, y - 1);
      g.closePath();
    }, 0.9);
  }
  function drawOutside(g, c, tt) {
    drawPlace(g, K, c, clock, { hole: boomed() ? Math.max(1, after() - N.BOOM) : 0 });
    // The fight: the room as a cutaway over the wall (faded through a buffer so the people don't go see-through).
    const ft = ph === 'film' && tt >= T.PAUSE && tt < T.GO2 ? tt - T.FIGHT : null;
    if (ft !== null) {
      const a = cutA(ft);
      if (a >= 1) drawFight(g, ft, fightClock, fxIn);
      else if (a > 0) {
        if (!buf || buf.width !== g.canvas.width || buf.height !== g.canvas.height) buf = canvas(g.canvas.width, g.canvas.height);
        const b = buf.getContext('2d');
        b.setTransform(1, 0, 0, 1, 0, 0);
        b.clearRect(0, 0, buf.width, buf.height);
        b.setTransform(g.getTransform());
        drawFight(b, ft, fightClock, fxIn);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = a;
        g.drawImage(buf, 0, 0);
        g.restore();
      }
    }
    // His prints in the snow along the deck, fading.
    for (const p of prints) {
      const a = 1 - (clock - p.at) / 9000;
      if (a > 0) oval(g, `rgba(70,90,130,${(0.35 * a).toFixed(2)})`, p.x, DECK + 0.5, 2.6, 0.9);
    }
    drawCharges(g);
    drawMarker(g);
    if (me.dash > 0) for (let i = 0; i < 3; i++) line(g, 'rgba(240,236,226,.45)', 1.2, [[me.x - me.f * (16 + i * 8), me.y - 12 - i * 11], [me.x - me.f * (56 + i * 12), me.y - 12 - i * 11]]);
    // The blast throws his shadow long across the deck.
    const be = boomed() ? bclock : -1;
    if (be >= 0) drawThrownShadow(g, me.x, me.y, HATCH_C[0], blastLit(be));
    // The shock ring runs along the deck under his boots, never over him (over him it read as him going see-through).
    if (be >= 0) drawShock(g, HATCH_C[0], G + F.LANTERN.foot + 2, DECK - F.DECK_D, DECK + 1, be);
    // Through the blast he's drawn last, over its light (under it his black ink went brown-grey): a dark figure on one knee against the fire.
    const late = be >= 0 && ph !== 'film';
    const r = ph === 'film' ? drawFilmHero(g, tt) : late ? null : drawMe(g);
    // The road's night light over the world and him (snow.js), so the film opens where the road left off.
    Snow.drawSnowLight(g, DROP_ROAD, K.seen(c));
    // The blast (roofblast.js), over the night: it gives light, so nothing darkens it. Behind him in depth, clear of him in x.
    if (be >= 0) {
      const mouth = G + F.LANTERN.foot + 2;
      drawHoleFire(g, HATCH_C[0], mouth, be, clock);
      drawFireball(g, HATCH_C[0], mouth, be, clock);
    }
    // The lamp over the back door, shot out: its bulb dark, the corner gone dark round it (for the rest of the film).
    const sn = ph === 'film' ? tt - T.SNUFF : 1e6;
    if (sn >= 0) {
      const k = ease(clamp01(sn / 140));
      glow(g, '4,5,12', LAMP_W[0], LAMP_W[1] + 44, 210, 0.62 * k, 170);
      glow(g, '4,5,12', LAMP_W[0], G - 6, 180, 0.4 * k, 34);
      ink(g, '#24221e', () => g.ellipse(LAMP_W[0], LAMP_W[1] + 3, 7, 6, 0, 0, Math.PI), 1);
      if (sn < 160) addGlow(g, '255,236,190', LAMP_W[0], LAMP_W[1] + 4, 26, 1 - sn / 160);
    }
    if (playing()) {
      if (clock - me.shotAt < 60) light(g, '255,230,170', me.x + me.f * 28, me.y - 29, 22, 1);
      for (const b of shots) {
        const a = 1 - (clock - b.at) / 400;
        line(g, `rgba(255,240,200,${(0.8 * a).toFixed(3)})`, 1.4, [[b.x - b.f * 40, b.y], [b.x, b.y]]);
      }
    }
    // The line through his hands (from the rig he was just drawn with).
    let hands = null;
    if (r && ph === 'film' && tt >= T.TAUT - 300 && tt < T.TOP) {
      if (tt >= T.CLIMB || (tt >= T.ONWALL && ease(span(tt, T.ONWALL, T.CLIMB)) > 0.5)) {
        const w = tt < T.CLIMB ? { y: mix(G - 2, G - 10, ease(span(tt, T.ONWALL, T.CLIMB))), out: 0 } : wallNow(tt);
        const W = wallPos(w);
        const rot = tt < T.CLIMB ? WALL_ROT : wallRot(w);
        hands = [wallToWorld(W, r.farArm.e, rot), wallToWorld(W, r.nearArm.e, rot)].sort((a, b) => a[1] - b[1]);
      } else hands = [bodyToWorld(STAND_X, G, 1, r.farArm.e), bodyToWorld(STAND_X, G, 1, r.nearArm.e)].sort((a, b) => a[1] - b[1]);
    }
    drawLine(g, ph === 'film' ? tt : T.PLAY, hands);
    // The last man, flung: down the room, through the window, over you, down into the snow.
    // He stays where he landed, and his hat by him (Adrian, Nov 17), after the cutaway's gone too.
    const fto = ph === 'film' ? tt - T.FIGHT : FT.END;
    if (fto >= FT.FLING) {
      drawFlung(g, Math.min(fto, FT.END), clock);
      drawHat(g, 5, Math.min(fto, FT.END + 4000));
    }
    if (ph === 'film') {
      // Muzzle flash and smoke at the shot.
      if (tt >= T.FIRE && tt < T.FIRE + 900) {
        const e = tt - T.FIRE;
        const m = MUZ;
        if (e < 90) addGlow(g, '255,230,170', m[0], m[1], 14, 1 - e / 90);
        glow(g, '200,200,205', m[0] + e * 0.01, m[1] - e * 0.02, 4 + e * 0.02, 0.5 * (1 - e / 900));
      }
      // Sparks and snow where the hook lands and bites.
      for (const [k0, x, y] of [[T.BITE, HOOK_AT[0], HOOK_AT[1]]]) {
        const e = tt - k0;
        if (e < 0 || e > 900) continue;
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i - 4.5) * 0.3;
          const d = e * 0.06 * (0.6 + (i % 3) * 0.2);
          g.fillStyle = `rgba(255,220,150,${(1 - e / 500).toFixed(2)})`;
          if (e < 500) g.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d + (e / 1000) ** 2 * 120, 1.4, 1.4);
          oval(g, `rgba(238,243,250,${(0.8 * (1 - e / 900)).toFixed(2)})`, x + Math.cos(a) * d * 0.6, y + (e / 1000) ** 2 * 260 + i * 4, 1.6, 1.6);
        }
      }
      // Breath, now and then, while he's on the ground or the wall (held at the window).
      if (r && tt > T.WALK && tt < T.TOP && !(tt >= T.PAUSE && tt < T.GO2 - 100)) {
        const a = (clock % 2200) / 1000;
        if (a < 1) {
          let head;
          if (tt >= T.CLIMB) {
            const w = wallNow(tt);
            head = wallToWorld(wallPos(w), [r.head[0] + 10, r.head[1] + 2], wallRot(w));
          } else {
            const h = tt < T.DRAW ? heroIn(tt) : { x: STAND_X, y: G, f: 1 };
            head = [h.x + (r.head[0] + 10) * h.f, h.y + r.head[1] + 3];
          }
          glow(g, '235,240,248', head[0] + a * 8, head[1] - a * 6, 2 + a * 6, (1 - a) * 0.45);
        }
      }
    }
    // What the blast throws, and its light over everything (his side toward it lit warm).
    if (be >= 0) {
      const mouth = G + F.LANTERN.foot + 2;
      drawDebris(g, HATCH_C[0], mouth - 6, DECK - F.DECK_D, DECK, be, clock);
      drawEmbers(g, HATCH_C[0], mouth, be, clock);
      drawBlastLight(g, HATCH_C[0], mouth, be, clock);
      if (late) drawMe(g);
      light(g, '255,170,90', me.x - side() * 14, me.y - 24, 14, 0.2 * Math.min(1, blastLit(be)), 32);
    }
    fx.draw(g);
    snowfall(g, K, clock, 1);
  }
  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 0 : Math.min(100 * ffRate(), now - last);
      last = now;
      const pressed = keys & ~held;
      held = keys;
      K.setup(g, view, q);
      if (!started) {
        if (!audioReady() && !pressed) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = '#000';
          g.fillRect(0, 0, g.canvas.width, g.canvas.height);
          K.world(g);
          drawBars(g, view, 1);
          g.font = '600 13px Sora, system-ui, sans-serif';
          g.textAlign = 'center';
          g.fillStyle = '#b9ae97';
          g.fillText(PHONE ? 'Tap to begin' : 'Press any key', view.l + view.w / 2, view.t + view.h / 2);
          g.textAlign = 'left';
          return 'play';
        }
        started = true;
      }
      // The wall and the room, baked on the first frame.
      if (!baked) {
        K.wall();
        K.sky();
        bakeRoom();
        baked = true;
        t = from;
        if (from >= T.PLAY) {
          t = T.PLAY;
          enter('walk');
          setSong('junoclimb');
          if (DEV_BOOM) {
            // Ready on the right of the glass, the charges set (fires by itself in 'ready').
            plant = { x: KNEEL_R, f: -1, at: -1e9, chg: [] };
            placed = 3;
            me.x = HATCH_C[0] + FAR;
            me.f = -1;
            enter('ready');
            setSong('junohold');
          }
        }
        return 'play';
      }
      clock += dt;
      // The dodge's slow motion (dRate: how fast the film runs; 0 while you climb back).
      let dRate = 1;
      if (ph === 'film') {
        const ftNow = t - T.FIGHT;
        if (!dodge && ftNow >= FT.DODGE && ftNow < FT.HIT) {
          dodge = { at: clock, res: null };
          play('slowin');
        }
        if (dodge && !dodge.res) {
          if (pressed & KEY.DASH) {
            dodge.res = 'ok';
            dodge.resAt = clock;
            kick = 3;
            play('dash');
            play('whoosh');
          } else if (clock - dodge.at >= DODGE_MS) {
            dodge.res = 'miss';
            dodge.resAt = clock;
            flingMiss = true;
          }
          if (dodge.res) play('slowout');
        }
        if (dodge && !dodge.res) dRate = 0.04;
        else if (dodge && ftNow < FT.HIT + 150) dRate = 0.3;
        if (dodge?.res === 'miss') {
          // He takes you down the rope: the hit, the burn of the line through your gloves, the catch a storey down.
          if (dodge.slideAt == null && ftNow >= FT.HIT) {
            dodge.slideAt = clock;
            kick = 9;
            pop = 0.14;
            play('hitbig');
            play('scrape');
            for (let j = 0; j < 10; j++) fx.add({ k: 'snow', x: WALL_X + 2, y: STOP_Y - 10 - j * 4, vx: -0.05 - Math.random() * 0.1, vy: 0.03, w: 1 + Math.random() * 1.6, light: true, through: true, life: 1100 });
          }
          if (dodge.slideAt != null && !dodge.caught && clock - dodge.slideAt >= 600) {
            dodge.caught = true;
            kick = 4;
            play('grab');
          }
          // Held once the man's down and the camera's back on you: the climb back is yours, a bound for each Space.
          const holdAt = T.FIGHT + FT.END - 1;
          if (!dodge.up && t >= holdAt) {
            t = holdAt;
            if (dodge.rc == null) Object.assign(dodge, { rc: 0, want: 0, k: 0, promptAt: clock });
            if (pressed & KEY.JUMP && dodge.want < S3.n) {
              dodge.want++;
              play('grab');
            }
            dodge.rc = Math.min(dodge.rc + dt, dodge.want * BOUND);
            if (Math.floor(dodge.rc / BOUND) > dodge.k) {
              dodge.k++;
              kick = 2;
              play('scuff');
            }
            if (dodge.rc >= S3.n * BOUND) dodge.up = true;
            dRate = 0;
          }
        }
        // The music slows with the film (not while it's held for your climb back).
        setMusicRate(dRate > 0 && dRate < 1 ? 0.5 : 1);
        if (!(freeze && t >= from)) t += dt * dRate;
        sounds();
        if (t >= T.PLAY) {
          t = T.PLAY;
          enter('walk');
        }
      } else if (ph === 'boom') {
        // Ends only once a frame wholly under the glint's white has been drawn, so the hand-off holds it and the dinner opens out of it.
        if (fired.has('covered')) {
          finish(true);
          return 'play';
        }
        boomStep(dt);
        if (fired.has('blasted')) bclock += dt * warp();
      } else playStep(dt, keys, pressed);
      const fft = ph === 'film' ? t - T.FIGHT : -1;
      // Slow motion: William's throw and the puck's flight, easing back as the shield finishes; the man through the glass.
      const slow = fft < 0 ? 1 : fft > FT.RELEASE && fft < FT.LAND + 300 ? 0.22 : fft >= FT.LAND + 300 && fft < FT.OPEN ? mix(0.22, 1, span(fft, FT.LAND + 300, FT.OPEN)) : fft > FT.GLASS - 40 && fft < FT.OUT ? 0.3 : 1;
      const fxRate = dRate > 0 ? dRate : 1;
      fightClock += dt * slow * fxRate;
      fx.step(dt * warp() * slow * fxRate);
      if (fft > 0 && t < T.GO2) {
        // The rain of fire shakes the frame.
        if (fft > FT.FIRE + 120 && fft < FT.FIRE_END) kick = Math.max(kick, 2.4);
      }
      fxIn.step(dt * slow * fxRate);
      kick *= Math.pow(0.88, dt / 16);

      // The camera: the film's shots; on the roof, eased after what it wants.
      let c0;
      if (ph === 'film') c0 = shotAt(t);
      else if (ph === 'boom') c0 = boomShot(after(), dt);
      else {
        if (!cam) cam = shotAt(T.PLAY);
        cam = mixCam(cam, playCam(), 1 - Math.exp(-dt / 320));
        c0 = cam;
      }
      const [dx, dy] = drift(c0.hand ?? 0);
      // Trauma: the shake moves the frame and, on the big ones, turns it a hair.
      const c = { ...c0, x: c0.x + (dx + kick * (Math.random() - 0.5)) / c0.z, y: c0.y + (dy + kick * (Math.random() - 0.5)) / c0.z, roll: (c0.roll ?? 0) + Math.max(0, kick - 3) * 0.0018 * (Math.random() - 0.5) };
      pop *= Math.pow(0.85, dt / 16);
      // The bars: in for the film and his moves, out while the roof is yours.
      const barsTo = playing() ? 0 : ph === 'film' ? (t > T.RISE ? 1 - ease(span(t, T.RISE, T.PLAY)) : 1) : 1;
      bars += (barsTo - bars) * (ph === 'film' ? 1 : Math.min(1, dt / 260));

      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      drawOutside(g, c, t);
      const e = boomed() ? after() - N.BOOM : -1;
      // A short white: the hit-stop shows the fireball frozen through its tail.
      const flash = e < 0 ? 0 : e < 50 ? 1 : Math.max(0, 1 - (e - 50) / 380) * 0.9;
      // Up from black at the start.
      const black = ph === 'film' && t < 500 && !enterAt ? 1 - t / 500 : 0;
      // Speed lines on a whip pan (the camera crossing more than a frame's width a second).
      if (lastCam && dt > 0) {
        const sp = (Math.abs(c0.x - lastCam.x) * c0.z) / dt;
        const a = clamp01((sp - 1.1) / 2.5);
        if (a > 0) {
          K.frameSpace(g);
          g.fillStyle = `rgba(235,225,205,${(0.16 * a).toFixed(3)})`;
          for (let i = 0; i < 26; i++) {
            const y = ((i * 0.618034 + clock * 0.0007) % 1) * DH;
            const x = ((i * 0.414214 + clock * 0.003) % 1) * DW;
            g.fillRect(x - 160, y, 120 + (i % 5) * 50, 1 + (i % 3));
          }
        }
      }
      lastCam = c0;
      // One shard of the lantern's glass out of the burst, at the lens; its glint fills the frame (roofblast.js).
      const su = ph === 'boom' ? span(after(), N.BOOM + 40, N.FLARE - 150) : 0;
      if (su > 0) {
        K.world(g);
        const sc = K.B.s;
        const from = [view.l + view.w / 2 + (HATCH_C[0] - c.x) * c.z * sc, view.t + view.h / 2 + (G + F.LANTERN.foot - 30 - c.y) * c.z * sc];
        const to = [view.l + view.w * GLINT_AT[0], view.t + view.h * GLINT_AT[1]];
        const corner = drawShard(g, view, su, from, to, clock);
        const k = ease(span(after(), N.FLARE - 700, N.FLARE));
        const at = corner ? lerpP(corner, to, ease(span(su, 0.7, 1))) : to;
        drawGlint(g, view, at, k, ease(span(after(), N.FLARE - 260, N.FLARE)), clock);
        if (after() >= N.FLARE) now1('covered', () => {});
      }
      const inMs = enterAt ? 1100 : 600;
      K.post(g, view, t, { flash: Math.max(flash, pop), black, bars: ph === 'film' && t < inMs ? ease(clamp01(t / inMs)) : bars, grain: !playing(), vig: playing() ? 0.6 : ph === 'film' && t < inMs ? mix(0.6, 1, t / inMs) : 1 });
      // His men's words in the fight.
      if (fft >= 0 && fft < FT.GLASS && t < T.GO2) {
        for (let i = FIGHT_LINES.length - 1; i >= 0; i--) {
          const [at0, text] = FIGHT_LINES[i];
          if (fft < at0) continue;
          const next = FIGHT_LINES[i + 1]?.[0] ?? Infinity;
          subtitle(g, view, 'Mafia man', text, fft - at0, Math.min(readMs(text), next - at0));
          break;
        }
      }
      // The roof's three asks, back at his word (Adrian, Dec 15; off since Dec 13): J only by the glass, then get back, then J once it works.
      const top = view.t + view.h * 0.16;
      if (ph === 'walk') prompt(g, view, [['J', 'Plant the explosives']], clamp01((NEAR - Math.abs(me.x - HATCH_C[0])) / 15), top);
      else if (ph === 'back') prompt(g, view, [[side() < 0 ? 'A' : 'D', 'Move back from the glass']], clamp01(inPh() / 300), top);
      else if (ph === 'ready') prompt(g, view, [['J', 'Detonate']], clamp01((inPh() - 650) / 300), top);
      // Dec 5 (Adrian: "should be similar to Rods' prompts" in the shark film): the dodge asks in a ring (paint.js `ringPrompt`) that fills
      // as your time runs out; made, it pops; missed, it shakes red, the screen flashes red and a card says what to do.
      if (dodge && ph === 'film' && (!dodge.res || clock - dodge.resAt < 2800)) {
        if (!dodge.res) ringPrompt(g, view, 'Shift', 'DASH', clamp01((clock - dodge.at) / DODGE_MS), { a: clamp01((clock - dodge.at) / 120) });
        else if (dodge.res === 'ok') ringPrompt(g, view, 'Shift', 'DASH', 1, { pop: clamp01((clock - dodge.resAt) / 300), held: true });
        else {
          const age = clock - dodge.resAt;
          if (age < 420) {
            g.fillStyle = `rgba(70,6,4,${(0.42 * (1 - age / 420)).toFixed(3)})`;
            g.fillRect(view.l, view.t, view.w, view.h);
          }
          ringPrompt(g, view, 'Shift', 'DASH', 1, { fail: clamp01(age / 1350), a: 1 - ease(clamp01((age - 950) / 400)) });
          missCard(g, view, 'Hit', `${PHONE ? 'Tap Dash' : 'Press Shift'} while the ring fills`, age);
        }
      }
      else if (dodge && ph === 'film' && dodge.rc != null && !dodge.up) prompt(g, view, [['Space', 'Climb back']], ease(clamp01((clock - dodge.promptAt) / 300)), top);
      return 'play';
    },
    // Skip goes to the next part you play (Adrian, Nov 17): before the dodge that's the dodge (a beat before the man is thrown, the cues
    // jumped over kept quiet); after it, the roof; the blast on to what follows.
    skip: () => {
      if (ph !== 'film') return finish(false);
      const pre = T.FIGHT + FT.FLING - 500;
      if (!dodge && t < pre) {
        quietTo = pre;
        t = pre;
        setSong('junogun');
        return;
      }
      t = T.PLAY;
      enter('walk');
      setSong('junoclimb');
    },
    // A phone shows the game's controls while the roof, the dodge or the climb back is yours (client.js `setAct`); no Skip then.
    pad: () => (playing() || dodgeLive() ? 'game' : false),
    playing: () => playing() || dodgeLive(),
    // Which part it's on (browser-tests/climb-run.mjs).
    state: () => ph,
    // J skips his men's line on screen (Adrian, Nov 20); the client only asks while you aren't playing. Never past the dodge.
    skipLine(ms) {
      t = dodge ? t + ms : Math.min(t + ms, Math.max(t, T.FIGHT + FT.DODGE));
    },
    close() {},
  };
}


// ---------- The Way Down ----------
const R = { WRAP: 0, TIE: 2000, CLIP: 2500, CLICK: 2800, BACK: 3100, LIP: 5300, LOOK: 5450, POV: 5700, TURN: 7300, LEAN: 7650, DROP: 8250, BLACK: 8700, END: 9000 };
// At the lip: on the hole's right, half way back in the deck (where the hole is), facing the tank, the drop behind him.
const LIP_X = HATCH_C[0] + 34;
const LIP_Y = HATCH_C[1] + 6;
const RIM_Y = HATCH_C[1] + 10;
export function createRopeIn(name, onDone, from = 0, freeze = false) {
  void name;
  const K = filmKit();
  let t = 0;
  let clock = 0;
  let last = null;
  let done = false;
  let baked = false;
  let kick = 0;
  const fired = new Set();
  const once = (k, when, fn) => {
    if (t >= when && !fired.has(k)) {
      fired.add(k);
      fn();
    }
  };
  const finish = (ended) => {
    if (done) return;
    done = true;
    setSong('none');
    onDone(ended);
  };
  const drift = (amp) => [amp * (Math.sin(clock / 830) * 0.6 + Math.sin(clock / 370 + 1.3) * 0.4), amp * (Math.sin(clock / 970 + 2.1) * 0.6 + Math.cos(clock / 430) * 0.4)];
  function sounds() {
    once('song', 100, () => setSong('climb'));
    once('alarm0', 300, () => play('alarm'));
    for (let i = 0; i < 3; i++) once(`wrap${i}`, 300 + i * 600, () => play('cinch'));
    once('tie', R.TIE, () => play('grab'));
    once('click', R.CLICK, () => play('clip'));
    for (let i = 0; i < 5; i++) once(`back${i}`, R.BACK + 100 + i * 420, () => play('snowstep'));
    once('pay', R.BACK + 200, () => play('rappel'));
    once('alarm1', R.POV, () => play('alarm'));
    once('shout', R.POV + 500, () => play('murmur'));
    once('turn', R.TURN, () => play('cloth'));
    once('drop', R.DROP, () => ((kick = 5), play('rappel'), play('whoosh')));
  }
  const tieX = TANK_LEG + 14;
  function heroAt(g, tt) {
    // Wrapping the line round the tank's leg.
    if (tt < R.CLIP) {
      const turn = (tt / 600) * TAU;
      const near = [9 + Math.cos(turn) * 4, -22 + Math.sin(turn) * 3];
      const tie = bump(span(tt, R.TIE - 100, R.TIE + 300));
      const P = { ...crouchP(0.6), lean: 0.2 - tie * 0.2, face: tie > 0.3 ? 'effort' : 'focus' };
      return hero(g, tieX, DECK, { f: -1, P, reach: [[9, -24 + tie * 4], tt < R.TIE ? near : [8, -20 + tie * 5]], st: { coil: tt < R.TIE, pouch: 0, det: false } }, clock);
    }
    // The carabiner onto the harness.
    if (tt < R.BACK) {
      const k = ease(span(tt, R.CLIP, R.CLICK));
      const P = { ...stand(Math.sin(clock / 700)), face: 'focus', tilt: 0.3 };
      return hero(g, tieX - 6, DECK, { f: -1, P, reach: [lerpP([7, -14], [5, -16], k), lerpP([8, -14], [5.6, -16.6], k)], st: { pouch: 0, det: false } }, clock);
    }
    // Backing to the lip, facing the tank, the rope paying out through his hands.
    if (tt < R.TURN) {
      const u = ease(span(tt, R.BACK, R.LIP));
      const x = mix(tieX - 6, LIP_X, u);
      const y = mix(DECK, LIP_Y, u);
      const lookD = ease(span(tt, R.LOOK, R.LOOK + 300));
      const P = tt < R.LIP ? null : { ...stand(Math.sin(clock / 700)), face: 'focus' };
      return hero(g, x, y, { f: 1, P: P ?? undefined, walkD: P ? null : x, reach: [[8, -16], [9, -14]], tilt: 0.35 * lookD, look: -0.8 * lookD, st: { pouch: 0, det: false } }, clock);
    }
    // Back to the drop: a lean out over it, a nod, a hop back and down into it, cut off by the hole's rim.
    const lean = ease(span(tt, R.LEAN, R.DROP));
    const fall = Math.max(0, tt - R.DROP);
    const x = LIP_X - easeOut(clamp01(fall / 280)) * 30;
    const y = LIP_Y + 0.0006 * fall * fall + fall * 0.02;
    const P = { ...stand(), lean: -0.1 - lean * 0.25, face: 'grit' };
    P.feet = [{ x: 4 - lean * 2, y: 0, ang: 0, st: true }, { x: -3 - lean * 3, y: 0, ang: 0, st: true }];
    if (fall > 0) {
      g.save();
      g.beginPath();
      g.rect(X0 - 400, PAR - 400, 1200, RIM_Y - (PAR - 400));
      g.clip();
    }
    const r = hero(g, x, y, { f: 1, P, rot: -lean * 0.35, pivot: 0, reach: [[9, -26], [7, -12]], tilt: -0.1 * lean, st: { pouch: 0, det: false } }, clock);
    if (fall > 0) g.restore();
    return r;
  }
  function shotAt(tt) {
    if (tt < R.CLIP) return { x: tieX - 30, y: DECK - 34, z: 2.5, hand: 0.6 };
    if (tt < R.BACK) return { x: tieX - 10, y: DECK - 16, z: 6.2, hand: 0.3 };
    if (tt < R.POV) {
      const u = ease(span(tt, R.BACK, R.LIP));
      return { x: mix(tieX - 6, LIP_X, u) - 50, y: DECK - 40, z: 2.0, hand: 1 };
    }
    if (tt < R.TURN) return null;
    return { x: LIP_X - 20, y: LIP_Y - 34 + Math.max(0, tt - R.DROP) * 0.04, z: 2.7, hand: 0.8 };
  }
  // The look down the shaft: landings going down in perspective to the dark, the men on them running out with torches, lamps, the red
  // light at the bottom; a dolly zoom (in while the depth stretches). In frame space.
  function drawPOV(g, u) {
    K.frameSpace(g);
    g.fillStyle = '#030304';
    g.fillRect(-20, -20, DW + 40, DH + 40);
    const cx = DW / 2 + Math.sin(clock / 900) * 6;
    const cy = DH / 2 + Math.cos(clock / 1100) * 4;
    const zoom = 1 + ease(u) * 0.35;
    const stretch = 1 + ease(u) * 0.5;
    const ring = (d) => {
      const s = (1 / (1 + d * 0.9 * stretch)) * zoom;
      return { w: 700 * s, h: 420 * s };
    };
    // Walls between rings, from the deepest up.
    for (let i = 5; i >= 0; i--) {
      const a = ring(i + 1);
      const b = ring(i);
      const shade = 0.15 + (1 - i / 6) * 0.5;
      for (const [side, c] of [['l', `rgba(${Math.round(70 * shade)},${Math.round(40 * shade)},${Math.round(34 * shade)},1)`], ['r', `rgba(${Math.round(60 * shade)},${Math.round(34 * shade)},${Math.round(30 * shade)},1)`], ['t', `rgba(${Math.round(50 * shade)},${Math.round(30 * shade)},${Math.round(28 * shade)},1)`], ['b', `rgba(${Math.round(80 * shade)},${Math.round(46 * shade)},${Math.round(38 * shade)},1)`]]) {
        g.fillStyle = c;
        g.beginPath();
        if (side === 'l') {
          g.moveTo(cx - b.w / 2, cy - b.h / 2);
          g.lineTo(cx - a.w / 2, cy - a.h / 2);
          g.lineTo(cx - a.w / 2, cy + a.h / 2);
          g.lineTo(cx - b.w / 2, cy + b.h / 2);
        } else if (side === 'r') {
          g.moveTo(cx + b.w / 2, cy - b.h / 2);
          g.lineTo(cx + a.w / 2, cy - a.h / 2);
          g.lineTo(cx + a.w / 2, cy + a.h / 2);
          g.lineTo(cx + b.w / 2, cy + b.h / 2);
        } else if (side === 't') {
          g.moveTo(cx - b.w / 2, cy - b.h / 2);
          g.lineTo(cx + b.w / 2, cy - b.h / 2);
          g.lineTo(cx + a.w / 2, cy - a.h / 2);
          g.lineTo(cx - a.w / 2, cy - a.h / 2);
        } else {
          g.moveTo(cx - b.w / 2, cy + b.h / 2);
          g.lineTo(cx + b.w / 2, cy + b.h / 2);
          g.lineTo(cx + a.w / 2, cy + a.h / 2);
          g.lineTo(cx - a.w / 2, cy + a.h / 2);
        }
        g.closePath();
        g.fill();
      }
      // Brick courses on the walls.
      g.strokeStyle = `rgba(0,0,0,${0.3 + shade * 0.2})`;
      g.lineWidth = 1;
      for (let k = 1; k < 6; k++) {
        const m = k / 6;
        const w = mix(b.w, a.w, m);
        const h = mix(b.h, a.h, m);
        g.strokeRect(cx - w / 2, cy - h / 2, w, h);
      }
      // The landing at this depth: a grey ring of plate with a yellow-black edge, on the left and right walls.
      if (i < 4) {
        const L = ring(i + 0.5);
        const lw = (b.w - a.w) * 0.4;
        for (const s of [-1, 1]) {
          g.fillStyle = `rgba(${Math.round(110 * shade)},${Math.round(116 * shade)},${Math.round(126 * shade)},1)`;
          g.fillRect(cx + s * L.w / 2 - (s > 0 ? lw : 0), cy - L.h / 2, lw, L.h);
          g.fillStyle = `rgba(217,164,65,${shade})`;
          g.fillRect(cx + s * (L.w / 2 - (s > 0 ? lw : 0)) + (s > 0 ? 0 : lw - 2), cy - L.h / 2, 2, L.h);
        }
        // Men on it: hats and shoulders from above, running out, a torch cone each.
        for (let m = 0; m < 2; m++) {
          const s = (i + m) % 2 ? -1 : 1;
          const run = clamp01((u * 1.6 - i * 0.12 - m * 0.2));
          const mx = cx + s * (L.w / 2 - lw * 0.5);
          const my = cy - L.h / 2 + L.h * (0.2 + m * 0.5) + run * L.h * 0.15;
          const sc = 1 / (1 + i * 0.9 * stretch) * zoom;
          if (run <= 0) continue;
          glow(g, '255,236,190', mx - s * 30 * sc, my, 40 * sc, 0.3 * shade, 18 * sc);
          oval(g, '#1a1410', mx, my, 11 * sc, 8 * sc);
          oval(g, '#2a2420', mx, my, 6 * sc, 6 * sc);
          // One looks up and points.
          if (i === 1 && m === 0 && u > 0.5) line(g, '#1a1410', 3 * sc, [[mx, my], [mx - s * 6 * sc, my - 14 * sc]]);
        }
      }
      // Lamps swinging at each level.
      const lx = cx + Math.sin(clock / 700 + i) * 20 / (1 + i);
      const ly = cy - b.h / 2 + 20 / (1 + i);
      glow(g, '255,200,120', lx, ly, 60 / (1 + i * 0.6), 0.35);
    }
    // The bottom: the hoist's cage in the dark, the red light.
    const bot = ring(7);
    g.fillStyle = '#060506';
    g.fillRect(cx - bot.w / 2, cy - bot.h / 2, bot.w, bot.h);
    const red = (Math.sin(clock / 260) + 1) / 2;
    glow(g, '255,50,30', cx, cy, bot.w, 0.25 + red * 0.25);
    // Smoke drifting over the near edge; his boots at the bottom of the frame.
    for (let i = 0; i < 6; i++) {
      const a = ((clock + i * 900) % 5400) / 5400;
      glow(g, '80,76,74', 100 + i * 150 + a * 80, 60 + Math.sin(i + a * 3) * 30, 120, 0.25 * Math.sin(a * Math.PI));
    }
    ink(g, '#1a1410', () => g.ellipse(DW / 2 - 70, DH + 6, 46, 30, -0.2, 0, TAU), 2);
    ink(g, '#1a1410', () => g.ellipse(DW / 2 + 60, DH + 10, 46, 30, 0.2, 0, TAU), 2);
    // The rope going down past his boots into it.
    rope(g, [[DW / 2 - 8, DH + 20], [cx - 4, cy]], 3);
  }
  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 0 : Math.min(100 * ffRate(), now - last);
      last = now;
      void keys;
      K.setup(g, view, q);
      if (!baked) {
        K.wall();
        K.sky();
        baked = true;
        t = from;
        return 'play';
      }
      clock += dt;
      if (!(freeze && t >= from)) t += dt;
      kick *= Math.pow(0.88, dt / 16);
      sounds();
      if (t >= R.END) {
        finish(true);
        return 'play';
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      const c0 = shotAt(t);
      if (!c0) drawPOV(g, span(t, R.POV, R.TURN));
      else {
        const [dx, dy] = drift(c0.hand ?? 0);
        const c = { ...c0, x: c0.x + (dx + kick * (Math.random() - 0.5)) / c0.z, y: c0.y + (dy + kick * (Math.random() - 0.5)) / c0.z };
        drawPlace(g, K, c, clock, { hole: 6000 + t });
        // The line from the tank's leg along the roof to him (or to the hole once he's in it).
        const r = heroAt(g, t);
        Snow.drawSnowLight(g, DROP_ROAD, K.seen(c));
        const u = ease(span(t, R.BACK, R.LIP));
        const hx = t < R.CLIP ? tieX : t < R.BACK ? tieX - 6 : t < R.TURN ? mix(tieX - 6, LIP_X, u) : LIP_X;
        const hy = t < R.BACK ? DECK : t < R.TURN ? mix(DECK, LIP_Y, u) : LIP_Y;
        // The line from the tank's leg along the roof to his harness; past him, down into the hole.
        if (t > 400) rope(g, lineBetween([TANK_LEG, DECK - 10], [hx + 4, hy - 17], 2, 0, 0, 8));
        if (t >= R.TURN) rope(g, [[hx - 2, hy - 17], [HATCH_C[0] + 8, RIM_Y]]);
        void r;
        snowfall(g, K, clock, 1);
      }
      const black = t < 400 ? 1 - t / 400 : t > R.BLACK ? span(t, R.BLACK, R.BLACK + 250) : 0;
      K.post(g, view, t, { black, bars: 1 });
      return 'play';
    },
    skip: () => finish(false),
    close() {},
  };
}
// Timings for a dev seek (`?campaign=1&climb=1&at=ms`).
export const CLIMB_T = T;
