// Area 4's end on the lower landing, "Last Call" (Nov 18, Adrian's script; art landing.js, cablehouse.js). After his sixth hit in the
// standoff (standoff.js), from its last frame. Third pass Nov 20 (Adrian's picks, line by line):
//  the Boss against the winch house; your boots into frame, Parker's rifle up out of the snow (OBTAINED: Long Shot), the bolt, the rifle
//  on him; "End of the road, Boss." (Adrian, Nov 22; was "This is for Parker.") / "You've got the wrong man, kid." / "You shot at me with it." / "I picked it up. I never pushed him." /
//  "That paper in your coat. You read the names?" / "Every one of them was there the night he fell." / "And they don’t leave a job half done."; a sound off to the right: far
//  off at the landing's end Dusk's ink door opens in the mist and they step out of it one by one (the Illusionist, Dusk, William with
//  Greg, two of Parcademy's soldiers); you far off with the rifle on them, the laser all the way across to the Illusionist's chest; the
//  instant it settles the wheel creaks: Ken swings in and his net takes you; the rifle flies out of your hands into the snow.
// Fourth pass Nov 22 (Adrian's script): Ken lets go of his line, front flips and lands behind the Boss; his drop hauls you up by the
//  ankles; he hitches the line on the winch house and holds the battle pistol on the Boss, on that side all through. The guard walks
//  to his spot, turns to the door and kneels with his gun on it. "I told you. Someone wants your head."; the card: the Boss out cold,
//  Ken a step back, still on him. The Illusionist face to face with you: "He told you he never pushed him." / "For once, he was
//  telling the truth." / "Number One wants the Boss alive." / "And him?" / "Nobody asked for him." / "Get rid of him." / "With
//  pleasure." The first soldier walks in under you; his pistol up on your face, and the far station (cablehouse.js, Parker unseen):
//  its glint, the flash, the round ridden in to his back, thrown forward to the Illusionist's feet, the report a beat later. "!" over
//  every head but the Illusionist's; the guard up off his knee ("Where is he?") and a second later thrown back too. "Sniper! Get down!";
//  William's Area 2 shield thrown to plant right of you facing the gorge; her door behind the Boss; all of them at once for it ("Get to
//  the portal!" / "Go! Get out!"), Ken first with the Boss by the collar, William last; a third round rings off the shield. Quiet; you
//  curl up and shoot your line, drop, look across: the station's window goes dark; the shield folds. The rifle; the radio: "...is it
//  done?" / "Who's asking?" / "...Agent. Report your status." / (the list) "Parcademy killed Parker." / "And now they have the Boss." /
//  "Someone else was out here. A sniper." / "He saved my life." / "Did you see him?" / "No. He was across the gorge." / "Then he isn't
//  your concern." / "Every name on that list is a target." / "So is whoever gives them their orders." / "And the Boss?" / "Bring him
//  back to us. Dead or alive."; the winch house door kicked in.
// Adrian's: the whole script and its words, Ken's swing and net, his flip behind the Boss and his pistol on him, the two soldiers and the
//  guard's kneel, the order, the sniper who never misses, the shots a second apart, the falls to the middle, "!" and the call before
//  anyone moves, the shield, her door behind the Boss, everyone at once, William last, your own shot at the line, the report to Harrow.
//  Every shot, pose, timing, effect, number and look mine, unseen by him.
import { play, setSong, setSongLevel } from './audio.js';
import { SNIPER_GUN, PISTOL, KEY } from './sim.js';
import { stand, airPose } from './sniper.js';
import { hero } from './climb.js';
import { drawGun } from './heroes.js';
import { kenBody } from './ken.js';
import { williamBody } from './william.js';
import { duskBody } from './dusk.js';
import { euanBody } from './euan.js';
import { drawHound, GREG_SIZE } from './fx.js';
import { drawPaper } from './scene.js';
import { BOSS_WOUNDS, drawWounds } from './standoff.js';
import { soldierBody, BUFF as SB } from './soldier.js';
import { DW, DH, ink, INK, laserRay } from './paint.js';
import { CH, snowTop, drawCableFar, drawCableWorld, drawCableLive, drawCableLamps, drawCableFront } from './cablehouse.js';
import { LD, landTop, drawLandingWorld, drawLandingCovers, landingOver, drawLandingLive, drawLandingLamps, drawLandingLantern, drawBrazierFire, drawLandingRays, drawLandingMist, drawLandingFront, landShade } from './landing.js';
import { mixPose, aimReach, muzzleOf, timeline, base, bossStood, snowfall, rifleHold, boltAt, figLayer, prepFig, putFig, sitPose, aimFrom, runPose, ST, KIT, MUZ_L } from './lastcall.js';
import { PHONE, TAU, canvas, clamp01, bump, ease, easeIn, easeOut, glow, light, line, oval, mix, span, lerpP, subtitle, prompt, readMs } from './film.js';

const LY = LD.Y;
const PI = Math.PI;
// Where the standoff leaves him (standoff.js, spot 3 and its last shot) and his rifle (thrown to LD.RIFLE, in front of the crates).
const BX = 340;
const RIFLE_AT = [LD.RIFLE, landTop(LD.RIFLE) - 2];
// Where you take it up and hold him through the talk (Nov 20, Adrian: farther off him); you step in to YX while the camera is on her door.
const AX = LD.RIFLE + 13;
export const STANDOFF_END = { x: 350, y: LY - 26, z: 3.1, roll: 0 };
const YX = 420;
const WALK_IN = 530;
// The station's pulley at the platform's end: your line runs over it. HANG_L keeps you clear over their heads (the top hat too).
const PV = [CH.PULLEY[0][0] + 5, CH.PULLEY[0][1]];
const HANG_L = 150;
const TH0 = Math.asin((YX - PV[0]) / HANG_L);
// Ken's swing: from the station's wheel.
const WHEEL = [CH.WHEEL[0], CH.WHEEL[1]];
const KR = 250;
// Nov 20 (Adrian: he popped out of thin air): he runs in along the ledge and the station's platform with the line's end in his fist, leaps
// off the platform's end, and the line bites at the swing's first angle (TAUT). The leap is a throw: x even, y a parabola onto TAUT.
const K_RUN0 = 196;
const K_EDGE = 462;
const K_RUN_V = 250;
const K_SW0 = 1.08;
const TAUT = [WHEEL[0] + Math.sin(K_SW0) * KR, WHEEL[1] + Math.cos(K_SW0) * KR];
const LEAP_MS = 560;
const LEAP_VY = -150;
const LEAP_G = (2 * (TAUT[1] - (2 - 44) - (LEAP_VY * LEAP_MS) / 1000)) / (LEAP_MS / 1000) ** 2;
const kenFeetY = (x) => (x < CH.CLIFF - 6 ? snowTop(x) : 2);
// A turn on the spot (duel.js's way, a little slower so it reads as a turn, not a jump): the body narrows and the facing flips at the half.
const TURN_MS = 240;
function turnF(t, at, f0, f1, ms = TURN_MS) {
  if (t <= at) return f0;
  if (t >= at + ms) return f1;
  const u = (t - at) / ms;
  return (u < 0.5 ? f0 : f1) * Math.max(0.18, Math.abs(Math.cos(PI * u)));
}
// Nov 22 (Adrian): Ken lets go of his line once the net's away, flips, and lands behind the Boss (K_SPOT); his drop hauls you up, he
// hitches the line on a cleat in the winch house's wall (TIE) and holds the battle pistol on the Boss. Once the card drops the Boss he
// steps back (K_BACK) and keeps it on him; he's the first through her door, dragging the Boss by the collar.
// Nov 22 later (Adrian: too close to him): further back, clear of the Boss sat there and of his head once he's down.
const K_SPOT = 292;
const K_BACK = 288;
const TIE = [K_SPOT + 12, LY - 34];
// Dusk's door, far off at the landing's right end between the lantern and the beacon (Nov 20, Adrian: far). It opens when you hear it,
// they step out of it one by one (Adrian, later: coming out of the portal, not already walking) and go back through it at the end.
const DOOR = [950, LY - 34];
// Through it (Nov 20, Adrian: really going in, no fading): the threshold, how far through someone is at x (0 out, 1 gone), and the walk
// off to it: at v to the threshold, then the step in over ENTER_MS. p drives `portalPut`.
const TH = DOOR[0] - 18;
const pAt = (x) => clamp01((x - TH) / (DOOR[0] - TH));
const ENTER_MS = 1100;
// Nov 22 (Adrian): the way out is a new door of hers behind the Boss, in front of the winch house, opened in the panic. A walk to door D
// from a, from either side (dir: +1 going right into it).
const L_DOOR = [278, LY - 34];
function toDoor(t, t0, a, v, D = DOOR) {
  const dir = D[0] > a ? 1 : -1;
  // Already inside the threshold (Ken, stood right by it): he steps straight in.
  const th = dir > 0 ? Math.max(a, D[0] - 18) : Math.min(a, D[0] + 18);
  const L = leg(t, t0, a, th, v, setOff);
  const e = L.end + ENTER_MS;
  if (t <= L.end) return { x: L.x, on: L.on, p: 0, d: Math.abs(L.x - a), e, dir };
  const u = span(t, L.end, e);
  const x = mix(th, D[0] + 4 * dir, ease(u));
  return { x, on: u < 1, p: u, d: Math.abs(x - a), e, dir };
}
// Their walk: in slow, out brisk. Where each one stops.
const V_IN = 45;
const V_OUT = 80;
const E_BOSS = 410;
const D_STOP = 562;
const W_STOP = 604;
// Nov 22 (Adrian): William the last one in; he stops at her door's edge (W_TH) and looks back at you first.
const W_TH = L_DOOR[0] + 18;
const G_STOP = 586;
const IN_AT = { euan: 0, dusk: 800, will: 1600, s1: 2400, s2: 3200 };
// Two of Parcademy's soldiers (Nov 22, Adrian) walk out behind William. The first stops at S1_STOP; told to get rid of you, he walks in
// under you and aims from S1_AIM; the round comes in at his back (HIT_AT) and he drops where he stood, face down (S1_LAND, the middle
// of him lying there). The second walks on to S2_STOP, turns to the door they came from and kneels there with his gun on it (the
// Boss's way behind cover in the duel); a second later than the first he's hit in the chest as he rises to look for the shooter
// (HIT2_AT) and goes over on his back. Nov 22 later (Adrian): no throwing, they just fall. FLY_MS: from the hit to the snow.
const S1_STOP = 650;
const S1_AIM = 530;
const V_S1 = 55;
const S1_LAND = S1_AIM - 29;
const S2_STOP = 716;
const S2_LAND = S2_STOP - 29;
const HIT_AT = [S1_AIM + 5, LY - 36];
const HIT2_AT = [S2_STOP + 4, LY - 30];
const FLY_MS = 820;
// William's shield (Area 2's, climb.js; ported here facing the gorge): the puck from his hand to SH_X right of you, then it opens.
// Clear of the first soldier's boots, in front of Calli.
const SH_X = 552;
const SH_H = 70;
// The panic: a hunched run, not a sprint; ducked low under the shots (Nov 22, Adrian: duck while running), hands up by the head.
const V_RUN = 105;
const panic = (d, face = 'alarm') => {
  const P = runPose(d);
  return { ...P, lean: P.lean + 0.42, hy: P.hy + 5.5, face, hands: ['open', 'open'] };
};
// The far station's lit window on cablehouse.js's far layer, and the shot that frames it: the landing's right end, the beacon, and the
// far layer slid along (FAR_X, its parallax offset) so the station sits by the frame's middle.
const WIN = [509.5, -49];
const STATION = { x: 1010, y: LY - 96, z: 3.2 };
const FAR_X = 1787;
// The Illusionist's face to face: on his feet under you, looking up; then by the Boss.
const E_YOU = 447;
const E_WAIT = 398;
// The rifle: out of your hands at the net, a bounce, and it lies there in the snow (just right of you, clear of the net and of the
// soldier lying there) until you take it (Nov 22: nobody touches it now). RIFLE_REST2 is where RIFLE_FLY comes to rest (rifleAt's REST1).
const RIFLE_FLY = { from: [YX + 9, LY - 27], vx: 20, vy: -150, g: 560 };
const RIFLE_REST2 = [449.4, LY - 2];
// The Boss (Nov 20, Adrian: no floating): knocked flat on his back by the card; Nov 22: Ken drags him by the collar into her door.
const BOSS_LIE = [BX - 4, LY - 5];
// His six wounds when the raid is opened on its own (dev seek): the standoff's own when it ran first.
const WOUNDS_AT = [[-1, 1], [1.5, -1.5], [0.5, 2], [-1.8, -0.5], [1.2, 0.8], [-0.4, -2]];
const PARCADEMY = { color: '#8a1c1c', warm: false };
// Where you kneel for the rifle and the radio.
const R_KNEEL = RIFLE_REST2[0] + 9;
const B_KNEEL = BX + 16;
// Your walk to the radio when it's yours to walk (lastcall.js WALK_V).
const YOU_WALK = 70;
const W2_LINE = 'You’re lucky this time.';

// A walk of fixed speed from a to b starting at t0: x, still walking, when it ends.
function leg(t, t0, a, b, v, e = (u) => u) {
  const end = t0 + (Math.abs(b - a) / v) * 1000;
  return { x: mix(a, b, e(span(t, t0, end))), on: t > t0 && t < end, end };
}
const settleIn = (u) => u * 0.85 + 0.15 * easeOut(u);
const setOff = (u) => u * 0.85 + 0.15 * easeIn(u);

const RF = (() => {
  const L = timeline();
  const T = L.T;
  L.beat('OPEN', 0);
  L.beat('STEPS', 700);
  L.beat('ARRIVE', 3300);
  L.after('KNEEL', 300);
  L.after('GRAB', 600);
  L.after('RISE', 400);
  L.after('PLAQUE', 700);
  L.after('BOLT', 900);
  L.after('AIM', 1500);
  L.say('Y1', '', 'End of the road, Boss.', 1200);
  L.say('B1', 'The Boss', 'I don’t have your case anymore, kid.', 600);
  L.say('Y2', '', 'Then talk.', 500);
  L.say('B2', 'The Boss', 'The ones who took it are coming for me next.', 500);
  // Nov 22 (Adrian, pick "The paper", no tilt): the list in your coat, not the cut ropes.
  L.say('B3', 'The Boss', 'That paper in your coat. You read the names?', 800);
  L.say('B3B', 'The Boss', 'Every one of them would kill for that case.', 400);
  L.say('B4', 'The Boss', 'And they don’t leave a job half done.', 400);
  // Steps in the snow off to the right; the far end; you turn the rifle on them; the instant the laser settles, the wheel.
  L.after('HEAR', 500);
  L.after('REVEAL', 1300);
  L.after('TURN', 4000);
  L.after('SETTLE', 900);
  L.after('CREAK', 350);
  L.after('KRUN', 150);
  L.after('KLEAP', ((K_EDGE - K_RUN0) / K_RUN_V) * 1000);
  L.after('KSW', LEAP_MS);
  L.after('KTHROW', 700);
  L.after('NETHIT', 300);
  // Nov 22: his flip off the line to behind the Boss, the haul that lifts you, the hitch, the pistol on the Boss.
  L.after('KLAND', 460);
  L.after('HEAVE', 220);
  L.after('KWALK', 520);
  L.after('KTIE', 420);
  L.after('KTIED', 520);
  // They step out of her door one by one from WALK0: the Illusionist reaches the Boss at WALK0 + his walk.
  T.WALK0 = T.REVEAL + 700;
  L.beat('EARR', Math.max(T.KTIED + 700, T.WALK0 + ((DOOR[0] - E_BOSS) / V_IN) * 1000 + 600));
  L.say('EE1', 'Illusionist', 'I told you. Someone wants your head.', 700);
  L.after('FLICK', 400);
  L.after('CARDHIT', 240);
  L.after('ETURN', 2000);
  L.after('EFACE', 1500);
  L.say('EE2', 'Illusionist', 'You came a long way for a case.', 800);
  L.say('EE3', 'Illusionist', 'It’s already ours.', 500);
  L.after('EBACK', 600);
  // Nov 22 (Adrian's script): the order. Calli's eyes go to the first soldier on "Get rid of him."
  L.say('D1', 'Calli', 'Number One wants the Boss alive.', 900);
  L.say('K1', 'William', 'And him?', 400);
  L.say('E4', 'Illusionist', 'Nobody asked for him.', 500);
  L.say('D3', 'Calli', 'Get rid of him.', 700);
  L.say('S1L', 'Soldier', 'With pleasure.', 450);
  // He walks in under you and puts his pistol on your face; the moment it settles, the far station: its glint, the flash; the round
  // ridden in to his back; he's thrown forward, the report a beat later.
  L.after('CSTEP', 200);
  L.after('CDRAW', ((S1_STOP - S1_AIM) / V_S1) * 1000 + 100);
  L.after('GLINT', 450);
  L.after('PSHOT', 1500);
  L.after('HIT', 650);
  // "!" over every head; the guard up off his knee, looking for the shooter; a second later he's thrown back too.
  L.after('EXCL', 350);
  T.S2L = T.EXCL + 150;
  L.subs.push({ who: 'Soldier', text: 'Where is he?', at: T.S2L, dur: 820 });
  L.beat('HIT2', T.S2L + 850);
  // The second and third rounds quick, no slow motion (Adrian: only the first is slowed).
  T.PSHOT2 = T.HIT2 - 160;
  // William's call; everyone down; his shield thrown to plant right of you facing the gorge; her door behind the Boss; then all of them
  // at once for it, shouting, no delays: Ken first with the Boss by the collar, William last. A third round rings off the shield.
  // Stays "Sniper" (Adrian, Dec 9: the one exception to his never-"Sniper" rule).
  L.say('W1', 'William', 'Sniper! Get down!', 250);
  T.DUCK = T.W1;
  T.SHIELD = T.W1 + 380;
  T.PORTAL = T.W1 + 450;
  T.RUN = T.W1 + 850;
  T.LIFT = T.RUN;
  // The Illusionist runs too now (Nov 22, Adrian), a beat behind the rest.
  T.EOUT = T.RUN + 250;
  T.WRUN = T.SHIELD + 1100;
  T.HIT3 = T.RUN + 1000;
  L.say('D4', 'Calli', 'Get to the portal!', 120);
  // Nov 22 (Adrian): William straight to her door, the last; a look back at you at its edge, then in once the rest are through.
  T.WAT = T.WRUN + ((W_STOP - W_TH) / (V_RUN + 10)) * 1000;
  // Nov 22, later (Adrian: not "Go! Get out!", a threat): said down there, ducked, on his look back at you. The words mine.
  T.W2 = Math.max(T.WAT + 450, L.end + 200);
  L.subs.push({ who: 'William', text: W2_LINE, at: T.W2, dur: readMs(W2_LINE) });
  const restIn = Math.max(toDoor(0, T.EOUT, E_WAIT, V_RUN, L_DOOR).e, toDoor(0, T.RUN + 120, D_STOP, V_RUN, L_DOOR).e, toDoor(0, T.RUN, G_STOP, 150, L_DOOR).e);
  T.WGO = Math.max(T.WAT + 1300, T.W2 + readMs(W2_LINE) + 250, restIn - ENTER_MS + 500);
  L.beat('LCLOSE', Math.max(L.end + 300, T.WGO + ENTER_MS + 350));
  // Quiet. You curl up in the net and shoot your own line; you look across the gorge; the station's window goes dark.
  L.after('CURL', 1400);
  L.after('FIRE', 800);
  L.after('DROP', 120);
  L.after('LANDED', 650);
  L.after('DARK', 1300);
  // The rifle out of the snow, onto your back.
  L.after('WALKR', 3400);
  L.after('KNEELR', 700);
  L.after('PICKR', 700);
  L.after('SLING', 1200);
  L.after('SLUNG', 900);
  // The radio in the snow where he sat.
  L.say('H1', 'Harrow', '...is the case with you?', 600);
  L.after('WALKB', 1500);
  L.after('KNEELB', 2500);
  // Nov 22, later (Adrian: the radio's pauses dragged): every gap from here to the end of the talk cut down.
  L.after('RADIO', 700);
  L.say('Y4', '', 'Who’s asking?', 300);
  L.say('H2', 'Harrow', '...Agent. Report your status.', 700);
  L.after('PAPER', 200);
  L.say('Y5', '', 'Parcademy has the case.', 1200);
  L.say('Y6', '', 'And now they have the Boss.', 350);
  // Nov 21 (Adrian): the sniper in your report; "Then they've made this simple." gone; "And the Boss?" before the last line.
  L.say('Y8', '', 'Someone else was out here. A sniper.', 450);
  L.say('Y9', '', 'He saved my life.', 250);
  L.say('H7', 'Harrow', 'Did you see him?', 450);
  L.say('Y10', '', 'No. He was across the gorge.', 300);
  L.say('H8', 'Harrow', 'Then he isn’t your concern.', 450);
  L.say('H4', 'Harrow', 'Every name on that list is a target.', 350);
  L.say('H5', 'Harrow', 'Stick to the names you have.', 250);
  L.say('Y11', '', 'And the Boss?', 350);
  // Dec 6 (Adrian): "The case is." is the last word, then the radio cuts (was "Dead or alive.").
  L.say('H6A', 'Harrow', 'He was never the job.', 400);
  L.say('H6', 'Harrow', 'The case is.', 250);
  L.after('STAND', 1400);
  L.after('TODOOR', 900);
  L.after('KICK', 900);
  L.after('INTO', 600);
  L.after('END', 1800);
  return L;
})();
const T = RF.T;
export const RAID_T = T;
// The far door closes once the guard, the last, is out of it.
const RCLOSE = T.WALK0 + IN_AT.s2 + 2600;
const endOf = (k) => {
  const s = RF.subs.find((x) => x.at === T[k]);
  return s ? s.at + s.dur : T[k];
};

// ---------- Small helpers ----------
const walkX = (t, t0, t1, a, b, e = (u) => u) => mix(a, b, e(span(t, t0, t1)));
const walking = (t, t0, t1) => t > t0 && t < t1;
// A rope: dark core and a pale light along it; three points make a sag.
function rope(g, pts, w = 1.1) {
  g.lineCap = 'round';
  for (const [c, lw] of [['#0c0b0c', w], ['rgba(210,190,160,.32)', w * 0.35]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    g.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
    g.stroke();
  }
}
// Ken's net round a body (Nov 20, Adrian: the old one was unrealistic): a bag of knotted diamond mesh gathered at the ankles in three turns
// of line (top), down over him past his head (bot), its hem rope and lead weights hanging there; every strand sags a little toward the
// snow. layer 'back' is the mesh behind him (darker, drawn before the body), 'front' over him.
function netBag(g, top, bot, t, layer) {
  const ax = bot[0] - top[0];
  const ay = bot[1] - top[1];
  const L = Math.hypot(ax, ay) || 1;
  const [ux, uy] = [ax / L, ay / L];
  const [nx, ny] = [-uy, ux];
  const width = (u) => (u < 0.16 ? 1.6 + (u / 0.16) * 8.6 : u < 0.82 ? 10.2 + 1.6 * Math.sin(((u - 0.16) / 0.66) * PI) : 10.2 - (u - 0.82) * 8);
  const back = layer === 'back';
  const P = (u, v) => {
    const w = width(u) * v * (back ? 0.9 : 1);
    const sway = Math.sin(t / 650 + u * 3.2) * 0.5 * u;
    return [top[0] + ux * u * L + nx * w + sway, top[1] + uy * u * L + ny * w + u * u * 2.2 + (1 - v * v) * u * 0.8];
  };
  const N = 9;
  const M = 4;
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const strands = back ? [['rgba(14,10,6,.8)', 0.75]] : [['#140e08', 0.9], ['#b8a06a', 0.4]];
  for (const [c, lw] of strands) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (let i = -M; i <= N + M; i++) {
      for (const s of [1, -1]) {
        let pen = false;
        for (let k = 0; k <= 18; k++) {
          const v = -1 + (k / 18) * 2;
          const u = (i - s * v * M) / N;
          if (u < 0.03 || u > 1) {
            pen = false;
            continue;
          }
          const p = P(u, v);
          if (pen) g.lineTo(p[0], p[1]);
          else g.moveTo(p[0], p[1]);
          pen = true;
        }
      }
    }
    g.stroke();
  }
  if (!back) {
    // Knots where the strands cross.
    for (let i = -M; i <= N + M; i++) {
      for (let j = -M; j <= N + M; j++) {
        if ((i + j) % 2) continue;
        const u = (i + j) / (2 * N);
        const v = (i - j) / (2 * M);
        if (u < 0.05 || u > 1 || Math.abs(v) > 1) continue;
        const p = P(u, v);
        oval(g, '#2a1e10', p[0], p[1], 0.42, 0.42);
      }
    }
    // The hem rope, and the leads hanging off it.
    const hem = [];
    for (let k = 0; k <= 12; k++) hem.push(P(1, -1 + (k / 12) * 2));
    rope(g, hem, 1);
    for (let k = 0; k <= 4; k++) {
      const p = P(1, -1 + k * 0.5);
      const sw = Math.sin(t / 380 + k * 1.3) * 0.5;
      line(g, '#140e08', 0.4, [p, [p[0] + sw, p[1] + 1.6]]);
      oval(g, '#33353c', p[0] + sw, p[1] + 2.4, 1.05, 1.25);
      oval(g, 'rgba(255,255,255,.25)', p[0] + sw - 0.3, p[1] + 2, 0.35, 0.35);
    }
    // The gather: three turns of line tight round the ankles.
    for (let k = 0; k < 3; k++) {
      const c = P(0.035 + k * 0.022, 0);
      g.save();
      g.translate(c[0], c[1]);
      g.rotate(Math.atan2(ny, nx));
      g.strokeStyle = '#140e08';
      g.lineWidth = 0.9;
      g.beginPath();
      g.ellipse(0, 0, 2.6, 0.8, 0, 0, TAU);
      g.stroke();
      g.strokeStyle = 'rgba(200,170,110,.5)';
      g.lineWidth = 0.35;
      g.stroke();
      g.restore();
    }
  }
  g.restore();
}
// The net in the air, thrown flat and spinning: a square of mesh, its weighted corners flung out and the edges between them bowed in,
// tilting as it turns. open 0-1, spin its turn; lead (optional) the throw line's other end.
function netAir(g, x, y, open, spin, lead) {
  const r = 3 + open * 17;
  const turn = spin * 0.55;
  const sy = 0.42 + 0.4 * Math.abs(Math.sin(spin * 0.37 + 0.6));
  const Q = (a, b) => {
    const px = a * r * (1 - 0.2 * (1 - b * b));
    const py = b * r * (1 - 0.2 * (1 - a * a));
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    return [x + px * c - py * s, y + (px * s + py * c) * sy];
  };
  if (lead) rope(g, [lead, [(lead[0] + x) / 2, (lead[1] + y) / 2 + 6], Q(-1, -1)], 0.8);
  g.save();
  g.lineCap = 'round';
  for (const [c, lw] of [['#140e08', 0.85], ['#c4ad78', 0.4]]) {
    g.strokeStyle = c;
    g.lineWidth = lw;
    g.beginPath();
    for (let i = 0; i <= 6; i++) {
      const a = -1 + i / 3;
      for (let k = 0; k <= 10; k++) {
        const p = Q(a, -1 + k / 5);
        k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
      }
      for (let k = 0; k <= 10; k++) {
        const p = Q(-1 + k / 5, a);
        k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
      }
    }
    g.stroke();
  }
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0]]) {
    const p = Q(a * 1.06, b * 1.06);
    oval(g, '#2e3036', p[0], p[1], 1.2, 1.2);
  }
  g.restore();
}
// A playing card in the world: black, gold edge, turning (flip by its cos).
function playCard(g, x, y, a, flip, s = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s * Math.max(0.06, Math.abs(Math.cos(flip))), s);
  g.fillStyle = '#0d0d10';
  g.fillRect(-2.2, -3.1, 4.4, 6.2);
  g.strokeStyle = '#c9a24a';
  g.lineWidth = 0.35;
  g.strokeRect(-1.8, -2.7, 3.6, 5.4);
  g.restore();
}
// Dusk's door: a tall ragged oval of ink standing on the snow, dark through, a cold light in it, ink dripping off its lip. k 0-1 open.
// kw: its width apart from its height (cage.js springs it open after it rises; Area 4 leaves it at k).
export function inkDoor(g, cx, cy, k, t, fy = LY, kw = k) {
  if (k <= 0.01) return;
  const rx = 14 * kw;
  const ry = 34 * Math.min(1, k * 1.3);
  glow(g, '60,80,160', cx, cy + 6, rx * 3.2, 0.32 * k, ry * 1.3);
  g.save();
  g.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * TAU;
    const rr = 1 + 0.07 * Math.sin(a * 5 + t / 260) + 0.05 * Math.sin(a * 11 - t / 410) + (Math.sin(a) > 0.6 ? 0.06 * Math.sin(t / 300 + a * 3) : 0);
    const x = cx + Math.cos(a) * rx * rr;
    const y = cy + Math.sin(a) * ry * rr;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
  g.fillStyle = '#03040a';
  g.fill();
  g.strokeStyle = 'rgba(110,140,220,.45)';
  g.lineWidth = 0.8;
  g.stroke();
  g.clip();
  glow(g, '90,120,210', cx, cy + 6, rx * 1.4, 0.35 * k, ry * 0.9);
  for (let i = 0; i < 5; i++) {
    const u = (t / 2400 + i / 5) % 1;
    glow(g, '150,180,255', cx + Math.sin(i * 2.1 + t / 700) * rx * 0.5, cy + ry - u * ry * 2, 2 + u * 3, 0.25 * (1 - u) * k);
  }
  g.restore();
  // Ink running off its rim into a pool on the snow.
  g.fillStyle = 'rgba(4,5,12,.85)';
  g.beginPath();
  g.ellipse(cx, fy - 0.4, rx * 1.5, 1.4 * k, 0, 0, TAU);
  g.fill();
  for (let i = 0; i < 4; i++) {
    const u = (t / 900 + i * 0.27) % 1;
    const dx = (i - 1.5) * rx * 0.45;
    oval(g, '#05060c', cx + dx, mix(cy + ry * 0.8, fy - 1, u * u), 0.55, 0.9);
  }
}
// The Boss's drag mark from a to b (Dec 5, Adrian: the two ruled lines under the door looked bad): a shallow trough that wanders a little
// and tapers out at both ends, its far lip ploughed up and lit. Stops at her door, where he went in.
function furrow(g, a, b) {
  const n = Math.max(2, Math.ceil((b - a) / 3));
  const at = (i) => {
    const u = i / n;
    const x = mix(a, b, u);
    return [x, LY - 1.1 + 0.35 * Math.sin(x / 7), 1.3 * Math.sqrt(Math.sin(PI * u))];
  };
  const band = (fill, top, bot) => {
    g.fillStyle = fill;
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const [x, y, w] = at(i);
      i ? g.lineTo(x, y + top * w) : g.moveTo(x, y + top * w);
    }
    for (let i = n; i >= 0; i--) {
      const [x, y, w] = at(i);
      g.lineTo(x, y + bot * w);
    }
    g.closePath();
    g.fill();
  };
  band('rgba(52,58,92,.3)', -0.7, 0.6);
  band('rgba(236,242,252,.5)', -1.3, -0.7);
}
// The door's surface stirred by whoever is going through it (ps: each one's p, 0-1): rings running out over the ink, a swell of its cold
// light. Drawn over the door, before the bodies.
// ps: [p, dir] each, dir the side they go in from (+1 from the left).
export function doorStir(g, ps, t, D = DOOR) {
  const [cx, cy] = D;
  const live = ps.filter(([p]) => p > 0 && p < 1);
  if (!live.length) return;
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, 14, 34, 0, 0, TAU);
  g.clip();
  for (const [p, dir] of live) {
    glow(g, '120,150,240', cx - 6 * dir, cy + 4, 18, 0.45 * bump(p), 26);
    for (let i = 0; i < 3; i++) {
      const u = (p * 1.6 + i * 0.28) % 1;
      g.strokeStyle = `rgba(150,180,255,${(0.42 * (1 - u) * bump(p)).toFixed(3)})`;
      g.lineWidth = 0.7;
      g.beginPath();
      g.ellipse(cx - (9 - u * 6) * dir, cy + 4 + Math.sin(t / 200 + i) * 1.5, 3 + u * 16, 6 + u * 34, 0, 0, TAU);
      g.stroke();
    }
  }
  g.restore();
}
// A body through the door (Nov 20, Adrian: really going in, not fading): p 0 out, 1 gone. Ink creeps over it from the door's side and
// strands of it reach out from the rim; what's outside the oval stays as it is; what's in it is seen through the surface, dark and going
// away; the whole of it is drawn in toward the door's heart as it goes, until it's a dark shape deep in the ink.
export function portalPut(g, F, p, D = DOOR, dir = 1) {
  if (p >= 1 || !F.W) return;
  if (p <= 0) return putFig(g, F);
  const [cx, cy] = D;
  const rx = 14;
  const ry = 34;
  const s = 1 - 0.72 * easeIn(span(p, 0.2, 1));
  const toward = (c, k) => {
    c.translate(cx, cy + 10);
    c.scale(k, k);
    c.translate(-cx, -cy - 10);
  };
  const edge = cx - rx * dir;
  const coat = ease(span(p, 0, 0.6));
  const ink = (c, reach, a) => {
    if (a <= 0.01) return;
    c.save();
    c.beginPath();
    if (dir > 0) c.rect(edge - reach, -1e4, 2e4, 2e4);
    else c.rect(edge + reach - 2e4, -1e4, 2e4, 2e4);
    c.clip();
    c.globalAlpha = a;
    c.drawImage(F.C, 0, 0, F.W, F.H, F.box[0], F.box[1], F.box[2], F.box[3]);
    c.restore();
  };
  // Outside the oval.
  g.save();
  g.beginPath();
  g.rect(cx - 2000, cy - 2000, 4000, 4000);
  g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  g.clip('evenodd');
  toward(g, s);
  putFig(g, F);
  ink(g, 34 * coat, 0.45 * coat);
  ink(g, 14 * coat, 0.85 * coat);
  g.restore();
  // In it: through the surface, smaller still, the ink over it thickening, a cold edge of light.
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  g.clip();
  toward(g, s * (1 - 0.18 * p));
  putFig(g, F);
  g.globalAlpha = 0.55 + 0.45 * p;
  g.drawImage(F.C, 0, 0, F.W, F.H, F.box[0], F.box[1], F.box[2], F.box[3]);
  g.restore();
  // Strands of ink off the rim, holding on to them.
  const hold = bump(span(p, 0, 0.8));
  if (hold > 0.02) {
    const bx = F.box[0] + F.box[2] / 2;
    g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const a0 = Math.PI * (0.62 + i * 0.19);
      const a = dir > 0 ? a0 : Math.PI - a0;
      const rxp = cx + Math.cos(a) * rx;
      const ryp = cy + Math.sin(a) * ry;
      const tx = mix(rxp, cx + (bx - cx) * s - 3 * dir, 0.85);
      const ty = cy + 10 + (ryp - cy - 10) * s * 0.9;
      const w = Math.sin(performance.now() / 180 + i * 1.7) * 3;
      g.strokeStyle = `rgba(5,6,14,${(0.85 * hold).toFixed(3)})`;
      g.lineWidth = 0.9 - i * 0.08;
      g.beginPath();
      g.moveTo(rxp, ryp);
      g.quadraticCurveTo((rxp + tx) / 2 + w, (ryp + ty) / 2 - 3, tx, ty);
      g.stroke();
    }
  }
}
const lerpP2 = (A, B, k) => [lerpP(A[0], B[0], k), lerpP(A[1], B[1], k)];
// The radio from his coat: a handset, its antenna, a red light while it talks.
function radioSet(g, x, y, talk) {
  g.save();
  g.translate(x, y);
  g.rotate(-0.25);
  g.fillStyle = '#16181c';
  g.strokeStyle = '#050505';
  g.lineWidth = 0.6;
  g.beginPath();
  g.roundRect(-1.8, -4.2, 3.6, 6.4, 0.6);
  g.fill();
  g.stroke();
  line(g, '#0a0a0c', 0.7, [[1, -4], [1.6, -9]]);
  g.fillStyle = 'rgba(255,255,255,.2)';
  g.fillRect(-1.2, -3.4, 2.4, 1.6);
  oval(g, talk ? '#ff4a30' : '#3a1210', -0.9, 1.2, 0.5, 0.5);
  g.restore();
  if (talk) light(g, '255,74,48', x - 1, y + 1, 3, 0.5);
}
// Parker's rifle lying (or tumbling) in the world: its middle at x, y, turned a.
function rifleWorld(g, x, y, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(0.72, 0.72);
  g.translate(-20, 0);
  drawGun(g, SNIPER_GUN, 0, 0);
  g.restore();
}
// OBTAINED / Parker's Rifle / Long Shot is yours (moved from the cut chair film).
function plaque(g, view, u) {
  const a = Math.min(1, u / 0.1, (1 - u) / 0.15);
  if (a <= 0) return;
  const cx = view.l + view.w / 2;
  const cy = view.t + view.h * 0.3;
  const big = Math.round(Math.min(42, view.w * 0.05));
  g.save();
  g.globalAlpha = a;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `600 ${Math.round(big * 0.3)}px Sora, system-ui, sans-serif`;
  g.letterSpacing = `${Math.round(big * 0.1)}px`;
  g.fillStyle = '#c9a24a';
  g.fillText('OBTAINED', cx, cy - big * 0.9);
  g.letterSpacing = '0px';
  g.font = `italic 700 ${big}px Tourney, Sora, system-ui, sans-serif`;
  g.lineWidth = 5;
  g.strokeStyle = '#050505';
  g.strokeText('Parker’s Rifle', cx, cy);
  g.fillStyle = '#f2e6c4';
  g.fillText('Parker’s Rifle', cx, cy);
  g.fillStyle = '#ffd35c';
  g.fillRect(cx - big * 2.6 * easeOut(clamp01(u / 0.25)), cy + big * 0.62, big * 5.2 * easeOut(clamp01(u / 0.25)), 2);
  g.font = `600 ${Math.round(big * 0.34)}px Sora, system-ui, sans-serif`;
  g.fillStyle = '#efe4c6';
  g.fillText(PHONE ? 'Long Shot is yours: the skill button.' : 'Long Shot is yours: K.', cx, cy + big * 1.15);
  g.restore();
}
// The camera moves to each shot on a critically damped spring: it starts gently, travels, settles without overshoot (Nov 20, Adrian,
// later: camera moves, not cuts). tau about its settle time; 0 jumps (dev seek only).
function follower() {
  let c = null;
  const v = { x: 0, y: 0, z: 0, roll: 0 };
  return (target, tau, dt) => {
    if (!c) c = { roll: 0, ...target };
    const s = Math.min(0.05, dt / 1000);
    // w * s kept under 0.6: past about 0.83 the step blows up (the card's 60 ms follow did at 60 fps).
    const w = tau <= 0 ? 0 : Math.min(4.6 / (tau / 1000), 0.6 / Math.max(s, 1e-4));
    for (const key of ['x', 'y', 'z', 'roll']) {
      const goal = target[key] ?? 0;
      if (tau <= 0) {
        c[key] = goal;
        v[key] = 0;
        continue;
      }
      v[key] += (w * w * (goal - c[key]) - 2 * w * v[key]) * s;
      c[key] += v[key] * s;
    }
    return { ...c };
  };
}
// A body point (units, facing f, feet at 0) to the world for a figure at x, y turned rot about (0, pivot): hero()'s own transform.
function toLocal(o, w) {
  const f = o.f ?? 1;
  const piv = o.pivot ?? 0;
  const a = -(o.rot ?? 0) * f;
  const dx = w[0] - o.x;
  const dy = w[1] - o.y - piv;
  return [(dx * Math.cos(a) - dy * Math.sin(a)) * f, dx * Math.sin(a) + dy * Math.cos(a) + piv];
}
// The near shoulder (body units) for aiming from the hang.
const SHOULDER = [1.75, -28.5];
function toWorld(o, p) {
  const f = o.f ?? 1;
  const piv = o.pivot ?? 0;
  const a = (o.rot ?? 0) * f;
  const px = p[0] * f;
  const py = p[1] - piv;
  return [o.x + px * Math.cos(a) - py * Math.sin(a), o.y + piv + px * Math.sin(a) + py * Math.cos(a)];
}
// Light on a body's layer after the landing's light map (Nov 20, Adrian: the War Room's light): a rim of the low sun down its right
// edges and of the brazier's fire down the side facing it, just inside the ink edge. Cut from the body's own silhouette (F.C), shifted.
// One pass a body, its mask made at half size (Nov 20: two full-size passes a body cost ~3.5 screens of pixels a frame).
const rimC = canvas(4, 4);
function rimLight(F, R, dx, dy, rgb, a) {
  if (a <= 0.02 || !F.W) return;
  const w = Math.ceil(F.W / 2);
  const h2 = Math.ceil(F.H / 2);
  if (rimC.width < w || rimC.height < h2) {
    rimC.width = Math.max(rimC.width, w);
    rimC.height = Math.max(rimC.height, h2);
  }
  const c = rimC.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, w, h2);
  c.drawImage(F.C, 0, 0, F.W, F.H, (-dx * 0.55 * R) / 2, (-dy * 0.55 * R) / 2, w, h2);
  c.globalCompositeOperation = 'destination-out';
  c.drawImage(F.C, 0, 0, F.W, F.H, (-dx * 1.15 * R) / 2, (-dy * 1.15 * R) / 2, w, h2);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
  c.fillRect(0, 0, w, h2);
  c.globalCompositeOperation = 'source-over';
  const h = F.L.getContext('2d');
  h.setTransform(1, 0, 0, 1, 0, 0);
  h.globalCompositeOperation = 'source-atop';
  h.drawImage(rimC, 0, 0, w, h2, 0, 0, F.W, F.H);
  h.globalCompositeOperation = 'source-over';
}
// A body's shadow thrown across the snow away from the brazier, longer the further off (none past 260).
function castShadow(g, F, x, a) {
  const d = x - LD.BRAZIER;
  const fall = 1 - Math.min(1, Math.abs(d) / 260);
  if (fall <= 0 || a <= 0 || !F.W) return;
  // Through zero as you pass over the fire, never a jump from one side to the other; fainter (Adrian, Nov 20).
  const k = Math.max(-2.4, Math.min(2.4, d / 60));
  g.save();
  g.globalAlpha = 0.7 * a * fall;
  g.translate(x, LY - 0.5);
  g.transform(1, 0, -k, 0.22, 0, 0);
  g.drawImage(F.C, 0, 0, F.W, F.H, F.box[0] - x, F.box[1] - LY, F.box[2], F.box[3]);
  g.restore();
}

// Dev: `?campaign=1&lastcall=raid&at=ms&hold=1` starts at that moment (sounds before it stay quiet) and holds there.
const DEV = (() => {
  try {
    const p = new URLSearchParams(location.search);
    return p.get('lastcall') === 'raid' ? { at: Number(p.get('at')) || 0, hold: p.has('hold') } : { at: 0, hold: false };
  } catch {
    return { at: 0, hold: false };
  }
})();

// ======================================================================================================================================
export function createRaid(name, onDone) {
  let skipped = false;
  const S = base(() => onDone(skipped ? 'skip' : undefined), false);
  const who = name || 'You';
  const subs = RF.subs.map((s) => ({ ...s, who: s.who || who }));
  const cam = follower();
  const figs = { you: figLayer(), boss: figLayer(), ken: figLayer(), will: figLayer(), dusk: figLayer(), euan: figLayer(), greg: figLayer(), s1: figLayer(), s2: figLayer() };
  const breaths = [];
  const steps = {};
  const inked = new Set();
  let breathT = 0;
  let speed = 1;
  let flashAt = -1e9;
  let flashRgb = '255,240,220';
  let quiet = -1;
  let lastKey = '';
  let handNow = 0.2;
  // The radio hand eases between its holds (ear, mouth, low) instead of jumping.
  const radioHand = { p: null };
  // The walk to the radio is yours (Nov 20, Adrian): at WALKB the film waits ('on') while you walk it at YOU_WALK (A D); J by the
  // radio goes on at the kneel, from where you stood (fromX, fromF).
  let gate = DEV.at > T.WALKB ? 'done' : 'before';
  const me = { x: R_KNEEL, y: LY, f: -1, d: 0 };
  let gateAt = 0;
  let heldK = 0;
  let fromX = null;
  let fromF = -1;
  let movedOnce = false;
  let stepD = 0;
  const nearRadio = () => me.x >= BX + 4 && me.x < B_KNEEL + 34;
  const cue = (k, at, fn) => S.once(k, at, () => at >= quiet && fn());
  const flash = (rgb = '255,240,220') => ((flashAt = performance.now()), (flashRgb = rgb));
  const talking = (whoIs, t) => subs.some((s) => s.who === whoIs && t >= s.at && t < s.at + s.dur);

  // ---------- The rifle ----------
  // Where it is when nobody holds it: in the snow at the start, flying out of your hands at the net, at rest; Ken's; falling from his
  // hands; in the snow until you take it. null while someone has it.
  const flyLand = (() => {
    const { from, vx, vy, g } = RIFLE_FLY;
    const tl = (-vy + Math.sqrt(vy * vy + 4 * (g / 2) * (LY - 2 - from[1]))) / g;
    return { tl, x: from[0] + vx * tl };
  })();
  const REST1 = [flyLand.x + 7, LY - 2];
  function rifleAt(t) {
    if (t < T.GRAB) return { x: RIFLE_AT[0], y: RIFLE_AT[1], a: 0.05 };
    if (t < T.NETHIT) return null;
    if (t < T.PICKR + 120) {
      const s = (t - T.NETHIT) / 1000;
      const { from, vx, vy, g } = RIFLE_FLY;
      if (s < flyLand.tl) return { x: from[0] + vx * s, y: from[1] + vy * s + (g / 2) * s * s, a: mix(-0.35, TAU + 0.06, s / flyLand.tl) };
      const b = clamp01((s - flyLand.tl) / 0.28);
      return { x: mix(flyLand.x, REST1[0], b), y: LY - 2 - 4 * bump(b), a: 0.06 + 0.25 * bump(b) };
    }
    return null;
  }

  // ---------- You ----------
  // Hanging: the pendulum under the pulley from the heave, settling, never quite still.
  const theta = (t) => {
    const u = Math.max(0, t - T.HEAVE - 650) / 1000;
    if (t < T.HEAVE + 650) return TH0;
    return TH0 * Math.cos(2.2 * u) * Math.exp(-u / 3.2) + 0.03 * Math.sin(u * 1.3) - 0.012;
  };
  const ankleAt = (th) => [PV[0] + Math.sin(th) * HANG_L, PV[1] + Math.cos(th) * HANG_L];
  const hangRot = (th) => -PI - th;
  // Kneeling (sniper.js kneelPose) and bent over to reach the snow by bend 0-1.
  const kneel = (br, k, bend = 0) => {
    const P = { ...mixPose(stand(br), ST('kneel', 0), k), face: 'cold' };
    P.lean = mix(P.lean, 0.95, bend);
    P.hy += 1.2 * bend;
    return P;
  };
  function youAt(t, clock) {
    const br = Math.sin(clock / 800) * 0.5;
    const st = { ...KIT, pistol: false, slung: false };
    const o = (x, y, f, P, more = {}) => ({ x, y, f, P, st, pivot: 0, ...more });
    if (t < T.ARRIVE) {
      const x = walkX(t, T.STEPS, T.ARRIVE, WALK_IN, AX, (u) => u * 0.85 + 0.15 * easeOut(u));
      if (walking(t, T.STEPS, T.ARRIVE)) return o(x, LY, -1, undefined, { walkD: WALK_IN - x, face: 'cold' });
      return o(x, LY, -1, { ...stand(br), face: 'cold' });
    }
    if (t < T.KNEEL) return o(AX, LY, -1, { ...stand(br), face: 'cold', tilt: 0.12 });
    if (t < T.GRAB) {
      const u = ease(span(t, T.KNEEL, T.KNEEL + 450));
      return o(AX, LY, -1, { ...mixPose(stand(br), ST('crouch', 0), u), face: 'cold', tilt: 0.1 }, { reach: [[mix(-1, 6, u), mix(-15, -12, u)], [mix(6, 13, u), mix(-16, -4, u)]] });
    }
    // The rifle in your hands from here: up out of the snow, the bolt, on him.
    const gun = SNIPER_GUN;
    if (t < T.RISE + 600) {
      const u = ease(span(t, T.RISE, T.RISE + 600));
      // Dec 6 (Adrian: the muzzle went into the ground): up from nearly flat, as it lay, never steeper than the snow allows.
      const a = mix(0.22, 0.48, u);
      return o(AX, LY, -1, { ...mixPose(ST('crouch', 0), stand(br), u), face: 'cold' }, { gun, aim: a, reach: rifleHold(a, mix(0.3, 0.45, u)) });
    }
    const aimB = aimFrom(AX, -1, [BX + 3, -31]);
    if (t < T.AIM) {
      const u = ease(span(t, T.RISE + 600, T.BOLT));
      const a = mix(0.48, 0.3, u);
      return o(AX, LY, -1, { ...stand(br), face: 'focus', tilt: 0.1 }, { gun, aim: a, reach: rifleHold(a, mix(0.45, 0.6, u), boltAt(t, T.BOLT, 900)) });
    }
    if (t < T.TURN) {
      // On him through the talk; at the steps your head goes round to the right, the rifle stays.
      const u = ease(span(t, T.AIM, T.AIM + 600));
      const a = mix(0.3, aimB, u);
      const hear = ease(span(t, T.HEAR + 200, T.HEAR + 700));
      // Off screen on the reveal, a few slow steps in on him, the rifle still on him.
      const s0 = T.REVEAL + 1200;
      const s1 = T.TURN - 300;
      const x = walkX(t, s0, s1, AX, YX, ease);
      const ab = aimFrom(x, -1, [BX + 3, -31]);
      const more = { gun, aim: mix(a, ab, ease(span(t, s0, s1))), reach: rifleHold(mix(a, ab, ease(span(t, s0, s1))), mix(0.6, 0.75, u)) };
      if (walking(t, s0, s1)) return o(x, LY, -1, undefined, { ...more, walkD: AX - x, face: 'focus' });
      return o(x, LY, -1, { ...stand(br), face: hear > 0.5 ? 'focus' : 'cold', tilt: -0.12 * hear }, more);
    }
    if (t < T.NETHIT) {
      // Round onto them: the muzzle up as you turn (never swept across anyone), then down onto the Illusionist and on him
      // till the net (Adrian, Nov 20: never looking or aiming at Ken, the rifle where the laser is).
      const e = S.euan;
      const aimE = e ? aimFrom(YX, 1, [e.x, -30]) : 0.05;
      const u = span(t, T.TURN, T.TURN + 700);
      const f = u < 0.5 ? -1 : 1;
      const a = u < 0.5 ? mix(aimFrom(YX, -1, [BX + 3, -31]), -0.9, easeIn(u * 2)) : mix(-0.9, aimE, easeOut(Math.min(1, (u - 0.5) * 2)));
      return o(YX, LY, f, { ...stand(br), face: 'focus' }, { gun, aim: a, reach: rifleHold(a, 0.75) });
    }
    if (t < T.HEAVE) {
      // The net takes you off your feet, back into the snow; the rifle's gone out of your hands.
      const u = easeIn(span(t, T.NETHIT, T.NETHIT + 330));
      const P = { ...ST('hit', Math.min(5, Math.floor(span(t, T.NETHIT, T.NETHIT + 500) * 6))), face: 'hurt' };
      return o(YX, mix(LY, LY - 6, u), 1, P, { rot: (-PI / 2) * u, net: true, reach: [[-6, -38], [6, -40]] });
    }
    if (t < T.DROP) {
      // Up by the ankles: yanked off the snow, then swinging under the pulley.
      const th = theta(t);
      const lift = easeOut(span(t, T.HEAVE, T.HEAVE + 650));
      const top = ankleAt(th);
      const x = mix(YX, top[0], lift);
      const y = mix(LY - 6, top[1], lift);
      const rot = mix(-PI / 2, hangRot(th), ease(span(t, T.HEAVE, T.HEAVE + 700)));
      const struggle = bump(span(t, T.HEAVE + 300, T.HEAVE + 2400));
      const P = { ...stand(0), face: t < T.KTIED ? 'angry' : 'cold', tilt: 0.1 * Math.sin(clock / 600) * struggle };
      P.feet = P.feet.map((f, i) => ({ ...f, x: i ? 1.5 : -0.5, y: 0 }));
      // Arms hanging past your head (your up is the ground now), fists clenching while you fight it.
      const hangR = [[-2 + struggle * 3 * Math.sin(clock / 170), -46], [3 - struggle * 3 * Math.cos(clock / 190), -46]];
      // A flinch at each of the far station's rounds.
      if (t > T.HIT && t < T.HIT2 + 600) P.tilt += 0.12 * (bump(span(t, T.HIT, T.HIT + 400)) + bump(span(t, T.HIT2, T.HIT2 + 400)));
      let reach = hangR;
      let aim = null;
      let pistol = false;
      // Curl, the pistol out, the shot at the line over your ankles (Adrian, Nov 22: yours, as it was).
      const curl = ease(span(t, T.CURL, T.CURL + 700)) * (1 - ease(span(t, T.DROP, T.DROP + 200)));
      if (t > T.CURL) {
        P.lean = 1.05 * curl;
        P.hy += 2 * curl;
        pistol = t > T.CURL + 350;
        const here = { x, y, f: 1, rot, pivot: 0 };
        const tgt = toLocal(here, [x + Math.sin(th) * -18, y - Math.cos(th) * 18]);
        aim = Math.atan2(tgt[1] - SHOULDER[1], Math.max(4, tgt[0] - SHOULDER[0]));
        if (t > T.FIRE && t < T.FIRE + 260) aim -= 0.3 * Math.exp(-(t - T.FIRE) / 80);
        reach = pistol ? aimReach(aim, 0.85, 0.6) : [hangR[0], [8, -24]];
      }
      return o(x, y, 1, P, { rot, net: true, bend: 1.05 * curl, hang: th, aim, reach, st: { ...st, pistol } });
    }
    const th = theta(T.DROP);
    const a0 = ankleAt(th);
    // Onto the snow clear of the first soldier lying there (Dec 13, Adrian: you stood on him): left of his head, about 28 past his middle.
    const xL = Math.min(a0[0] - 6, S1_LAND - 28 * SB - 16);
    if (t < T.LANDED + 500) {
      // Cut loose: a half turn as you drop, onto your feet in a crouch.
      const r0 = hangRot(th);
      const p = -24;
      const u = span(t, T.DROP, T.LANDED);
      const rot = mix(r0, -2 * PI, easeOut(u));
      const x0 = a0[0] - p * Math.sin(r0);
      const y0 = a0[1] - p * (1 - Math.cos(r0));
      const x = mix(x0, xL, u);
      const y = mix(y0, LY, easeIn(u));
      if (u < 1) return o(x, y, 1, { ...airPose(u, 0.6), face: 'focus' }, { rot, pivot: p, st: { ...st, pistol: true }, aim: 0.6, reach: aimReach(0.6, 0.4) });
      const k = ease(span(t, T.LANDED + 150, T.LANDED + 500));
      return o(xL, LY, 1, { ...mixPose(ST('crouch', 0), stand(br), k), face: 'cold' }, { st: { ...st, pistol: true }, aim: mix(0.6, 1.1, k), reach: aimReach(mix(0.6, 1.1, k), 0.3) });
    }
    // Up, the pistol away, looking across the gorge at the far station while its window goes dark; then to the rifle, down on a knee, bent
    // to it, up with it; over your shoulder on its sling.
    if (t < T.WALKR) {
      const look = ease(span(t, T.LANDED + 500, T.LANDED + 1100));
      return o(xL, LY, 1, { ...stand(br), face: 'cold', tilt: -0.2 * look });
    }
    const slung = { ...st, slung: true };
    if (t < T.KNEELR) {
      const x = walkX(t, T.WALKR, T.KNEELR - 100, xL, R_KNEEL);
      const wf = R_KNEEL > xL ? 1 : -1;
      if (walking(t, T.WALKR, T.KNEELR - 100) && Math.abs(xL - R_KNEEL) > 2) return o(x, LY, wf, undefined, { walkD: Math.abs(xL - x), face: 'cold' });
      return o(x, LY, turnF(t, T.KNEELR - 100, wf, -1), { ...stand(br), face: 'cold' });
    }
    if (t < T.SLING) {
      const k = ease(span(t, T.KNEELR, T.KNEELR + 450));
      const bend = ease(span(t, T.KNEELR + 250, T.PICKR)) * (1 - ease(span(t, T.PICKR + 100, T.PICKR + 600)));
      const P = { ...kneel(br, k, bend), tilt: 0.25 * bend };
      if (t < T.PICKR + 120) {
        const r = rifleAt(t) ?? { x: RIFLE_REST2[0], y: LY - 2 };
        const grip = [R_KNEEL - (r.x + 3), -2.4];
        return o(R_KNEEL, LY, -1, P, { reach: [[-1, -15], lerpP([5, -15], grip, ease(span(t, T.KNEELR + 300, T.PICKR)))] });
      }
      // Up out of the snow muzzle low, never into it (Nov 22 later, Adrian: its tip went through the snow and was cut off).
      const u = ease(span(t, T.PICKR + 120, T.PICKR + 700));
      const hk = mix(0.25, 0.5, u);
      let a = mix(1.25, 0.5, u);
      while (a > 0.2 && rifleHold(a, hk)[1][1] + Math.sin(a) * MUZ_L - 1.5 > -2.5) a -= 0.04;
      return o(R_KNEEL, LY, -1, P, { gun, aim: a, reach: rifleHold(a, hk) });
    }
    if (t < T.SLUNG) {
      // Up off the knee, the rifle swung onto your back by the sling: the hand goes over the shoulder and comes back empty.
      const u = span(t, T.SLING, T.SLUNG);
      const P = { ...mixPose(ST('kneel', 0), stand(br), ease(span(u, 0, 0.6))), face: 'cold' };
      if (u < 0.45) {
        const a = mix(0.5, -1.2, ease(u / 0.45));
        return o(R_KNEEL, LY, -1, P, { gun, aim: a, reach: rifleHold(a, 0.5) });
      }
      return o(R_KNEEL, LY, -1, P, { st: slung, reach: [[-1, -15], lerpP([2, -34], [5, -15], ease((u - 0.45) / 0.55))] });
    }
    // The radio's voice from the snow by the house: your head round to it, a beat, then to it.
    if (t < T.KNEELB) {
      const x = walkX(t, T.WALKB, T.KNEELB - 150, R_KNEEL, B_KNEEL, (u) => u * 0.85 + 0.15 * ease(u));
      if (walking(t, T.WALKB, T.KNEELB - 150)) return o(x, LY, -1, undefined, { walkD: R_KNEEL - x, face: 'cold', st: slung });
      const look = t > T.H1 ? ease(span(t, T.H1, T.H1 + 500)) : 0;
      return o(x, LY, -1, { ...stand(br), face: 'cold', tilt: 0.18 * look }, { st: slung });
    }
    if (t < T.STAND) {
      // Down on a knee where he sat; bent to the radio, up to your mouth; the far hand takes the list out of the snow. From where you
      // pressed J: a short step to it, turning to it if you came from the other side.
      const kx = fromX == null ? B_KNEEL : mix(fromX, B_KNEEL, ease(span(t, T.KNEELB, T.KNEELB + 300)));
      const kf = fromX == null ? -1 : turnF(t, T.KNEELB, fromF, -1);
      const o = (x, y, f, P, more) => ({ x: kx, y, f: kf, P, st, pivot: 0, ...more });
      const k = ease(span(t, T.KNEELB, T.KNEELB + 500));
      const reachR = ease(span(t, T.KNEELB + 350, T.RADIO - 300));
      const upR = ease(span(t, T.RADIO - 250, T.RADIO + 450));
      const reachP = bump(span(t, T.PAPER, T.PAPER + 1100));
      const bend = Math.max(reachR * (1 - upR), reachP * 0.9);
      const read = t > T.PAPER + 500 && t < T.Y5 ? 1 : 0;
      const P = { ...kneel(br, k, bend), tilt: 0.25 * bend + 0.22 * read };
      const r = S.youRig;
      const head = r ? r.head : [3, -30];
      // The radio's hold: at the ear while he talks, at the mouth while you do, low while you read.
      const youTalk = talking(who, t);
      // Held below the chin and out in front of it, the antenna up past the face's edge: it never covers the eyes (Adrian, Nov 20).
      const want = read ? [head[0] + 10, head[1] + 19] : youTalk ? [head[0] + 12, head[1] + 13] : [head[0] + 11.5, head[1] + 14.5];
      const dropAt = [B_KNEEL - (BX + 8), -2.6];
      let near;
      if (upR <= 0) near = lerpP([5, -15], dropAt, reachR);
      else if (upR < 1) {
        near = lerpP(dropAt, want, upR);
        radioHand.p = near;
      } else {
        const kk = 1 - Math.exp(-(S.dt ?? 16) / 160);
        radioHand.p = lerpP(radioHand.p ?? want, want, kk);
        near = radioHand.p;
      }
      const paperAt = [B_KNEEL - (BX + 14), -2];
      const far = t < T.PAPER ? [-1, -15] : t < T.PAPER + 550 ? lerpP([-1, -15], paperAt, ease(span(t, T.PAPER, T.PAPER + 550))) : lerpP(paperAt, [9, -19], ease(span(t, T.PAPER + 550, T.PAPER + 1100)));
      const held = upR > 0 || reachR > 0.98 ? 'radio' : null;
      return o(B_KNEEL, LY, -1, P, { st: slung, reach: [far, near], held, led: youTalk, radioA: youTalk ? -0.3 : -0.15, paper: t > T.PAPER + 550, paperA: 0.1 });
    }
    if (t < T.KICK) {
      const up = ease(span(t, T.STAND, T.STAND + 500));
      const x = walkX(t, T.TODOOR, T.KICK - 150, B_KNEEL, 326);
      if (walking(t, T.TODOOR, T.KICK - 150)) return o(x, LY, -1, undefined, { walkD: B_KNEEL - x, face: 'cold', st: slung });
      return o(x, LY, -1, { ...mixPose(ST('kneel', 0), stand(br), up), face: 'cold' }, { st: slung });
    }
    if (t < T.INTO) {
      // The kick: the near boot out flat at the door, back over the planted foot.
      const k = t < T.KICK + 160 ? easeOut(span(t, T.KICK, T.KICK + 160)) : 1 - ease(span(t, T.KICK + 260, T.KICK + 600));
      const P = stand();
      const f0 = P.feet[0];
      const kick = { ...P, face: 'cold', lean: P.lean - 0.24 * k, hy: P.hy + 0.6 * k, feet: [{ x: mix(f0.x, 16, k), y: mix(f0.y, -11, k), ang: mix(f0.ang ?? 0, -0.6, k), st: k < 0.1 }, P.feet[1]] };
      return o(326, LY, -1, kick, { st: slung });
    }
    const x = walkX(t, T.INTO, T.INTO + 1000, 326, 296);
    return o(x, LY, -1, undefined, { walkD: 326 - x, face: 'cold', st: slung, fade: span(t, T.INTO + 300, T.INTO + 1100) });
  }

  // ---------- The Boss ----------
  function bossAt(t, clock, k) {
    // Sat still (no breathing bob), so his layer is painted once per face or turn of the head, not every frame.
    const P = { ...sitPose(), face: 'cold' };
    const reach = [[8, -11], [5, -19]];
    if (t < T.CARDHIT) {
      if (t > T.HEAR && t < T.NETHIT) P.face = 'menace';
      else if (t > T.NETHIT && t < T.KTIED + 300) P.face = 'alarm';
      // Ken's pistol at the back of his head: he doesn't turn round to it.
      else if (t > T.KTIED + 300 && t < T.FLICK - 200) (P.face = 'cold'), (P.tilt = -0.1);
      else if (t > T.FLICK - 200) P.face = 'alarm';
      else if (t > T.Y1 && t < T.B2) P.face = 'hurt';
      return { x: BX, y: LY, f: 1, P, reach };
    }
    // The card to his forehead (Nov 20, Adrian: they need him alive; down on the floor, not sat): his head snaps back and he goes over
    // flat on his back in the snow, a small bounce. Drawn turned about his hip (`hip`, `rot`): a quarter turn lies him down.
    const lie = (d) => {
      const P = { ...stand(0), face: 'ko', lean: -0.75 * d, tilt: 0.35 - 0.15 * d };
      P.feet = P.feet.map((f) => ({ ...f, x: f.x - 9 * d }));
      return P;
    };
    const limp = (d) => [lerpP([3, -15], [-23, -25], d), lerpP([5, -16], [-22, -28], d)];
    const jolt = bump(span(t, T.CARDHIT, T.CARDHIT + 220));
    const fall = easeIn(span(t, T.CARDHIT + 120, T.CARDHIT + 620));
    const bounce = 0.07 * bump(span(t, T.CARDHIT + 620, T.CARDHIT + 900));
    const s0 = sitPose();
    const seat = [BX, LY + s0.hy];
    if (!k?.grip) {
      const P = mixPose(s0, lie(0), fall);
      P.face = fall > 0.4 ? 'ko' : 'alarm';
      P.tilt = mix(-0.3 * jolt, 0.35, fall);
      const H = lerpP(seat, BOSS_LIE, fall);
      return { x: H[0], y: H[1] + 50, hip: H, rot: -(PI / 2) * fall + bounce, f: 1, P, reach: lerpP2(reach, limp(0), fall), out: true, lies: fall >= 1 };
    }
    // Nov 22 (Adrian): Ken has him by the collar, his head at Ken's hand, his back on the snow, and drags him head first into her door
    // after him; the snow ploughed up behind his shoulders.
    const D = lie(0);
    D.tilt = 0.5;
    const H = [mix(BOSS_LIE[0], k.grip[0] + 32, ease(span(t, T.LIFT, T.LIFT + 320))), BOSS_LIE[1] + (k.walkD != null ? 0.4 * Math.sin(t / 90) : 0)];
    const fade = clamp01((L_DOOR[0] + 20 - (H[0] - 32)) / 46);
    return { x: H[0], y: H[1] + 50, hip: H, rot: -PI / 2, f: 1, P: D, reach: limp(0), out: true, lies: fade <= 0, dragged: true, fade };
  }

  // ---------- Ken ----------
  const kenGrip = (a) => [WHEEL[0] + Math.sin(a) * KR, WHEEL[1] + Math.cos(a) * KR];
  // He comes onto the line moving, so the swing starts at speed and gathers more.
  const kenSwingA = (t) => {
    const u = span(t, T.KSW, T.KTHROW);
    return mix(K_SW0, 0.36, 0.8 * u + 0.2 * u * u);
  };
  // His pistol on a point (world), from x facing right.
  const kenAimAt = (x, p) => aimFrom(x, 1, [p[0], p[1] - LY]);
  function kenAt(t, clock) {
    if (t < T.KRUN) return null;
    const br = Math.sin(clock / 760) * 0.5;
    const skin = t > T.KTHROW;
    // The run: in from the left along the ledge and onto the platform, the line's end in his near fist, the slack sagging off it.
    const sagTo = (p) => Math.min(34, Math.max(0, (KR - Math.hypot(p[0] - WHEEL[0], p[1] - WHEEL[1])) * 0.3));
    if (t < T.KLEAP) {
      const x = mix(K_RUN0, K_EDGE, span(t, T.KRUN, T.KLEAP));
      const o = { x, y: kenFeetY(x), f: 1, walkD: x - K_RUN0, run: true, reach: [[-3, -18], [11, -30]], skin: false };
      const hand = toWorld(o, o.reach[1]);
      return { ...o, line: hand, sag: sagTo(hand) };
    }
    // The leap: off the platform's end out over the drop, turning in the air to face the landing, the line paying out until it bites.
    if (t < T.KSW) {
      const s = (t - T.KLEAP) / 1000;
      const u = span(t, T.KLEAP, T.KSW);
      const grip = [mix(K_EDGE, TAUT[0], u), -42 + LEAP_VY * s + (LEAP_G / 2) * s * s];
      const f = turnF(t, T.KLEAP + 120, 1, -1, 300);
      const sf = f < 0 ? -1 : 1;
      return { x: grip[0], y: grip[1] + 44, f, P: { ...airPose(mix(0.2, 0.6, u), 0.1), face: 'focus' }, rot: -K_SW0 * ease(u) * sf, pivot: -44, reach: [lerpP([-3, -18], [0, -44], ease(u)), lerpP([11, -30], [14, -26], u)], skin: false, line: grip, sag: sagTo(grip) };
    }
    if (t < T.KTHROW) {
      const a = kenSwingA(t);
      const [gx, gy] = kenGrip(a);
      return { x: gx, y: gy + 44, f: -1, P: { ...airPose(0.6, 0.1), face: 'focus' }, rot: a, pivot: -44, reach: [[0, -44], [14, -26]], netAgo: t >= T.KTHROW - 200 ? t - (T.KTHROW - 200) : undefined, skin: false, line: [gx, gy] };
    }
    // Nov 22 (Adrian): the net away, he lets go of the swing line and goes on over in a tucked front flip, the net's line still in his
    // fist, down behind the Boss.
    if (t < T.KLAND) {
      const a0 = kenSwingA(T.KTHROW);
      const [gx, gy] = kenGrip(a0);
      const u = span(t, T.KTHROW, T.KLAND);
      const cx = mix(gx, K_SPOT, u);
      const cy = mix(gy + 20, LY - 24, u) - 52 * Math.sin(PI * u);
      const tuck = Math.sin(PI * Math.min(1, u * 1.12));
      return { x: cx, y: cy + 24, f: -1, P: { ...airPose(u, tuck), face: 'focus' }, rot: mix(a0, TAU, ease(u)), pivot: -24, reach: [[2, -32], [10, -20]], skin };
    }
    // Down in a crouch, a hand to the snow; up, round to the pulley and one long haul that takes you up by the ankles.
    if (t < T.HEAVE) {
      const k = 1 - ease(span(t, T.KLAND + 80, T.HEAVE));
      return { x: K_SPOT, y: LY, f: -1, P: { ...mixPose(stand(br), ST('crouch', 0), 0.4 + 0.6 * k), face: 'focus' }, reach: [[6, -4 - 6 * (1 - k)], [10, -18]], skin, hold: 1 };
    }
    if (t < T.KWALK) {
      const u = span(t, T.HEAVE, T.KWALK);
      const f = turnF(t, T.HEAVE, -1, 1, 160);
      const pull = easeOut(span(u, 0.25, 0.8));
      const P = { ...mixPose(ST('crouch', 0), stand(br), ease(span(u, 0, 0.3))), face: 'focus' };
      P.lean = -0.32 * pull;
      return { x: K_SPOT - 3 * pull, y: LY, f, P, reach: [lerpP([14, -30], [5, -21], pull), lerpP([12, -28], [3, -19], pull)], skin, hold: 1 };
    }
    // The hitch round the cleat in the house's wall: a reach, two turns, pulled tight.
    if (t < T.KTIE) {
      const u = ease(span(t, T.KWALK, T.KTIE));
      const c = [TIE[0] - K_SPOT, TIE[1] - LY];
      return { x: K_SPOT, y: LY, f: 1, P: { ...stand(br), face: 'cold' }, reach: [lerpP([3, -19], [c[0] - 3, c[1] + 2], u), lerpP([5, -21], c, u)], skin, hold: 1 };
    }
    if (t < T.KTIED) {
      const a = (t - T.KTIE) / 110;
      const c = [TIE[0] - K_SPOT, TIE[1] - LY];
      return { x: K_SPOT, y: LY, f: 1, P: { ...stand(br), face: 'cold' }, reach: [[c[0] - 3 + Math.cos(a) * 2.2, c[1] + 2 + Math.sin(a) * 2.2], [c[0] + Math.cos(a + PI) * 2.4, c[1] + Math.sin(a + PI) * 2.4]], skin };
    }
    // The battle pistol out of its holster and onto the back of the Boss's head; after the card, a step back, kept on him lying there.
    const R0K = [[-1, -15], [4, -15]];
    const gunOn = (x, a, k, P) => ({ x, y: LY, f: 1, P, gun: PISTOL, aim: a, reach: aimReach(a, k, 0.55), skin });
    if (t < T.LIFT) {
      const draw = ease(span(t, T.KTIED, T.KTIED + 380));
      const back = ease(span(t, T.CARDHIT + 300, T.CARDHIT + 900));
      const x = mix(K_SPOT, K_BACK, back);
      const a = mix(kenAimAt(K_SPOT, [BX + 4, LY - 31]), kenAimAt(K_BACK, [BOSS_LIE[0] - 8, LY - 8]), ease(span(t, T.CARDHIT + 150, T.CARDHIT + 700)));
      // At the shot down low, still on him.
      const duck = t > T.DUCK ? ease(span(t, T.DUCK, T.DUCK + 280)) : 0;
      const P = { ...mixPose(stand(br), ST('crouch', 0), 0.55 * duck), face: t > T.EXCL ? 'alarm' : 'menace' };
      if (draw < 1) return { x, y: LY, f: 1, P, gun: PISTOL, aim: mix(1.3, a, draw), reach: aimReach(mix(1.3, a, draw), mix(0.15, 0.85, draw), 0.55 * draw), skin };
      return gunOn(x, a, 0.85, P);
    }
    // The run (Adrian: no delays): the gun away, down to the Boss's collar, round to her door and in first, dragging him after him.
    // `grip` is his fist on the collar (world); bossAt hangs the Boss off it. Once he's through, the Boss slides on in after him.
    if (t < T.LIFT + 320) {
      const k = ease(span(t, T.LIFT, T.LIFT + 320));
      const f = turnF(t, T.LIFT + 60, 1, -1, 200);
      const P = { ...mixPose(stand(br), ST('crouch', 0), 0.55), face: 'focus' };
      return { x: K_BACK, y: LY, f, P, reach: [lerpP(R0K[0], [-10, -12], k), R0K[1]], skin, grip: [K_BACK + 10, LY - 12] };
    }
    const L = toDoor(t, T.LIFT + 320, K_BACK, 70, L_DOOR);
    if (L.p < 1) {
      const P = L.p > 0 ? undefined : { ...panic(L.d, 'focus'), lean: 0.4 };
      return { x: L.x, y: LY, f: -1, P, walkD: L.p > 0 ? L.d : undefined, reach: [[-10, -12], [6, -18]], skin, fade: L.p, dir: L.dir, grip: [L.x + 10, LY - 12] };
    }
    return { x: L.x, y: LY, f: -1, fade: 1, dir: L.dir, grip: [mix(L.x + 10, L_DOOR[0] - 50, ease(span(t, L.e, L.e + 1200))), LY - 12] };
  }

  // ---------- Those who walk in: out of the far door, slow, in a line; at the shots, down and off to her new door ----------
  const inLeg = (t, key, stop, off = 0) => leg(t, T.WALK0 + IN_AT[key], DOOR[0] + off, stop, V_IN, settleIn);
  // William's throw (Nov 22, Adrian: Area 2's shield): down low on his call, a wind-up and an underhand throw that plants the puck right
  // of you, a beat to see it open, then the run; the last one into her door.
  function willAt(t, clock) {
    const br = Math.sin(clock / 700) * 0.5;
    if (t < T.WALK0 + IN_AT.will) return null;
    if (t < T.WRUN) {
      const L = inLeg(t, 'will', W_STOP);
      if (L.on) return { x: L.x, y: LY, f: -1, walkD: DOOR[0] - L.x, fade: pAt(L.x) };
      const duck = t > T.DUCK ? ease(span(t, T.DUCK, T.DUCK + 300)) : 0;
      const call = t > T.W1 ? ease(span(t, T.W1, T.W1 + 200)) * (1 - ease(span(t, T.SHIELD - 300, T.SHIELD - 150))) : 0;
      const wind = ease(span(t, T.SHIELD - 300, T.SHIELD - 40));
      const fling = easeOut(span(t, T.SHIELD - 40, T.SHIELD + 160));
      const settle = ease(span(t, T.SHIELD + 400, T.SHIELD + 800));
      let near = lerpP([4, -15], [14, -24], call);
      if (wind > 0) near = lerpP(near, [-8, -13], wind);
      if (fling > 0) near = lerpP(near, [15, -12], fling);
      if (settle > 0) near = lerpP(near, [4, -15], settle);
      // "And him?" (Nov 22 later, Adrian: his line, not Ken's): his eyes up to you.
      const up = t > T.K1 - 250 && t < T.E4 + 300 ? ease(span(t, T.K1 - 250, T.K1 + 150)) * (1 - ease(span(t, T.E4, T.E4 + 300))) : 0;
      const P = { ...mixPose(stand(br), ST('crouch', 0), 0.8 * duck), face: t > T.EXCL ? 'alarm' : 'cold', tilt: (t > T.NETHIT && t < T.EARR ? -0.25 : 0) - 0.3 * up, lean: 0.1 * fling * (1 - settle) };
      return { x: W_STOP, y: LY, f: -1, P, reach: [[-1, -15], near] };
    }
    // Nov 22 (Adrian): straight to her door, ducked, the last one there; at its edge he turns and looks back up at you, then in.
    if (t < T.WAT) {
      const L = leg(t, T.WRUN, W_STOP, W_TH, V_RUN + 10, setOff);
      return { x: L.x, y: LY, f: -1, P: panic(W_STOP - L.x) };
    }
    if (t < T.WGO) {
      const f = t < T.WGO - TURN_MS ? turnF(t, T.WAT, -1, 1) : turnF(t, T.WGO - TURN_MS, 1, -1);
      const look = ease(span(t, T.WAT + 150, T.WAT + 500)) * (1 - ease(span(t, T.WGO - 350, T.WGO - 100)));
      // Nov 22, later (Adrian): kept ducked under the shots the whole time, through her door too.
      const low = { ...mixPose(stand(br), ST('crouch', 0), 0.8), lean: 0.3 };
      const P = { ...mixPose(panic(W_STOP - W_TH), low, ease(span(t, T.WAT, T.WAT + 300))), face: 'cold', tilt: -0.3 * look };
      return { x: W_TH, y: LY, f, P };
    }
    const u = span(t, T.WGO, T.WGO + ENTER_MS);
    const x = mix(W_TH, L_DOOR[0] - 4, ease(u));
    return { x, y: LY, f: -1, P: panic(W_TH - x, 'cold'), fade: u, dir: -1 };
  }
  function gregAt(t, clock) {
    const sz = GREG_SIZE * 0.8;
    if (t < T.WALK0 + IN_AT.will) return null;
    if (t < T.RUN) {
      const L = inLeg(t, 'will', G_STOP, -12);
      if (L.on) return { x: L.x, y: LY, f: -1, frame: Math.floor(clock / 110) % 2, size: sz, fade: pAt(L.x) };
      // Up at the shot, barking across the gorge; before it sat by William, ears up at you swinging.
      if (t > T.EXCL) return { x: G_STOP, y: LY, f: 1, frame: 0, size: sz };
      return { x: G_STOP, y: LY, f: -1, frame: 2, size: sz };
    }
    const L = toDoor(t, T.RUN, G_STOP, 150, L_DOOR);
    return { x: L.x, y: LY, f: -1, frame: L.on ? Math.floor(clock / 70) % 2 : 2, size: sz, fade: L.p, dir: L.dir };
  }
  function duskAt(t, clock) {
    const br = Math.sin(clock / 820) * 0.5;
    if (t < T.WALK0 + IN_AT.dusk) return null;
    if (t < T.RUN + 120) {
      const L = inLeg(t, 'dusk', D_STOP);
      if (L.on) return { x: L.x, y: LY, f: -1, walkD: DOOR[0] - L.x, fade: pAt(L.x) };
      // "Get rid of him.": round to the soldier behind her and back. At the shot down low; her brush hand flung out at the snow behind
      // the Boss, and her door opens there.
      const f = t < T.D3 ? -1 : t < T.CSTEP + 300 ? turnF(t, T.D3 - 200, -1, 1) : turnF(t, T.CSTEP + 300, 1, -1);
      const duck = t > T.DUCK ? ease(span(t, T.DUCK, T.DUCK + 300)) : 0;
      const cast = t > T.PORTAL - 200 ? ease(span(t, T.PORTAL - 200, T.PORTAL + 100)) * (1 - ease(span(t, T.RUN - 100, T.RUN + 120))) : 0;
      const face = t > T.EXCL || (t > T.D1 && t < T.CSTEP) ? 'focus' : 'cold';
      return { x: D_STOP, y: LY, f, P: { ...mixPose(stand(br), ST('crouch', 0), 0.7 * duck), face, lean: 0.1 * cast }, reach: [[-1, -15], lerpP([4, -15], [16, -22], cast)] };
    }
    const L = toDoor(t, T.RUN + 120, D_STOP, V_RUN, L_DOOR);
    return { x: L.x, y: LY, f: -1, P: panic(L.d, 'focus'), fade: L.p, dir: L.dir };
  }
  function euanAt(t, clock) {
    if (t < T.WALK0) return null;
    const br = Math.sin(clock / 900) * 0.6;
    const R = [[-1, -14.5], [3.5, -13.5]];
    if (t < T.FLICK - 350) {
      const L = inLeg(t, 'euan', E_BOSS);
      if (L.on) return { x: L.x, y: LY, f: -1, walkD: DOOR[0] - L.x, fade: pAt(L.x) };
      return { x: E_BOSS, y: LY, f: -1, P: { ...stand(br), face: 'calm' }, reach: R };
    }
    if (t < T.ETURN) {
      // The flick, then his hand back down while the Boss goes out.
      const cock = ease(span(t, T.FLICK - 350, T.FLICK));
      const fl = easeOut(span(t, T.FLICK, T.FLICK + 140));
      const back = ease(span(t, T.CARDHIT + 500, T.CARDHIT + 1100));
      const near = lerpP(lerpP(lerpP(R[1], [5, -40], cock), [19, -29], fl), R[1], back);
      return { x: E_BOSS, y: LY, f: -1, P: { ...stand(br), face: 'calm' }, reach: [R[0], near] };
    }
    // His turns (Nov 20, Adrian: the old one flipped in one frame and read as a teleport): on the spot, the body narrowing through it, a
    // give in the knees at its middle; he only steps off once he's round, and his walks ease in and out.
    const turned = (f, at, face = 'calm', tilt = 0) => {
      const P = { ...mixPose(stand(br), ST('crouch', 0), 0.14 * bump(span(t, at, at + TURN_MS))), face, tilt };
      return { y: LY, f, P, reach: R };
    };
    const soft = (u) => u * 0.6 + 0.4 * ease(u);
    if (t < T.EBACK + 700) {
      const x = walkX(t, T.ETURN + 320, T.EFACE - 300, E_BOSS, E_YOU, soft);
      if (walking(t, T.ETURN + 320, T.EFACE - 300)) return { x, y: LY, f: 1, walkD: x - E_BOSS };
      if (t < T.EFACE - 300) return { x: E_BOSS, ...turned(turnF(t, T.ETURN, -1, 1), T.ETURN) };
      // On his feet under you, his face up at yours (Nov 20, Adrian: no floating; the shot turns over instead).
      const look = ease(span(t, T.EFACE - 300, T.EFACE + 400)) * (1 - ease(span(t, T.EBACK, T.EBACK + 500)));
      return { x: E_YOU, ...turned(turnF(t, T.EBACK + 420, 1, -1), T.EBACK + 420, 'calm', -0.34 * look) };
    }
    if (t < T.EOUT) {
      const x = walkX(t, T.EBACK + 700, T.EBACK + 2000, E_YOU, E_WAIT, soft);
      if (walking(t, T.EBACK + 700, T.EBACK + 2000)) return { x, y: LY, f: -1, walkD: E_YOU - x };
      // Nov 22 (Adrian): at the shot he panics like the rest: the "!", a jolt, down low on William's call; round to her door and run.
      const jolt = t > T.EXCL ? bump(span(t, T.EXCL, T.EXCL + 350)) : 0;
      const duck = t > T.DUCK ? ease(span(t, T.DUCK, T.DUCK + 300)) : 0;
      const f = t < T.EOUT - TURN_MS ? turnF(t, T.EBACK + 2050, -1, 1) : turnF(t, T.EOUT - TURN_MS, 1, -1);
      const P = { ...mixPose(stand(br), ST('crouch', 0), Math.min(1, 0.7 * duck + 0.25 * jolt)), face: t > T.EXCL ? 'alarm' : 'calm' };
      return { x: E_WAIT, y: LY, f, P, reach: R };
    }
    const L = toDoor(t, T.EOUT, E_WAIT, V_RUN, L_DOOR);
    return { x: L.x, y: LY, f: -1, P: panic(L.d), reach: R, fade: L.p, dir: L.dir };
  }

  // ---------- Parcademy's two soldiers (Nov 22) ----------
  // Dropped where he stands by a round (Nov 22 later, Adrian: no throwing, they just fall): the jolt, a half step with it, the knees go,
  // and he topples over from the boots like a felled tree, gathering speed, onto the snow: fwd +1 onto his face (hit in the back), -1
  // onto his back (hit in the chest). A small bounce, then still. Drawn turned about his middle (pivot -24): the middle swings down
  // round the boots, ending 7 over the snow; x0 his feet, x1 his middle lying there (head toward f * fwd).
  const fall = (t, t0, x0, x1, fwd, f) => {
    const hd = f * fwd;
    const jolt = ease(span(t, t0, t0 + 160));
    const knees = ease(span(t, t0 + 90, t0 + 420));
    const u = span(t, t0 + 260, t0 + FLY_MS);
    const th = (PI / 2) * u * u;
    const land = span(t, t0 + FLY_MS, t0 + FLY_MS + 300);
    const feet = x0 + hd * 4 * jolt;
    const cx = mix(feet + hd * 24 * Math.sin(th), x1, ease(land));
    const cy = LY - 7 - 17 * Math.cos(th) - 2.2 * bump(land);
    const P = { ...mixPose(stand(0), ST('crouch', 0), 0.45 * knees * (1 - u)), lean: 0.28 * fwd * jolt * (1 - u), face: t > t0 + 80 ? 'ko' : 'alarm', tilt: 0.25 * fwd * jolt };
    const lying = [[-7, -27], [11, -29]];
    const brace = fwd > 0 ? [[6, -24], [13, -22]] : [[-8, -34], [5, -37]];
    const reach = lerpP2(lerpP2([[-1, -15], [4, -15]], brace, jolt), lying, ease(land));
    return { x: cx, y: cy + 24, f, P, rot: fwd * (th - 0.05 * bump(land)), pivot: -24, reach, down: land >= 1 };
  };
  // Their battle pistols: aimReach is in the Sniper's units, soldierBody takes world points (it divides by his BUFF).
  const sReach = (a, k, two = 0.55) => aimReach(a, k, two).map(([x, y]) => [x * SB, y * SB]);
  // The first: out last but one, stood at the back; told to get rid of you, he walks in under you and his pistol comes up onto your face.
  function s1At(t, clock) {
    if (t < T.WALK0 + IN_AT.s1) return null;
    const br = Math.sin(clock / 740) * 0.5;
    const R = [[-1, -15], [4, -15]];
    if (t < T.CSTEP) {
      const L = inLeg(t, 's1', S1_STOP);
      if (L.on) return { x: L.x, y: LY, f: -1, walkD: DOOR[0] - L.x, fade: pAt(L.x) };
      // "With pleasure.": a nod.
      const nod = t > T.S1L ? bump(span(t, T.S1L, T.S1L + 500)) : 0;
      return { x: S1_STOP, y: LY, f: -1, P: { ...stand(br), face: t > T.D3 ? 'menace' : 'cold', tilt: (t > T.NETHIT && t < T.EARR ? -0.2 : 0) + 0.2 * nod }, reach: R };
    }
    const wEnd = T.CSTEP + ((S1_STOP - S1_AIM) / V_S1) * 1000;
    if (t < wEnd) {
      const x = walkX(t, T.CSTEP, wEnd, S1_STOP, S1_AIM);
      return { x, y: LY, f: -1, walkD: S1_STOP - x };
    }
    if (t < T.HIT) {
      const head = S.you ? toWorld(S.you, [1, -44]) : [PV[0], LY - 86];
      const sh = [S1_AIM - 1.75 * SB, LY - 28.5 * SB];
      const at = Math.atan2(head[1] - sh[1], Math.max(6, sh[0] - head[0]));
      const up = ease(span(t, T.CDRAW, T.CDRAW + 450));
      const a = mix(1.3, at, up);
      if (t < T.CDRAW) return { x: S1_AIM, y: LY, f: -1, P: { ...stand(br), face: 'menace', tilt: -0.3 }, reach: R };
      return { x: S1_AIM, y: LY, f: -1, P: { ...stand(br), face: 'menace', tilt: -0.3 * up }, gun: PISTOL, aim: a, reach: sReach(a, mix(0.2, 0.9, up)) };
    }
    return fall(t, T.HIT, S1_AIM, S1_LAND, 1, -1);
  }
  // The second: out last, walks on to his spot, then turns to the door they came from and kneels there with his gun on it. At the first
  // shot he's up off his knee, his gun swinging up at the gorge for the shooter; a second later he's thrown back too.
  function s2At(t, clock) {
    if (t < T.WALK0 + IN_AT.s2) return null;
    const br = Math.sin(clock / 700) * 0.5;
    const L = inLeg(t, 's2', S2_STOP);
    if (L.on) return { x: L.x, y: LY, f: -1, walkD: DOOR[0] - L.x, fade: pAt(L.x) };
    if (t >= T.HIT2) return fall(t, T.HIT2, S2_STOP, S2_LAND, -1, 1);
    const turn = L.end + 400;
    const f = turnF(t, turn, -1, 1);
    const kn = ease(span(t, turn + 300, turn + 800));
    const rise = t > T.HIT ? ease(span(t, T.HIT + 120, T.HIT + 500)) : 0;
    const P = { ...mixPose(stand(br), ST('kneel', 0), kn * (1 - 0.6 * rise)), face: t > T.HIT ? 'alarm' : 'cold', tilt: -0.3 * rise };
    if (kn <= 0) return { x: S2_STOP, y: LY, f, P, reach: [[-1, -15], [4, -15]] };
    const sweep = t > T.S2L ? Math.sin((t - T.S2L) / 260) * 0.12 : 0;
    const a = mix(mix(1.2, 0.04, kn), -0.55 + sweep, rise);
    return { x: S2_STOP, y: LY, f, P, gun: PISTOL, aim: a, reach: sReach(a, mix(0.2, 0.9, kn)) };
  }

  // ---------- Drawing bodies ----------
  // Every one on a layer of his own with the landing's light multiplied over it (the War Room's way), then a rim of light.
  function body(h, k, o, clock) {
    h.save();
    h.translate(o.x, o.y);
    if (o.rot) {
      const p = o.pivot ?? -24;
      h.translate(0, p);
      // By the facing's side only: a turning body (f between -1 and 1) keeps its tilt.
      h.rotate(o.rot * ((o.f ?? 1) < 0 ? -1 : 1));
      h.translate(0, -p);
    }
    h.scale(o.f ?? 1, 1);
    const bo = { t: clock, pose: o.P, walkD: o.walkD ?? null, run: o.run, netAgo: o.netAgo, skin: o.skin, aim: o.aim ?? null };
    if (o.P === undefined && o.walkD == null) bo.pose = stand();
    const gun = o.gun ?? null;
    const draw = gun != null ? drawGun : null;
    if (k === 'ken') kenBody(h, bo, 0, 0, false, PARCADEMY, o.reach ?? null, gun, draw);
    // Greg walks beside him here, so not the one tucked at his side too (`skin`, Adrian, Nov 20).
    else if (k === 'will') williamBody(h, { ...bo, skin: true }, 0, 0, false, PARCADEMY, o.reach ?? null, null, null);
    else if (k === 'dusk') duskBody(h, bo, 0, 0, false, PARCADEMY, o.reach ?? null, null, null);
    else if (k === 'euan') euanBody(h, bo, 0, 0, false, PARCADEMY, o.reach ?? null, null, null);
    else if (k === 's1' || k === 's2') soldierBody(h, { ...bo, v: k === 's1' ? 0 : 2 }, 0, 0, false, PARCADEMY, o.reach ?? null, gun, draw);
    h.restore();
  }
  const R0 = () => Math.max(1.6, Math.min(PHONE ? 2.6 : 4, S.K.B.a * (S.camNow?.z ?? 2)));
  // Prepare a body's layer: the light map, then the sun's rim from the right and the fire's from the brazier's side.
  const up = (F, o, box, draw) => {
    const R = R0();
    prepFig(F, box, R, draw, landingOver);
    // Near the brazier its fire's rim on the side facing it; anywhere else the low sun's from the right.
    // Each side's glow fades in and out on its own (~0.7 s), so walking past the fire it moves across you slowly; fainter (Adrian, Nov 20).
    const d = o.x - LD.BRAZIER;
    const near = Math.abs((o.y ?? LY) - LY) < 40 ? 1 - Math.min(1, Math.abs(d) / 130) : 0;
    const fire = near > 0.25 ? near : 0;
    const want = { l: d > 0 ? fire : 0, r: d > 0 ? 0 : fire, sun: fire ? 0 : 1 };
    const dt = F.rimT == null ? 1e9 : Math.max(0, S.clock - F.rimT);
    F.rimT = S.clock;
    const k = 1 - Math.exp(-dt / 700);
    F.rim = F.rim ?? want;
    for (const s of ['l', 'r', 'sun']) F.rim[s] += (want[s] - F.rim[s]) * k;
    rimLight(F, R, -1, -0.2, '255,150,70', 0.17 * F.rim.l);
    rimLight(F, R, 1, -0.2, '255,150,70', 0.17 * F.rim.r);
    rimLight(F, R, 1, -0.45, '255,186,150', 0.15 * F.rim.sun);
  };
  const put = (g, F, a = 1) => {
    if (a <= 0) return;
    g.globalAlpha = a;
    putFig(g, F);
    g.globalAlpha = 1;
  };

  // ---------- Camera ----------
  // [key, target, tau, hand, cut]. Talk is cut to locked shots (hand 0, nothing drifting); moves only on action, and slow.
  const TWO = { x: (BX + AX) / 2 + 2, y: LY - 34, z: 2.1 };
  function shot(t, y, k) {
    if (gate === 'on') return ['play', { x: Math.max(330, Math.min(760, me.x - 16 + me.f * 24)), y: LY - 34, z: 2.5 }, 500, 0, false];
    if (t < T.STEPS + 1700) return ['open', STANDOFF_END, 900, 0.25, false];
    if (t < T.KNEEL) return ['walk', { x: AX - 34, y: LY - 34, z: 2.5 }, 1200, 0.2, false];
    if (t < T.PLAQUE + 400) return ['kneel', { x: AX - 16, y: LY - 14, z: 3.7, roll: 0.01 }, 500, 0.15, false];
    if (t < T.AIM) return ['bolt', { x: AX - 6, y: LY - 34, z: 3.1 }, 700, 0.12, false];
    if (t < T.HEAR) {
      // Talk (Adrian, Nov 20: no swing on every line): in on you for the first line, then a held two-shot; a slow push in on him from "Every one of
      // them" (Nov 22, his pick: no tilt).
      if (t < T.Y1 - 120) return ['two', TWO, 700, 0, false];
      if (t < T.B1 - 120) return ['you', { x: AX - 8, y: LY - 38, z: 3.3 }, 0, 0, true];
      if (t < T.B3 - 120) return ['two', TWO, 0, 0, true];
      if (t < T.B3B - 120) return ['two', TWO, 0, 0, true];
      return ['push', { x: BX + 14, y: LY - 30, z: 2.9 }, 3200, 0, true];
    }
    if (t < T.REVEAL) return ['hear', { x: AX + 4, y: LY - 40, z: 3.7 }, 0, 0, true];
    // The far end: her door in the mist and the three already walking; a slow push in.
    if (t < T.TURN) return ['reveal', { x: 868, y: LY - 46, z: mix(1.9, 2.15, ease(span(t, T.REVEAL, T.TURN))) }, 700, 0.03, true];
    // You far off at the left, the laser all the way across the landing to him.
    if (t < T.CREAK) return ['aim', { x: 604, y: LY - 50, z: 1.42 }, 0, 0.03, true];
    // Up on the platform: he runs in from the left under the wheel to its end; then after him off it.
    if (t < T.KLEAP + 60) return ['wheel', { x: WHEEL[0] + 30, y: WHEEL[1] + 40, z: 2.5 }, 0, 0.1, true];
    if (t < T.KTHROW + 100 && k) return ['ksw', { x: k.x + 20, y: k.y - 30, z: 2.0 }, 260, 0.3, false];
    if (t < T.NETHIT + 350) return ['net', { x: 448, y: LY - 34, z: 2.3 }, 160, 0.35, false];
    // Nov 22: after him over in his flip, down behind the Boss; then the haul.
    if (t < T.HEAVE) return ['kflip', { x: (K_SPOT + YX) / 2 + 10, y: LY - 44, z: 2.25 }, 260, 0.3, false];
    // The shot turns over with you (Adrian's call): roll half a turn as you go up.
    if (t < T.KTIED - 300) {
      const head = y ? toWorld(y, [1, -44]) : [YX, LY - 40];
      return ['up', { x: head[0] - 30, y: head[1] - 30, z: 2.4, roll: PI }, 420, 0.3, false];
    }
    // Wide and still: you hung over the landing, them walking in under you.
    if (t < T.EE1 - 150) return ['under', { x: 452, y: LY - 64, z: 1.9 }, 0, 0.04, true];
    if (t < T.FLICK) return ['ee1', { x: (BX + E_BOSS) / 2 + 6, y: LY - 36, z: 3.0 }, 0, 0, true];
    if (t < T.CARDHIT + 120) {
      const c = flickCard(t);
      return ['card', { x: c[0] - 6, y: c[1] - 2, z: 4.4 }, 60, 0.1, false];
    }
    if (t < T.ETURN) return ['ko', { x: BX - 8, y: LY - 22, z: 3.3 }, 500, 0, false];
    if (t < T.EFACE) return ['toyou', { x: 444, y: LY - 62, z: 2.3 }, 0, 0.04, true];
    // Face to face, the shot turned over with you, locked (no following your swing); wide enough for his head on the snow and yours over
    // it (Adrian, Nov 20: him on his feet, both heads seen).
    if (t < T.EBACK + 300) return ['face', { x: (E_YOU + PV[0]) / 2 - 1, y: 166, z: 2.9, roll: PI }, 0, 0, true];
    // The order (Nov 22): held framings on each speaker, slow moves between; the first soldier walks in under you; down his arm to you.
    if (t < T.D1 - 120) return ['group', { x: 474, y: LY - 62, z: 2.0 }, 0, 0.03, true];
    if (t < T.K1 - 120) return ['calli', { x: D_STOP - 6, y: LY - 42, z: 3.4 }, 0, 0, true];
    if (t < T.E4 - 120) return ['willq', { x: W_STOP - 20, y: LY - 40, z: 3.2 }, 0, 0, true];
    if (t < T.D3 - 120) return ['euanq', { x: E_WAIT + 8, y: LY - 42, z: 3.4 }, 0, 0, true];
    if (t < T.CSTEP) return ['order', { x: (D_STOP + S1_STOP) / 2 + 4, y: LY - 44, z: 3.0 }, 0, 0, true];
    if (t < T.CDRAW) return ['swalk', { x: (PV[0] + S1_STOP) / 2, y: LY - 72, z: 2.4 }, 0, 0.03, true];
    if (t < T.GLINT) return ['saim', { x: S1_AIM - 30, y: LY - 62, z: 2.9 }, 0, 0, true];
    // Across the gorge to the far station, its glint and flash; then riding the round in to his back.
    if (t < T.PSHOT) return ['station', STATION, 0, 0, true];
    // Nov 22 (Adrian: too fast): not ridden any more; a slow pan off the station to the soldier, the round crossing the frame to him.
    if (t < T.HIT) return ['round', { x: HIT_AT[0] + 70, y: HIT_AT[1] - 18, z: 2.7 }, 900, 0.08, false];
    // After him through the air to the Illusionist's feet; then wide on all of them for the "!", the second round, the call, her door and
    // the scramble (a little handheld here only); then over to her door for the last ones in.
    if (t < T.EXCL + 250) {
      const s1 = S.s1;
      return ['thrown', { x: (s1 ? s1.x : S1_LAND) - 8, y: LY - 46, z: 2.7 }, 260, 0.2, false];
    }
    if (t < T.WRUN + 900) return ['panic', { x: 500, y: LY - 62, z: 1.92 }, 0, 0.12, true];
    if (t < T.LCLOSE + 500) return ['out', { x: 392, y: LY - 56, z: 2.3 }, 0, 0.06, true];
    // Quiet: you, hung there; the curl and your shot at the line.
    if (t < T.CURL) return ['hang', { x: PV[0] - 10, y: 158, z: 2.5 }, 0, 0.05, true];
    if (t < T.LANDED) {
      const head = y ? toWorld(y, [1, -44]) : [YX, LY - 40];
      return ['drop', { x: head[0] + 10, y: mix(LY - 74, LY - 34, span(t, T.DROP, T.LANDED)), z: 2.6 }, 300, 0.3, false];
    }
    if (t < T.DARK) return ['landed', { x: 456, y: LY - 34, z: 2.6 }, 800, 0.1, false];
    // The station again: its window goes dark.
    if (t < T.WALKR) return ['station2', STATION, 0, 0, true];
    if (t < T.KNEELR) return ['landed2', { x: 456, y: LY - 34, z: 2.6 }, 0, 0.1, true];
    if (t < T.SLUNG) return ['rifle', { x: R_KNEEL - 6, y: LY - 22, z: 3.6 }, 0, 0, true];
    if (t < endOf('H1') + 700) return ['snowradio', { x: BX + 8, y: LY - 8, z: 4.6 }, 0, 0, true];
    if (t < T.KNEELB + 300) return ['walkb', { x: 404, y: LY - 34, z: 2.5 }, 0, 0.06, true];
    if (t < T.Y5 - 120) return ['kneelb', { x: B_KNEEL - 4, y: LY - 26, z: 3.3 }, 0, 0, true];
    if (t < T.H4 - 120) return ['report', { x: B_KNEEL - 4, y: LY - 28, z: 4.0 }, 0, 0, true];
    if (t < T.STAND) return ['orders', { x: B_KNEEL - 4, y: LY - 26, z: 3.2 }, 0, 0, true];
    if (t < T.KICK) return ['todoor', { x: 336, y: LY - 34, z: 2.6 }, 800, 0.1, false];
    return ['in', { x: 322, y: LY - 34, z: mix(2.6, 2.9, span(t, T.KICK, T.END)) }, 900, 0.15, false];
  }
  // The flicked card: from his hand to the Boss's forehead, spinning; it glances off into the snow.
  const FROM = [E_BOSS - 19, LY - 29];
  const AT = [BX + 7, LY - 33];
  const flickCard = (t) => lerpP(FROM, AT, clamp01((t - T.FLICK - 120) / (T.CARDHIT - T.FLICK - 120)));
  const glance = (t) => {
    const s = Math.min((t - T.CARDHIT) / 1000, 0.62);
    return [AT[0] + 34 * s, Math.min(LY - 0.8, AT[1] - 40 * s + 160 * s * s), s < 0.62 ? s * 30 : 0];
  };
  // The far station's rounds (Nov 22, Adrian: the trail must come from the sniper): each flies from where the station's window shows in
  // the frame right now (it moves with the far layer's parallax) to its mark; its wake hangs a moment after. p: fired, h: lands.
  const SHOTS = () => [
    { p: T.PSHOT, h: T.HIT, to: HIT_AT },
    { p: T.PSHOT2, h: T.HIT2, to: HIT2_AT },
    { p: T.HIT3 - 160, h: T.HIT3, to: HIT3_AT },
  ];
  // The far layer's transform (cablehouse.js drawCableFar's, with its slide S.farX), and its window as a world point under the camera.
  const farSet = (g, cam) => {
    const B = S.K.B;
    const zf = 0.62 + 0.11 * cam.z;
    const cx = cam.x + (S.farX ?? 0);
    g.setTransform(B.a * zf, 0, 0, B.a * zf, B.e + B.a * (DW / 2 - cx * 0.16 * zf), B.f + B.a * (DH / 2 - cam.y * 0.16 * zf));
  };
  const winWorld = (cam) => {
    const zf = 0.62 + 0.11 * cam.z;
    const cx = cam.x + (S.farX ?? 0);
    return [cam.x + (zf * (WIN[0] - 0.16 * cx)) / cam.z, cam.y + (zf * (WIN[1] - 0.16 * cam.y)) / cam.z];
  };
  // A glint: a point of light with a thin cross.
  const glintStar = (g, x, y, a) => {
    light(g, '255,250,235', x, y, 2 + 5 * a, Math.min(1, a));
    line(g, `rgba(255,250,235,${Math.min(1, a).toFixed(3)})`, 0.5, [[x - 10 * a, y], [x + 10 * a, y]]);
    line(g, `rgba(255,250,235,${(0.7 * Math.min(1, a)).toFixed(3)})`, 0.4, [[x, y - 5 * a], [x, y + 5 * a]]);
  };
  // The rounds (Nov 22, Adrian, second go: the trail didn't come from the house). The station is far back in depth, so each round comes
  // OUT of it: its path starts at the window where it shows on screen right now (it slides with the far layer's parallax), and it creeps
  // away from it then rushes at the mark (u², the way something coming at you out of the distance grows). No tracer glow: a small bright
  // slug, and behind it the trace (the shock's wake in cold air) tapering to nothing back toward the house: faint and hair-thin there,
  // fuller near the slug. Drawn behind the bodies and under the mist. After it lands the trace fades where it is.
  const TRACE_MS = 900;
  const TRACE_N = 14;
  function drawRounds(g, t, cam) {
    const from = winWorld(cam);
    for (const s of SHOTS()) {
      if (t < s.p || t > s.h + TRACE_MS) continue;
      const u = clamp01(span(t, s.p, s.h));
      const reach = u * u;
      const fade = 1 - clamp01(Math.max(0, t - s.h) / TRACE_MS);
      const at = (v) => {
        const p = lerpP(from, s.to, v);
        // A faint waver near the slug only (Adrian: nearly straight).
        return [p[0], p[1] + Math.sin(v * 24 + t / 90) * 0.12 * (v / Math.max(reach, 0.01))];
      };
      g.lineCap = 'round';
      for (let k = 0; k < TRACE_N; k++) {
        const v0 = (reach * k) / TRACE_N;
        const v1 = (reach * (k + 1)) / TRACE_N;
        const d = (k + 1) / TRACE_N;
        const a = at(v0);
        const b = at(v1);
        line(g, `rgba(232,238,250,${(0.32 * d * d * fade).toFixed(3)})`, 0.15 + 1.1 * d, [a, b]);
      }
      if (u < 1) {
        const head = lerpP(from, s.to, reach);
        oval(g, 'rgba(255,246,224,.95)', head[0], head[1], 0.5 + 0.5 * reach, 0.35 + 0.3 * reach);
        light(g, '255,236,200', head[0], head[1], 1 + 2 * reach, 0.45);
      }
    }
  }
  // On the far layer: a glint in the window before each round, its flash as it fires; at DARK its light goes out.
  function drawFarFx(g, t, cam) {
    if (t < T.GLINT) return;
    farSet(g, cam);
    for (const [at, ms, k] of [[T.PSHOT - 520, 600, 1], [T.PSHOT2 - 460, 420, 0.7], [T.HIT3 - 640, 360, 0.6]]) {
      if (t > at && t < at + ms) glintStar(g, WIN[0], WIN[1], k * bump(span(t, at, at + ms)));
    }
    // The muzzle flash in the window, big enough to catch in a wide shot (Nov 22, Adrian: see it on every round), and its glow after.
    for (const s of SHOTS()) {
      const fl = t > s.p && t < s.p + 260 ? 1 - (t - s.p) / 260 : 0;
      if (fl > 0) {
        light(g, '255,226,170', WIN[0], WIN[1], 30, fl);
        light(g, '255,246,220', WIN[0], WIN[1], 9, Math.min(1, fl * 1.5));
        glintStar(g, WIN[0], WIN[1], 1.8 * fl);
      }
      const after = t > s.p + 100 && t < s.p + 1100 ? 1 - (t - s.p - 100) / 1000 : 0;
      if (after > 0) glow(g, '255,200,140', WIN[0], WIN[1], 16, 0.35 * after, 10);
    }
    if (t > T.DARK + 1500) {
      const k = ease(span(t, T.DARK + 1500, T.DARK + 1900));
      glow(g, '14,18,32', WIN[0], WIN[1], 34, 0.35 * k);
      g.fillStyle = `rgba(24,29,46,${k.toFixed(3)})`;
      g.fillRect(WIN[0] - 3.9, WIN[1] - 4.4, 7.8, 8.8);
    }
  }
  // "!" over a head: pops in big, settles, rises a little, fades.
  const bang = (g, x, y, u) => {
    if (u <= 0 || u >= 1) return;
    const a = Math.min(1, u / 0.06, (1 - u) / 0.25);
    const s = 1 + 0.5 * Math.max(0, 1 - u / 0.12);
    g.save();
    g.translate(x, y - 6 * u);
    g.scale(s, s);
    g.globalAlpha = a;
    g.font = 'italic 900 15px Sora, system-ui, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.strokeStyle = '#050505';
    g.strokeText('!', 0, 0);
    g.fillStyle = '#f2e6c4';
    g.fillText('!', 0, 0);
    g.restore();
    g.globalAlpha = 1;
  };

  // ---------- William's shield (Area 2's, climb.js `drawShield`, ported facing the gorge; Nov 22, Adrian) ----------
  // The puck tumbles from his hand to SH_X, skids, three claws bite the snow, the shell opens on its gold core, the mast goes up in four,
  // the ribs swing up off the snow into the lens's line, the rim is drawn and the lens fills with its hex cells; a pulse when it's whole.
  // The third round rings off it (HIT3). It folds back down at DARK and the puck lies there.
  // Nov 22 later (Adrian: it didn't look like it was on the floor): stood on the snow's own line there, a little sunk into it.
  const SH_Z = landTop(SH_X) + 0.8;
  const lensX = (y) => SH_X + 15 * Math.sin(PI * clamp01((SH_Z - y) / SH_H));
  const HIT3_AT = [SH_X + 15 * Math.sin(PI * (40 / SH_H)) + 1, SH_Z - 40];
  const PUCK_A = [W_STOP - 15, LY - 21];
  const PUCK_MS = 560;
  const backOut = (u) => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2;
  const addGlow = (g, rgb, x, y, r, a, ry = r) => {
    g.globalCompositeOperation = 'lighter';
    glow(g, rgb, x, y, r, a, ry);
    g.globalCompositeOperation = 'source-over';
  };
  function puckAt(t) {
    const u = span(t, T.SHIELD, T.SHIELD + PUCK_MS);
    if (u < 0.84) {
      const v = u / 0.84;
      return { x: mix(PUCK_A[0], SH_X + 16, v), y: mix(PUCK_A[1], SH_Z - 2.6, v) - Math.sin(v * PI) * 26, flip: v * TAU * 2 };
    }
    const v = (u - 0.84) / 0.16;
    return { x: mix(SH_X + 16, SH_X, easeOut(v)), y: SH_Z - 2.6 - Math.sin(v * PI) * 3 * (1 - v), flip: 0 };
  }
  function drawPuck(g, x, y, flip, lights, shell, core, clock) {
    const c = Math.cos(flip);
    const th = 1.6;
    g.save();
    g.translate(x, y);
    ink(g, '#6a5230', () => g.ellipse(0, th / 2, 7.4, Math.max(0.6, Math.abs(c) * 2.8) + th * Math.abs(Math.sin(flip)), 0, 0, TAU), 0.9);
    ink(g, '#b08a4a', () => g.ellipse(0, 0, 7.4, Math.max(0.5, Math.abs(c) * 2.8), 0, 0, TAU), 0.8);
    g.fillStyle = '#3a2a16';
    g.fillRect(-6.4, -0.3, 12.8, 0.6);
    for (const dx of [-5, -2.5, 2.5, 5]) oval(g, '#e8c878', dx, -Math.abs(c) * 1.2, 0.35, 0.3);
    for (let k = 0; k < 3; k++) {
      const on = lights > k / 3 + 0.05;
      const lx = -4 + k * 4;
      oval(g, on ? '#fff0c0' : '#4a3a20', lx, 1.2, 0.8, 0.5);
      if (on) addGlow(g, '255,226,150', lx, 1.2, 4, 0.6 + 0.3 * Math.sin(clock / 90 + k));
    }
    if (shell > 0) {
      addGlow(g, '255,214,140', 0, -2, 6 + core * 10, 0.5 + 0.5 * core);
      oval(g, '#fff4d0', 0, -1.6, 1.6 + core, 1.1 + core * 0.6);
      for (const d of [-1, 1]) {
        g.save();
        g.translate(d * 6.6, -0.6);
        g.rotate(-d * shell * 1.9);
        ink(g, '#b08a4a', () => g.ellipse(-d * 3.4, 0, 3.4, 1.4, 0, PI, TAU), 0.7);
        g.restore();
      }
    }
    g.restore();
  }
  function drawShield(g, t, clock) {
    if (t < T.SHIELD) return;
    const Z = SH_Z;
    const tl = t - (T.SHIELD + PUCK_MS);
    const fold = ease(span(t, T.DARK, T.DARK + 420));
    if (tl < 0) {
      const p = puckAt(t);
      landShade(g, p.x, 9, Math.max(0, Z - 2.6 - p.y));
      for (let k = 1; k <= 4; k++) {
        const q = puckAt(t - k * 40);
        glow(g, '255,226,160', q.x, q.y, 3, 0.12 * (1 - k / 5));
      }
      drawPuck(g, p.x, p.y, p.flip, 0, 0, 0, clock);
      return;
    }
    if (tl < 500) for (let k = 0; k < 5; k++) glow(g, '220,226,240', SH_X + 10 + k * 4 - tl * 0.01, Z - 2 - tl * 0.008 * (k % 3), 4 + tl * 0.012, 0.3 * (1 - tl / 500));
    // Its weight on the snow: the contact shadow (longer once the lens is up), and the skid it cut coming in from the right.
    landShade(g, SH_X + 4, 10 + 8 * clamp01((tl - 700) / 600) * (1 - fold));
    line(g, 'rgba(40,44,72,.28)', 1.6, [[SH_X + 6, Z - 0.4], [SH_X + 18, Z - 0.2]]);
    line(g, 'rgba(232,238,250,.4)', 0.5, [[SH_X + 6, Z - 1.6], [SH_X + 18, Z - 1.4]]);
    const lights = clamp01((tl - 80) / 180) * (1 - fold);
    const claws = ease(span(tl, 220, 340)) * (1 - fold);
    const shell = ease(span(tl, 360, 640)) * (1 - fold);
    const core = 0.5 + 0.5 * Math.sin(clock / 120);
    for (const d of [-1, 0, 1]) {
      if (!claws) break;
      const tip = [SH_X + d * (6 + claws * 5), Z + 0.2];
      line(g, INK, 2, [[SH_X + d * 4, Z - 1.6], [SH_X + d * (5 + claws * 3), Z - 1.6], tip]);
      line(g, '#8a6a3a', 1, [[SH_X + d * 4, Z - 1.6], [SH_X + d * (5 + claws * 3), Z - 1.6], tip]);
      if (tl > 340 && tl < 460) addGlow(g, '255,220,150', tip[0], tip[1], 5, 1 - (tl - 340) / 120);
    }
    // The mast: four sections, each sliding up with a little overshoot and locking with a flash.
    const SEG = SH_H / 4;
    let top = Z - 3;
    for (let k = 0; k < 4; k++) {
      const m = backOut(span(tl, 420 + k * 90, 420 + (k + 1) * 90)) * (1 - fold);
      if (m <= 0) break;
      const y0 = top;
      top -= SEG * m;
      ink(g, k % 2 ? '#7a5e36' : '#6a5230', () => g.rect(SH_X - 1.8 + k * 0.3, top, 3.6 - k * 0.6, y0 - top + 0.6), 0.6);
      const lock = 420 + (k + 1) * 90;
      if (tl > lock && tl < lock + 120) {
        addGlow(g, '255,236,190', SH_X, top, 7, 1 - (tl - lock) / 120);
        g.fillStyle = '#fff4d0';
        g.fillRect(SH_X - 3, top - 0.4, 6, 0.8);
      }
    }
    // The ribs: lying flat on the snow toward the gorge, then swinging up one after another into the lens's line.
    for (let k = 0; k < 6; k++) {
      const y = Z - (SH_H * (k + 1)) / 6;
      const P = [lensX(y), y];
      const L = Math.hypot(P[0] - SH_X, P[1] - (Z - 3));
      const end = Math.atan2(P[1] - (Z - 3), P[0] - SH_X);
      const u = backOut(span(tl, 700 + k * 45, 700 + k * 45 + 200));
      if (u <= 0 || fold >= 1) continue;
      const a = mix(0, end, u * (1 - fold));
      const tip = [SH_X + Math.cos(a) * L, Z - 3 + Math.sin(a) * L];
      line(g, INK, 1.8, [[SH_X, Z - 3], tip]);
      line(g, '#b08a4a', 0.8, [[SH_X, Z - 3], tip]);
      oval(g, '#fff0c0', tip[0], tip[1], 0.9, 0.9);
    }
    const rim = clamp01((tl - 1000) / 250) * (1 - fold);
    const fill = clamp01((tl - 1100) / 300) * (1 - fold);
    const n = 24;
    const lens = [];
    for (let k = 0; k <= n; k++) {
      const y = Z - (k / n) * SH_H;
      lens.push([lensX(y), y]);
    }
    // The round off it: a flash and a lit ring of cells where it lands.
    const ping = t > T.HIT3 && t < T.HIT3 + 600 ? 1 - (t - T.HIT3) / 600 : 0;
    if (fill > 0) {
      g.save();
      g.beginPath();
      lens.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
      for (let k = n; k >= 0; k--) g.lineTo(SH_X - 3 + 4 * Math.sin((PI * k) / n), lens[k][1]);
      g.closePath();
      g.globalAlpha = Math.min(1, fill * 1.2);
      g.fillStyle = 'rgba(255,226,160,.16)';
      g.fill();
      g.clip();
      const lit = Z - SH_H * fill;
      for (let row = 0; row < 12; row++) {
        for (let col = 0; col < 4; col++) {
          const cx = SH_X - 4 + col * 6 + (row % 2) * 3;
          const cy = Z - 3 - row * 6;
          if (cy < lit) continue;
          const fresh = clamp01(1 - (cy - lit) / 14);
          const near = ping > 0 ? clamp01(1 - Math.hypot(cx - HIT3_AT[0], cy - HIT3_AT[1]) / (8 + 26 * (1 - ping))) * ping : 0;
          const pulse = 0.18 + 0.12 * Math.sin(clock / 260 + row * 0.7 + col) + fresh * 0.6 + near;
          g.strokeStyle = `rgba(255,236,190,${Math.min(1, pulse).toFixed(2)})`;
          g.lineWidth = 0.5 + fresh * 0.6 + near;
          g.beginPath();
          for (let q = 0; q < 6; q++) {
            const a = (q / 6) * TAU + PI / 6;
            g.lineTo(cx + Math.cos(a) * 3.2, cy + Math.sin(a) * 3.2);
          }
          g.closePath();
          g.stroke();
        }
      }
      if (fill < 1) {
        g.fillStyle = 'rgba(255,250,230,.6)';
        g.fillRect(SH_X - 10, lit - 1, 40, 2);
      }
      const sh = ((clock / 1400) % 1) * (SH_H + 30);
      g.fillStyle = 'rgba(255,250,230,.18)';
      g.fillRect(SH_X - 10, Z - sh, 40, 6);
      g.restore();
      g.globalAlpha = 1;
      addGlow(g, '255,220,160', SH_X + 8, Z - SH_H / 2, 40, 0.22 * fill, SH_H * 0.7);
    }
    if (rim > 0) {
      const m = Math.max(1, Math.round(n * rim));
      line(g, 'rgba(255,240,200,.95)', 1.4, lens.slice(0, m + 1));
      line(g, 'rgba(201,162,74,.9)', 0.6, lens.slice(0, m + 1).map(([x, y]) => [x - 1.4, y]));
      const tip = lens[m];
      if (rim < 1) addGlow(g, '255,236,190', tip[0], tip[1], 10, 0.9);
    }
    const done = tl - 1400;
    if (done > 0 && done < 600 && fold === 0) {
      const e = done / 600;
      addGlow(g, '255,240,210', SH_X + 8, Z - SH_H / 2, 50 + e * 34, 0.7 * (1 - e), SH_H * 0.8);
      g.strokeStyle = `rgba(255,240,210,${(0.7 * (1 - e)).toFixed(2)})`;
      g.lineWidth = 1.2;
      g.beginPath();
      g.ellipse(SH_X + 8, Z - SH_H / 2, 12 + e * 34, SH_H * 0.55 + e * 26, 0, 0, TAU);
      g.stroke();
    }
    if (ping > 0) {
      addGlow(g, '255,244,214', HIT3_AT[0], HIT3_AT[1], 10 + 16 * (1 - ping), ping);
      g.strokeStyle = `rgba(255,240,210,${(0.8 * ping).toFixed(2)})`;
      g.lineWidth = 0.8;
      g.beginPath();
      g.ellipse(HIT3_AT[0] - 1, HIT3_AT[1], 2 + 6 * (1 - ping), 4 + 14 * (1 - ping), 0, 0, TAU);
      g.stroke();
    }
    drawPuck(g, SH_X, Z - 2.6, 0, lights, shell, core, clock);
    // Snow banked up against the puck's front and back where it dug in, over its lower edge.
    for (const [dx, rx, ry] of [[-6.5, 3.4, 1.5], [7.5, 4.2, 1.8]]) {
      oval(g, 'rgba(150,158,190,.75)', SH_X + dx, Z - 0.6, rx, ry);
      oval(g, 'rgba(232,238,250,.5)', SH_X + dx, Z - 1.1, rx * 0.7, ry * 0.55);
    }
  }

  // The world drawn: the far layer, the station and the landing, ropes, bodies, the lamps, air.
  function drawWorld(g, view, t, cam) {
    const K = S.K;
    const hand = handNow;
    g.save();
    drawCableFar(g, K.B, { ...cam, x: cam.x + (S.farX ?? 0) }, K.px, S.clock);
    g.restore();
    K.camera(g, cam, S.clock, hand);
    const wind = 0.35 + 0.25 * Math.sin(S.clock / 4000);
    const seen = K.seen(cam);
    const rolled = Math.abs(cam.roll) > 0.3;
    if (seen.t < 60 || rolled) drawCableWorld(g, K.px);
    drawLandingWorld(g, K.px);
    if (seen.t < 60 || rolled) drawCableLive(g, S.clock, { door: 0, lever: 0.45, cardIn: true, ropes: [0, 0.08 * Math.sin(S.clock / 1500 + 2)], taut: 0, hide: [true, false], phone: Math.sin(S.clock / 900) * 0.3 });
    // The house's door, kicked in: the dark inside with the lamp's warmth at the back, the leaf flat against the wall.
    if (t > T.KICK + 120) {
      const [d0, d1] = LD.DOOR;
      const open = easeOut(span(t, T.KICK + 120, T.KICK + 260));
      g.fillStyle = '#0e0805';
      const dh = LD.DOOR_H;
      g.fillRect(d0, LY - dh, (d1 - d0) * open, dh);
      glow(g, '255,160,80', d0 + 8, LY - 16, 16, 0.5 * open, 20);
      g.fillStyle = '#3e2a1a';
      g.fillRect(d0 - 1, LY - dh, 3, dh);
    }
    drawLandingLive(g, S.clock, { wind });
    // Your lantern behind everyone walking past it (Adrian, Nov 20).
    drawLandingLantern(g, S.clock, { wind });
    const y = S.you;
    const b = S.boss;
    const k = S.ken;
    const w = S.will;
    const d = S.dusk;
    const e = S.euan;
    const gr = S.greg;
    const s1 = S.s1;
    const s2 = S.s2;
    const all = [w, d, e, k, gr, s1, s2];
    // Her far door: open from the sound until the guard, the last, is out of it. Her new door behind the Boss from the panic on.
    const pulse = Object.values(IN_AT).reduce((a, d) => a + 0.12 * bump(span(t, T.WALK0 + d - 200, T.WALK0 + d + 400)), 0);
    const doorK = (t < RCLOSE ? easeOut(span(t, T.HEAR + 300, T.HEAR + 1300)) : 1 - easeIn(span(t, RCLOSE, RCLOSE + 700))) * (1 + pulse);
    if (doorK > 0.01 && seen.r > DOOR[0] - 40) {
      inkDoor(g, DOOR[0], DOOR[1], doorK, S.clock);
      doorStir(g, all.map((o) => [o && !o.dir ? o.fade ?? 0 : 0, 1]), S.clock);
    }
    const lk = t < T.LCLOSE ? easeOut(span(t, T.PORTAL, T.PORTAL + 900)) : 1 - easeIn(span(t, T.LCLOSE, T.LCLOSE + 700));
    if (lk > 0.01 && seen.r > L_DOOR[0] - 40 && seen.l < L_DOOR[0] + 40) {
      inkDoor(g, L_DOOR[0], L_DOOR[1], lk, S.clock);
      doorStir(g, all.map((o) => [o?.dir ? o.fade ?? 0 : 0, o?.dir ?? 1]), S.clock, L_DOOR);
    }
    // A splash of ink off its rim as each one comes out of the far door or goes into the new one.
    for (const [key, o] of [['will', w], ['dusk', d], ['euan', e], ['ken', k], ['greg', gr], ['s1', s1], ['s2', s2]]) {
      const p = o?.fade ?? 0;
      const D = o?.dir ? L_DOOR : DOOR;
      const tag = `${key}${o?.dir ? 'in' : 'out'}`;
      if (p > 0.3 && p < 0.9 && !inked.has(tag)) {
        inked.add(tag);
        const side = o.dir ?? 1;
        S.bits.burst('chip', D[0] - 12 * side, LY - 30, 9, { dir: side < 0 ? 0 : PI, spread: 1.5, v: 60, g: 320, life: 800, floor: LY, s: 0.6, c: '#05060c' });
        if (o.dir) play('whoosh');
      }
    }
    // Ropes: Ken's swing line from the wheel; yours from the ankles over the pulley and down to his hands, then the tie.
    if (k?.line) rope(g, k.sag ? [WHEEL, [(WHEEL[0] + k.line[0]) / 2, (WHEEL[1] + k.line[1]) / 2 + k.sag], k.line] : [WHEEL, k.line]);
    if (t > T.KTHROW && t < T.KLAND + 600) {
      const [gx, gy] = kenGrip(kenSwingA(T.KTHROW));
      const u = span(t, T.KTHROW, T.KLAND + 600);
      rope(g, [WHEEL, [gx - 30 * u, gy + 40 * u]]);
    }
    if (t > T.NETHIT && t < T.FIRE + 30 && y) {
      const ankle = toWorld(y, [0, 1]);
      const taut = t > T.HEAVE;
      const toKen = k && t < T.KTIED ? toWorld(k, k.reach ? k.reach[1] : [10, -20]) : TIE;
      if (taut) {
        rope(g, [ankle, PV]);
        rope(g, [PV, lerpP(PV, toKen, 0.5), toKen]);
      } else if (k) rope(g, [ankle, [(ankle[0] + toKen[0]) / 2, LY - 2], toKen]);
    }
    if (t >= T.FIRE + 30 && t < T.FIRE + 1600) {
      // The cut line: the top whips up into the mist.
      const s = (t - T.FIRE) / 1000;
      const cutY = PV[1] + HANG_L * Math.cos(theta(T.FIRE)) - 18;
      rope(g, [PV, [PV[0] + Math.sin(s * 9) * 6 * Math.exp(-s * 2), mix(PV[1] + 40, PV[1] + 30, s)], [PV[0] - 8, Math.max(PV[1] + 10, cutY - 200 * s)]]);
    }
    // The tied end (Nov 22, Adrian: it was left across the house's door): cut free, it runs back over the pulley and drops into the snow.
    if (t >= T.FIRE + 30 && t < T.FIRE + 900) {
      const u = easeIn(span(t, T.FIRE + 30, T.FIRE + 900));
      const end = [mix(PV[0], TIE[0] + 30, u), mix(PV[1], LY + 4, u)];
      rope(g, [end, lerpP(end, TIE, 0.5), TIE]);
    }
    // The paper and his radio, out of his coat as he's lifted, in the snow until you pick them up; its light blinks with Harrow's voice.
    const drop = easeIn(span(t, T.LIFT + 950, T.LIFT + 1350));
    // Drawn after you (Nov 20, Adrian: standing by it, you hid it), a little bigger, its light glowing on the snow while it calls.
    const drawRadio = () => {
      if (t <= T.LIFT + 950 || t >= T.RADIO - 280) return;
      const rx = mix(BX + 14, BX + 8, drop);
      const ry = mix(LY - 28, LY - 1.6, drop);
      const on = S.talk && Math.sin(S.clock / 90) > -0.3;
      if (drop >= 1) landShade(g, rx, 7);
      if (on) glow(g, '255,74,48', rx - 1, ry, 10, 0.35, 5);
      g.save();
      g.translate(rx, ry);
      g.rotate(mix(-0.3, -1.45, drop));
      g.scale(1.35, 1.35);
      radioSet(g, 0, 0, on);
      g.restore();
    };
    if (t > T.LIFT + 950 && t < T.PAPER + 560) {
      g.save();
      g.translate(mix(BX + 16, BX + 14, drop), mix(LY - 30, LY - 1.5, drop));
      g.rotate(mix(0.6, 0.12, drop) + Math.sin(drop * 9) * 0.2 * (1 - drop));
      g.fillStyle = '#e8dcc0';
      g.fillRect(-4, -1.2, 8, 2.4);
      g.fillStyle = 'rgba(80,60,40,.5)';
      g.fillRect(-3, -0.4, 6, 0.4);
      g.restore();
    }
    // Contact shadows, then the covers, the fire behind everyone, then them.
    for (const o of [b, k, w, d, e]) if (o && Math.abs(o.y - LY) < 2 && (o.fade ?? 0) < 1) landShade(g, o.x, 16);
    if (b.lies) landShade(g, b.hip[0] - 8, 34);
    for (const o of [s1, s2]) if (o && (o.fade ?? 0) < 1) landShade(g, o.x, o.rot ? 16 + 18 * Math.abs(o.rot / (PI / 2)) : 16, o.rot ? Math.max(0, LY - 24 - (o.y - 24)) : 0);
    // Dragged by the collar (Nov 22): a furrow his back cuts in the snow toward her door, snow ploughed up off his shoulders. It stays.
    if (b.dragged && (b.fade ?? 0) < 1) {
      S.furrow = Math.min(S.furrow ?? 1e9, b.hip[0] - 30);
      const tick = Math.floor(S.clock / 150);
      if (tick !== S.dragTick && b.hip[0] < BOSS_LIE[0] - 4) {
        S.dragTick = tick;
        S.bits.burst('snow', b.hip[0] - 34, LY - 1, 3, { dir: -PI / 2 + 0.6, spread: 1, v: 40, g: 260, life: 600, floor: LY, s: 0.5 });
      }
    }
    if (S.furrow != null && S.furrow < BOSS_LIE[0] - 34) furrow(g, Math.max(S.furrow, L_DOOR[0] - 4), BOSS_LIE[0] - 26);
    if (y && y.y > LY - 30) landShade(g, y.x, 15);
    else if (y) landShade(g, y.x, 12, LY - y.y - 40);
    drawLandingCovers(g, K.px, []);
    drawBrazierFire(g, S.clock, { wind });
    // Parker's rifle when nobody has it, in front of the crates.
    const rf = rifleAt(t);
    if (rf) rifleWorld(g, rf.x, rf.y, rf.a);
    // Off screen, nobody is painted (each body is about 12 draws of itself for its ink edge); the Boss, once still, only once.
    const vis = (box) => box[0] < seen.r && box[0] + box[2] > seen.l && box[1] < seen.b && box[1] + box[3] > seen.t;
    const stillKey = t < T.LIFT ? `${R0().toFixed(2)}|${b.x.toFixed(1)}|${b.y.toFixed(1)}|${(b.rot ?? 0).toFixed(3)}|${b.P.face}|${(b.P.tilt ?? 0).toFixed(3)}|${b.P.lean.toFixed(3)}|${b.P.hy.toFixed(2)}` : null;
    const bBox = [b.x - 75, b.y - 100, 150, 110];
    const drawBoss = () => {
      if ((b.fade ?? 0) >= 1 || !vis(bBox)) return;
      if (!stillKey || figs.boss.k !== stillKey) {
        figs.boss.k = stillKey;
        up(figs.boss, b, bBox, (h) => {
          // The standoff's wounds stay on him (Nov 22, Adrian: they vanished when its clip ended).
          const wounds = BOSS_WOUNDS.length ? BOSS_WOUNDS : WOUNDS_AT;
          if (!b.hip) {
            bossStood(h, b.x, b.y, b.f, { t: S.clock, pose: b.P, reach: b.reach });
            return drawWounds(h, b.x, b.y, b.f, b.P, wounds);
          }
          // Turned about his hip: down on his back, or over William's shoulder.
          h.save();
          h.translate(b.hip[0], b.hip[1]);
          h.rotate(b.rot);
          bossStood(h, 0, -b.P.hy, 1, { t: S.clock, pose: b.P, reach: b.reach });
          drawWounds(h, 0, -b.P.hy, 1, b.P, wounds);
          h.restore();
        });
      }
      castShadow(g, figs.boss, b.x, 0.3);
      portalPut(g, figs.boss, b.fade ?? 0, L_DOOR, 1);
    };
    drawBoss();
    // The card off his forehead, in the snow; a ring of turning cards round him while he's carried.
    if (t > T.CARDHIT && t < T.LIFT + 400) {
      const [cx, cy, ca] = glance(t);
      playCard(g, cx, cy, ca, cy > LY - 1 ? PI / 2 : ca, 0.85);
    }
    if (gr && (gr.fade ?? 0) < 1 && vis([gr.x - 40, gr.y - 50, 80, 60])) {
      up(figs.greg, gr, [gr.x - 40, gr.y - 50, 80, 60], (h) => {
        h.save();
        h.translate(gr.x, gr.y);
        drawHound(h, 0, 0, gr.f, gr.frame, 0, gr.size);
        h.restore();
      });
      castShadow(g, figs.greg, gr.x, 0.3);
      portalPut(g, figs.greg, gr.fade ?? 0, gr.dir ? L_DOOR : DOOR, gr.dir ?? 1);
    }
    // Each soldier's pistol out of his hand at his round, tumbling into the snow: by the first one's hand, by the second one's boots.
    for (const [at, x0, x1, sd] of [[T.HIT, S1_AIM - 14, S1_LAND - 14, -1], [T.HIT2, S2_STOP + 10, S2_STOP + 20, 1]]) {
      if (t <= at) continue;
      const u = clamp01((t - at) / 560);
      const px = mix(x0, x1, u);
      const py = mix(LY - 40, LY - 1.6, u * u) - 26 * bump(u) * (1 - u);
      g.save();
      g.translate(px, py);
      g.rotate(mix(-0.8, PI * 2 + 0.1, easeOut(u)) * -sd);
      g.scale(0.8 * sd, 0.8);
      drawGun(g, PISTOL, 0, 0);
      g.restore();
    }
    // The far station's rounds, behind everyone (they come out of the distance).
    drawRounds(g, t, S.camNow ?? STATION);
    // The shield, before them: they run past in front of it.
    drawShield(g, t, S.clock);
    // The soldiers last, so they walk in front; once one lies still his layer is painted once.
    for (const [key, o] of [['will', w], ['dusk', d], ['euan', e], ['ken', k], ['s1', s1], ['s2', s2]]) {
      if (!o) continue;
      const sold = key === 's1' || key === 's2';
      const box = sold && o.down ? [o.x - 78, o.y - 48, 156, 48] : sold && o.rot ? [o.x - 82, o.y - 106, 164, 164] : o.rot ? [o.x - 75, o.y - 120, 150, 150] : [o.x - 70, o.y - 112, 140, 130];
      if (vis(box) && (o.fade ?? 0) < 1) {
        const still = sold && o.down ? R0().toFixed(2) : null;
        if (!still || figs[key].k !== still) {
          figs[key].k = still;
          up(figs[key], o, box, (h) => body(h, key, o, S.clock));
        }
        if (!o.rot && Math.abs(o.y - LY) < 2) castShadow(g, figs[key], o.x, 0.32 * (1 - (o.fade ?? 0)));
        portalPut(g, figs[key], o.fade ?? 0, o.dir ? L_DOOR : DOOR, o.dir ?? 1);
      }
    }
    // The lamps, untouched by the light; under you and the net (Dec 13, Adrian: hung up, the lamp drew over you).
    if (seen.t < 60 || rolled) drawCableLamps(g, S.clock, { door: 0, gust: wind * 0.5 });
    drawLandingLamps(g, S.clock, { wind, noFire: true, noLantern: true });
    // Cut down, the net slides off you and drops into the snow, where it stays (Adrian, Nov 20: not gone out of nowhere).
    if (t > T.DROP) {
      if (!S.net0) {
        const h = youAt(T.DROP - 1, S.clock);
        const bb = h.bend ?? 0;
        S.net0 = { top: toWorld(h, [0, 1.5]), bot: toWorld(h, [37.5 * Math.sin(bb), -16.5 - 37.5 * Math.cos(bb)]) };
      }
      const { top, bot } = S.net0;
      const k = clamp01((t - T.DROP - 60) / 760);
      const fall = easeIn(k);
      const settle = 2 * bump(span(t, T.DROP + 820, T.DROP + 1050));
      const nt = lerpP(top, [top[0] + 10, LY - 3 - settle], fall);
      const nb = lerpP(bot, [top[0] - 42, LY - 2.5 - settle * 0.6], fall);
      const clk = k < 1 ? S.clock : T.DROP;
      // Lying in the snow it's flat, a strip hardly thicker than a sheet of paper (Adrian, Nov 20): squashed onto the ground as it lands.
      const sy = mix(1, 0.12, ease(span(k, 0.55, 1)));
      g.save();
      g.translate(0, LY - 1.5);
      g.scale(1, sy);
      g.translate(0, -(LY - 1.5));
      netBag(g, nt, nb, clk, 'back');
      netBag(g, nt, nb, clk, 'front');
      g.restore();
      if (k >= 1 && !S.netDown) {
        S.netDown = true;
        S.bits.burst('snow', top[0] - 16, LY - 2, 14, { dir: -PI / 2, spread: 2.2, v: 60, g: 300, life: 900, floor: LY, s: 0.7 });
      }
    }
    // You, last: on the landing's light, the net round you (its back behind you, its front over).
    if (y) {
      const box = y.rot ? [y.x - 75, y.y - 75, 150, 150] : [y.x - 70, y.y - 110, 140, 134];
      if (vis(box)) {
        up(figs.you, y, box, (h) => {
          const top = toWorld(y, [0, 1.5]);
          // The bag's mouth follows your head when you curl up in it (Adrian, Nov 20: you never come out of the net): from the hip, bent with you.
          const b = y.bend ?? 0;
          const bot = toWorld(y, [37.5 * Math.sin(b), -16.5 - 37.5 * Math.cos(b)]);
          if (y.net) netBag(h, top, bot, S.clock, 'back');
          const r = hero(h, y.x, y.y, { f: y.f, P: y.P, walkD: y.walkD, aim: y.aim, reach: y.reach, face: y.face, st: y.st, rot: y.rot, pivot: y.pivot, gun: y.gun ?? (y.st.pistol ? PISTOL : null), held: y.held, led: y.led, radioA: y.radioA, paper: y.paper, paperA: y.paperA }, S.clock);
          if (r) S.youRig = r;
          if (y.net) netBag(h, top, bot, S.clock, 'front');
        });
        if (y.y > LY - 2) castShadow(g, figs.you, y.x, 0.32);
        put(g, figs.you, 1 - (y.fade ?? 0));
      }
    }
    drawRadio();
    // "!" over every head at the shot (Nov 22, Adrian: the Illusionist's too).
    if (t > T.EXCL && t < T.EXCL + 1500) {
      [k, w, d, gr, s2, e].forEach((o, i) => {
        if (!o || (o.fade ?? 0) > 0 || o.rot) return;
        bang(g, o.x + (o === gr ? 6 : 2), o.y - (o === gr ? 32 : 70), (t - T.EXCL - i * 70) / 1100);
      });
    }
    // Ken's net in the air, the throw line back to his hand.
    if (t > T.KTHROW - 60 && t < T.NETHIT) {
      const u = span(t, T.KTHROW - 60, T.NETHIT);
      const from = k ? toWorld(k, k.reach ? k.reach[1] : [14, -26]) : [500, 170];
      netAir(g, mix(from[0], YX + 2, u), mix(from[1], LY - 28, u) - 16 * bump(u), Math.min(1, u * 1.7), u * 9, from);
    }
    // The Illusionist's flicked card.
    if (t > T.FLICK + 120 && t < T.CARDHIT) {
      const c = flickCard(t);
      playCard(g, c[0], c[1], t / 40, t / 25, 1);
      light(g, '255,220,150', c[0], c[1], 5, 0.5);
      line(g, 'rgba(255,230,180,.35)', 0.5, [[c[0] + 10, c[1] - 1.5], c]);
    }
    // Her door's cold light on the snow; your laser.
    if (doorK > 0.01 && seen.r > DOOR[0] - 120) {
      light(g, '110,140,235', DOOR[0], LY - 4, 46, 0.3 * doorK, 9);
      light(g, '120,150,240', DOOR[0], DOOR[1], 26, 0.18 * doorK, 40);
    }
    if (y?.gun && ((t > T.AIM + 400 && t < T.TURN) || (t > T.SETTLE && t < T.NETHIT))) {
      const m = muzzleOf(y.x, y.y, y.f, y.aim, y.reach, MUZ_L);
      const dot = t < T.TURN ? [BX + 3, LY - 31 + Math.sin(S.clock / 230) * 0.4] : e ? [e.x + 1, LY - 31 + Math.sin(S.clock / 210) * 0.5] : null;
      if (dot) {
        // Dec 12 (Adrian): straight out of your barrel; the dot only where it meets him.
        const [ex, ey, hit] = laserRay(m, [Math.cos(y.aim) * Math.sign(y.f || 1), Math.sin(y.aim)], [[dot[0], dot[1], 12]]);
        line(g, 'rgba(255,60,50,.4)', 0.5, [m, [ex, ey]]);
        if (hit) {
          light(g, '255,70,60', ex, ey, 3.6, 0.85);
          oval(g, 'rgba(255,140,130,1)', ex, ey, 0.8, 0.8);
        }
      }
    }
    if (t > T.FIRE && t < T.FIRE + 90 && y) {
      const p = toWorld(y, y.reach ? [y.reach[1][0] + 8, y.reach[1][1]] : [10, -20]);
      light(g, '255,230,170', p[0], p[1], 24, 1);
    }
    S.bits.draw(g);
    for (const p of breaths) {
      const u = p.t / p.life;
      glow(g, '230,222,226', p.x, p.y, p.r * (0.7 + u * 2.6), 0.24 * Math.min(1, u * 5) * (1 - u), p.r * (0.5 + u * 1.9));
    }
    drawLandingRays(g, S.clock, 1);
    drawLandingMist(g, S.clock, seen.l, seen.r, 1);
    // The far station's glints and flashes on the far layer.
    if (t > T.GLINT) {
      drawFarFx(g, t, cam);
      K.camera(g, cam, S.clock, hand);
    }
    snowfall(g, K, S.clock, 0.5 + wind);
    K.camera(g, cam, S.clock, hand);
    drawCableFront(g, cam.x, cam.y, 1 - span(cam.y, -36, 6));
    drawLandingFront(g, cam.x, cam.y, span(cam.y, 90, 150));
  }

  return {
    frame(g, view, q, keys, now) {
      if (S.done) return 'play';
      S.talkSkip = gate !== 'on';
      const dt = S.begin(g, view, q, keys, now);
      if (dt < 0) return 'play';
      S.dt = dt;
      const pressed = keys & ~heldK;
      heldK = keys;
      // ---- Time: slow motion on the swing and net, the card, the shot ----
      const t0 = S.t;
      let want = 1;
      if (t0 > T.KSW && t0 < T.KLAND + 60) want = 0.38;
      else if (t0 > T.FLICK && t0 < T.CARDHIT + 250) want = 0.22;
      // Nov 22 (Adrian: too slow on the far sniper's round): a little quicker.
      else if (t0 > T.PSHOT - 100 && t0 < T.HIT + 200) want = 0.3;
      else if (t0 > T.FIRE - 120 && t0 < T.DROP + 380) want = 0.35;
      speed += (want - speed) * Math.min(1, dt / (want < speed ? 70 : 220));
      if (DEV.at && S.t === 0) S.t = S.clock = quiet = DEV.at;
      const fdt = DEV.hold ? 0 : dt * speed;
      S.t += fdt;
      S.clock += fdt;
      if (gate === 'before' && S.t >= T.WALKB) {
        gate = 'on';
        gateAt = S.clock;
        Object.assign(me, { x: R_KNEEL, y: LY, f: -1 });
      }
      if (gate === 'on') S.t = T.WALKB;
      const t = S.t;
      S.bits.step(fdt);
      S.K.decay(dt);
      // ---- Sounds and bits ----
      cue('wind', 100, () => play('wind'));
      // ---- Music (Dec 6, Adrian; docs/mix.md "Area 4"): silent after the duel till the rifle is yours; Embers under the talk with the
      // Boss; Already Here as her door opens, down under their lines; hushed on the far glint; Across the Gorge cut in on Parker's round
      // and carried through the escape, dying as his window goes dark; Embers back under Harrow's radio; out with the picture.
      {
        const said = (k) => t >= T[k] - 300 && t < endOf(k) + 300;
        let song = 'none';
        let lvl = 1;
        let fade = 2.5;
        if (t >= T.PLAQUE && t < T.HEAR + 300) song = 'raidtalk';
        else if (t >= T.HEAR + 300 && t < T.PSHOT - 520) {
          song = 'parcademy';
          lvl = ['EE1', 'EE2', 'EE3', 'D1', 'K1', 'E4', 'D3', 'S1L'].some(said) ? 0.55 : 1;
          fade = 2;
        } else if (t >= T.PSHOT - 520 && t < T.HIT) fade = 0.8;
        else if (t >= T.HIT && t < T.DARK - 1500) {
          song = 'parker';
          fade = 0;
        } else if (t >= T.DARK - 1500 && t < T.WALKR) fade = 3.5;
        else if (t >= T.WALKR && t < T.END - 1800) {
          song = 'raidtalk';
          lvl = t >= T.H1 - 600 ? 0.5 : 1;
          fade = 3;
        } else if (t >= T.END - 1800) fade = 1.6;
        setSongLevel(lvl, 0.7);
        setSong(song, 0, fade);
      }
      [900, 1500, 2100, 2700, 3200].forEach((at, i) => cue(`st${i}`, at, () => play('snowstep')));
      cue('kneel', T.KNEEL + 200, () => play('cloth'));
      cue('grab', T.GRAB, () => (play('grab'), play('clank')));
      cue('rack', T.PLAQUE, () => (play('rack'), play('sting')));
      cue('b1', T.BOLT + 100, () => play('boltup'));
      cue('b2', T.BOLT + 330, () => play('boltback'));
      cue('b3', T.BOLT + 500, () => play('roundin'));
      cue('b4', T.BOLT + 720, () => play('boltshut'));
      cue('laser', T.AIM + 400, () => play('laseron'));
      cue('hear', T.HEAR + 300, () => (play('whoomph'), play('inkrise'), play('gale')));
      for (const [k, d] of Object.entries(IN_AT)) {
        cue(`out${k}`, T.WALK0 + d - 150, () => {
          play('inkrise');
          for (let i = 0; i < 8; i++) S.bits.add({ k: 'drop', x: DOOR[0] + (Math.random() - 0.5) * 18, y: DOOR[1] + (Math.random() - 0.2) * 40, vx: -10 - Math.random() * 30, vy: 10 + Math.random() * 30, g: 300, life: 1100, floor: LY, s: 0.9, c: '#080a14' });
        });
      }
      cue('turn', T.TURN + 200, () => play('cloth'));
      cue('laser2', T.SETTLE, () => play('laseron'));
      cue('growl', T.SETTLE + 150, () => play('growl'));
      cue('creak', T.CREAK, () => play('creak'));
      cue('creak2', T.CREAK + 300, () => play('creak'));
      cue('kleap', T.KLEAP, () => (play('whoosh'), play('cloth')));
      cue('ksw', T.KSW, () => (play('swingwind'), play('slowin'), play('ropetaut')));
      cue('kthrow', T.KTHROW - 150, () => (play('throw'), play('whoosh')));
      cue('nethit', T.NETHIT, () => {
        play('mesh');
        play('snare');
        S.K.kick(0.35);
        flash('255,246,232');
        S.bits.burst('snow', YX, LY - 2, 22, { dir: -Math.PI / 2, spread: 2.2, v: 110, g: 340, life: 1000, floor: LY, s: 0.9 });
      });
      cue('rifleland', T.NETHIT + flyLand.tl * 1000, () => (play('thud'), S.bits.burst('snow', flyLand.x, LY - 2, 10, { dir: -Math.PI / 2, spread: 1.8, v: 70, g: 340, life: 800, floor: LY, s: 0.6 })));
      cue('kland', T.KLAND, () => (play('snowland'), S.bits.burst('snow', K_SPOT, LY - 2, 16, { dir: -Math.PI / 2, spread: 2, v: 90, g: 340, life: 900, floor: LY })));
      cue('heave', T.HEAVE, () => (play('ropetaut'), play('heave'), S.K.kick(0.3), play('slowout')));
      cue('heave2', T.HEAVE + 550, () => play('ropetaut'));
      cue('kwalk', T.KWALK + 200, () => play('snowstep'));
      cue('ktie', T.KTIE + 100, () => (play('cinch'), play('rustle')));
      cue('flick', T.FLICK, () => (play('cardflick'), play('slowin')));
      cue('cardhit', T.CARDHIT, () => {
        play('hitbig');
        play('bodyfall');
        play('slowout');
        S.K.kick(0.3);
        flash('255,236,220');
        S.bits.burst('spark', AT[0], AT[1], 8, { dir: -0.6, spread: 1.4, v: 110, g: 400, life: 300 });
      });
      cue('rise', T.EFACE - 300, () => (play('riffle'), play('hum')));
      const inkFall = (D, n) => {
        for (let i = 0; i < n; i++) S.bits.add({ k: 'drop', x: D[0] + (Math.random() - 0.5) * 20, y: D[1] + (Math.random() - 0.3) * 40, vx: 0, vy: 20 + Math.random() * 40, g: 300, life: 1400, floor: LY, s: 1, c: '#080a14' });
      };
      cue('rclose', RCLOSE, () => (play('inkrise'), inkFall(DOOR, 10)));
      // Ken's flip, the haul, his pistol out.
      cue('kflip', T.KTHROW + 60, () => (play('whoosh'), play('cloth')));
      cue('kdraw', T.KTIED + 80, () => (play('holster'), play('rack')));
      // The order; the first soldier's pistol up.
      cue('cstep', T.CSTEP + 200, () => play('snowstep'));
      cue('cdraw', T.CDRAW + 120, () => (play('holster'), play('rack')));
      // The far station: its glint, the shot ridden in (slow), the hit, the report rolling in late across the gorge.
      cue('glint', T.PSHOT - 520, () => play('glint'));
      // Too far off to hear the shot: only the slow-in. The crack comes with the round; the report long after (sound is slower).
      cue('pshot', T.PSHOT, () => play('slowin'));
      cue('by', T.HIT - 60, () => play('crack'));
      const hitAt = (key, at, P, dir, kick) =>
        cue(key, at, () => {
          play('hitbig');
          S.K.kick(kick);
          flash('255,240,220');
          S.bits.burst('snow', P[0], P[1], 12, { dir, spread: 1.1, v: 110, g: 340, life: 700, floor: LY, s: 0.6 });
          S.bits.burst('chip', P[0], P[1], 8, { dir, spread: 0.9, v: 140, g: 380, life: 600, floor: LY, s: 0.45, c: '#16171b' });
        });
      hitAt('hit', T.HIT, HIT_AT, PI + 0.25, 0.45);
      cue('hitout', T.HIT + 220, () => play('slowout'));
      cue('report', T.HIT + 1500, () => play('farboom'));
      cue('s1down', T.HIT + FLY_MS, () => (play('bodyfall'), S.K.kick(0.22), S.bits.burst('snow', S1_LAND, LY - 2, 24, { dir: -PI / 2, spread: 2.4, v: 90, g: 340, life: 1000, floor: LY, s: 0.85 })));
      cue('excl', T.EXCL, () => (play('cloth'), play('bark')));
      cue('bark2', T.EXCL + 450, () => play('bark'));
      cue('glint2', T.PSHOT2 - 460, () => play('glint'));
      hitAt('hit2', T.HIT2, HIT2_AT, PI - 0.2, 0.35);
      cue('report2', T.HIT2 + 1500, () => play('farboom'));
      cue('s2down', T.HIT2 + FLY_MS, () => (play('bodyfall'), S.K.kick(0.18), S.bits.burst('snow', S2_LAND, LY - 2, 22, { dir: -PI / 2, spread: 2.4, v: 90, g: 340, life: 1000, floor: LY, s: 0.85 })));
      // William's shield: the throw, the puck down, it opening; the third round off it.
      cue('throw', T.SHIELD - 40, () => play('throw'));
      cue('puck', T.SHIELD + PUCK_MS, () => (play('clank'), S.bits.burst('snow', SH_X + 10, LY - 2, 10, { dir: -PI / 2 + 0.4, spread: 1.4, v: 60, g: 300, life: 700, floor: LY, s: 0.5 })));
      cue('claws', T.SHIELD + PUCK_MS + 260, () => play('rack'));
      cue('lens', T.SHIELD + PUCK_MS + 1050, () => play('hum'));
      cue('hit3', T.HIT3, () => {
        play('ricochet');
        S.K.kick(0.2);
        S.bits.burst('spark', HIT3_AT[0], HIT3_AT[1], 12, { dir: -0.3, spread: 1.6, v: 170, g: 420, life: 380 });
      });
      cue('report3', T.HIT3 + 1500, () => play('farboom'));
      cue('bark3', T.HIT3 + 200, () => play('bark'));
      // Her door; the collar; them in; it shuts.
      cue('portal', T.PORTAL, () => (play('whoomph'), play('inkrise')));
      cue('lift', T.LIFT + 100, () => play('cloth'));
      cue('drop', T.LIFT + 650, () => play('paper'));
      cue('lclose', T.LCLOSE, () => (play('inkcrash'), inkFall(L_DOOR, 18)));
      cue('fold', T.DARK, () => play('clank'));
      cue('curl', T.CURL, () => (play('cloth'), play('holster')));
      // Your shot at the line.
      cue('fire', T.FIRE, () => {
        play('shot');
        play('chainsnap');
        play('twang');
        S.K.kick(0.25);
        const a = ankleAt(theta(T.FIRE));
        S.bits.burst('spark', a[0], a[1] - 18, 6, { dir: -Math.PI / 2, spread: 2, v: 140, g: 400, life: 260 });
        S.bits.burst('chip', a[0], a[1] - 18, 8, { dir: -Math.PI / 2, spread: 2.4, v: 70, g: 300, life: 700, s: 0.4, c: '#b89e6a' });
      });
      cue('landed', T.LANDED, () => {
        play('heavyland');
        play('snowland');
        S.K.kick(0.3);
        const a = ankleAt(theta(T.DROP));
        S.bits.burst('snow', a[0] - 6, LY - 2, 26, { dir: -Math.PI / 2, spread: 2.4, v: 110, g: 340, life: 1100, floor: LY, s: 0.9 });
      });
      cue('kneelr', T.KNEELR + 200, () => play('cloth'));
      cue('pickr', T.PICKR + 120, () => (play('grab'), play('clank')));
      cue('sling', T.SLING + 500, () => (play('cloth'), play('velcro')));
      cue('sq0', T.H1 - 500, () => (play('squelch'), play('radiohiss')));
      cue('kneelb', T.KNEELB, () => play('cloth'));
      for (const s of subs) if (s.who === 'Harrow' && s.at > T.H1) cue(`r${s.at}`, s.at - 120, () => play('squelch'));
      for (const s of subs) if (s.who === who && s.at > T.RADIO) cue(`y${s.at}`, s.at - 60, () => play('squelch'));
      cue('rout', endOf('H6') + 150, () => (play('squelch'), play('beep')));
      cue('paper', T.PAPER + 400, () => play('paper'));
      cue('stand', T.STAND, () => (play('cloth'), play('velcro')));
      cue('kick', T.KICK + 120, () => {
        play('door');
        play('crash');
        S.K.kick(0.4);
        S.bits.burst('snow', LD.DOOR[1], LY - 20, 16, { dir: Math.PI, spread: 1.6, v: 80, g: 300, life: 900, floor: LY });
        S.bits.burst('chip', LD.DOOR[1], LY - 24, 10, { dir: Math.PI, spread: 1.2, v: 90, g: 500, life: 800, floor: LY, c: '#5a3a22' });
      });
      cue('into', T.INTO, () => play('woodstep'));
      // While it waits on you the radio keeps calling: a squelch and its light in bursts.
      const call = gate === 'on' && (S.clock - gateAt) % 2400 < 700;
      if (gate === 'on') {
        const n = Math.floor((S.clock - gateAt) / 2400);
        if (n !== S.beepN) (S.beepN = n), play('squelch');
      }
      S.talk = talking('Harrow', t) || call;
      // ---- Everyone now ----
      S.euan = euanAt(t, S.clock);
      S.you = youAt(t, S.clock);
      S.will = willAt(t, S.clock);
      S.ken = kenAt(t, S.clock);
      S.boss = bossAt(t, S.clock, S.ken);
      S.greg = gregAt(t, S.clock);
      S.dusk = duskAt(t, S.clock);
      S.s1 = s1At(t, S.clock);
      S.s2 = s2At(t, S.clock);
      if (gate === 'on') {
        // Nov 22 later (Adrian: it ran): a walk, Last Call's pace to the Boss (lastcall.js WALK_V), no jumping.
        const dir = keys & KEY.RIGHT ? 1 : keys & KEY.LEFT ? -1 : 0;
        const x0 = me.x;
        me.x = Math.max(BX + 4, Math.min(LD.R - 60, me.x + (dir * YOU_WALK * dt) / 1000));
        if (dir) me.f = dir;
        const dx = Math.abs(me.x - x0);
        const st = { ...KIT, pistol: false, slung: true };
        if (dx > 0) {
          movedOnce = true;
          me.d += dx;
          stepD += dx;
          if (stepD > 21) {
            stepD = 0;
            play('snowstep');
            S.bits.burst('snow', me.x, LY - 1, 3, { dir: -Math.PI / 2, spread: 1.2, v: 34, g: 260, life: 520, floor: LY, s: 0.45 });
          }
          S.you = { x: me.x, y: LY, f: me.f, P: undefined, walkD: me.d, face: 'cold', st, pivot: 0 };
        } else S.you = { x: me.x, y: LY, f: me.f, P: { ...stand(Math.sin(S.clock / 760) * 0.5), face: 'cold' }, st, pivot: 0 };
        if (nearRadio() && pressed & KEY.SHOOT) {
          gate = 'done';
          fromX = me.x;
          fromF = me.f;
          S.t = T.KNEELB;
        }
      }
      // Snow kicked up at each of their steps.
      for (const key of ['euan', 'dusk', 'will', 'ken', 's1', 's2']) {
        const o = S[key];
        if (!o || o.walkD == null) continue;
        const n = Math.floor(o.walkD / 21);
        if (steps[key] !== undefined && n !== steps[key] && (o.fade ?? 0) < 0.5) {
          S.bits.burst('snow', o.x + (o.f ?? 1) * 4, o.y - 1, 3, { dir: -Math.PI / 2 - (o.f ?? 1) * 0.5, spread: 1.2, v: 34, g: 260, life: 520, floor: o.y, s: 0.45 });
          if (o.run) play(o.x > CH.CLIFF - 6 ? 'woodstep' : 'snowstep');
        }
        steps[key] = n;
      }
      // Breath in the cold: yours, his (until the card), theirs.
      breathT -= fdt;
      if (breathT <= 0) {
        breathT = 700;
        const list = [[S.boss, !S.boss.out], [S.you, !S.you.rot], [S.ken, S.ken && !S.ken.rot], [S.euan, !!S.euan], [S.will, !!S.will], [S.dusk, !!S.dusk], [S.s1, S.s1 && !S.s1.rot], [S.s2, S.s2 && !S.s2.rot]];
        const pick = list[Math.floor(Math.random() * list.length)];
        const o = pick[0];
        if (o && pick[1] && (o.fade ?? 0) < 0.5) breaths.push({ x: o.x + (o.f ?? 1) * 8, y: (o.y ?? LY) + (o.P?.hy ?? -16) - 26, vx: (o.f ?? 1) * 10, vy: -6, t: 0, life: 1500, r: 2.8 });
      }
      for (let i = breaths.length - 1; i >= 0; i--) {
        const p = breaths[i];
        p.t += fdt;
        p.x += (p.vx * fdt) / 1000;
        p.y += (p.vy * fdt) / 1000;
        if (p.t > p.life) breaths.splice(i, 1);
      }
      // ---- The picture ----
      const [key, target, tau, hand, cut] = shot(t, S.you, S.ken);
      // No cuts (Adrian, Nov 20, later): a shot that was a cut is a slow move there; only the dev seek jumps.
      const snap = key !== lastKey && DEV.at && t - DEV.at < 3000;
      lastKey = key;
      handNow = handNow + (hand - handNow) * Math.min(1, dt / 500);
      // The far layer slides with the camera to and from the station's framing (FAR_X), easing back while the round flies.
      const farTo = key === 'station' || key === 'station2' || key === 'round' ? FAR_X : 0;
      S.farX = snap ? farTo : (S.farX ?? 0) + (farTo - (S.farX ?? 0)) * (1 - Math.exp(-dt / 320));
      const c = cam(target, snap ? 0 : cut ? Math.max(tau, 1300) : key === 'round' ? tau : Math.max(tau, 250), dt);
      S.camNow = c;
      S.K.camera(g, c, S.clock, handNow);
      drawWorld(g, view, t, c);
      const fl = 0.3 * (1 - clamp01((now - flashAt) / 220));
      const black = t < 300 ? 0 : clamp01((t - (T.END - 1100)) / 1000);
      S.K.post(g, view, { black, bars: 1, vig: 1, grain: 0.06, tint: 'rgba(70,34,26,.06)', flash: fl, flashRgb });
      // The list in your hands, over the lines that name the targets and Ken.
      const listA = Math.min(span(t, T.H4 - 200, T.H4 + 300), 1 - span(t, endOf('H6') - 300, endOf('H6') + 300));
      if (listA > 0) {
        S.K.world(g);
        drawPaper(g, view, listA * 0.97);
        g.globalAlpha = 1;
      }
      if (t > T.PLAQUE && t < T.PLAQUE + 3400) {
        S.K.world(g);
        plaque(g, view, (t - T.PLAQUE) / 3400);
      }
      S.K.world(g);
      if (gate === 'on') {
        const near = nearRadio();
        const items = near ? (PHONE ? [['', 'Tap to pick up the radio']] : [['J', 'Pick up']]) : !movedOnce || S.clock - gateAt < 4000 ? (PHONE ? [['', 'The radio']] : [['A D', 'Move']]) : null;
        if (items) prompt(g, view, items, near ? 1 : Math.min(1, (S.clock - gateAt) / 400), view.t + view.h * 0.2);
      }
      for (const s of subs) if (t >= s.at && t < s.at + s.dur) subtitle(g, view, s.who, s.text, t - s.at, s.dur, s.who === 'Harrow');
      if (t >= T.END) S.finish();
      return 'play';
    },
    // Skip lands on the next part you play: the walk to the radio; after it, the tunnel (descent.js).
    skip() {
      if (gate === 'before') {
        S.t = Math.max(S.t, T.WALKB);
        quiet = S.t;
        speed = 1;
        return;
      }
      skipped = true;
      S.finish();
    },
    playing: () => gate === 'on',
    pad: () => (gate === 'on' ? 'game' : false),
    close() {},
  };
}
