// All sound is synthesised here, so there are no audio files to load or license.
// Gunshots are built in layers: a sharp crack, a low thump for the body, and a short room tail.
let ac = null;
let master = null;
// Every sound effect goes through `sfx` to the master: open, closed down a little under water (setUnderwater).
let sfx = null;
// Where tone/swell/noise send their sound: sfx, or a panned gain while playAt plays one.
let out = null;
let noiseData = null;
let live = 0;
let muted = false;
try {
  muted = localStorage.getItem('parcade-muted') === '1';
} catch {}

const MAX_LIVE = 28;

export const isMuted = () => muted;

// The title screen's self-playing fight stays silent, so only the music plays there.
let quiet = false;
export const setQuiet = (on) => (quiet = on);

export function setMuted(on) {
  muted = on;
  try {
    localStorage.setItem('parcade-muted', on ? '1' : '0');
  } catch {}
}

// A paused film (Nov 17): everything stops where it is, music too, until the pause ends.
let paused = false;
export function pauseAudio(on) {
  paused = on;
  if (!ac) return;
  if (on) ac.suspend();
  else ac.resume();
}

// Browsers only allow sound after a tap or key press.
export function unlockAudio() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const squash = ac.createDynamicsCompressor();
    squash.threshold.value = -14;
    squash.ratio.value = 6;
    squash.attack.value = 0.002;
    squash.release.value = 0.12;
    master = ac.createGain();
    master.gain.value = 0.8;
    master.connect(squash).connect(ac.destination);
    sfx = ac.createBiquadFilter();
    sfx.type = 'lowpass';
    sfx.frequency.value = 20000;
    sfx.Q.value = 0;
    sfx.connect(master);
    // One second of noise, made once and reused, so a fast gun allocates nothing per shot.
    noiseData = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const out = noiseData.getChannelData(0);
    for (let i = 0; i < out.length; i++) out[i] = Math.random() * 2 - 1;
    startMusicBus();
  }
  if (ac.state === 'suspended' && !paused) ac.resume();
  if (!musicTimer) musicTimer = setInterval(scheduleMusic, 50);
}

function track(node) {
  live++;
  node.onended = () => live--;
}

function tone(from, to, dur, type = 'square', vol = 0.05, delay = 0) {
  const o = ac.createOscillator();
  const v = ac.createGain();
  const t = ac.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  v.gain.setValueAtTime(vol, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(v).connect(out ?? sfx);
  track(o);
  o.start(t);
  o.stop(t + dur);
}

// A slow swell: it rises, holds and dies away, unlike tone's sharp start. Bourbon's hum and his rebuild (Nov 6).
function swell(freq, dur, vol, type = 'sine', delay = 0) {
  const o = ac.createOscillator();
  const v = ac.createGain();
  const t = ac.currentTime + delay;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(v).connect(out ?? sfx);
  track(o);
  o.start(t);
  o.stop(t + dur);
}

function noise(dur, vol = 0.1, cutoff = 1800, delay = 0, kind = 'lowpass', q = 0.8) {
  const src = ac.createBufferSource();
  src.buffer = noiseData;
  const f = ac.createBiquadFilter();
  f.type = kind;
  f.frequency.value = cutoff;
  f.Q.value = q;
  const v = ac.createGain();
  const t = ac.currentTime + delay;
  v.gain.setValueAtTime(vol, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(v).connect(out ?? sfx);
  track(src);
  src.start(t, Math.random() * 0.8, dur);
}

// Noise through a band that slides from f0 to f1, swelling in and dying away: grinding and rushing air (Bourbon's shift, Dec 6).
function bandSweep(dur, vol, f0, f1, delay = 0, q = 1) {
  const src = ac.createBufferSource();
  src.buffer = noiseData;
  src.loop = true;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  const v = ac.createGain();
  const t = ac.currentTime + delay;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  v.gain.setValueAtTime(0.0001, t);
  v.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
  v.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(v).connect(out ?? sfx);
  track(src);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur);
}

// A metal click, for slides and bolts.
const click = (delay, vol = 0.12) => (noise(0.018, vol, 3800, delay, 'bandpass', 3), tone(1900, 1200, 0.012, 'square', vol * 0.25, delay));

const SOUNDS = {
  // A classic game pistol: a hard snap on top, a short punch underneath, a quick room slap after.
  shot: () => {
    noise(0.04, 0.6, 3000, 0, 'bandpass', 0.7);
    tone(1500, 320, 0.028, 'square', 0.11);
    tone(230, 62, 0.1, 'triangle', 0.5);
    noise(0.16, 0.13, 1500);
    noise(0.08, 0.05, 1100, 0.07);
  },
  // Tighter and brighter than the pistol.
  rifle: () => {
    noise(0.028, 0.5, 4200, 0, 'bandpass', 0.8);
    tone(280, 95, 0.06, 'triangle', 0.34);
    noise(0.1, 0.1, 2200);
  },
  // Very short, so 15 shots a second reads as a rattle.
  minigun: () => {
    noise(0.018, 0.28, 5000, 0, 'bandpass', 1);
    tone(210, 110, 0.03, 'triangle', 0.17);
  },
  // Huge low boom, then the pump: back and forward.
  shotgun: () => {
    noise(0.05, 0.7, 2100, 0, 'bandpass', 0.6);
    tone(135, 36, 0.28, 'sine', 0.75);
    noise(0.42, 0.32, 1100);
    click(0.3);
    click(0.4);
  },
  // A long crack that rolls away across the arena, then the bolt working.
  snipe: () => {
    noise(0.05, 0.85, 2600, 0, 'bandpass', 0.6);
    tone(120, 30, 0.42, 'sine', 0.75);
    noise(0.7, 0.26, 800);
    noise(0.3, 0.12, 700, 0.2);
    click(0.5, 0.09);
    click(0.62, 0.09);
  },
  rocketFire: () => {
    noise(0.1, 1, 1200);
    tone(95, 280, 0.32, 'sawtooth', 0.3);
    noise(0.45, 0.7, 650);
  },
  flame: () => noise(0.09, 0.5, 950, 0, 'bandpass', 0.6),
  laser: () => {
    tone(2600, 190, 0.17, 'sawtooth', 0.24);
    tone(1300, 420, 0.22, 'sine', 0.3);
    noise(0.04, 0.12, 6000, 0, 'highpass');
  },
  hit: () => (tone(190, 70, 0.1, 'triangle', 0.45), noise(0.06, 0.3, 1400)),
  // Shade's candle-snuff bolt: a breath that puts a flame out, and a low fall.
  snuff: () => (noise(0.28, 0.4, 900, 0, 'bandpass', 1.2), tone(260, 110, 0.3, 'sine', 0.3)),
  hitbig: () => (tone(150, 34, 0.32, 'sawtooth', 0.4), noise(0.26, 0.8, 1200)),
  equip: () => (click(0, 0.35), click(0.1, 0.35), tone(1250, 1500, 0.2, 'sine', 0.22, 0.19)),
  throw: () => (tone(170, 620, 0.25, 'sine', 0.3), noise(0.25, 0.2, 900)),
  snare: () => (tone(420, 110, 0.14, 'square', 0.22), noise(0.12, 0.35, 2200)),
  snap: () => noise(0.09, 0.4, 3600),
  fade: () => tone(400, 90, 0.5, 'sine', 0.22),
  teleport: () => (tone(110, 1300, 0.18, 'sawtooth', 0.2), tone(1400, 180, 0.2, 'sine', 0.3, 0.16)),
  ko: () => (tone(210, 36, 0.55, 'sawtooth', 0.3), noise(0.5, 0.6, 800)),
  fight: () => (tone(392, 392, 0.1, 'square', 0.2), tone(587, 587, 0.22, 'square', 0.2, 0.11)),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.2, 'square', 0.2, i * 0.13)),
  // The boss's power crossing over: a long rise that resolves in `become` when it lands.
  absorb: () => (tone(90, 720, 2.1, 'sawtooth', 0.14), tone(180, 1440, 2.1, 'sine', 0.2), noise(2.1, 0.12, 2400, 0, 'bandpass', 0.7)),
  become: () => (tone(110, 40, 0.5, 'sine', 0.7), noise(0.35, 0.4, 1800), [262, 392, 523, 784].forEach((f) => tone(f, f, 0.9, 'triangle', 0.2, 0.02))),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 0.26, 'triangle', 0.4, i * 0.17)),
  pick: () => tone(660, 990, 0.1, 'square', 0.2),
  // A man leaving the mountain: one long rising whistle.
  launch: () => tone(320, 2100, 1.1, 'sine', 0.22),
  browse: () => tone(520, 620, 0.05, 'square', 0.1),
  blast: () => (noise(0.05, 0.6, 2000, 0, 'bandpass', 0.6), tone(170, 28, 0.5, 'sine', 0.8), noise(0.5, 0.36, 900)),
  speed: () => (tone(300, 1500, 0.22, 'sawtooth', 0.2), noise(0.12, 0.2, 5000)),
  shrink: () => tone(900, 170, 0.2, 'triangle', 0.4),
  wave: () => (tone(70, 150, 0.5, 'sine', 0.5), noise(0.5, 0.4, 500)),
  blind: () => (tone(520, 80, 0.45, 'sine', 0.35), noise(0.2, 0.2, 800)),
  // Big Juno's (Nov 29): the pin pulled, a small bright ping. Mine.
  nadepin: () => (click(0, 0.18), tone(2600, 2500, 0.12, 'sine', 0.06, 0.02)),
  dash: () => (noise(0.2, 0.4, 5200), tone(500, 1100, 0.14, 'sine', 0.2)),
  smokebomb: () => (noise(0.3, 0.6, 700), tone(220, 70, 0.2, 'sine', 0.35)),
  block: () => tone(1100, 540, 0.14, 'triangle', 0.4),
  gust: () => noise(1, 0.26, 700, 0, 'bandpass', 0.8),
  hop: () => tone(330, 520, 0.07, 'sine', 0.1),
  hop2: () => (tone(520, 980, 0.1, 'sine', 0.16), tone(780, 1400, 0.08, 'triangle', 0.08, 0.03)),
  // A soft stone squash, then the bounce off it.
  stomp: () => (tone(190, 70, 0.09, 'triangle', 0.36), noise(0.05, 0.22, 900), tone(380, 840, 0.12, 'sine', 0.13, 0.05)),
  // A rush of water going up, with bubbles on top.
  water: () => (noise(0.55, 0.42, 1300, 0, 'bandpass', 0.5), tone(180, 620, 0.5, 'sine', 0.2), [0.08, 0.2, 0.34].forEach((d) => tone(500, 1300, 0.06, 'sine', 0.09, d))),
  splash: () => (noise(0.09, 0.3, 2200, 0, 'bandpass', 0.8), tone(700, 1200, 0.05, 'sine', 0.08)),
  // Area 1's sewer (Dec 6, Adrian: "random sfx ... some jump thingy" before the jump: it played `water`, a splash with rising blips):
  // the channel through the collapse, a low rush that swells and stays under; a stone dropped in, a low plop, the pitch falling.
  // (the noise buffer is 1 s, so the rush is short pieces overlapping, each softer than the last)
  channel: () => [0, 0.22, 0.44, 0.66, 0.88, 1.1, 1.32, 1.54, 1.76, 1.98].forEach((d, i) => (noise(0.42, 0.16 * (1 - i / 11), 420, d, 'lowpass', 0.6), i % 2 || noise(0.4, 0.05 * (1 - i / 11), 1100, d + 0.1, 'bandpass', 0.5))),
  plop: () => (noise(0.12, 0.16, 700, 0, 'lowpass', 0.8), tone(420, 170, 0.14, 'sine', 0.12, 0.02)),
  // A big twin kicking over and revving, then falling back.
  engine: () => (tone(46, 150, 0.32, 'sawtooth', 0.36), tone(92, 300, 0.32, 'square', 0.1), tone(150, 70, 0.34, 'sawtooth', 0.28, 0.3), noise(0.4, 0.12, 500)),
  crash: () => (noise(0.12, 0.8, 2800, 0, 'bandpass', 0.6), tone(200, 40, 0.34, 'sawtooth', 0.46), noise(0.4, 0.35, 1400, 0.04), click(0.18, 0.3), click(0.27, 0.22)),
  // Steel leaving the hand.
  knife: () => (noise(0.16, 0.28, 3600, 0, 'bandpass', 1.6), tone(1800, 760, 0.16, 'triangle', 0.14)),
  clank: () => (tone(2100, 1500, 0.09, 'triangle', 0.2), tone(3100, 2400, 0.06, 'sine', 0.1), noise(0.04, 0.2, 5000, 0, 'highpass')),
  marked: () => (tone(1320, 1320, 0.1, 'triangle', 0.22), tone(1760, 1760, 0.16, 'triangle', 0.18, 0.07)),
  blink: () => (tone(1500, 240, 0.12, 'sine', 0.3), noise(0.1, 0.3, 4200, 0, 'bandpass', 1), tone(220, 70, 0.2, 'sawtooth', 0.26, 0.1)),
  // Air being dragged inward: rising, then swallowed.
  vortex: () => (noise(0.7, 0.42, 620, 0, 'bandpass', 1.1), tone(60, 240, 0.6, 'sine', 0.42), tone(1200, 200, 0.6, 'sine', 0.1)),
  paper: () => noise(0.05, 0.32, 3400, 0, 'bandpass', 1.8),
  // A boss's entrance (Nov 6): hands slapping rock, a line shot up, the rope taking his weight, a heavy landing, the title card.
  grab: () => (noise(0.06, 0.4, 1100), tone(160, 90, 0.08, 'triangle', 0.3)),
  line: () => (noise(0.3, 0.32, 2600, 0, 'bandpass', 1.4), tone(600, 1900, 0.28, 'sine', 0.12)),
  creak: () => (tone(140, 210, 0.35, 'sawtooth', 0.08), noise(0.4, 0.16, 520, 0, 'bandpass', 3)),
  // Dec 7: William's cat in Area 18's duct (ductrun.js): a short, cross mew. A long sheet-metal groan as the duct's hangers give.
  mew: () => (tone(620, 980, 0.1, 'triangle', 0.05), tone(980, 560, 0.28, 'triangle', 0.05, 0.09), tone(1960, 1120, 0.26, 'sine', 0.012, 0.09)),
  groan: () => (tone(95, 70, 1.1, 'sawtooth', 0.07), tone(190, 150, 0.9, 'triangle', 0.05, 0.15), noise(1, 0.14, 380, 0, 'bandpass', 4)),
  heavyland: () => (tone(120, 38, 0.4, 'sine', 0.75), noise(0.3, 0.5, 700), click(0.02, 0.3)),
  slam: () => (tone(90, 45, 0.5, 'sawtooth', 0.32), noise(0.18, 0.55, 1600), tone(784, 784, 0.25, 'triangle', 0.14, 0.04)),
  // Area 5's puzzles and Emman's entrance (Nov 6): a stone plate going down, a log gate hauled up or dropping, a lift's ropes, boughs shaken off, a chain.
  // B3's reader asleep under his paper (winery.js): a slow, low snore; the snort as the shouting wakes him.
  snore: () => (noise(0.9, 0.05, 260, 0, 'bandpass', 3), tone(92, 78, 0.8, 'sawtooth', 0.01)),
  snort: () => (noise(0.18, 0.2, 420, 0, 'bandpass', 2), tone(130, 70, 0.2, 'sawtooth', 0.04)),
  // Chess pieces raining down on floorboards, one after another (winery.js, the flip).
  chessflip: () => [0, 0.05, 0.13, 0.17, 0.26, 0.31, 0.42, 0.55].forEach((d, i) => (click(d, 0.13 - i * 0.01), tone(1800 + (i % 3) * 320, 1500, 0.025, 'triangle', 0.04, d))),
  plate: () => (tone(210, 110, 0.12, 'triangle', 0.32), click(0, 0.22)),
  gateup: () => (tone(110, 175, 0.42, 'sawtooth', 0.08), noise(0.45, 0.2, 620, 0, 'bandpass', 2.4), click(0.38, 0.2)),
  gateshut: () => (tone(105, 40, 0.28, 'sine', 0.62), noise(0.22, 0.42, 900), click(0.02, 0.3)),
  rustle: () => [0, 0.07, 0.15, 0.24, 0.31].forEach((d, i) => noise(0.09, 0.17 - i * 0.02, 2500 - i * 220, d, 'bandpass', 1.1)),
  chain: () => [0, 0.06, 0.12, 0.19, 0.26].forEach((d, i) => (click(d, 0.16), tone(2400 - i * 120, 1900, 0.03, 'triangle', 0.05, d))),
  // Cutscenes (Nov 6): footsteps, cave drips, wings, morning birds.
  step: () => (noise(0.05, 0.16, 700, 0, 'lowpass'), tone(120, 80, 0.05, 'sine', 0.12)),
  drip: () => (tone(1500, 2600, 0.06, 'sine', 0.1), tone(900, 700, 0.12, 'sine', 0.05, 0.05)),
  flap: () => [0, 0.09, 0.18, 0.27].forEach((d) => noise(0.05, 0.14, 1200, d, 'bandpass', 0.9)),
  flock: () => [0, 0.06, 0.12, 0.2, 0.27, 0.35, 0.44, 0.52].forEach((d, i) => noise(0.06, 0.18 - i * 0.015, 1000 + i * 90, d, 'bandpass', 0.8)),
  chirp: () => [0, 0.11, 0.3].forEach((d, i) => tone(2600 + i * 300, 3400 + i * 200, 0.07, 'sine', 0.06, d)),
  // Larchfall's parrots (Nov 23): a rough two-part squawk, quiet, from up on the tower.
  squawk: () => (tone(820, 1450, 0.11, 'sawtooth', 0.035), noise(0.12, 0.05, 1900, 0, 'bandpass', 4), tone(1350, 760, 0.15, 'sawtooth', 0.03, 0.12), noise(0.14, 0.04, 1500, 0.12, 'bandpass', 4)),
  strike: () => (noise(0.22, 0.4, 2600, 0, 'bandpass', 1.2), tone(900, 300, 0.2, 'triangle', 0.12)),
  tear: () => (noise(0.2, 0.42, 3000, 0, 'bandpass', 1.2), noise(0.08, 0.3, 4400, 0.1, 'bandpass', 2)),
  // Wood sliding in a groove, and shutting.
  door: () => (noise(0.14, 0.26, 900, 0, 'bandpass', 2), tone(170, 110, 0.08, 'triangle', 0.3, 0.13)),
  bark: () => (tone(520, 240, 0.09, 'sawtooth', 0.3), tone(430, 210, 0.1, 'sawtooth', 0.28, 0.12)),
  rumble: () => (tone(90, 38, 0.35, 'sine', 0.6), noise(0.3, 0.35, 500)),
  // Ken's kit (Area 2): the mountain letting go, a boulder landing and bounding, his big net whirled overhead and coming down on its weights.
  avalanche: () => (tone(62, 30, 1.7, 'sine', 0.55), noise(1.7, 0.42, 360), noise(1.3, 0.18, 900, 0.25, 'bandpass', 0.8), [0.2, 0.45, 0.7, 0.95, 1.2].forEach((d, i) => click(d, 0.16 - i * 0.02))),
  boulder: () => (tone(85, 30, 0.5, 'sine', 0.8), noise(0.34, 0.6, 600), click(0, 0.35), noise(0.12, 0.3, 2400, 0.02, 'bandpass', 1.2)),
  thud: () => (tone(110, 48, 0.16, 'sine', 0.32), noise(0.09, 0.2, 520)),
  whirl: () => [0, 0.24, 0.44, 0.61, 0.75, 0.87].forEach((d, i) => noise(0.15, 0.1 + i * 0.03, 800 + i * 260, d, 'bandpass', 1.6)),
  netfall: () => (noise(0.3, 0.34, 1800, 0, 'bandpass', 0.7), tone(140, 52, 0.36, 'sine', 0.55, 0.04), noise(0.25, 0.3, 700, 0.05), [0.07, 0.12, 0.18, 0.25].forEach((d) => click(d, 0.16))),
  // Emman's kit (Area 4): a two-finger whistle, the bear in its cage and out of it, his hatchet in the rope, a noose whipping up, his hunting horn.
  whistle: () => (tone(1700, 2700, 0.12, 'sine', 0.1), tone(2700, 2200, 0.34, 'sine', 0.1, 0.13)),
  growl: () => (tone(72, 54, 0.9, 'sawtooth', 0.1), noise(0.9, 0.2, 320), tone(96, 70, 0.8, 'triangle', 0.08, 0.1)),
  roar: () => (tone(118, 68, 1.1, 'sawtooth', 0.22), tone(170, 92, 1, 'sawtooth', 0.12, 0.05), noise(1.1, 0.42, 700, 0, 'bandpass', 0.6), noise(0.9, 0.24, 1600, 0.1, 'bandpass', 0.9), tone(60, 40, 1.2, 'sine', 0.4)),
  maul: () => (tone(140, 70, 0.3, 'sawtooth', 0.16), noise(0.2, 0.36, 2200, 0, 'bandpass', 1.1)),
  chop: () => (tone(260, 120, 0.08, 'triangle', 0.3), noise(0.08, 0.35, 1800)),
  skid: () => (noise(0.38, 0.3, 900, 0, 'bandpass', 0.9), tone(90, 60, 0.3, 'sine', 0.22)),
  yelp: () => (tone(620, 300, 0.18, 'sawtooth', 0.1), tone(520, 260, 0.22, 'triangle', 0.1, 0.16)),
  whip: () => (noise(0.06, 0.5, 4200, 0, 'highpass'), tone(1300, 280, 0.14, 'sine', 0.12), click(0.02, 0.3), noise(0.3, 0.2, 1400, 0.05, 'bandpass', 1.2)),
  horn: () => (swell(196, 0.7, 0.07, 'sawtooth'), swell(392, 0.7, 0.05, 'triangle'), swell(147, 1.1, 0.07, 'sawtooth', 0.62), swell(294, 1.1, 0.05, 'triangle', 0.62), noise(1.6, 0.04, 500, 0, 'bandpass', 1)),
  // Bourbon's kit (Area 6): the ground gathering under him and his landing on it, a stone grinding up through the floor, his little ones.
  heave: () => (swell(41, 1.6, 0.42), swell(61.7, 1.5, 0.12, 'triangle', 0.1), noise(1.5, 0.22, 260), [0.3, 0.6, 0.9, 1.2].forEach((d, i) => click(d, 0.06 + i * 0.02))),
  slam: () => (tone(70, 26, 0.9, 'sine', 0.9), noise(0.6, 0.6, 420), click(0, 0.4), noise(0.25, 0.32, 2000, 0.02, 'bandpass', 1), tone(140, 40, 0.4, 'triangle', 0.3)),
  stonecall: () => (swell(73, 1.4, 0.18, 'triangle'), noise(1.4, 0.12, 400, 0, 'bandpass', 1.2), tone(988, 980, 0.6, 'sine', 0.05, 0.1)),
  stonerise: () => (tone(95, 34, 0.5, 'sine', 0.8), noise(0.4, 0.55, 700), [0, 0.04, 0.09].forEach((d) => click(d, 0.3)), noise(0.35, 0.3, 1500, 0.05, 'bandpass', 0.9)),
  // His Shifting Grove (Dec 6, Adrian picked "Bedrock" of three; the sound mine). In three parts on the sim's beats: `call` over the 2 s
  // wind-up (GROVE_WARN), `go` as the slabs tear loose and fly (GROVE_MOVE, 1.5 s), `lock` as they seat. "Bedrock": the stone itself. A sub rumble with grit cracking faster and faster, a tear and a long grind, a heavy seat and pebbles.
  // Every part stays near a dozen nodes or under: MAX_LIVE is shared with the guns.
  shiftcall: () => (swell(36.7, 2.1, 0.5), bandSweep(2.1, 0.3, 140, 420, 0, 1.4), tone(73.4, 55, 1.9, 'sawtooth', 0.05, 0.15), [0.2, 0.7, 1.08, 1.36, 1.58, 1.75, 1.89].forEach((d, i) => noise(0.06, 0.1 + i * 0.025, 700 + i * 60, d, 'bandpass', 2))),
  shiftgo: () => (click(0, 0.5), noise(0.14, 0.55, 2000, 0, 'bandpass', 0.9), tone(105, 36, 0.6, 'sine', 0.8), bandSweep(1.45, 0.32, 230, 520, 0.05, 2.2), tone(47, 43, 1.4, 'sawtooth', 0.045, 0.05), [0.35, 0.75, 1.1].forEach((d, i) => noise(0.08, 0.14 - i * 0.02, 900, d, 'bandpass', 1.6))),
  shiftlock: () => (tone(64, 25, 1.1, 'sine', 0.95), noise(0.18, 0.5, 520), bandSweep(0.7, 0.2, 400, 160, 0.02, 1.6), [0.14, 0.26, 0.37, 0.55].forEach((d, i) => noise(0.03, 0.14 - i * 0.025, 2600, d, 'bandpass', 2.5))),
  peep: () => [0, 0.09, 0.2].forEach((d, i) => tone(880 + i * 140, 1250 + i * 160, 0.07, 'sine', 0.07, d)),
  bonk: () => (tone(260, 520, 0.1, 'triangle', 0.25), noise(0.06, 0.2, 900)),
  // Area 9 (Nov 25, mine): monkeys chattering; a shot ringing on down the cave.
  monkey: () => [0, 0.08, 0.15, 0.24, 0.36, 0.43].forEach((d, i) => (tone(760 + (i % 3) * 260, 1200 + (i % 2) * 300, 0.06, 'triangle', 0.05, d), noise(0.04, 0.05, 2400, d, 'bandpass', 3))),
  caveshot: () => [0.12, 0.3, 0.52, 0.8].forEach((d, i) => (noise(0.3, 0.16 / (i + 1), 900 - i * 160, d, 'bandpass', 0.8), tone(150 - i * 20, 70, 0.3, 'sine', 0.12 / (i + 1), d))),
  squeak: () => (tone(1300, 700, 0.14, 'sine', 0.09), tone(1500, 900, 0.1, 'triangle', 0.05, 0.05)),
  pickup: () => [660, 880].forEach((f, i) => tone(f, f, 0.08, 'square', 0.2, i * 0.07)),
  rare: () => [660, 880, 1100, 1320].forEach((f, i) => tone(f, f, 0.1, 'square', 0.22, i * 0.07)),
  // Rods' cave (Nov 6): stone starting to split under you, a slab giving way, and the floor caving in for the fall into his grotto.
  crack: () => [0, 0.07, 0.16].forEach((d, i) => (click(d, 0.24 - i * 0.05), noise(0.05, 0.16, 1800 - i * 300, d, 'bandpass', 1.4))),
  crumble: () => (noise(0.5, 0.42, 700), tone(140, 46, 0.4, 'sine', 0.5), [0.1, 0.22, 0.31, 0.45].forEach((d) => click(d, 0.14))),
  // Bourbon's entrance (Nov 6): a deep old hum when the sun comes through, a chime for each mark on him, and a rising tone as the grove rebuilds.
  // Shade's entrance (Nov 7): a candle pinched out, a low drone with one thin high note in it, a heartbeat, her eyes, a breath at your back,
  // and every candle flaring back at once.
  snuff: () => (noise(0.2, 0.12, 900, 0, 'bandpass', 0.7), tone(320, 130, 0.14, 'sine', 0.04)),
  drone: () => (swell(49, 5.5, 0.26), swell(73.4, 5.5, 0.07, 'triangle', 0.4), swell(466, 4, 0.012, 'sine', 1.2)),
  heartbeat: () => (tone(72, 44, 0.16, 'sine', 0.6), tone(66, 40, 0.2, 'sine', 0.48, 0.26)),
  glint: () => (tone(1760, 1700, 0.9, 'sine', 0.025), tone(2640, 2600, 0.7, 'sine', 0.012, 0.08)),
  whisper: () => [0, 0.2, 0.46].forEach((d, i) => noise(0.42, 0.11 - i * 0.025, 3000 + i * 500, d, 'bandpass', 2.4)),
  // Area 15, the Shroud Hall (Nov 30): her step in soft boots, grit off the stone where she lands, and the sting as her eyes open at
  // your back (Behind You). Mine.
  hushstep: () => (noise(0.07, 0.1, 380, 0, 'lowpass'), tone(92, 58, 0.07, 'sine', 0.07), noise(0.03, 0.02, 2400, 0.02, 'bandpass', 2)),
  grit: () => ([0, 0.05, 0.12, 0.2, 0.31, 0.45].forEach((d, i) => noise(0.03, 0.06 - i * 0.008, 2600 + i * 300, d, 'bandpass', 2.2)), noise(0.4, 0.035, 700, 0.03)),
  dread: () => (tone(58, 34, 1.1, 'sine', 0.55), noise(0.5, 0.06, 4200, 0, 'highpass'), swell(1175, 1.3, 0.016, 'sawtooth'), swell(1245, 1.3, 0.014, 'sawtooth', 0.03), swell(1661, 1.1, 0.008, 'triangle', 0.06)),
  // Every shroud in the Shroud Hall dropping off its rod at once (her Procession): a long heavy swish of cloth and the rods' rings.
  shroudfall: () => (noise(0.9, 0.3, 520, 0, 'lowpass'), noise(0.6, 0.12, 1400, 0.05, 'bandpass', 0.7), [0.02, 0.09, 0.14, 0.22, 0.3].forEach((d) => click(d, 0.06))),
  relight: () => (noise(0.45, 0.42, 1300, 0, 'bandpass', 0.6), tone(90, 280, 0.4, 'sine', 0.32)),
  // A shot swallowed by one of Shade's veils: a soft thump in heavy cloth.
  cloth: () => (noise(0.12, 0.22, 520, 0, 'bandpass', 0.9), tone(140, 70, 0.08, 'sine', 0.12)),
  hum: () => (swell(55, 3.2, 0.5), swell(82.4, 3.2, 0.16, 'triangle', 0.15), swell(110, 2.8, 0.08, 'sine', 0.4)),
  rune: () => (tone(988, 980, 0.6, 'sine', 0.1), tone(1480, 1470, 0.7, 'sine', 0.05, 0.05)),
  build: () => (swell(165, 2.6, 0.12, 'triangle'), swell(247, 2.4, 0.07, 'sine', 0.3), swell(330, 2, 0.04, 'sine', 0.7)),
  cavein: () => (tone(70, 30, 1.1, 'sine', 0.7), noise(1.2, 0.5, 420), [0.05, 0.2, 0.32, 0.5, 0.66, 0.8].forEach((d, i) => click(d, 0.26 - i * 0.03))),
  // Area 9 (Nov 7): William's cage, his dogs and his machines.
  // Area 13 (Nov 29): Greg far down the drains, the bark and its two echoes; the sluice dropping and the water roaring in behind it.
  farbark: () => [0, 0.46, 0.9].forEach((d, i) => (tone(400, 190, 0.1, 'triangle', 0.13 / (i * 1.6 + 1), d), tone(330, 170, 0.12, 'triangle', 0.11 / (i * 1.6 + 1), d + 0.14), noise(0.16, 0.05 / (i + 1), 520, d, 'bandpass', 1.2))),
  sluice: () => (tone(64, 28, 0.8, 'sine', 0.8), noise(0.25, 0.55, 1800, 0, 'bandpass', 0.8), click(0, 0.45), click(0.07, 0.25), noise(2.2, 0.3, 620, 0.12, 'bandpass', 0.5), noise(1.8, 0.16, 1700, 0.3, 'bandpass', 0.7)),
  cagedrop: () => (noise(0.3, 0.2, 2600, 0, 'bandpass', 1.4), [0, 0.05, 0.1, 0.16, 0.22].forEach((d) => click(d, 0.12)), tone(120, 40, 0.6, 'sine', 0.8, 0.32), tone(620, 560, 0.6, 'triangle', 0.16, 0.32), click(0.33, 0.5)),
  growl: () => (tone(110, 88, 0.6, 'sawtooth', 0.12), noise(0.6, 0.12, 320, 0, 'bandpass', 2)),
  snarl: () => (noise(0.2, 0.3, 900, 0, 'bandpass', 3), tone(260, 140, 0.2, 'sawtooth', 0.2)),
  bite: () => (click(0, 0.4), noise(0.08, 0.4, 2400), tone(300, 90, 0.22, 'sawtooth', 0.26, 0.02)),
  yelp: () => (tone(900, 1500, 0.08, 'sawtooth', 0.12), tone(1300, 700, 0.16, 'triangle', 0.12, 0.07)),
  whine: () => (tone(880, 1240, 0.3, 'sine', 0.07), tone(1240, 980, 0.3, 'sine', 0.06, 0.3)),
  snore: () => (noise(0.8, 0.06, 380, 0, 'bandpass', 1.5), tone(85, 70, 0.8, 'sawtooth', 0.035)),
  murmur: () => [0, 0.32, 0.7, 1.1, 1.55, 1.9].forEach((d, i) => tone(140 + (i % 3) * 26, 112 + (i % 2) * 20, 0.26, 'triangle', 0.07, d)),
  steam: () => (noise(0.6, 0.28, 4200, 0, 'highpass'), noise(0.5, 0.16, 1800, 0.05, 'bandpass', 0.6)),
  // The blacksmith's (Nov 22, mine): a hammer on the anvil, the bite of it and the ring after.
  anvil: () => (noise(0.05, 0.5, 3200, 0, 'bandpass', 1.2), tone(1960, 1940, 0.9, 'triangle', 0.11), tone(2780, 2760, 0.6, 'sine', 0.05), tone(4150, 4120, 0.4, 'sine', 0.025), tone(160, 80, 0.12, 'triangle', 0.3)),
  gearhit: () => (tone(520, 470, 0.4, 'triangle', 0.2), tone(1040, 980, 0.3, 'sine', 0.08), click(0, 0.35), noise(0.1, 0.25, 3000)),
  // Area 12, William's house: the alarm when you're seen, the puff back to the flag, his two locks.
  alarm: () => [0, 0.22, 0.44].forEach((d) => (tone(880, 620, 0.2, 'sawtooth', 0.1, d), tone(1320, 930, 0.2, 'triangle', 0.05, d))),
  fall: () => (noise(0.45, 0.22, 900, 0, 'bandpass', 0.7), tone(520, 140, 0.4, 'sine', 0.05)),
  // Area 17, Kalpe's rig: the bronze bell, struck by its log for every life lost. A dull knock, a low hum, and slightly sour partials ringing out.
  bell: () => (noise(0.05, 0.14, 900, 0, 'bandpass', 2), tone(147, 146, 3.6, 'sine', 0.16), tone(294.7, 293, 2.6, 'sine', 0.06), tone(398, 396, 1.8, 'sine', 0.035), tone(563, 560, 1.1, 'triangle', 0.015)),
  vanish: () =>(noise(0.4, 0.2, 1400, 0, 'bandpass', 0.6), tone(300, 120, 0.3, 'sine', 0.08)),
  // Area 18: Kalpe's bell from across the gorge, the rig's low bronze one, a touch farther off.
  toll: () => (noise(0.05, 0.08, 900, 0, 'bandpass', 2), tone(147, 146, 3.6, 'sine', 0.13), tone(294.7, 293, 2.6, 'sine', 0.05), tone(398, 396, 1.8, 'sine', 0.03), tone(563, 560, 1.1, 'triangle', 0.012)),
  tick: () => (click(0, 0.22), tone(1450, 1300, 0.03, 'triangle', 0.06, 0.01)),
  // The ring lock: a notch drops into place under the gold mark. A heavier click and a small bright note (Adrian, Nov 13).
  seat: () => (click(0, 0.3), click(0.04, 0.18), tone(990, 985, 0.35, 'sine', 0.07, 0.03), tone(1485, 1480, 0.25, 'sine', 0.025, 0.03)),
  mesh: () => (click(0, 0.2), click(0.05, 0.14), tone(620, 560, 0.08, 'triangle', 0.08)),
  lift: () => (tone(420, 300, 0.07, 'triangle', 0.07), click(0, 0.1)),
  bell: () => [0, 0.16, 0.32, 0.48].forEach((d) => (tone(1980, 1940, 0.5, 'sine', 0.12, d), tone(2970, 2900, 0.35, 'sine', 0.05, d))),
  vaultopen: () => (click(0, 0.35), click(0.12, 0.3), click(0.24, 0.3), tone(70, 45, 1.1, 'sine', 0.5, 0.3), noise(1, 0.25, 500, 0.3)),
  chainsnap: () =>(click(0, 0.5), tone(2600, 900, 0.12, 'triangle', 0.18), noise(0.1, 0.3, 4000, 0, 'highpass')),
  cratefall: () => (noise(0.12, 0.3, 2400, 0, 'highpass'), tone(150, 50, 0.35, 'sine', 0.6, 0.15), noise(0.35, 0.5, 900, 0.15), click(0.16, 0.3)),
  press: () => (noise(0.25, 0.3, 3200, 0, 'highpass'), tone(80, 30, 0.45, 'sine', 0.8, 0.18), noise(0.3, 0.5, 700, 0.18), click(0.2, 0.4)),
  hatch: () => (click(0, 0.4), tone(180, 90, 0.25, 'sawtooth', 0.2, 0.02), noise(0.3, 0.3, 800, 0.05), click(0.12, 0.3)),
  gateslam: () => (tone(70, 26, 0.9, 'sine', 0.9), noise(0.6, 0.6, 600), tone(240, 200, 0.8, 'triangle', 0.14, 0.02), click(0.03, 0.4), [0.2, 0.34, 0.46].forEach((d) => click(d, 0.18))),
  // Area 13, William's fight: the turret unfolding, his laser charging for 1.5 s, and the beam.
  unfold: () => [0, 0.06, 0.13, 0.21, 0.3].forEach((d, i) => (click(d, 0.22), tone(700 + i * 160, 760 + i * 160, 0.04, 'triangle', 0.06, d))),
  charge: () => (tone(160, 640, 1.5, 'sawtooth', 0.035), tone(320, 1280, 1.5, 'sine', 0.05)),
  zap: () => (noise(0.35, 0.5, 3200, 0, 'bandpass', 0.7), tone(1900, 240, 0.4, 'sawtooth', 0.18), tone(90, 40, 0.5, 'sine', 0.6)),
  // Area 1's climb (Nov 27, later): the suppressed round that puts the lamp out (a soft cough and the slide), and the bulb going.
  silenced: () => (noise(0.07, 0.4, 700, 0, 'bandpass', 1.4), tone(320, 90, 0.07, 'triangle', 0.2), click(0.03, 0.18), noise(0.14, 0.06, 2600, 0.02, 'highpass')),
  bulb: () => (noise(0.05, 0.3, 4800, 0, 'highpass'), tone(2600, 1700, 0.06, 'triangle', 0.06), [0.04, 0.09, 0.15].forEach((d, i) => tone(3400 + i * 500, 2600, 0.08, 'triangle', 0.035, d)), tone(90, 50, 0.12, 'square', 0.03)),
  glass: () => (noise(0.3, 0.35, 5200, 0, 'highpass'), [0, 0.03, 0.07, 0.12, 0.18, 0.25].forEach((d, i) => tone(3000 + i * 380, 2200 + i * 300, 0.14, 'triangle', 0.08, d))),
  // Area 13's end, "The Shutter" (Nov 7): his work lights dying one by one, a cough, the shutter's motor and its slam, wind on the bridge,
  // the foundry door grinding, and its boom down the canyon.
  breaker: () => (click(0, 0.5), tone(120, 40, 0.35, 'square', 0.1), noise(0.25, 0.3, 520), tone(110, 38, 0.7, 'sine', 0.14, 0.03)),
  cough: () => [0, 0.24, 0.52].forEach((d, i) => (noise(0.15, 0.24 - i * 0.05, 900, d, 'bandpass', 1.2), tone(190, 120, 0.1, 'sawtooth', 0.03, d))),
  motor: () => (tone(80, 190, 1, 'sawtooth', 0.045), tone(160, 380, 1, 'triangle', 0.03), noise(0.9, 0.12, 700, 0, 'bandpass', 2), [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].forEach((d) => click(d, 0.07))),
  wind: () => [0, 0.7, 1.4, 2.1, 2.8, 3.5, 4.2].forEach((d, i) => noise(0.95, 0.06 + (i % 2) * 0.03, 360 + (i % 3) * 90, d, 'lowpass', 0.6)),
  plank: () => (tone(250, 190, 0.07, 'triangle', 0.035), noise(0.1, 0.05, 1100, 0, 'bandpass', 2)),
  grind: () => (tone(55, 48, 1.4, 'sawtooth', 0.05), [0, 0.16, 0.32, 0.48, 0.64, 0.8, 0.96, 1.12].forEach((d, i) => noise(0.24, 0.13, 280 + i * 22, d, 'bandpass', 3))),
  farboom: () => (tone(54, 24, 2.2, 'sine', 0.8), noise(1, 0.34, 260), [0.5, 1, 1.55].forEach((d, i) => tone(50, 26, 0.9, 'sine', 0.3 - i * 0.08, d))),
  flare: () => (noise(0.6, 0.18, 900, 0, 'bandpass', 0.6), tone(80, 150, 0.5, 'sine', 0.18)),
  // Mae's entrance (Area 16, mine): a paper lantern catching, a far meteor, the night pond, her umbrella whistling down, the bell on her roof.
  chime: () => (tone(1318, 1310, 0.9, 'sine', 0.05), tone(1975, 1960, 0.6, 'sine', 0.02, 0.03), noise(0.08, 0.05, 2600, 0, 'bandpass', 2)),
  meteor: () => (noise(0.7, 0.07, 3800, 0, 'bandpass', 1.4), tone(2400, 900, 0.7, 'sine', 0.012)),
  night: () => [0, 0.11, 0.22, 0.9, 1.01, 1.12, 2.1, 2.21].forEach((d, i) => tone(4200 + (i % 3) * 140, 4100, 0.05, 'sine', 0.012, d)),
  // Mae's kit (Area 17, mine): her big umbrella catching the air as it opens (a deep paper whump and the ribs), and a war fan flicked off the wrist.
  canopy: () => (noise(0.22, 0.34, 520, 0, 'bandpass', 0.9), tone(130, 70, 0.22, 'sine', 0.22), [0.04, 0.08, 0.12].forEach((d) => click(d, 0.1))),
  fanflick: () => (noise(0.05, 0.24, 3800, 0, 'highpass'), noise(0.16, 0.12, 1600, 0.02, 'bandpass', 1.4), tone(900, 420, 0.1, 'sine', 0.05)),
  brollyfall: () => (noise(1.1, 0.12, 1800, 0, 'bandpass', 3), tone(900, 1500, 1.1, 'sine', 0.02)),
  temple: () => (tone(196, 194, 3.2, 'sine', 0.22), tone(392, 389, 2.6, 'sine', 0.08), tone(588, 584, 2, 'sine', 0.035), noise(0.05, 0.2, 900)),
  // Rods' kit (Area 8, mine): the rock plug kicked out, the water coming in, the gurgle as it goes; the hook biting the roof, the line going taut,
  // the rush of the swing; the net's lead weights knocking as it opens.
  plug: () => (click(0, 0.5), tone(110, 40, 0.4, 'sine', 0.7), noise(0.5, 0.4, 700), noise(1.4, 0.22, 1600, 0.15, 'bandpass', 0.6)),
  flood: () => (swell(48, 1.6, 0.4), noise(1.6, 0.46, 600), noise(1.4, 0.26, 2400, 0.1, 'bandpass', 0.7), [0.2, 0.5, 0.8, 1.1].forEach((d) => tone(400, 900, 0.08, 'sine', 0.05, d))),
  drain: () => (noise(1.1, 0.3, 500, 0, 'bandpass', 1.4), [0, 0.15, 0.32, 0.5, 0.7, 0.86].forEach((d, i) => tone(300 - i * 20, 160, 0.1, 'sine', 0.1, d))),
  hookbite: () => (click(0, 0.5), tone(2200, 1400, 0.08, 'triangle', 0.16), noise(0.2, 0.3, 1200, 0.02)),
  twang: () => (tone(180, 150, 0.5, 'triangle', 0.18), tone(360, 300, 0.35, 'sine', 0.08), noise(0.05, 0.2, 3000)),
  swoosh: () => (noise(0.9, 0.4, 900, 0, 'bandpass', 0.8), tone(220, 110, 0.9, 'sine', 0.12)),
  weights: () => [0, 0.05, 0.11, 0.18].forEach((d, i) => (click(d, 0.2 - i * 0.03), tone(240 - i * 20, 180, 0.05, 'triangle', 0.1, d))),
  // The pistol's reload (Nov 22, mine): the empty magazine out, the full one seated, the slide let go, inside the 0.8 s.
  reload: () => (click(0, 0.22), tone(420, 300, 0.05, 'triangle', 0.06), click(0.42, 0.26), tone(260, 200, 0.05, 'triangle', 0.07, 0.42), click(0.7, 0.3), tone(900, 1200, 0.05, 'triangle', 0.05, 0.7)),
};

// A gun firing 30 times a second mustn't stack into a roar, so each sound has a minimum gap.
const GAP = { flame: 0.085, minigun: 0.06, squawk: 1.2, flap: 0.8, hushstep: 0.12, grit: 0.4, dread: 1 };
const lastPlayed = {};

export function play(name) {
  if (muted || quiet || !ac || ac.state !== 'running' || live > MAX_LIVE) return;
  const now = ac.currentTime;
  if (now - (lastPlayed[name] ?? -1) < (GAP[name] ?? 0.04)) return;
  lastPlayed[name] = now;
  SOUNDS[name]();
}

// A sound from one side and further off (pan -1 left to 1 right, vol 0-1): Shade's steps in the Shroud Hall (Nov 30, shroud.js).
export function playAt(name, pan, vol = 1) {
  if (muted || quiet || !ac || ac.state !== 'running' || live > MAX_LIVE) return;
  const v = ac.createGain();
  v.gain.value = vol;
  const p = ac.createStereoPanner();
  p.pan.value = Math.max(-1, Math.min(1, pan));
  v.connect(p).connect(sfx);
  out = v;
  play(name);
  out = null;
}


// ---------- Music: two original pieces for a Roman tournament, written out as notes and synthesised live ----------

let musicOn = true;
try {
  musicOn = localStorage.getItem('parcade-music') !== '0';
} catch {}
let musicTimer = 0;
let musicBus = null;
let songBus = null;
let song = 'menu';
// The song playing now, by name (perch.js: whether Area 7's is still on to crossfade from).
export const songNow = () => song;
let nextStep = 0;
let stepNo = 0;

export const isMusicOn = () => musicOn;

export function setMusicOn(on) {
  musicOn = on;
  try {
    localStorage.setItem('parcade-music', on ? '1' : '0');
  } catch {}
}

// How loud the song plays (0-1): Larchfall's band fades with how far you are from the tavern (client.js, which sets 1 on every screen).
let songLevel = 1;
// tau (s): how slowly it gets there (Dec 6: 0.7 for a scene's level, about 2 s to settle; docs/mix.md).
export function setSongLevel(k, tau = 0.12) {
  if (Math.abs(k - songLevel) < 0.01) return;
  songLevel = k;
  if (!songBus) return;
  const t = ac.currentTime;
  songBus.gain.cancelScheduledValues(t);
  songBus.gain.setValueAtTime(songBus.gain.value, t);
  songBus.gain.setTargetAtTime(k, t, tau);
}
// Where the song is now, in beats from its start (fractional), for whatever moves to it (larchfolk.js); null while nothing plays.
export function musicBeat(name) {
  if (song !== name || !songBus || !ac || !SONGS[song]) return null;
  const stepLen = 60 / SONGS[song].bpm / 4 / musicRate;
  return Math.max(0, stepNo - (nextStep - ac.currentTime) / stepLen) / 4;
}

// The music room (music.js, dev): where the playing song is, in sixteenths from its start (it loops at `steps`), and a jump to any step.
export function songAt() {
  const tune = SONGS[song];
  if (!tune || !songBus || !nextStep) return null;
  return { step: Math.max(0, stepNo - (nextStep - ac.currentTime) / (60 / tune.bpm / 4 / musicRate)) % tune.steps, steps: tune.steps };
}
export function seekSong(step, name = song) {
  if (!SONGS[name] || !ac) return;
  fadeSong();
  song = name;
  stepNo = Math.max(0, Math.floor(step));
  nextStep = 0;
  scheduleMusic();
}

// mix (s): a DJ's crossfade instead of a cut (Dec 6, Juno's radio): the old song plays on, fading out over `mix`, while the new one
// fades in through a small speaker's band that opens to full (`radio`).
let prev = null;
let radioIn = 0;
// Slow motion (Dec 6, Adrian: the climb's dodge slows the music too): the song carries on from the same step at `rate` of its tempo, every
// note a bit lower, the top closed down. What was booked ahead at the old speed is faded out so the change is heard at once.
let musicRate = 1;
let bend = 1;
let slowTone = null;
export function setMusicRate(r) {
  if (r === musicRate) return;
  musicRate = r;
  bend = r < 1 ? 2 ** (-5 / 12) : 1;
  if (!ac) return;
  slowTone?.frequency.setTargetAtTime(r < 1 ? 700 : 20000, ac.currentTime, r < 1 ? 0.06 : 0.2);
  if (!songBus) return;
  fadeSong();
  nextStep = 0;
  scheduleMusic();
}
// fade (s, Dec 6, Adrian: Area 2's songs rise and fall, never cut): the old song plays on while it fades out over `fade`, the new one
// (or silence) fades in over the same.
let fadeIn = 0;
export function setSong(name, mix = 0, fade = 0) {
  if (name === song) return;
  // Slow motion never outlives the song it slowed (a film left mid-dodge).
  if (musicRate !== 1) {
    musicRate = 1;
    bend = 1;
    slowTone?.frequency.setTargetAtTime(20000, ac.currentTime, 0.2);
  }
  dropPrev();
  // One family (Area 1's beat, Dec 6): the new one picks up on the step the old one is playing, so the beat never stops or restarts.
  let keep = null;
  if (SONGS[name]?.family && SONGS[name].family === SONGS[song]?.family && songBus && nextStep) {
    const back = Math.max(0, Math.floor((nextStep - ac.currentTime - 0.05) / (60 / SONGS[song].bpm / 4 / musicRate)));
    keep = [stepNo - back, nextStep - back * (60 / SONGS[song].bpm / 4 / musicRate)];
  }
  fadeIn = fade;
  if ((mix || fade) && songBus && SONGS[song] && ac) {
    const t = ac.currentTime;
    songBus.gain.cancelScheduledValues(t);
    songBus.gain.setValueAtTime(songBus.gain.value, t);
    songBus.gain.linearRampToValueAtTime(0, t + (mix || fade));
    prev = { song, bus: songBus, stepNo, nextStep, until: t + (mix || fade) };
    songBus = null;
    radioIn = mix;
  } else fadeSong();
  song = name;
  stepNo = 0;
  // The new song's first step plays now (50 ms lookahead), not after the old one's 0.2 s of queued steps: films cut on its beat.
  nextStep = 0;
  if (keep) [stepNo, nextStep] = keep;
  scheduleMusic();
}
// Dec 6 (Adrian: the hotel shown, the depot's title, "kinda epic, not too epic"): a small lift over Area 1's beat, on its next beat. A
// soft boom and cymbal, low horns swelling on D and A (they sit over every chord of the riff), one horn rising A to D. Mine.
export function sting() {
  const tune = SONGS[song];
  if (!songBus || !tune?.family) return;
  const step = 60 / tune.bpm / 4 / musicRate;
  const k = Math.ceil((stepNo - (nextStep - ac.currentTime) / step + 0.5) / 4) * 4;
  const when = nextStep - (stepNo - k) * step;
  boom(55, 0.13, when);
  drumNoise('highpass', 4200, 0.95, 0.025, when);
  for (const n of [38, 45, 50, 57]) horn(n, step * 16, when, 0.013);
  horn(57, step * 3, when + step, 0.03);
  horn(62, step * 12, when + step * 4, 0.034);
}
function dropPrev() {
  if (!prev) return;
  const old = prev.bus;
  prev = null;
  old.gain.cancelScheduledValues(ac.currentTime);
  old.gain.setTargetAtTime(0, ac.currentTime, 0.12);
  setTimeout(() => old.disconnect(), 1000);
}
// Books `tune`'s steps up to 0.5 s ahead on songBus from stepNo/nextStep.
function book(tune) {
  const stepLen = 60 / tune.bpm / 4 / musicRate;
  if (nextStep < ac.currentTime) nextStep = ac.currentTime + 0.05;
  // 0.5 s ahead (was 0.2): a heavy frame (a film's drawing, a bake) longer than that left gaps where the music cut out. A song change
  // fades the old bus, so notes queued this far ahead don't ring on.
  while (nextStep < ac.currentTime + 0.5) {
    const i = stepNo % tune.steps;
    const bar = Math.floor(i / 16);
    tune.backing(tune.chords[bar], i % 16, nextStep, stepLen, bar);
    const note = tune.notes[i];
    if (note) (tune.lead ?? trumpets)(note[0], note[1] * stepLen * 0.92, nextStep, tune.brass);
    stepNo++;
    nextStep += stepLen;
  }
}

// Long notes would otherwise ring on after a song change or the music toggle.
function fadeSong() {
  dropPrev();
  if (!songBus) return;
  const old = songBus;
  songBus = null;
  old.gain.setTargetAtTime(0, ac.currentTime, 0.12);
  setTimeout(() => old.disconnect(), 1000);
}

// A big stone hall, for the music only. Bare sawtooth notes sound like beeps without it.
function stoneHall() {
  const len = Math.floor(ac.sampleRate * 1.4);
  const echo = ac.createBuffer(2, len, ac.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = echo.getChannelData(ch);
    let dark = 0;
    for (let i = 0; i < len; i++) {
      dark += (Math.random() * 2 - 1 - dark) * 0.35;
      out[i] = dark * (1 - i / len) ** 3;
    }
  }
  return echo;
}

function startMusicBus() {
  musicBus = ac.createGain();
  musicBus.gain.value = 0.75;
  // Under water (setUnderwater): the music closes right down and sways a little; wide open otherwise.
  waterTone = ac.createBiquadFilter();
  waterTone.type = 'lowpass';
  waterTone.frequency.value = 20000;
  waterTone.Q.value = 0;
  const sway = ac.createOscillator();
  sway.frequency.value = 0.23;
  waterSway = ac.createGain();
  waterSway.gain.value = 0;
  sway.connect(waterSway).connect(waterTone.frequency);
  sway.start();
  // Wide open but for slow motion (setMusicRate), when it closes down like hearing through water.
  slowTone = ac.createBiquadFilter();
  slowTone.type = 'lowpass';
  slowTone.frequency.value = 20000;
  musicBus.connect(waterTone).connect(slowTone).connect(master);
  const hall = ac.createConvolver();
  hall.buffer = stoneHall();
  const hallLevel = ac.createGain();
  hallLevel.gain.value = 0.32;
  slowTone.connect(hall).connect(hallLevel).connect(master);
}

// Under water (Dec 6, Adrian: Rods' film, "the music continues but kind like it was playing from underwater" until you come up): the
// song closes down to its lows at once and sways, the sounds close a little, the water's own low hum comes up; coming up opens it over
// 0.9 s. fishfilm.js sets it every frame; client.js `setScreen` clears it. Mine: every number.
let waterTone = null;
let waterSway = null;
let waterBed = null;
let waterSwell = null;
let underwater = false;
export function setUnderwater(on) {
  if (on === underwater || !ac || !waterTone) return;
  underwater = on;
  const t = ac.currentTime;
  const to = (param, v, s) => (param.cancelScheduledValues(t), param.setValueAtTime(param.value, t), param.exponentialRampToValueAtTime(v, t + s));
  to(waterTone.frequency, on ? 420 : 20000, on ? 0.12 : 0.9);
  to(sfx.frequency, on ? 1700 : 20000, on ? 0.08 : 0.6);
  waterTone.Q.setTargetAtTime(on ? 2 : 0, t, 0.1);
  waterSway.gain.setTargetAtTime(on ? 70 : 0, t, 0.2);
  // Further off, as well as muffled.
  musicBus.gain.setTargetAtTime(on ? 0.56 : 0.75, t, on ? 0.08 : 0.4);
  if (!waterBed) {
    const src = ac.createBufferSource();
    src.buffer = noiseData;
    src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 170;
    waterBed = ac.createGain();
    waterBed.gain.value = 0;
    src.connect(f).connect(waterBed).connect(master);
    src.start();
    // The swell over you: the hum rising and falling every 8 s or so.
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.13;
    waterSwell = ac.createGain();
    waterSwell.gain.value = 0;
    lfo.connect(waterSwell).connect(waterBed.gain);
    lfo.start();
  }
  waterBed.gain.setTargetAtTime(on ? 0.04 : 0, t, on ? 0.08 : 0.35);
  waterSwell.gain.setTargetAtTime(on ? 0.025 : 0, t, on ? 0.08 : 0.35);
}

// Chords in D minor, lowest note first, one per bar. MIDI note numbers.
const Dm = [50, 57, 62, 65];
const Bb = [46, 58, 62, 65];
const F = [53, 57, 60, 65];
const C = [48, 55, 60, 64];
const Gm = [55, 58, 62, 67];
const Eb = [51, 58, 63, 67];
const A = [45, 57, 61, 64];

const HARP = [0, 1, 2, 3, 2, 3, 1, 2];
const GALLOP = [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1];
const WAR_DRUM = [0, 3, 6, 8, 11, 14];
// The chord's root, down where the basses and drums live: A1 to G#2.
const low = (chord) => 33 + ((chord[0] - 33) % 12);

// Melodies are pairs: note, then length in sixteenths. A note of 0 is a rest. Each line is one bar.
export const SONGS = {
  // A slow procession into the arena: dotted trumpet calls over held strings, a harp and kettle drums.
  menu: {
    bpm: 72,
    brass: 0.036,
    chords: [Dm, Bb, F, C, Gm, Dm, Eb, A, F, C, Dm, Bb, Gm, A, Dm, A],
    melody: [
      62, 3, 62, 1, 69, 8, 67, 2, 65, 2,
      65, 6, 67, 2, 65, 4, 62, 4,
      60, 3, 60, 1, 65, 4, 69, 8,
      67, 8, 64, 4, 60, 4,
      62, 3, 62, 1, 67, 4, 70, 8,
      69, 6, 67, 2, 65, 4, 62, 4,
      67, 6, 70, 2, 67, 4, 63, 4,
      64, 12, 0, 4,
      69, 3, 69, 1, 72, 4, 77, 8,
      76, 6, 74, 2, 72, 4, 67, 4,
      69, 3, 69, 1, 74, 4, 77, 8,
      74, 6, 72, 2, 70, 4, 65, 4,
      67, 6, 69, 2, 70, 4, 74, 4,
      73, 6, 74, 2, 76, 8,
      74, 12, 0, 4,
      64, 3, 64, 1, 61, 4, 57, 8,
    ],
    backing(chord, s, when, step, bar) {
      const root = low(chord);
      if (s === 0) {
        for (const n of chord) musicNote(n, step * 16, when, { vol: 0.017, cut: 1500, attack: 0.5, release: 0.6 });
        musicNote(root + 12, step * 16, when, { vol: 0.05, cut: 600, attack: 0.2, release: 0.5 });
        boom(noteHz(root), 0.15, when);
        if (bar % 8 === 0) drumNoise('highpass', 5500, 0.95, 0.03, when);
      }
      if (s % 2 === 0) musicNote(chord[HARP[s / 2]] + 12, 0.01, when, { type: 'triangle', vol: 0.05, cut: 4000, attack: 0.004, release: 1.1 });
      if (s === 8) boom(noteHz(root), 0.09, when);
      if (bar % 2 === 1 && s >= 14) boom(noteHz(root), 0.05, when);
      if (s === 12 || s === 14) drumNoise('bandpass', 1900, 0.09, 0.03, when);
    },
  },
  // The battle: galloping low strings and war drums, trumpets on top, then a broad heroic middle and a call and answer.
  fight: {
    bpm: 132,
    brass: 0.04,
    chords: [Dm, Dm, Bb, C, Dm, Dm, Gm, A, F, C, Dm, Bb, Gm, Eb, A, A, Dm, Dm, Eb, Eb, Dm, C, A, A],
    melody: [
      74, 3, 74, 1, 74, 2, 69, 2, 74, 4, 77, 4,
      76, 3, 77, 1, 76, 2, 74, 2, 69, 8,
      70, 3, 70, 1, 70, 2, 65, 2, 70, 4, 74, 4,
      72, 3, 74, 1, 72, 2, 70, 2, 67, 8,
      77, 3, 77, 1, 77, 2, 76, 2, 74, 4, 81, 4,
      79, 3, 77, 1, 76, 2, 77, 2, 74, 8,
      70, 2, 74, 2, 79, 8, 77, 2, 76, 2,
      76, 4, 73, 4, 69, 8,
      69, 8, 72, 8,
      76, 12, 74, 2, 72, 2,
      74, 8, 77, 8,
      77, 12, 74, 4,
      79, 8, 77, 4, 74, 4,
      75, 8, 70, 8,
      73, 12, 76, 4,
      81, 12, 0, 4,
      62, 3, 62, 1, 65, 4, 69, 8,
      0, 16,
      63, 3, 63, 1, 67, 4, 70, 8,
      0, 16,
      62, 3, 62, 1, 65, 4, 69, 4, 74, 4,
      72, 3, 72, 1, 67, 4, 64, 8,
      64, 3, 64, 1, 69, 4, 73, 8,
      76, 3, 76, 1, 76, 2, 76, 2, 76, 8,
    ],
    backing(chord, s, when, step, bar) {
      const root = low(chord);
      if (s === 0) {
        for (const n of chord) musicNote(n, step * 16, when, { vol: 0.012, cut: 1600, attack: 0.15, release: 0.3 });
        musicNote(root, step * 16, when, { vol: 0.045, cut: 450, attack: 0.03, release: 0.2 });
        if (bar % 8 === 0) drumNoise('highpass', 5500, 0.95, 0.04, when);
      }
      if (GALLOP[s]) musicNote(root + (s >= 14 ? 19 : 12), step * 0.7, when, { vol: s % 4 === 0 ? 0.055 : 0.034, cut: 1100, attack: 0.005, release: 0.05 });
      if (WAR_DRUM.includes(s)) boom(noteHz(root), s % 8 === 0 ? 0.13 : 0.085, when);
      if (s === 4 || s === 12) drumNoise('bandpass', 1900, 0.12, 0.07, when);
      if (bar % 4 === 3 && s > 12) drumNoise('bandpass', 1900, 0.08, 0.05, when);
    },
  },
  // Area 1's train, side by side (Nov 28, later, Adrian's G: the theme rises under Parcademy's fight). Mine: a broad brass march over the
  // gallop, brighter than the fight (its chords lean to B flat and F), the kettle drums rolling into every fourth bar.
  sides: {
    bpm: 112,
    brass: 0.042,
    chords: [Dm, Bb, F, C, Dm, Bb, Gm, A, Bb, F, C, Dm, Gm, Eb, A, A],
    melody: [
      62, 4, 69, 6, 67, 2, 65, 2, 64, 2,
      65, 6, 67, 2, 70, 8,
      69, 3, 69, 1, 72, 4, 69, 4, 65, 4,
      67, 12, 0, 4,
      74, 4, 72, 2, 70, 2, 69, 4, 65, 4,
      70, 6, 69, 2, 67, 4, 62, 4,
      67, 3, 67, 1, 70, 4, 74, 8,
      73, 12, 0, 4,
      74, 6, 77, 2, 74, 4, 70, 4,
      72, 6, 69, 2, 72, 8,
      76, 3, 76, 1, 74, 4, 72, 4, 67, 4,
      69, 12, 0, 4,
      70, 3, 70, 1, 74, 4, 79, 8,
      77, 6, 75, 2, 74, 4, 70, 4,
      73, 4, 76, 4, 81, 8,
      81, 8, 0, 8,
    ],
    backing(chord, s, when, step, bar) {
      const root = low(chord);
      if (s === 0) {
        for (const n of chord) musicNote(n, step * 16, when, { vol: 0.014, cut: 1700, attack: 0.2, release: 0.4 });
        musicNote(root, step * 16, when, { vol: 0.045, cut: 480, attack: 0.04, release: 0.25 });
      }
      if (GALLOP[s]) musicNote(root + 12, step * 0.7, when, { vol: s % 4 === 0 ? 0.05 : 0.03, cut: 1200, attack: 0.005, release: 0.05 });
      if (s === 0 || s === 8) boom(noteHz(root), s === 0 ? 0.13 : 0.09, when);
      if (s === 4 || s === 12) drumNoise('bandpass', 1900, 0.11, 0.06, when);
      if (bar % 4 === 3 && s >= 8) drumNoise('bandpass', 380, 0.1, 0.012 + (s - 8) * 0.004, when);
      if (s % 2 === 0 && bar % 2 === 1) musicNote(chord[HARP[s / 2]] + 12, 0.01, when, { type: 'triangle', vol: 0.035, cut: 4000, attack: 0.004, release: 0.8 });
    },
  },
  // Area 13's run from the cage (Nov 29): the games with the beasts loose. Low strings driving in eighths, kettle drums, a horn call over them.
  chase: {
    bpm: 138,
    brass: 0.038,
    chords: [Dm, Dm, Bb, A, Dm, Gm, Bb, A],
    melody: [
      62, 2, 62, 2, 65, 4, 69, 6, 67, 2,
      65, 4, 64, 4, 62, 8,
      70, 6, 69, 2, 65, 8,
      69, 2, 67, 2, 64, 4, 61, 8,
      74, 4, 74, 2, 72, 2, 69, 8,
      70, 6, 67, 2, 74, 8,
      77, 4, 74, 4, 70, 8,
      73, 4, 76, 4, 69, 4, 0, 4,
    ],
    backing(chord, s, when, step, bar) {
      const root = low(chord);
      if (s === 0) for (const n of chord) musicNote(n, step * 16, when, { vol: 0.012, cut: 1500, attack: 0.12, release: 0.3 });
      if (s % 2 === 0) musicNote(s % 8 === 6 ? root + 19 : root + 12, step * 0.9, when, { vol: s % 4 === 0 ? 0.05 : 0.032, cut: 1100, attack: 0.004, release: 0.04 });
      if (s === 0 || s === 6 || s === 8) boom(noteHz(root), s === 0 ? 0.14 : 0.09, when);
      if (s === 4 || s === 12 || (bar % 2 === 1 && s >= 13)) drumNoise('bandpass', 1900, 0.09, 0.05, when);
      if (bar % 4 === 3 && s >= 8) drumNoise('bandpass', 380, 0.1, 0.012 + (s - 8) * 0.005, when);
    },
  },
  // Area 13's end (Nov 7): William limping across the bridge. After the games, not during them: one slow, noble horn line over held strings,
  // a harp note now and then, and a kettle-drum roll that swells as the foundry door opens. The escape cuts it on the boom.
  elegy: {
    bpm: 63,
    brass: 0.03,
    chords: [Dm, Bb, Gm, A],
    melody: [
      62, 4, 65, 2, 69, 6, 67, 2, 65, 2,
      70, 6, 69, 2, 67, 4, 65, 4,
      67, 4, 70, 4, 74, 6, 72, 2,
      73, 8, 69, 8,
    ],
    backing(chord, s, when, step, bar) {
      const root = low(chord);
      if (s === 0) {
        for (const n of chord) musicNote(n, step * 16, when, { vol: 0.015, cut: 1300, attack: 0.9, release: 1.2 });
        musicNote(root + 12, step * 16, when, { vol: 0.045, cut: 500, attack: 0.5, release: 1 });
        boom(noteHz(root), 0.08, when);
      }
      if (s % 4 === 2) musicNote(chord[(s / 4 + bar) % 4] + 12, 0.01, when, { type: 'triangle', vol: 0.035, cut: 3600, attack: 0.004, release: 1.6 });
      // The swell: from the second bar's middle, a roll building to the door.
      if (bar >= 1 && s >= 8) drumNoise('bandpass', 380, 0.12, 0.012 + (s - 8) * 0.004, when);
      if (bar >= 1 && s === 12) boom(noteHz(root), 0.1, when);
    },
  },
  // Mae's night at the Five Eaves (Area 16, mine): the tournament slowed under the stars. A harp running up and down like water, held strings,
  // soft kettle drums, the trumpets carrying one long line, and a temple bell every fourth bar.
  eaves: {
    bpm: 84,
    brass: 0.032,
    chords: [Dm, Bb, Gm, A, Dm, F, C, A, Bb, F, Gm, Dm, Eb, Bb, Gm, A],
    melody: [
      62, 6, 65, 2, 69, 8,
      70, 6, 69, 2, 65, 4, 62, 4,
      67, 8, 70, 4, 74, 4,
      73, 12, 0, 4,
      74, 6, 72, 2, 69, 8,
      72, 4, 69, 4, 65, 8,
      67, 6, 64, 2, 60, 8,
      61, 4, 64, 4, 69, 8,
      70, 6, 74, 2, 77, 8,
      77, 4, 76, 4, 72, 8,
      74, 6, 70, 2, 67, 8,
      69, 12, 0, 4,
      67, 6, 70, 2, 75, 8,
      74, 4, 70, 4, 65, 8,
      67, 4, 70, 4, 74, 4, 72, 4,
      73, 8, 69, 4, 0, 4,
    ],
    backing(chord, s, when, step, bar) {
      const root = low(chord);
      if (s === 0) {
        for (const n of chord) musicNote(n, step * 16, when, { vol: 0.014, cut: 1300, attack: 0.6, release: 0.8 });
        musicNote(root + 12, step * 16, when, { vol: 0.045, cut: 500, attack: 0.25, release: 0.6 });
        boom(noteHz(root), 0.12, when);
        if (bar % 4 === 0) musicNote(chord[3] + 24, 0.02, when, { type: 'sine', vol: 0.03, cut: 6000, attack: 0.003, release: 2.4 });
      }
      if (s % 2 === 0) musicNote(chord[HARP[s / 2]] + (s >= 8 ? 24 : 12), 0.01, when, { type: 'triangle', vol: 0.04, cut: 4200, attack: 0.004, release: 0.9 });
      if (s === 8) boom(noteHz(root), 0.07, when);
      if (bar % 4 === 3 && s === 12) drumNoise('highpass', 5200, 0.6, 0.02, when);
    },
  },
};

for (const tune of Object.values(SONGS)) {
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

const noteHz = (n) => 440 * 2 ** ((n - 69) / 12) * bend;

function musicNote(n, dur, when, { type = 'sawtooth', vol, cut, attack = 0.01, release = 0.1, detune = 0, to = songBus }) {
  const o = ac.createOscillator();
  const f = ac.createBiquadFilter();
  const v = ac.createGain();
  const end = when + Math.max(dur, attack);
  o.type = type;
  o.frequency.value = noteHz(n);
  o.detune.value = detune;
  // The tone opens up as the note speaks, the way a bow or a breath does.
  f.frequency.setValueAtTime(cut * 0.45, when);
  f.frequency.exponentialRampToValueAtTime(cut, when + attack * 2);
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + attack);
  v.gain.setValueAtTime(vol, end);
  v.gain.exponentialRampToValueAtTime(0.0001, end + release);
  o.connect(f).connect(v).connect(to);
  o.start(when);
  o.stop(end + release + 0.02);
}

function trumpets(n, dur, when, vol) {
  for (const detune of [-7, 7]) musicNote(n, dur, when, { vol, cut: Math.min(noteHz(n) * 4, 5000), detune, attack: 0.04, release: 0.16 });
}

function drumNoise(type, hz, dur, vol, when) {
  const src = ac.createBufferSource();
  src.buffer = noiseData;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  const v = ac.createGain();
  v.gain.setValueAtTime(vol, when);
  v.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(f).connect(v).connect(songBus);
  src.start(when, Math.random() * (1 - dur), dur);
}

function boom(hz, vol, when) {
  const o = ac.createOscillator();
  const v = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(hz * 1.7, when);
  o.frequency.exponentialRampToValueAtTime(hz, when + 0.06);
  v.gain.setValueAtTime(vol, when);
  v.gain.exponentialRampToValueAtTime(0.0001, when + 0.45);
  o.connect(v).connect(songBus);
  o.start(when);
  o.stop(when + 0.47);
  // Phone speakers can't play the low part, so the drum skin has to carry the hit there.
  drumNoise('bandpass', 420, 0.07, vol * 0.6, when);
}

// Looks a little ahead on a slow timer and books the notes, so a busy frame can't make the music stumble.
function scheduleMusic() {
  // A name with no song, like the opening scene's 'none', is silence.
  if (!ac || ac.state !== 'running' || muted || !musicOn || document.hidden || !SONGS[song]) {
    // Fading out into silence: the old song is still booked till it's gone.
    if (prev && ac?.state === 'running' && !muted && musicOn && !document.hidden) return bookPrev();
    nextStep = 0;
    radioIn = 0;
    fadeSong();
    return;
  }
  if (!songBus) {
    songBus = ac.createGain();
    const t = ac.currentTime;
    // trim (Dec 6): a song's own level against the others, measured (docs/mix.md "Measuring"); the bus's gain stays the scene's level.
    const trim = SONGS[song]?.trim ?? 1;
    let out = musicBus;
    if (trim !== 1) {
      out = ac.createGain();
      out.gain.value = trim;
      out.connect(musicBus);
    }
    if (radioIn) {
      // Out of a little speaker first: no lows, no highs; then the band opens and it fills the room.
      const hp = ac.createBiquadFilter();
      const lp = ac.createBiquadFilter();
      hp.type = 'highpass';
      lp.type = 'lowpass';
      hp.frequency.setValueAtTime(420, t);
      hp.frequency.setValueAtTime(420, t + radioIn * 0.45);
      hp.frequency.exponentialRampToValueAtTime(20, t + radioIn);
      lp.frequency.setValueAtTime(2400, t);
      lp.frequency.setValueAtTime(2400, t + radioIn * 0.45);
      lp.frequency.exponentialRampToValueAtTime(20000, t + radioIn);
      songBus.gain.setValueAtTime(songLevel * 0.35, t);
      songBus.gain.linearRampToValueAtTime(songLevel, t + radioIn);
      songBus.connect(hp).connect(lp).connect(out);
      radioIn = 0;
    } else if (fadeIn) {
      songBus.gain.setValueAtTime(0, t);
      songBus.gain.linearRampToValueAtTime(songLevel, t + fadeIn);
      songBus.connect(out);
    } else {
      songBus.gain.value = songLevel;
      songBus.connect(out);
    }
    fadeIn = 0;
  }
  book(SONGS[song]);
  if (prev) bookPrev();
}
// The outgoing song of a crossfade keeps playing on its own bus till it's faded out.
function bookPrev() {
  if (ac.currentTime > prev.until) return dropPrev();
  const swap = () => ([songBus, stepNo, nextStep, prev.bus, prev.stepNo, prev.nextStep] = [prev.bus, prev.stepNo, prev.nextStep, songBus, stepNo, nextStep]);
  swap();
  book(SONGS[prev.song]);
  swap();
}


// ---------- Mech William (Area 14, docs/mech.md): every sound he makes, and his music, which builds by stage ----------
const pitch = (lo, hi) => lo + Math.random() * (hi - lo);
Object.assign(SOUNDS, {
  // A deep iron footfall, a little different each time, with a breath of piston under it.
  mechstep: () => {
    const f = pitch(62, 84);
    tone(f, f * 0.5, 0.42, 'sine', 0.62);
    noise(0.14, 0.32, 520);
    tone(pitch(380, 460), 300, 0.22, 'triangle', 0.07, 0.01);
    noise(0.16, 0.05, 5200, 0.04, 'highpass');
  },
  hiss: () => (noise(0.55, 0.22, 5200, 0, 'highpass'), noise(0.4, 0.1, 2200, 0.05, 'bandpass', 0.8)),
  // Stacks blasting as he leaves the ground.
  chuff: () => (noise(0.35, 0.4, 420), tone(70, 48, 0.3, 'sawtooth', 0.12)),
  // Area 13's station (Dec 1): the Boss's train whistling for the narrow bore, three notes together.
  trainhorn: () => (swell(466, 1.3, 0.05, 'triangle'), swell(587, 1.3, 0.05, 'triangle'), swell(698, 1.3, 0.035, 'sawtooth'), noise(1.3, 0.05, 1800, 0, 'bandpass', 2)),
  slamboom: () => {
    tone(84, 24, 1, 'sine', 0.95);
    noise(0.8, 0.7, 650);
    tone(170, 52, 0.5, 'sawtooth', 0.26);
    click(0.02, 0.45);
    [0.12, 0.2, 0.31, 0.44, 0.6].forEach((d, i) => click(d, 0.2 - i * 0.03));
  },
  // The core charging for 1.5 s: a rising whine.
  corewhine: () => (tone(180, 1700, 1.5, 'sawtooth', 0.028), tone(360, 3400, 1.5, 'sine', 0.045), noise(1.5, 0.05, 3000, 0, 'bandpass', 2)),
  beamfire: () => (noise(1, 0.5, 2300, 0, 'bandpass', 0.5), tone(110, 58, 1, 'sawtooth', 0.28), tone(1900, 1500, 0.9, 'sine', 0.07), tone(68, 40, 0.8, 'sine', 0.7)),
  vent: () => (noise(0.8, 0.26, 4600, 0, 'highpass'), click(0.5, 0.35), tone(190, 110, 0.12, 'triangle', 0.3, 0.52)),
  maghum: () => (swell(58, 2.6, 0.34), swell(116, 2.6, 0.1, 'triangle'), swell(232, 2.2, 0.025, 'square', 0.2)),
  lever: () => (click(0, 0.3), tone(150, 90, 0.1, 'triangle', 0.26, 0.03)),
  geartoss: () => (tone(220, 520, 0.22, 'sine', 0.2), noise(0.22, 0.2, 900), click(0, 0.3)),
  // A beer bottle tipping onto steel: a hollow glass clonk, a short rattle as it turns.
  bottletip: () => (click(0, 0.1), tone(1150, 1050, 0.12, 'triangle', 0.08), tone(2350, 2200, 0.08, 'sine', 0.035), tone(1100, 1040, 0.06, 'triangle', 0.035, 0.08), noise(0.25, 0.03, 2400, 0.05, 'bandpass', 3)),
  // The gear's ringing roll.
  gearroll: () => (tone(880, 850, 0.5, 'triangle', 0.05), tone(1320, 1290, 0.4, 'sine', 0.025), noise(0.3, 0.05, 2600, 0, 'bandpass', 3)),
  gearsplash: () => (noise(0.3, 0.4, 1500, 0, 'bandpass', 0.7), tone(260, 90, 0.3, 'sine', 0.3), noise(0.8, 0.22, 5200, 0.12, 'highpass')),
  // His arm cannon: the pistol's crack with more iron behind it, and the casing kicking out.
  cannon: () => {
    noise(0.05, 0.58, 2300, 0, 'bandpass', 0.6);
    tone(190, 44, 0.2, 'triangle', 0.6);
    noise(0.22, 0.18, 1200);
    click(0.07, 0.16);
  },
  casing: () => tone(pitch(2600, 3400), 2400, 0.05, 'triangle', 0.04),
  // A bullet on his plate. The pitch moves every hit so a burst doesn't drone.
  ping: () => {
    const f = pitch(1500, 2400);
    tone(f, f * 0.93, 0.16, 'triangle', 0.13);
    tone(f * 1.52, f * 1.44, 0.1, 'sine', 0.05);
    noise(0.03, 0.12, 5200, 0, 'highpass');
  },
  // A hit on the bare core: duller, and it spits.
  corehit: () => (tone(420, 160, 0.2, 'sawtooth', 0.16), noise(0.2, 0.3, 1800, 0, 'bandpass', 0.8)),
  platesburst: () => {
    noise(0.45, 0.8, 2500, 0, 'bandpass', 0.6);
    tone(300, 70, 0.6, 'sawtooth', 0.3);
    tone(110, 34, 0.8, 'sine', 0.7);
    [0.08, 0.17, 0.29, 0.41, 0.58, 0.74].forEach((d, i) => (click(d, 0.3 - i * 0.03), tone(pitch(900, 1800), 700, 0.12, 'triangle', 0.06, d)));
  },
  // Furnace Floor: the roar rising through the warning, and the floor at full heat.
  furnace: () => (swell(42, 2.4, 0.36, 'sawtooth'), noise(2.2, 0.16, 380), noise(2, 0.07, 4800, 0.4, 'highpass')),
  roar: () => (swell(46, 4, 0.3, 'sawtooth'), noise(4, 0.2, 300), noise(3.6, 0.05, 3600, 0.2, 'bandpass', 0.6)),
  sizzle: () => (noise(0.45, 0.34, 6000, 0, 'highpass'), [0, 0.05, 0.11, 0.19].forEach((d) => click(d, 0.12))),
  // The short yelp off the hot metal.
  ouch: () => (tone(620, 980, 0.07, 'triangle', 0.12), tone(980, 560, 0.12, 'triangle', 0.1, 0.06)),
  // Plates ticking as they cool.
  cooltick: () => [0, 0.21, 0.37, 0.62, 0.8].forEach((d, i) => click(d, 0.16 - i * 0.02)),
  clampcable: () => (noise(0.4, 0.2, 2200, 0, 'bandpass', 2), [0, 0.1, 0.2, 0.3].forEach((d) => click(d, 0.24)), tone(120, 60, 0.2, 'sine', 0.5, 0.36)),
  // Seams going one after another as he tips.
  pop: () => (noise(0.2, 0.55, 1400), tone(150, 40, 0.3, 'sine', 0.55), click(0, 0.3)),
  explode: () => (noise(0.06, 0.8, 2000, 0, 'bandpass', 0.6), tone(130, 22, 0.9, 'sine', 0.95), noise(0.9, 0.6, 800), noise(0.5, 0.3, 3200, 0.05, 'bandpass', 0.7)),
  bigsplash: () => (noise(1.4, 0.6, 900), tone(200, 40, 1.2, 'sine', 0.7), noise(2.2, 0.32, 4200, 0.3, 'highpass'), [0.1, 0.3, 0.5].forEach((d) => tone(500, 1200, 0.1, 'sine', 0.06, d))),
  cough: () => [0, 0.22, 0.5].forEach((d, i) => noise(0.12, 0.28 - i * 0.06, 640, d, 'bandpass', 1.6)),
  // Greg's howl when William's power goes (Dec 7, Adrian's beat; the sound mine): a long rising cry that breaks, twice.
  howl: () => [0, 1.3].forEach((d, i) => (tone(420 - i * 40, 760 - i * 60, 0.9, 'sine', 0.09, d), tone(760 - i * 60, 520, 0.5, 'sine', 0.07, d + 0.9), tone(840, 1500, 0.9, 'triangle', 0.012, d))),
  // Mech William's new kit (Dec 7, mine): heavy iron and steam, all under the guns' level.
  mortar: () => (tone(110, 38, 0.32, 'sine', 0.55), noise(0.22, 0.34, 700), tone(900, 420, 0.9, 'sine', 0.03, 0.2)),
  shellboom: () => (noise(0.05, 0.6, 2200, 0, 'bandpass', 0.6), tone(120, 24, 0.7, 'sine', 0.8), noise(0.7, 0.45, 900), noise(0.4, 0.2, 3000, 0.05, 'bandpass', 0.7)),
  rocketboom: () => (noise(0.06, 0.7, 2400, 0, 'bandpass', 0.6), tone(140, 20, 0.85, 'sine', 0.85), noise(0.85, 0.5, 800), noise(0.5, 0.25, 3600, 0.04, 'bandpass', 0.7)),
  rocketgo: () => (noise(0.6, 0.3, 2600, 0, 'bandpass', 1.2), tone(220, 520, 0.5, 'sawtooth', 0.05), click(0, 0.25)),
  lockbeep: () => (tone(1320, 1320, 0.07, 'square', 0.07), tone(1760, 1760, 0.09, 'square', 0.07, 0.1)),
  ventblast: () => (noise(1.0, 0.36, 5200, 0, 'highpass'), noise(0.6, 0.3, 900), tone(90, 50, 0.6, 'sine', 0.3)),
  chargeroar: () => (swell(62, 1.1, 0.3, 'sawtooth'), noise(1.0, 0.2, 4200, 0, 'highpass'), tone(80, 160, 1.0, 'triangle', 0.18)),
  chargecrash: () => (noise(0.08, 0.8, 1800, 0, 'bandpass', 0.6), tone(90, 20, 1.1, 'sine', 0.9), noise(1.0, 0.5, 1200), [0.12, 0.3, 0.5].forEach((d) => tone(pitch(900, 1500), 700, 0.2, 'triangle', 0.06, d))),
  discwhine: () => (tone(200, 2200, 1.0, 'sawtooth', 0.05), noise(1.0, 0.1, 5200, 0, 'highpass'), tone(400, 4400, 1.0, 'sine', 0.025)),
  discswing: () => (noise(0.3, 0.45, 3200, 0, 'bandpass', 0.9), tone(2400, 900, 0.3, 'sawtooth', 0.08)),
  discgrind: () => (noise(0.4, 0.5, 2600, 0, 'bandpass', 0.8), tone(3200, 1800, 0.35, 'sawtooth', 0.1), tone(160, 60, 0.4, 'sine', 0.5)),
  minispin: () => (tone(60, 900, 1.0, 'sawtooth', 0.05), noise(1.0, 0.08, 3000, 0, 'bandpass', 2)),
  miniburst: () => [0, 0.1, 0.2, 0.3, 0.4].forEach((d) => (noise(0.04, 0.32, 2400, d, 'bandpass', 0.7), tone(170, 60, 0.08, 'triangle', 0.3, d))),
  twowake: () => (tone(40, 120, 1.4, 'sawtooth', 0.2), noise(1.2, 0.18, 600), [0.4, 0.9].forEach((d) => tone(600, 300, 0.2, 'square', 0.05, d))),
  twoshot: () => (noise(0.1, 0.7, 2000, 0, 'bandpass', 0.6), tone(220, 30, 1.2, 'sawtooth', 0.4), noise(1.2, 0.4, 1200)),
  scanbeep: () => (tone(880, 880, 0.12, 'square', 0.06), tone(660, 660, 0.18, 'square', 0.05, 0.14)),
  netrip: () => (noise(0.35, 0.4, 2400, 0, 'bandpass', 1.4), click(0.1, 0.3), click(0.2, 0.25)),
  trapcrunch: () => (noise(0.18, 0.5, 2000, 0, 'bandpass', 1), tone(400, 120, 0.2, 'triangle', 0.25), click(0.05, 0.3)),
  swat: () => (tone(1800, 1400, 0.2, 'triangle', 0.15), noise(0.12, 0.3, 3000, 0, 'bandpass', 1)),
  wallsmash: () => (noise(0.08, 0.7, 1200, 0, 'bandpass', 0.6), tone(110, 30, 0.9, 'sine', 0.8), noise(1.4, 0.4, 700), [0.25, 0.5, 0.8].forEach((d) => noise(0.15, 0.2, 900, d, 'bandpass', 1))),
  plankcrack: () => (noise(0.06, 0.45, 2600, 0, 'bandpass', 2), tone(500, 200, 0.12, 'triangle', 0.12)),
  plankbreak: () => (noise(0.1, 0.55, 2000, 0, 'bandpass', 1.5), noise(0.5, 0.25, 900, 0.05), tone(300, 90, 0.3, 'triangle', 0.2)),
  gasboom: () => (noise(0.1, 0.9, 1600, 0, 'bandpass', 0.6), tone(100, 18, 1.4, 'sine', 1.0), noise(1.4, 0.6, 900), noise(0.8, 0.3, 3800, 0.1, 'bandpass', 0.7)),
});

// Mech William's music (mine): one D minor processional, built up by stage. Stage 1 the theme; stage 2 heavier drums under it;
// stage 3 faster with a brass line over it; the knockout cuts to silence ('none'), then a low, sad close.
const MECH_CHORDS = [Dm, Dm, Bb, A, Gm, Dm, Eb, A, F, C, Dm, Bb, Gm, A, Dm, A];
const MECH_MELODY = [
  62, 4, 65, 2, 69, 2, 74, 8,
  72, 3, 70, 1, 69, 4, 65, 8,
  70, 4, 69, 2, 67, 2, 65, 4, 62, 4,
  64, 6, 61, 2, 57, 8,
  67, 4, 70, 2, 74, 2, 79, 8,
  77, 3, 76, 1, 74, 4, 69, 8,
  70, 4, 72, 2, 74, 2, 75, 4, 74, 4,
  73, 12, 0, 4,
  69, 4, 72, 4, 77, 8,
  76, 3, 74, 1, 72, 4, 67, 8,
  69, 4, 74, 4, 77, 4, 74, 4,
  70, 8, 65, 8,
  67, 3, 67, 1, 70, 4, 74, 8,
  73, 6, 71, 2, 69, 8,
  74, 12, 0, 4,
  64, 3, 64, 1, 61, 4, 57, 8,
];
// The march under all three: held strings, a low bow on every beat, the big drum on 1 and 3.
function mechMarch(chord, s, when, step, bar) {
  const root = low(chord);
  if (s === 0) {
    for (const n of chord) musicNote(n, step * 16, when, { vol: 0.013, cut: 1400, attack: 0.3, release: 0.5 });
    musicNote(root + 12, step * 16, when, { vol: 0.045, cut: 520, attack: 0.08, release: 0.4 });
    if (bar % 8 === 0) drumNoise('highpass', 5500, 0.9, 0.035, when);
  }
  if (s % 4 === 0) musicNote(root + 12, step * 2, when, { vol: 0.04, cut: 900, attack: 0.01, release: 0.12 });
  if (s === 0 || s === 8) boom(noteHz(root), 0.12, when);
  if (s === 12) drumNoise('bandpass', 1800, 0.1, 0.05, when);
}
SONGS.mech1 = { bpm: 92, brass: 0.038, chords: MECH_CHORDS, melody: MECH_MELODY, backing: mechMarch };
SONGS.mech2 = {
  bpm: 92,
  brass: 0.038,
  chords: MECH_CHORDS,
  melody: MECH_MELODY,
  backing(chord, s, when, step, bar) {
    mechMarch(chord, s, when, step, bar);
    const root = low(chord);
    if (WAR_DRUM.includes(s)) boom(noteHz(root) * 0.75, s % 8 === 0 ? 0.14 : 0.09, when);
    if (s === 4 || s === 12) drumNoise('bandpass', 1500, 0.14, 0.07, when);
    if (bar % 2 === 1 && s >= 13) boom(noteHz(root), 0.07, when);
  },
};
SONGS.mech3 = {
  bpm: 108,
  brass: 0.04,
  chords: MECH_CHORDS,
  melody: MECH_MELODY,
  backing(chord, s, when, step, bar) {
    SONGS.mech2.backing(chord, s, when, step, bar);
    const root = low(chord);
    if (GALLOP[s]) musicNote(root + 12, step * 0.7, when, { vol: s % 4 === 0 ? 0.045 : 0.028, cut: 1000, attack: 0.005, release: 0.05 });
    // The brass line over the top: the chord's top note an octave up, on 1 and 3.
    if (s === 0 || s === 8) trumpets(chord[3] + 12, step * 7, when, 0.02);
  },
};
SONGS.mechend = {
  bpm: 56,
  brass: 0.022,
  chords: [Dm, Bb, Gm, A],
  melody: [69, 8, 65, 8, 70, 8, 65, 8, 67, 8, 62, 8, 61, 12, 0, 4],
  backing(chord, s, when, step, bar) {
    const root = low(chord);
    if (s === 0) {
      for (const n of chord) musicNote(n, step * 16, when, { vol: 0.012, cut: 1100, attack: 0.8, release: 1 });
      musicNote(root + 12, step * 16, when, { vol: 0.04, cut: 420, attack: 0.4, release: 0.8 });
      boom(noteHz(root), 0.08, when);
    }
    if (s % 4 === 0) musicNote(chord[HARP[s / 2]] + 12, 0.01, when, { type: 'triangle', vol: 0.035, cut: 3600, attack: 0.004, release: 1.2 });
  },
};
// Area 1's brute (Nov 26, Adrian liked the pitch: war drums and low brass): the tournament's champion walking out, stern and heavy, the
// drums on every beat with a big one on 1 and 3, a low bowed root under a trumpet line that stays in the middle; under the gunshots.
SONGS.brute = {
  bpm: 100,
  brass: 0.032,
  chords: [Dm, Dm, Bb, A, Dm, Gm, Eb, A],
  melody: [
    62, 4, 62, 2, 65, 2, 69, 8,
    67, 3, 65, 1, 64, 4, 62, 8,
    65, 4, 65, 2, 70, 2, 74, 8,
    73, 6, 69, 2, 64, 8,
    62, 4, 62, 2, 65, 2, 69, 4, 74, 4,
    70, 6, 67, 2, 62, 8,
    67, 4, 70, 4, 75, 8,
    73, 12, 0, 4,
  ],
  backing(chord, s, when, step, bar) {
    const root = low(chord);
    if (s === 0) {
      for (const n of chord) musicNote(n - 12, step * 16, when, { vol: 0.012, cut: 900, attack: 0.2, release: 0.4 });
      musicNote(root, step * 16, when, { vol: 0.05, cut: 380, attack: 0.05, release: 0.3 });
      if (bar % 4 === 0) drumNoise('highpass', 5500, 0.9, 0.035, when);
    }
    if (s % 4 === 0) boom(noteHz(root) * 0.75, s % 8 === 0 ? 0.16 : 0.1, when);
    if (s === 6 || s === 14) boom(noteHz(root), 0.07, when);
    if (s === 4 || s === 12) drumNoise('bandpass', 1500, 0.12, 0.06, when);
    if (s % 2 === 0) musicNote(root + 12, step * 0.8, when, { vol: 0.03, cut: 700, attack: 0.005, release: 0.06 });
  },
};
Object.assign(SOUNDS, {
  // His film: a floodlight's breaker thrown, the lamp clunking on.
  floodclunk: () => (click(0, 0.5), tone(96, 52, 0.28, 'sine', 0.5), noise(0.1, 0.32, 1800, 0, 'bandpass', 0.8), tone(1200, 1180, 0.4, 'sine', 0.02, 0.05)),
});
for (const name of ['mech1', 'mech2', 'mech3', 'mechend', 'brute']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}


// ---------- Area 15, Lantern Row (Adrian, Nov 8: "a japanese themed one"): original, written here, mine ----------
// Five notes only, D Eb G A Bb (the old in scale), so it sits in the game's D but sounds of the town. A bamboo flute carries the tune over
// a plucked zither, a soft drone, deep drums, a little bell and wooden clappers. 'lantern' walks the town and the stair; 'roofs' is the same
// scale driven by drums and a sharper plucked lute for the masked men.

// A plucked string: bright as it's struck, closing fast, the pitch settling a hair as it speaks.
function pluck(n, when, vol, { decay = 1.4, bright = 3200, bend = 0.012, body = 0.5 } = {}) {
  const hz = noteHz(n);
  const o = ac.createOscillator();
  const f = ac.createBiquadFilter();
  const v = ac.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(hz * (1 + bend), when);
  o.frequency.exponentialRampToValueAtTime(hz, when + 0.05);
  f.type = 'lowpass';
  f.Q.value = 2.2;
  f.frequency.setValueAtTime(Math.min(bright, 9000), when);
  f.frequency.exponentialRampToValueAtTime(Math.max(hz * 1.3, 220), when + decay * 0.55);
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.004);
  v.gain.exponentialRampToValueAtTime(0.0001, when + decay);
  o.connect(f).connect(v).connect(songBus);
  o.start(when);
  o.stop(when + decay + 0.02);
  // The wooden body under the string.
  const b = ac.createOscillator();
  const bv = ac.createGain();
  b.type = 'sine';
  b.frequency.value = hz;
  bv.gain.setValueAtTime(0, when);
  bv.gain.linearRampToValueAtTime(vol * body, when + 0.006);
  bv.gain.exponentialRampToValueAtTime(0.0001, when + decay * 0.8);
  b.connect(bv).connect(songBus);
  b.start(when);
  b.stop(when + decay);
}

// The bamboo flute: it slides up into each note, its vibrato grows as the note is held, and there's breath in it.
function flute(n, dur, when, vol) {
  const hz = noteHz(n);
  const end = when + Math.max(dur, 0.1);
  const o = ac.createOscillator();
  const f = ac.createBiquadFilter();
  const v = ac.createGain();
  const lfo = ac.createOscillator();
  const depth = ac.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(hz * 0.965, when);
  o.frequency.exponentialRampToValueAtTime(hz, when + 0.12);
  lfo.frequency.value = 5.1;
  depth.gain.setValueAtTime(0, when);
  depth.gain.linearRampToValueAtTime(hz * 0.011, when + Math.min(dur, 1.1));
  lfo.connect(depth).connect(o.frequency);
  f.type = 'lowpass';
  f.frequency.value = Math.min(hz * 2.6, 4200);
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.09);
  v.gain.linearRampToValueAtTime(vol * 0.82, when + Math.min(dur * 0.5, 0.5));
  if (dur > 0.8) v.gain.linearRampToValueAtTime(vol, end - 0.1);
  v.gain.exponentialRampToValueAtTime(0.0001, end + 0.28);
  o.connect(f).connect(v).connect(songBus);
  o.start(when);
  lfo.start(when);
  o.stop(end + 0.3);
  lfo.stop(end + 0.3);
  // The breath: a puff as the note starts, a thread of air under it.
  drumNoise('bandpass', Math.min(hz * 2, 5000), 0.09, vol * 0.5, when);
  drumNoise('bandpass', Math.min(hz * 1.5, 4000), Math.min(dur, 0.9), vol * 0.12, when + 0.05);
}

// Two wooden clappers, and the small bell.
function knock(when, vol) {
  const o = ac.createOscillator();
  const v = ac.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(1300, when);
  o.frequency.exponentialRampToValueAtTime(1050, when + 0.05);
  v.gain.setValueAtTime(vol, when);
  v.gain.exponentialRampToValueAtTime(0.0001, when + 0.07);
  o.connect(v).connect(songBus);
  o.start(when);
  o.stop(when + 0.08);
  drumNoise('bandpass', 2200, 0.04, vol * 0.8, when);
}
const kane = (when, vol) => {
  musicNote(96, 0.01, when, { type: 'sine', vol, cut: 8000, attack: 0.002, release: 0.6 });
  musicNote(103, 0.01, when, { type: 'sine', vol: vol * 0.4, cut: 8000, attack: 0.002, release: 0.35 });
};
// The temple bell, low and long, every eighth bar of the town.
const templeBell = (when) => {
  for (const [n, vol, rel] of [[43, 0.05, 3.4], [55, 0.022, 2.6], [62, 0.012, 2], [67, 0.008, 1.4]]) musicNote(n, 0.02, when, { type: 'sine', vol, cut: 6000, attack: 0.003, release: rel });
};

// The zither's open strings for each bar, lowest first.
const K1 = [50, 57, 62, 67];
const K2 = [46, 55, 62, 63];
const K3 = [43, 55, 58, 62];
const K4 = [45, 57, 63, 69];
const K5 = [51, 58, 63, 67];
const KOTO = [0, 2, 1, 3, 2, 1, 3, 2];
const IN_SCALE = [62, 63, 67, 69, 70, 74, 75, 79];
// A run up the strings at the end of a phrase.
const sweep = (when, vol) => IN_SCALE.forEach((n, j) => pluck(n, when + j * 0.034, vol * (0.6 + j * 0.06), { decay: 1.1, bright: 4200 }));
// The soft drone under it all: two of the bar's strings, held, each a pair a little apart.
const drone = (chord, dur, when, vol) => {
  for (const n of [chord[1] + 12, chord[2] + 12]) for (const detune of [-6, 6]) musicNote(n, dur, when, { type: 'triangle', vol, cut: 1700, attack: 1.1, release: 1.4, detune });
};

// The town's third part: the zither takes the tune and the flute rests. Bars 16-23, written like a melody.
const KOTO_LINE = [
  62, 2, 67, 2, 69, 2, 74, 2, 75, 4, 74, 4,
  70, 4, 69, 2, 67, 2, 63, 8,
  67, 2, 69, 2, 70, 2, 74, 2, 79, 6, 0, 2,
  81, 4, 79, 4, 75, 8,
  74, 2, 75, 2, 74, 2, 70, 2, 69, 4, 67, 4,
  63, 4, 67, 4, 69, 8,
  70, 2, 69, 2, 67, 2, 63, 2, 62, 4, 63, 4,
  62, 12, 0, 4,
];
const kotoNotes = {};
for (let i = 0, at = 16 * 16; i < KOTO_LINE.length; i += 2) {
  if (KOTO_LINE[i]) kotoNotes[at] = [KOTO_LINE[i], KOTO_LINE[i + 1]];
  at += KOTO_LINE[i + 1];
}

SONGS.lantern = {
  bpm: 76,
  brass: 0.075,
  lead: flute,
  chords: [K1, K1, K2, K4, K1, K3, K2, K1, K3, K4, K3, K2, K4, K3, K5, K1, K1, K2, K3, K4, K1, K5, K2, K1],
  melody: [
    // The flute alone over the zither, low.
    69, 6, 70, 2, 69, 4, 67, 4,
    62, 12, 0, 4,
    63, 4, 67, 4, 69, 6, 70, 2,
    69, 12, 0, 4,
    74, 6, 75, 2, 74, 4, 70, 4,
    69, 4, 67, 4, 63, 8,
    62, 4, 63, 2, 67, 2, 69, 4, 67, 4,
    62, 14, 0, 2,
    // Up high, the zither busier under it.
    74, 8, 79, 8,
    81, 6, 82, 2, 81, 8,
    79, 4, 75, 4, 74, 8,
    70, 12, 0, 4,
    69, 6, 70, 2, 74, 4, 75, 4,
    79, 8, 75, 4, 74, 4,
    70, 4, 69, 4, 67, 4, 63, 4,
    62, 12, 0, 4,
    // The zither's turn (KOTO_LINE).
    0, 16, 0, 16, 0, 16, 0, 16, 0, 16, 0, 16, 0, 16, 0, 16,
  ],
  backing(chord, s, when, step, bar) {
    const part = bar < 8 ? 0 : bar < 16 ? 1 : 2;
    if (s === 0) {
      drone(chord, step * 16, when, 0.009);
      pluck(chord[0], when, 0.075, { decay: 2.8, bright: 1300 });
      if (bar % 4 === 0) boom(noteHz(38), 0.14, when);
      if (bar % 8 === 0) templeBell(when);
    }
    if (part === 0 && s % 4 === 0) pluck(chord[KOTO[s / 4 + (bar % 2) * 4]] + 12, when, 0.042, { decay: 1.7, bright: 3400 });
    if (part === 1 && s % 2 === 0) pluck(chord[KOTO[s / 2]] + 12, when, s % 4 ? 0.026 : 0.04, { decay: 1.3, bright: 3800 });
    if (part === 2) {
      const at = bar * 16 + s;
      const note = kotoNotes[at];
      if (note) {
        pluck(note[0], when, 0.07, { decay: 2, bright: 4600 });
        // A long note is plucked again, softer, halfway through, the way the zither holds a note.
        if (note[1] >= 8) pluck(note[0], when + (note[1] / 2) * step, 0.035, { decay: 1.5, bright: 3600 });
      }
      if (s % 4 === 2) pluck(chord[1] + 12, when, 0.02, { decay: 1, bright: 2400 });
    }
    if (part > 0 && s === 8) boom(noteHz(43), 0.06, when);
    if (bar % 4 === 3 && (s === 12 || s === 14)) boom(noteHz(45), 0.05, when);
    if (part === 1 && s === 4) kane(when, 0.016);
    if (bar % 8 === 7 && s === 8) sweep(when, 0.03);
    if (bar % 8 === 7 && (s === 12 || s === 14)) knock(when, 0.045);
  },
};

// The roofs: the same five notes, the drums in front, a short sharp lute and the flute biting.
const ROOF_DRUM = { 0: 0.15, 3: 0.06, 6: 0.08, 8: 0.13, 10: 0.06, 13: 0.05, 14: 0.07, 15: 0.08 };
SONGS.roofs = {
  bpm: 116,
  brass: 0.07,
  lead: flute,
  chords: [K1, K3, K1, K5, K4, K2, K3, K1, K1, K3, K1, K2, K5, K4, K3, K4],
  melody: [
    74, 3, 75, 1, 74, 4, 70, 4, 69, 4,
    67, 4, 69, 4, 62, 8,
    74, 3, 75, 1, 74, 4, 79, 4, 81, 4,
    82, 4, 81, 4, 79, 8,
    81, 2, 82, 2, 81, 4, 79, 4, 75, 4,
    74, 4, 70, 4, 69, 8,
    67, 2, 69, 2, 70, 4, 69, 4, 67, 4,
    63, 4, 62, 12,
    62, 2, 62, 2, 0, 4, 63, 2, 63, 2, 0, 4,
    67, 2, 69, 2, 70, 4, 69, 8,
    62, 2, 62, 2, 0, 4, 63, 2, 63, 2, 0, 4,
    70, 2, 74, 2, 75, 4, 74, 8,
    79, 6, 81, 2, 82, 8,
    81, 6, 79, 2, 75, 8,
    74, 4, 75, 4, 79, 4, 81, 4,
    82, 4, 81, 4, 74, 8,
  ],
  backing(chord, s, when, step, bar) {
    if (s === 0) drone(chord, step * 16, when, 0.006);
    if (ROOF_DRUM[s]) boom(noteHz(s % 8 === 0 ? 38 : 43), ROOF_DRUM[s], when);
    if (s === 4 || s === 12) knock(when, 0.035);
    if (s % 2 === 0) pluck(chord[KOTO[s / 2]] + 12, when, s % 4 ? 0.026 : 0.04, { decay: 0.45, bright: 5200, bend: 0.02, body: 0.3 });
    if (s === 0 || s === 6 || s === 8) pluck(chord[0], when, 0.06, { decay: 0.8, bright: 1000 });
    if (bar % 4 === 3 && s >= 12) drumNoise('bandpass', 380, 0.12, 0.02 + (s - 12) * 0.01, when);
    if (bar % 8 === 7 && s === 0) kane(when, 0.02);
  },
};

for (const name of ['lantern', 'roofs']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

// ---------- Area 17's end, Mae's escape (Adrian, Nov 8; rescue.js). Mine, unconfirmed: every sound and both songs. ----------
Object.assign(SOUNDS, {
  // Kalpe's grapple: thrown through the air, biting timber, the line snapping taut and singing under two people.
  hookfly: () => (noise(0.32, 0.24, 3400, 0, 'bandpass', 1.6), tone(520, 1500, 0.3, 'sine', 0.05)),
  grapplebite: () => (click(0, 0.55), tone(240, 90, 0.18, 'triangle', 0.42), noise(0.14, 0.35, 1500, 0, 'bandpass', 1.2), click(0.05, 0.22), click(0.1, 0.16)),
  ropetaut: () => (tone(150, 112, 0.45, 'triangle', 0.22), tone(300, 226, 0.32, 'sine', 0.08), noise(0.08, 0.25, 900)),
  swingwind: () => (noise(1, 0.24, 760, 0, 'bandpass', 0.9), tone(190, 92, 0.9, 'sine', 0.05)),
  // Six safeties off, six slides racked.
  gunsup: () => [0, 0.05, 0.1, 0.16, 0.21, 0.27].forEach((d) => (click(d, 0.24), noise(0.05, 0.1, 2600, d + 0.02, 'bandpass', 2))),
  // A pistol round into packed earth, and one through the gap whining past.
  thunk: () => (noise(0.07, 0.36, pitch(480, 820)), tone(pitch(110, 150), 60, 0.08, 'sine', 0.3)),
  ricochet: () => {
    const f = pitch(1800, 2600);
    tone(f, f * 0.45, 0.36, 'sine', 0.05);
    noise(0.03, 0.18, 4200, 0, 'highpass');
  },
  // The rifle close up: the bolt lifted and drawn back, one round pressed in, the bolt run home and locked.
  boltup: () => (click(0, 0.42), tone(900, 700, 0.03, 'square', 0.04)),
  boltback: () => (noise(0.14, 0.2, 3000, 0, 'bandpass', 2), click(0.12, 0.45)),
  roundin: () => (click(0, 0.3), tone(2600, 2380, 0.07, 'triangle', 0.06), click(0.07, 0.5)),
  boltshut: () => (noise(0.1, 0.2, 3000, 0, 'bandpass', 2), click(0.08, 0.55), click(0.2, 0.45), tone(140, 90, 0.08, 'triangle', 0.2, 0.2)),
  laseron: () => (tone(1200, 2400, 0.22, 'sine', 0.045), tone(2400, 2380, 0.7, 'sine', 0.018, 0.22)),
  // The cask going up, then the lantern oil on each deck after it.
  barrelboom: () => {
    tone(92, 22, 1.8, 'sine', 1);
    noise(0.06, 0.9, 2400, 0, 'bandpass', 0.6);
    noise(1.5, 0.6, 700);
    noise(0.9, 0.3, 2400, 0.05);
    tone(180, 40, 0.7, 'sawtooth', 0.24);
    [0.3, 0.6, 0.95].forEach((d, i) => noise(0.6, 0.18 - i * 0.04, 480, d));
  },
  chainboom: () => (tone(112, 30, 0.9, 'sine', 0.75), noise(0.05, 0.6, 2000, 0, 'bandpass', 0.6), noise(0.7, 0.4, 820), click(0.03, 0.3)),
  // Timber giving way: a run of splits, then the whole tower groaning over.
  timbersplit: () => ([0, 0.05, 0.11, 0.2].forEach((d, i) => (click(d, 0.5 - i * 0.08), noise(0.08, 0.3, 1400 - i * 200, d, 'bandpass', 1.2))), tone(160, 70, 0.4, 'sawtooth', 0.12)),
  cranegroan: () => (tone(70, 50, 2.6, 'sawtooth', 0.09), tone(140, 94, 2.3, 'sawtooth', 0.05), noise(2.4, 0.14, 420, 0, 'bandpass', 4), [0.4, 1.1, 1.8].forEach((d) => click(d, 0.2))),
  cranesplash: () => (noise(0.12, 0.6, 1800, 0, 'bandpass', 0.6), tone(140, 50, 0.5, 'sine', 0.6), noise(1.2, 0.34, 3800, 0.08, 'highpass'), noise(0.7, 0.25, 900, 0.1)),
  crackle: () => [0, 0.04, 0.11, 0.19, 0.27].forEach((d) => noise(0.02, pitch(0.05, 0.13), pitch(1800, 3600), d, 'bandpass', 2)),
});

// Kalpe's theme, under the talk on the bridge: slow, the drum on the one, the flute low and sparse over the zither, the bell every fourth bar.
SONGS.kalpe = {
  bpm: 62,
  brass: 0.06,
  lead: flute,
  chords: [K1, K2, K3, K1, K4, K3, K2, K1],
  melody: [
    62, 6, 63, 2, 62, 8,
    0, 8, 69, 4, 70, 4,
    69, 6, 67, 2, 63, 8,
    62, 12, 0, 4,
    74, 6, 75, 2, 74, 4, 70, 4,
    69, 8, 67, 4, 63, 4,
    62, 4, 63, 4, 67, 4, 63, 4,
    62, 16,
  ],
  backing(chord, s, when, step, bar) {
    if (s === 0) {
      drone(chord, step * 16, when, 0.008);
      boom(noteHz(38), 0.17, when);
      pluck(chord[0], when, 0.06, { decay: 3, bright: 1100 });
      if (bar % 4 === 0) templeBell(when);
    }
    if (s === 10) boom(noteHz(38), 0.08, when);
    if (s % 4 === 0) pluck(chord[KOTO[s / 4 + (bar % 2) * 4]] + 12, when, 0.03, { decay: 1.6, bright: 2800 });
    if (bar % 2 === 1 && (s === 12 || s === 14)) knock(when, 0.03);
  },
};

// After the crane: smoke on the water. The flute alone over a held drone and a few low strings.
SONGS.ashes = {
  bpm: 54,
  brass: 0.055,
  lead: flute,
  chords: [K3, K1, K2, K1, K4, K3, K2, K1],
  melody: [
    74, 8, 70, 8,
    69, 12, 0, 4,
    67, 6, 69, 2, 70, 8,
    69, 16,
    63, 8, 62, 8,
    67, 6, 63, 2, 62, 8,
    62, 4, 63, 4, 62, 8,
    62, 16,
  ],
  backing(chord, s, when, step, bar) {
    if (s === 0) {
      drone(chord, step * 16, when, 0.007);
      pluck(chord[0], when, 0.05, { decay: 3.2, bright: 1000 });
      if (bar % 4 === 0) templeBell(when);
    }
    if (s === 8) pluck(chord[2] + 12, when, 0.022, { decay: 2, bright: 2400 });
  },
};

// Area 20's entrance (tea.js, mine): their tea under the cherry, and the walk to it. Tender, slower than his theme: the flute high and
// long over the zither's low strings, the zither answering on the off beats, the bell at every fourth bar.
SONGS.vow = {
  bpm: 56,
  brass: 0.05,
  lead: flute,
  chords: [K1, K3, K2, K1, K5, K3, K4, K1],
  melody: [
    69, 4, 70, 4, 74, 8,
    75, 6, 74, 2, 70, 8,
    69, 4, 67, 4, 63, 4, 67, 4,
    69, 12, 0, 4,
    74, 4, 75, 4, 79, 8,
    75, 6, 74, 2, 70, 4, 69, 4,
    67, 6, 63, 2, 62, 8,
    62, 16,
  ],
  backing(chord, s, when, step, bar) {
    if (s === 0) {
      drone(chord, step * 16, when, 0.006);
      pluck(chord[0], when, 0.045, { decay: 3.4, bright: 900 });
      if (bar % 4 === 0) templeBell(when);
    }
    if (s % 4 === 2) pluck(chord[KOTO[(s >> 2) + (bar % 2) * 4]] + 12, when, 0.022, { decay: 1.8, bright: 2400 });
  },
};

// Area 5, Larchfall's tavern (Nov 21, Adrian: a band jamming, an epic medieval trumpet tune, everyone near it vibing; ElevenLabs may replace
// it later). A proud march in D: two trumpets on the tune, the second a third under it on the long notes, a hurdy-gurdy's drone and its
// buzzing "dog" on the off beats, a sackbut walking the bass, a frame drum and a tabor, a tambourine. Every note mine.
const TD = [50, 57, 62, 66];
const TG = [43, 55, 59, 62];
const TA = [45, 57, 61, 64];
const TBm = [47, 54, 59, 62];
const TC = [48, 55, 60, 64];
const TAV_DRUM = { 0: 0.16, 6: 0.08, 8: 0.13, 11: 0.05 };
function gurdy(chord, dur, when) {
  for (const [n, v] of [[50, 0.011], [57, 0.008], [38, 0.012]]) musicNote(n, dur, when, { vol: v, cut: 1100, attack: 0.08, release: 0.15, detune: n === 57 ? 4 : 0 });
}
SONGS.tavern = {
  bpm: 112,
  brass: 0.058,
  chords: [TD, TD, TG, TD, TC, TG, TA, TA, TD, TD, TG, TD, TBm, TG, TA, TD],
  melody: [
    62, 2, 62, 1, 62, 1, 69, 4, 69, 2, 71, 2, 69, 4,
    74, 3, 74, 1, 73, 2, 71, 2, 69, 8,
    71, 2, 71, 1, 71, 1, 74, 4, 72, 2, 71, 2, 67, 4,
    69, 6, 66, 2, 62, 8,
    72, 2, 72, 1, 72, 1, 76, 4, 74, 2, 72, 2, 67, 4,
    71, 3, 72, 1, 74, 4, 79, 8,
    76, 2, 76, 1, 76, 1, 73, 4, 69, 2, 71, 2, 73, 4,
    76, 12, 0, 4,
    74, 2, 74, 1, 74, 1, 78, 4, 76, 2, 74, 2, 69, 4,
    78, 3, 79, 1, 81, 4, 78, 4, 74, 4,
    79, 2, 79, 1, 79, 1, 83, 4, 81, 2, 79, 2, 74, 4,
    78, 6, 76, 2, 74, 8,
    71, 2, 74, 2, 78, 4, 76, 2, 74, 2, 71, 4,
    67, 2, 71, 2, 74, 4, 79, 4, 78, 2, 76, 2,
    76, 3, 74, 1, 73, 4, 69, 4, 73, 4,
    74, 8, 62, 2, 62, 1, 62, 1, 0, 4,
  ],
  backing(chord, s, when, step, bar) {
    const root = chord[0] < 45 ? chord[0] + 12 : chord[0];
    if (s === 0) gurdy(chord, step * 16, when);
    // The second trumpet: a third or a sixth under the tune's long notes.
    const n = this.notes[bar * 16 + s];
    if (n && n[1] >= 4 && n[0]) {
      const under = chord.filter((c) => c + 12 < n[0] && c + 12 > n[0] - 10).pop();
      if (under) trumpets(under + 12, n[1] * step * 0.9, when, 0.03);
    }
    // The sackbut: root and fifth, a walk up into the next bar on its last beat.
    if (s % 4 === 0) musicNote((s % 8 ? chord[1] - 12 : root) , step * 3, when, { vol: 0.05, cut: 700, attack: 0.03, release: 0.12 });
    if (s === 14 && bar % 2) musicNote(root + 2, step * 1.6, when, { vol: 0.04, cut: 700, attack: 0.02, release: 0.1 });
    if (TAV_DRUM[s]) boom(noteHz(38), TAV_DRUM[s], when);
    if (s === 4 || s === 12) drumNoise('bandpass', 1300, 0.09, 0.07, when);
    if (s === 15 && bar % 4 === 3) drumNoise('bandpass', 1300, 0.06, 0.05, when);
    if (s % 4 === 2) drumNoise('highpass', 7200, 0.12, 0.022, when);
    if (s % 4 === 2) musicNote(chord[2] + 12, step * 0.6, when, { vol: 0.012, cut: 2400, attack: 0.005, release: 0.05 });
  },
};

// Area 5, Larchfall's walk out of the tunnel and everywhere off the tavern's stretch (Nov 22, Adrian: the march right after the brother's
// news felt too happy). Mine: a slow lament in D minor, the tavern's key, so its march in D major breaks in like light. A low horn alone
// on the tune, a bowed drone, a lute's few notes, a far drum every fourth bar.
function horn(n, dur, when, vol) {
  for (const detune of [-5, 5]) musicNote(n, dur, when, { vol, cut: Math.min(noteHz(n) * 2.4, 1800), detune, attack: 0.28, release: 0.7 });
}
SONGS.larch = {
  bpm: 60,
  brass: 0.05,
  lead: horn,
  chords: [Dm, Bb, F, C, Gm, Dm, A, Dm, Bb, F, Gm, Dm, Bb, C, A, Dm],
  melody: [
    62, 8, 65, 4, 64, 4,
    62, 12, 0, 4,
    60, 6, 62, 2, 65, 8,
    64, 16,
    67, 8, 65, 4, 62, 4,
    65, 6, 64, 2, 62, 8,
    61, 8, 64, 4, 57, 4,
    62, 16,
    65, 4, 67, 4, 69, 8,
    69, 6, 67, 2, 65, 8,
    67, 4, 69, 4, 70, 8,
    69, 12, 0, 4,
    65, 8, 62, 8,
    64, 6, 65, 2, 67, 8,
    64, 8, 61, 8,
    62, 16,
  ],
  backing(chord, s, when, step, bar) {
    if (s === 0) {
      for (const n of [low(chord), chord[1] - 12]) musicNote(n, step * 15, when, { type: 'triangle', vol: 0.016, cut: 600, attack: 0.9, release: 1.2 });
      pluck(chord[0], when, 0.03, { decay: 2.6, bright: 1400 });
      if (bar % 4 === 0) boom(noteHz(38), 0.07, when);
    }
    if (s === 6) pluck(chord[2], when, 0.018, { decay: 2, bright: 1800 });
    if (s === 10 && bar % 2) pluck(chord[3], when, 0.014, { decay: 2, bright: 2000 });
  },
};

// Area 7, Rootwater's road: "Black Water" (Dec 6, Adrian picked it from three pitches). Mine: a slow D minor sway, 3+3+2 on hollow log
// drums and a damp hand drum, a low D held under it all, a muted harp dripping the chord, and a far horn calling now and then (the
// trappers out in the marsh). A: calls; B: the horn's long line; C: drone and harp alone, a kettle swell; D: the call again. ~69 s.
const Am = [45, 57, 60, 64];
const DRIP = { 0: 2, 3: 3, 6: 1, 10: 3, 13: 2 };
SONGS.rootwater = {
  bpm: 84,
  brass: 0.045,
  lead: horn,
  chords: [Dm, Dm, Dm, Am, Dm, Dm, Bb, Dm, Bb, Gm, Gm, F, Bb, C, A, A, Dm, Bb, Dm, A, Dm, Am, A, Dm],
  melody: [
    0, 16,
    0, 16,
    57, 2, 62, 10, 0, 4,
    60, 4, 57, 12,
    0, 16,
    0, 16,
    57, 2, 62, 6, 65, 8,
    64, 6, 62, 10,
    62, 4, 65, 4, 69, 8,
    67, 12, 0, 4,
    70, 6, 69, 2, 67, 8,
    65, 12, 0, 4,
    62, 4, 65, 4, 70, 8,
    69, 6, 67, 2, 64, 8,
    61, 8, 64, 8,
    69, 16,
    0, 16,
    0, 16,
    0, 16,
    0, 16,
    57, 2, 62, 10, 0, 4,
    60, 4, 57, 12,
    61, 4, 64, 4, 57, 8,
    62, 16,
  ],
  backing(chord, s, when, step, bar) {
    const root = low(chord);
    const bare = bar < 2 || (bar >= 16 && bar < 20);
    if (s === 0) {
      musicNote(38, step * 16, when, { type: 'triangle', vol: 0.03, cut: 320, attack: 0.6, release: 0.9 });
      for (const n of chord) musicNote(n, step * 16, when, { vol: 0.009, cut: 900, attack: 0.8, release: 0.9 });
    }
    // The harp, muted: the chord dripping off the roots; the B section adds a high drop.
    if (s in DRIP) pluck(chord[DRIP[s]] + (DRIP[s] === 1 ? 12 : 0), when, 0.022, { decay: 1.8, bright: 1500 });
    if (s === 8 && bar >= 8 && bar < 16) pluck(chord[2] + 12, when, 0.014, { decay: 2.2, bright: 2000 });
    if (bare) {
      // Out of the breakdown: the kettle swells into the drums' return.
      if (bar === 19 && s >= 12) boom(noteHz(root), 0.03 + (s - 12) * 0.02, when);
      return;
    }
    // The log drums, 3+3+2: a low hollow boom on the downbeats, a wooden tok between.
    if (s === 0 || s === 8) boom(noteHz(root), s ? 0.06 : 0.09, when);
    if (s === 3 || s === 11 || s === 14) musicNote(root + 24, 0.04, when, { type: 'triangle', vol: s === 14 ? 0.035 : 0.045, cut: 1400, attack: 0.003, release: 0.12 });
    if (s === 6) boom(noteHz(root + 7), 0.05, when);
    // The damp hand drum, rolling; water in a gourd on the off-beats.
    if (s === 12) drumNoise('bandpass', 1500, 0.08, 0.05, when);
    else if (s % 3 === 2) drumNoise('bandpass', 1000, 0.05, 0.022, when);
    if (s % 4 === 2) drumNoise('highpass', 6500, 0.07, 0.01, when);
  },
};

for (const name of ['kalpe', 'ashes', 'vow', 'tavern', 'larch', 'rootwater']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}


// ---------- The intro, "Let Him Come" (docs/story.md, Nov 9): his lodge at night, then you at the cave. Mine, unconfirmed ----------
// A slow D minor nocturne: a bowed cello carries a few long notes over held low strings, a soft harp and a far kettle drum. Well under the lines.

export const audioReady = () => !!ac && ac.state === 'running';

// A bowed low string: two voices a hair apart, the bow biting in slowly, vibrato growing as the note is held.
function cello(n, dur, when, vol) {
  const hz = noteHz(n);
  const end = when + Math.max(dur, 0.2);
  for (const detune of [-5, 5]) {
    const o = ac.createOscillator();
    const f = ac.createBiquadFilter();
    const v = ac.createGain();
    const lfo = ac.createOscillator();
    const depth = ac.createGain();
    o.type = 'sawtooth';
    o.frequency.value = hz;
    o.detune.value = detune;
    lfo.frequency.value = 4.6;
    depth.gain.setValueAtTime(0, when);
    depth.gain.linearRampToValueAtTime(hz * 0.006, when + Math.min(dur, 1.4));
    lfo.connect(depth).connect(o.frequency);
    f.type = 'lowpass';
    f.Q.value = 0.7;
    f.frequency.setValueAtTime(hz * 1.4, when);
    f.frequency.linearRampToValueAtTime(Math.min(hz * 4, 2600), when + 0.35);
    v.gain.setValueAtTime(0, when);
    v.gain.linearRampToValueAtTime(vol, when + 0.28);
    v.gain.setValueAtTime(vol, end - 0.05);
    v.gain.exponentialRampToValueAtTime(0.0001, end + 0.6);
    o.connect(f).connect(v).connect(songBus);
    o.start(when);
    lfo.start(when);
    o.stop(end + 0.65);
    lfo.stop(end + 0.65);
  }
}

SONGS.intro = {
  bpm: 58,
  brass: 0.022,
  lead: cello,
  chords: [Dm, Bb, Gm, A, Dm, Eb, Gm, A],
  melody: [
    62, 8, 65, 4, 64, 4,
    62, 12, 0, 4,
    58, 6, 62, 2, 67, 4, 65, 4,
    64, 16,
    69, 8, 70, 4, 69, 4,
    67, 12, 0, 4,
    65, 4, 63, 4, 62, 4, 58, 4,
    57, 16,
  ],
  backing(chord, s, when, step, bar) {
    const root = low(chord);
    if (s === 0) {
      for (const n of chord) musicNote(n, step * 16, when, { vol: 0.011, cut: 900, attack: 1.1, release: 1.4 });
      musicNote(root, step * 16, when, { vol: 0.045, cut: 320, attack: 0.5, release: 1 });
      if (bar % 2 === 0) boom(noteHz(root), 0.06, when);
    }
    if (s === 6 || s === 10 || s === 14) musicNote(chord[(s / 2) % 4] + 12, 0.01, when, { type: 'triangle', vol: 0.026, cut: 3200, attack: 0.004, release: 1.3 });
    if (bar % 4 === 3 && s === 12) boom(noteHz(root), 0.035, when);
  },
};
{
  const tune = SONGS.intro;
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

// Area 20's entrance (tea.js, mine): cards, tea, Dusk's ink, the lantern into the hall.
Object.assign(SOUNDS, {
  riffle: () => [0, 0.028, 0.052, 0.076, 0.098, 0.12, 0.14, 0.16, 0.18].forEach((d, i) => noise(0.012, 0.05 - i * 0.003, 5200, d, 'bandpass', 2.5)),
  cardflick: () => (noise(0.05, 0.12, 4200, 0, 'bandpass', 1.6), tone(1800, 900, 0.06, 'triangle', 0.02)),
  cardburst: () => [0, 0.02, 0.05, 0.07, 0.1, 0.13, 0.17, 0.2, 0.25, 0.3, 0.36, 0.42].forEach((d, i) => noise(0.03, 0.08 - i * 0.004, 3600 + (i % 3) * 700, d, 'bandpass', 1.8)),
  cup: () => (tone(2600, 2520, 0.18, 'sine', 0.05), tone(3900, 3800, 0.12, 'sine', 0.02), click(0, 0.05)),
  pour: () => (noise(1.1, 0.07, 2600, 0, 'bandpass', 1.4), noise(1, 0.04, 900, 0.1, 'bandpass', 2), tone(620, 900, 1, 'sine', 0.012)),
  inkrise: () => (swell(55, 1.4, 0.2), noise(1.2, 0.18, 380), noise(0.9, 0.06, 1800, 0.3, 'bandpass', 0.8)),
  inkcrash: () => (tone(90, 38, 0.6, 'sine', 0.4), noise(0.9, 0.35, 700), noise(0.5, 0.12, 2400, 0.05, 'bandpass', 0.7)),
  whoomph: () => (tone(70, 30, 0.7, 'sine', 0.45), noise(0.25, 0.4, 900), noise(1.4, 0.16, 1400, 0.1, 'bandpass', 0.6)),
  paperburn: () => (noise(1.6, 0.1, 2800, 0, 'bandpass', 0.9), [0.1, 0.3, 0.55, 0.8].forEach((d) => noise(0.03, 0.08, 3400, d, 'bandpass', 2))),
});

Object.assign(SOUNDS, {
  // The hall's tall clock: a dry wooden tick, then a lower tock.
  clocktick: () => (click(0, 0.13), tone(1300, 1020, 0.04, 'triangle', 0.045), tone(270, 220, 0.1, 'sine', 0.07), noise(0.05, 0.05, 1800, 0, 'bandpass', 3)),
  clocktock: () => (click(0, 0.12), tone(1050, 820, 0.05, 'triangle', 0.04), tone(220, 180, 0.13, 'sine', 0.08), noise(0.05, 0.05, 1400, 0, 'bandpass', 3)),
  // Drawing on a cigar: a soft rush of air and the leaf crackling.
  cigar: () => (noise(0.7, 0.05, 1500, 0, 'bandpass', 0.8), [0.08, 0.2, 0.31, 0.43, 0.55].forEach((d) => click(d, 0.025))),
  exhale: () => (noise(1.5, 0.06, 620, 0, 'bandpass', 0.5), noise(1.2, 0.025, 2400, 0.1, 'bandpass', 0.8)),
  // A ringed finger on the cigar over crystal.
  ashtap: () => (click(0, 0.07), tone(2900, 2750, 0.14, 'sine', 0.035), tone(4100, 3900, 0.1, 'sine', 0.015)),
  woodstep: () => (tone(pitch(130, 160), 85, 0.08, 'sine', 0.14), noise(0.06, 0.1, 800, 0, 'bandpass', 1.2), click(0.012, 0.04)),
  typekey: () => (click(0, pitch(0.14, 0.2)), noise(0.025, 0.1, pitch(2200, 3000), 0, 'bandpass', 2), tone(300, 190, 0.03, 'triangle', 0.04)),
  // Harrow's radio (docs/story.md): the squelch as it opens and shuts, and the hiss under his voice.
  squelch: () => (noise(0.09, 0.14, 2600, 0, 'bandpass', 0.7), tone(1700, 1100, 0.05, 'square', 0.025), click(0, 0.1)),
  radiohiss: () => (noise(1.8, 0.03, 3000, 0, 'bandpass', 0.6), noise(1.8, 0.012, 900, 0, 'bandpass', 2)),
  // The rifle under its lamp.
  reveal: () => (swell(146.8, 3.2, 0.05, 'triangle'), swell(220, 3.2, 0.028, 'sine', 0.25), swell(587.3, 2.6, 0.01, 'sine', 0.7)),
  // Into the lit window.
  intoLight: () => (swell(293.7, 1.4, 0.03, 'sine'), swell(440, 1.4, 0.018, 'sine', 0.1), noise(1.2, 0.04, 2400, 0, 'bandpass', 0.6)),
  // The title: a low D struck under a swelling fifth.
  sting: () => (tone(73.4, 36, 2.6, 'sine', 0.5), noise(0.9, 0.12, 380), swell(146.8, 3, 0.05, 'sawtooth'), swell(220, 3, 0.026, 'sawtooth', 0.04), swell(293.7, 2.8, 0.02, 'triangle', 0.08)),
  // A grease pencil ringing the window on the photo.
  marker: () => [0, 0.12, 0.25, 0.38].forEach((d, i) => noise(0.12, 0.05 - i * 0.008, 3600 + i * 200, d, 'bandpass', 2.6)),
});

// ---------- The Drop (Nov 15): the opening film's plane, its gear-up beat and its fall (drop.js), and Area 1's snow road ----------
// Adrian asked for a hip-hop gear-up track for this film only. It keeps the game's D minor so it still sits with the rest. Mine, unconfirmed:
// every note, sound and level here.
const DROP_CHORDS = [Dm, Bb, Gm, A, Dm, Bb, Gm, A];
// The transport's engines under everything inside: a low saw hum and the props throbbing through the hull.
function engineBed(s, when, step, vol = 1) {
  if (s === 0) {
    musicNote(26, step * 16, when, { vol: 0.05 * vol, cut: 170, attack: 0.3, release: 0.5 });
    musicNote(38, step * 16, when, { vol: 0.018 * vol, cut: 320, attack: 0.3, release: 0.5, detune: 9 });
  }
  // The cabin's hiss, one beat at a time (drumNoise reads a 1 s buffer, so nothing longer).
  if (s % 4 === 0) drumNoise('bandpass', 2600, step * 4.2, 0.004 * vol, when);
  drumNoise('lowpass', 210, step * 0.9, 0.05 * vol, when);
}
const hat = (when, vol, open = false) => drumNoise('highpass', 8200, open ? 0.14 : 0.032, vol, when);
function snare(when, vol) {
  drumNoise('bandpass', 1900, 0.18, vol, when);
  drumNoise('highpass', 4600, 0.09, vol * 0.5, when);
  musicNote(50, 0.03, when, { type: 'triangle', vol: vol * 0.3, cut: 900, attack: 0.002, release: 0.08 });
}
// Nov 28, second try (Adrian: the anthem was childish; he wants it hip-hop, dark and hard, like a rap battle track). No melody at all:
// punchy drums, a distorted palm-muted guitar riff, a sub bass and a low string drone. Mine, unconfirmed: every note, pattern and level.
// The guitar runs through one shared drive per song, so its power chords grind together like an amp's.
let crunchCurve = null;
function crunch() {
  if (songBus.crunch) return songBus.crunch;
  if (!crunchCurve) {
    crunchCurve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) crunchCurve[i] = Math.tanh(((i / 1023) * 2 - 1) * 6);
  }
  const drive = ac.createWaveShaper();
  drive.curve = crunchCurve;
  drive.oversample = '2x';
  const cab = ac.createBiquadFilter();
  cab.type = 'lowpass';
  cab.frequency.value = 2400;
  const out = ac.createGain();
  out.gain.value = 0.07;
  drive.connect(cab).connect(out).connect(songBus);
  return (songBus.crunch = drive);
}
// A hard kick: a sine diving from 170 Hz to the floor, a click on top.
function kick(when, vol) {
  const o = ac.createOscillator();
  const v = ac.createGain();
  o.frequency.setValueAtTime(170, when);
  o.frequency.exponentialRampToValueAtTime(44, when + 0.07);
  v.gain.setValueAtTime(vol, when);
  v.gain.exponentialRampToValueAtTime(0.0001, when + 0.5);
  o.connect(v).connect(songBus);
  o.start(when);
  o.stop(when + 0.52);
  drumNoise('highpass', 3200, 0.014, vol * 0.35, when);
  drumNoise('bandpass', 420, 0.06, vol * 0.4, when);
}
// A cracking snare with a body: the skin's tone, the wires, and a long tail into the hall.
function crack(when, vol) {
  musicNote(55, 0.04, when, { type: 'triangle', vol: vol * 0.7, cut: 1200, attack: 0.002, release: 0.09 });
  drumNoise('bandpass', 2000, 0.2, vol, when);
  drumNoise('highpass', 5200, 0.16, vol * 0.55, when);
  drumNoise('bandpass', 1200, 0.38, vol * 0.25, when + 0.02);
}
// The guitar: two detuned saws per string into the drive. Muted is short and dark; open rings.
function guitar(chord, when, dur, vol, open = false) {
  const g = low(chord) < 40 ? low(chord) + 12 : low(chord);
  for (const n of [g, g + 7, g + 12]) {
    for (const d of [-10, 10]) {
      musicNote(n, dur, when, { vol, cut: open ? 2200 : 650, attack: 0.003, release: open ? 0.35 : 0.04, detune: d, to: crunch() });
    }
  }
  return g;
}
// Kick on 1, the "and" of 2 and 3, a push on the last sixteenth of odd bars; snare on 2 and 4; straight hats with a lift on the offbeat.
const KICKS = [0, 7, 10];
// The riff: chugs on these sixteenths, hard on the accents.
const CHUG = [0, 2, 3, 6, 8, 10, 11, 14];
const HARD = [0, 6, 11];
function beat(chord, s, when, step, bar, big = false) {
  const g = low(chord) < 40 ? low(chord) + 12 : low(chord);
  if (KICKS.includes(s) || (bar % 2 === 1 && s === 15)) {
    kick(when, big ? 0.42 : 0.36);
    musicNote(g - 12, step * (s === 10 ? 5 : 3), when, { type: 'sine', vol: 0.15, cut: 260, attack: 0.004, release: 0.2 });
  }
  if (s === 4 || s === 12) crack(when, big ? 0.2 : 0.17);
  if (s % 2 === 0) hat(when, s % 4 === 2 ? 0.024 : 0.014);
  if (big && s % 2 === 1) hat(when, 0.008);
  if (big && s === 0 && bar % 2 === 0) drumNoise('highpass', 4800, 0.95, 0.04, when);
  // A low string drone on the root and fifth: the dark under it all.
  if (s === 0) for (const n of [g - 12, g - 5]) musicNote(n + 12, step * 16, when, { vol: big ? 0.012 : 0.009, cut: 600, attack: 0.6, release: 0.8, detune: 5 });
  if (big && s === 0) guitar(chord, when, step * 6, 0.32, true);
  else if (CHUG.includes(s) && !(big && s < 6)) guitar(chord, when, step * 0.55, HARD.includes(s) ? 0.34 : 0.2);
}
// The riff's chords: two bars on D minor, then B flat down to A.
const BEAT_CHORDS = [Dm, Dm, Bb, A, Dm, Dm, Bb, A];
SONGS.dropair = { bpm: 96, brass: 0, chords: [Dm], melody: [0, 16], backing: (c, s, when, step) => engineBed(s, when, step) };
// On his feet: the riff, the beat and the engines. No melody.
SONGS.drop = {
  bpm: 96,
  brass: 0,
  chords: BEAT_CHORDS,
  melody: [0, 128],
  backing(chord, s, when, step, bar) {
    engineBed(s, when, step, 0.6);
    beat(chord, s, when, step, bar);
  },
};
// Dec 6 (Adrian): the plane's beat, without the plane's engines, from Parcademy's train coming up beside you to the get-off.
SONGS.dropride = { bpm: 96, brass: 0, family: 'drop', chords: BEAT_CHORDS, melody: [0, 128], backing: beat };
// Dec 6, later (Adrian: "simple beats", like the climb up the hotel's wall, `junoclimb`): the same beat bare, its family's quiet one. On
// the train till Parcademy's comes up, low through the sewer and the manhole, then the depot (its stealth music, `sneak`, gone) to Juno.
// The climb's half time on the plane's chords: a soft kick and a long 808 on 1 and the "and" of 3, a rim on 3, quiet hats, the low
// string drone. No guitar. Mine.
SONGS.ridelow = {
  bpm: 96,
  brass: 0,
  family: 'drop',
  chords: BEAT_CHORDS,
  melody: [0, 128],
  backing(chord, s, when, step) {
    const g = low(chord) < 40 ? low(chord) + 12 : low(chord);
    if (s === 0 || s === 10) (kick(when, s ? 0.15 : 0.21), eight(g - 12, when, step * (s ? 5 : 9), s ? 0.06 : 0.09));
    if (s === 8) (drumNoise('bandpass', 2600, 0.04, 0.05, when), drumNoise('bandpass', 900, 0.06, 0.03, when));
    if (s % 2 === 0) hat(when, s % 4 === 2 ? 0.011 : 0.006);
    if (s === 0) for (const n of [g - 12, g - 5]) musicNote(n + 12, step * 16, when, { vol: 0.008, cut: 600, attack: 0.6, release: 0.8, detune: 5 });
  },
};
// The gear-up's first three bars (Nov 16): the engines, a held chord, the 808 and hats, no snare; the third bar builds with a snare roll
// that speeds up and a rising hiss into the drop, where `drop` comes in on his stand.
SONGS.dropbuild = {
  bpm: 96,
  brass: 0,
  chords: [Dm, Bb, Gm],
  melody: [0, 48],
  backing(chord, s, when, step, bar) {
    engineBed(s, when, step, 0.8);
    if (s === 0) for (const n of chord) musicNote(n, step * 16, when, { vol: 0.009, cut: 900, attack: 0.6, release: 0.8 });
    if (s === 0 || s === 10) {
      boom(52, s ? 0.12 : 0.18, when);
      musicNote(low(chord) - 12, step * 3, when, { type: 'sine', vol: 0.1, cut: 240, attack: 0.005, release: 0.2 });
    }
    if (s % 2 === 0) hat(when + (s % 4 === 2 ? step * 0.16 : 0), 0.018);
    if (bar === 2) {
      if (s % 4 === 0 || s >= 8) snare(when, 0.03 + s * 0.006);
      if (s >= 12) snare(when + step / 2, 0.04 + s * 0.006);
      if (s % 4 === 0) drumNoise('highpass', 1800 + s * 400, step * 4.2, 0.006 + s * 0.0025, when);
    }
  },
};
// "Did you hear me?": the beat drops out; the engines, a held low chord and a slow heartbeat.
SONGS.dropquiet = {
  bpm: 96,
  brass: 0,
  chords: [Dm],
  melody: [0, 16],
  backing(chord, s, when, step) {
    engineBed(s, when, step);
    if (s === 0) for (const n of [38, 45, 50]) musicNote(n, step * 16, when, { vol: 0.016, cut: 700, attack: 0.9, release: 1 });
    if (s === 0 || s === 3) boom(46, s ? 0.08 : 0.12, when);
  },
};
// Out of the plane: the same riff, heavier: open chords ringing on every downbeat, chugs after them, a crash every two bars, a higher
// string over the drone.
SONGS.dropfall = {
  bpm: 96,
  brass: 0,
  chords: BEAT_CHORDS,
  melody: [0, 128],
  backing(chord, s, when, step, bar) {
    beat(chord, s, when, step, bar, true);
    if (s === 0) musicNote(chord[2] + 12, step * 16, when, { vol: 0.007, cut: 1400, attack: 0.8, release: 0.9, detune: 6 });
  },
};
// Dec 6 (Adrian: "the plane's music, the epic one, modified a bit to belong here"): Area 3's "Behind the Wall" in the Boss's speakeasy.
// The drop's riff, beat and chords with the plane's engines gone; for the room, a walking upright bass and muted brass stabs. Quiet
// under the talk, a two-bar build on the cards, the beat on "Fire.", the heavy one when the cards hit. Mine: every note and level.
function upright(n, when, step, vol) {
  musicNote(n, step * 1.6, when, { type: 'triangle', vol, cut: 520, attack: 0.006, release: 0.22 });
  musicNote(n + 12, step * 0.4, when, { type: 'sine', vol: vol * 0.25, cut: 900, attack: 0.003, release: 0.08 });
}
const brassStab = (chord, when, step, vol) => chord.slice(1).forEach((n) => trumpets(n, step * 1.2, when, vol));
// Up from the root on each beat: the walk.
const WALK_UP = [0, 3, 5, 7];
SONGS.speakquiet = {
  bpm: 96,
  brass: 0,
  chords: BEAT_CHORDS,
  melody: [0, 128],
  backing(chord, s, when, step) {
    const r = low(chord);
    if (s % 4 === 0) upright(r + WALK_UP[s / 4], when, step, 0.1);
    if (s === 0) for (const n of [r, r + 7]) musicNote(n + 12, step * 16, when, { vol: 0.01, cut: 650, attack: 0.9, release: 1, detune: 5 });
    if (s === 0 || s === 3) boom(46, s ? 0.07 : 0.11, when);
    if (s % 4 === 2) hat(when, 0.007);
  },
};
SONGS.speakbuild = {
  bpm: 96,
  brass: 0,
  chords: [Dm, Gm],
  melody: [0, 32],
  backing(chord, s, when, step, bar) {
    if (s === 0) for (const n of chord) musicNote(n, step * 16, when, { vol: 0.009, cut: 900, attack: 0.6, release: 0.8 });
    if (s === 0 || s === 10) boom(52, s ? 0.12 : 0.18, when);
    if (s % 4 === 0) upright(low(chord), when, step, 0.11);
    if (s % 2 === 0) hat(when + (s % 4 === 2 ? step * 0.16 : 0), 0.018);
    if (bar === 1) {
      if (s % 4 === 0 || s >= 8) snare(when, 0.03 + s * 0.006);
      if (s >= 12) snare(when + step / 2, 0.04 + s * 0.006);
      if (s % 4 === 0) drumNoise('highpass', 1800 + s * 400, step * 4.2, 0.006 + s * 0.0025, when);
    }
  },
};
SONGS.speakdrop = {
  bpm: 96,
  brass: 0,
  chords: BEAT_CHORDS,
  melody: [0, 128],
  backing(chord, s, when, step, bar) {
    beat(chord, s, when, step, bar);
    if (s === 0 && bar % 2 === 0) brassStab(chord, when, step, 0.018);
  },
};
SONGS.speakfall = {
  bpm: 96,
  brass: 0,
  chords: BEAT_CHORDS,
  melody: [0, 128],
  backing(chord, s, when, step, bar) {
    beat(chord, s, when, step, bar, true);
    if (s === 0) musicNote(chord[2] + 12, step * 16, when, { vol: 0.007, cut: 1400, attack: 0.8, release: 0.9, detune: 6 });
    if (s === 0 || s === 10) brassStab(chord, when, step, s ? 0.016 : 0.024);
  },
};
// Dec 6 (Adrian: the Boss's fight, "similar to Area 1 and 2, beats"; it played Arena): the speakeasy's record at full. Eight bars of
// verse (the drop's beat and riff, the upright walking, brass stabs, a roll in), then eight of the hook (the heavy beat, a brass tune
// doubled an octave down, crashes, claps, driving strings), a small fill back. Mine, unheard: every note and level.
const BOSS_HOOK = [
  74, 2, 77, 2, 81, 4, 79, 2, 77, 2, 76, 4,
  74, 6, 0, 2, 69, 2, 72, 2, 74, 4,
  77, 2, 74, 2, 70, 4, 74, 2, 77, 2, 82, 4,
  81, 6, 79, 2, 76, 4, 73, 4,
  74, 2, 77, 2, 81, 4, 86, 4, 84, 4,
  81, 8, 77, 4, 74, 4,
  82, 4, 81, 2, 79, 2, 77, 4, 74, 4,
  73, 8, 76, 4, 0, 4,
];
SONGS.bossfight = {
  bpm: 96,
  brass: 0.04,
  // Measured (Dec 6): 3 dB over Big Juno with the beat at full; brought to his level.
  trim: 0.7,
  lead(n, dur, when, vol) {
    trumpets(n, dur, when, vol);
    musicNote(n - 12, dur, when + 0.006, { vol: vol * 0.55, cut: 1300, attack: 0.03, release: 0.18 });
  },
  chords: [...BEAT_CHORDS, ...BEAT_CHORDS],
  melody: [0, 128, ...BOSS_HOOK],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (bar < 8) {
      beat(chord, s, when, step, bar);
      if (s % 4 === 0) upright(r + WALK_UP[s / 4], when, step, 0.08);
      if (s === 0 && bar % 2 === 0) brassStab(chord, when, step, 0.02);
      if (s === 10 && bar % 2 === 1) brassStab(chord, when, step, 0.014);
      // Into the hook: the snare rolls up.
      if (bar === 7 && s >= 8) {
        snare(when, 0.03 + (s - 8) * 0.008);
        if (s >= 12) snare(when + step / 2, 0.04 + (s - 12) * 0.01);
      }
      return;
    }
    beat(chord, s, when, step, bar, true);
    if (s === 0) crash(when, bar % 4 === 0 ? 0.06 : 0.03);
    if (s === 4 || s === 12) clap(when, 0.05);
    if (s === 0 || s === 10) brassStab(chord, when, step, s ? 0.014 : 0.02);
    musicNote(r + (s % 4 === 2 ? 31 : 24), step * 0.55, when, { vol: s % 4 === 0 ? 0.013 : 0.008, cut: 2200, attack: 0.005, release: 0.05, detune: 4 });
    if (bar === 15 && s >= 12) crack(when, 0.05 + (s - 12) * 0.02);
  },
};
// Dec 6 (Adrian, Area 2: Parker opening up on the two men in the lift, "not too epic, mysterious"). No beat: Low Ride's soft kick
// and its low drone, an 808 that slides down a semitone onto each root, a minor second held over the chord that never resolves, a dry
// tick on the beat, and a bell falling D C# Bb, then A. Mine: every note and level.
SONGS.hotelshot = {
  bpm: 96,
  brass: 0,
  chords: [Dm, Dm, Bb, A],
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const g = low(chord) < 40 ? low(chord) + 12 : low(chord);
    if (s === 0) {
      kick(when, 0.13);
      eight(g - 12, when, step * 12, 0.08, g - 11);
      for (const n of [g, g + 7]) musicNote(n + 12, step * 16, when, { vol: 0.009, cut: 600, attack: 0.6, release: 0.8, detune: 5 });
      for (const n of [chord[1] + 12, chord[1] + 13]) musicNote(n, step * 16, when, { type: 'triangle', vol: 0.006, cut: 900, attack: 1.4, release: 1.2 });
    }
    if (s === 10 && bar % 2) kick(when, 0.08);
    if (s % 4 === 0) drumNoise('bandpass', 3400, 0.025, 0.012, when);
    const fall = bar % 2 ? [[0, 69]] : [[0, 74], [6, 73], [12, 70]];
    for (const [at, n] of fall) if (s === at) bell(n, when, 0.016);
  },
};
// Dec 6 (Adrian, Area 2: the winery's well; the first beat was too busy, "give me a quieter one"): no drums, no bass. A low open
// fifth held under each chord, the third breathing in on a soft triangle, one quiet bell every other bar. Mine.
const D7 = [50, 54, 57, 60];
SONGS.winelook = {
  bpm: 72,
  brass: 0,
  chords: [Gm, Gm, Eb, D7],
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0) {
      for (const n of [r + 12, r + 19]) musicNote(n, step * 16, when, { vol: 0.005, cut: 500, attack: 1.4, release: 1.6, detune: 5 });
      musicNote(chord[1] + 12, step * 16, when, { type: 'triangle', vol: 0.003, cut: 800, attack: 1.8, release: 1.6 });
    }
    if (s === 8 && bar % 2 === 0) bell(chord[2] + 12, when, 0.007);
  },
};
// Dec 6 (Adrian, Area 2: the two men rolling the cart under the rope): a heavy step on each half bar, the upright walking up from the
// root, a soft rim on the backbeat, Low Ride's chords and drone. Mine.
SONGS.winecart = {
  bpm: 96,
  brass: 0,
  chords: BEAT_CHORDS,
  melody: [0, 128],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0 || s === 8) kick(when, s ? 0.15 : 0.2);
    if (s === 4 || s === 12) drumNoise('bandpass', 2400, 0.035, 0.035, when);
    if (s % 2 === 0) hat(when, s % 4 === 2 ? 0.009 : 0.005);
    if (s % 4 === 0) upright(r + WALK_UP[s / 4], when, step, 0.09);
    if (s === 14 && bar % 2) boom(58, 0.06, when);
    if (s === 0) for (const n of [r, r + 7]) musicNote(n + 12, step * 16, when, { vol: 0.008, cut: 600, attack: 0.6, release: 0.8, detune: 5 });
  },
};
for (const name of ['dropair', 'dropbuild', 'drop', 'dropride', 'ridelow', 'dropquiet', 'dropfall', 'speakquiet', 'speakbuild', 'speakdrop', 'speakfall', 'bossfight', 'hotelshot', 'winelook', 'winecart']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

Object.assign(SOUNDS, {
  // The jump light's buzzer, three short blasts.
  buzz: () => [0, 0.5, 1].forEach((d) => (tone(196, 194, 0.32, 'square', 0.05, d), tone(392, 390, 0.32, 'sawtooth', 0.018, d))),
  // The ramp: a clunk as the locks let go, the hydraulics whining it down, and the stop.
  ramp: () => (click(0, 0.45), tone(70, 45, 0.4, 'sine', 0.4), tone(150, 96, 2.3, 'sawtooth', 0.03, 0.1), noise(2.3, 0.07, 650, 0.1, 'bandpass', 2), tone(64, 40, 0.5, 'sine', 0.5, 2.4), click(2.4, 0.4)),
  // The wind roaring in through the open ramp.
  gale: () => (noise(3.6, 0.3, 650), noise(3.6, 0.12, 2300, 0.15, 'bandpass', 0.5), noise(2.2, 0.06, 5200, 0.4, 'highpass')),
  // Parker's coin off his thumb: a bright ring that hangs; and slapped onto the back of his hand.
  coinflick: () => (click(0, 0.3), tone(2640, 2620, 0.9, 'sine', 0.06), tone(3960, 3940, 0.6, 'sine', 0.025), tone(5300, 5280, 0.3, 'sine', 0.012)),
  // The coin over the top, turning slowly: a faint high shimmer.
  coinglint: () => (tone(3520, 3500, 1.1, 'sine', 0.018), tone(5280, 5260, 0.8, 'sine', 0.01, 0.12), tone(4186, 4170, 0.9, 'sine', 0.012, 0.3)),
  // A neck or a knuckle cracking.
  crack: () => (click(0, 0.35), click(0.03, 0.25), noise(0.04, 0.12, 2400, 0.01, 'bandpass', 2)),
  coinslap: () => (noise(0.07, 0.35, 1500), tone(150, 80, 0.09, 'triangle', 0.26), tone(2600, 2560, 0.12, 'sine', 0.02)),
  magslap: () => (click(0, 0.55), tone(320, 110, 0.07, 'triangle', 0.28), noise(0.05, 0.3, 2600, 0, 'bandpass', 1.4)),
  rack: () => (click(0, 0.4), noise(0.08, 0.22, 3400, 0, 'bandpass', 2), click(0.1, 0.55), tone(900, 700, 0.03, 'square', 0.05, 0.1)),
  holster: () => (noise(0.18, 0.1, 1200, 0, 'bandpass', 0.8), tone(150, 90, 0.12, 'sine', 0.16, 0.12), click(0.13, 0.14)),
  velcro: () => Array.from({ length: 12 }, (_, i) => noise(0.02, 0.07, 2600 + (i % 3) * 500, i * 0.02, 'bandpass', 2)),
  clip: () => (click(0, 0.45), click(0.035, 0.3), tone(1700, 1500, 0.04, 'triangle', 0.06)),
  cinch: () => (noise(0.24, 0.1, 1500, 0, 'bandpass', 1.2), noise(0.2, 0.05, 3200, 0.04, 'bandpass', 2), click(0.25, 0.32)),
  beep: () => tone(1760, 1758, 0.08, 'sine', 0.05),
  detclick: () => (click(0, 0.55), tone(420, 380, 0.05, 'square', 0.05)),
  // The warehouse wall going: the crack, the low boom, then boards and plaster coming down.
  dropblast: () => {
    noise(0.06, 0.9, 3000, 0, 'bandpass', 0.6);
    tone(64, 22, 2.6, 'sine', 0.95);
    noise(1.8, 0.75, 480);
    tone(150, 38, 0.9, 'sawtooth', 0.3);
    [0.35, 0.5, 0.7, 0.86, 1.05, 1.3, 1.6].forEach((d, i) => (noise(0.07, 0.22 - i * 0.02, 900 + i * 260, d, 'bandpass', 1.4), click(d + 0.02, 0.14)));
  },
  whump: () => (noise(0.35, 0.5, 420, 0, 'bandpass', 0.9), tone(92, 48, 0.4, 'sine', 0.5), [0.05, 0.1, 0.16].forEach((d) => noise(0.05, 0.12, 1800, d, 'bandpass', 2))),
  snowland: () => (noise(0.32, 0.32, 700), noise(0.22, 0.14, 2600, 0.02, 'bandpass', 1), tone(110, 58, 0.22, 'sine', 0.24)),
  snowstep: () => (noise(0.09, 0.12, 1300 + Math.random() * 500, 0, 'bandpass', 1.6), noise(0.05, 0.05, 3800, 0.02, 'highpass')),
  sneeze: () => (noise(0.26, 0.05, 1200, 0, 'bandpass', 1), noise(0.12, 0.25, 2500, 0.34, 'bandpass', 0.8), tone(270, 160, 0.12, 'sawtooth', 0.05, 0.34)),
  thunder: () => (tone(50, 30, 2.6, 'sine', 0.22), noise(2.6, 0.14, 240), noise(1.2, 0.05, 600, 0.25)),
  whoosh: () => (noise(0.7, 0.32, 1400, 0, 'bandpass', 0.7), tone(500, 140, 0.6, 'sine', 0.05)),
});

// ---------- Area 1's climb (Nov 16, climb.js): the launcher, the hook, the wall, the roof going. Mine, unconfirmed ----------
Object.assign(SOUNDS, {
  // The grapnel launcher: a hard pneumatic thump, the gas hissing out, the line starting to scream off the reel.
  grapnel: () => (tone(120, 40, 0.18, 'sine', 0.8), noise(0.05, 0.6, 1400), noise(0.5, 0.18, 5200, 0.02, 'highpass'), tone(900, 2400, 0.7, 'sine', 0.025, 0.05)),
  // The line paying out fast, a rising zip.
  lineout: () => (noise(0.9, 0.16, 2600, 0, 'bandpass', 2.2), tone(600, 1500, 0.9, 'triangle', 0.02)),
  // Steel on stone: the hook landing, dragging back, biting.
  scrape: () => (click(0, 0.5), tone(2600, 1900, 0.08, 'triangle', 0.18), noise(0.45, 0.22, 3400, 0.06, 'bandpass', 1.6), click(0.5, 0.5), tone(1800, 1500, 0.12, 'triangle', 0.14, 0.5)),
  // A boot on frozen brick.
  scuff: () => (noise(0.07, 0.12, 900 + Math.random() * 400, 0, 'bandpass', 1.4), tone(140, 90, 0.05, 'sine', 0.1)),
  // The roof going: a crack you feel, a long low boom, debris raining for two seconds after.
  roofboom: () => {
    noise(0.08, 1, 3200, 0, 'bandpass', 0.5);
    tone(58, 20, 3.4, 'sine', 1);
    tone(110, 30, 1.4, 'sawtooth', 0.36);
    noise(2.4, 0.8, 380);
    noise(1.4, 0.3, 1800, 0.05, 'bandpass', 0.7);
    [0.4, 0.55, 0.72, 0.9, 1.1, 1.3, 1.55, 1.8, 2.1, 2.4].forEach((d, i) => (noise(0.07, 0.24 - i * 0.018, 800 + i * 240, d, 'bandpass', 1.4), click(d + 0.02, 0.16 - i * 0.01)));
  },
  // Your ears after it: one high tone fading.
  ring: () => (tone(3520, 3500, 2.8, 'sine', 0.035), tone(3960, 3940, 2.2, 'sine', 0.012, 0.1)),
  // Rope through the descender.
  rappel: () => (noise(0.6, 0.2, 1700, 0, 'bandpass', 1.8), tone(300, 520, 0.6, 'sawtooth', 0.02)),
  // ---------- The Grand Hotel (Area 2, Nov 16), all mine ----------
  // The Boss's Typewriter: the drum racked (warning), then 1.1 s of heavy fire.
  drum: () => ([0, 0.07, 0.14, 0.32].forEach((d, i) => click(d, 0.16 + i * 0.02)), noise(0.1, 0.18, 700, 0.36)),
  typewriter: () => {
    for (let k = 0; k < 16; k++) {
      noise(0.03, 0.4, 3200 + (k % 3) * 300, k * 0.068, 'bandpass', 0.8);
      tone(190, 64, 0.05, 'triangle', 0.2, k * 0.068);
    }
    noise(0.5, 0.12, 1300, 1.05);
  },
  // The lift: its bell, two soft notes.
  ding: () => (tone(1320, 1318, 1.1, 'sine', 0.1), tone(990, 988, 1.3, 'sine', 0.09, 0.2)),
  // Slow motion: the world's sound pulled down and away, a heartbeat thump under it.
  slowin: () => (tone(420, 60, 1.2, 'sine', 0.22), noise(1.1, 0.16, 500), tone(60, 40, 0.3, 'sine', 0.4, 0.05)),
  slowout: () => (tone(70, 380, 0.7, 'sine', 0.16), noise(0.5, 0.12, 1400, 0.1, 'bandpass', 0.8)),
  // A shot heard in slow motion: deep, long, a tail like thunder.
  slowshot: () => (noise(0.12, 0.7, 1200, 0, 'bandpass', 0.5), tone(110, 26, 1.2, 'sine', 0.7), noise(1.4, 0.26, 420, 0.05)),
  // A body landing on the parquet.
  bodyfall: () => (tone(90, 40, 0.25, 'sine', 0.5), noise(0.2, 0.3, 600), noise(0.12, 0.15, 1400, 0.08, 'bandpass', 1)),
  // A crawl in the duct: knees and gloves on the sheet metal.
  ductstep: () => (noise(0.05, 0.08, 1200 + Math.random() * 600, 0, 'bandpass', 2), tone(260, 200, 0.04, 'sine', 0.04)),
  // The fan's blades going past: a slow chop.
  fanchop: () => (noise(0.18, 0.12, 380, 0, 'lowpass'), tone(70, 55, 0.18, 'sine', 0.12)),
  // The cards: a whole deck breaking into the air.
  deckburst: () => {
    for (let k = 0; k < 10; k++) noise(0.03, 0.14, 4000 + k * 200, k * 0.03, 'bandpass', 2);
    noise(0.6, 0.2, 1800, 0.05, 'bandpass', 0.7);
  },
  // Area 1's get-off (offtrain.js): the train's brakes, a long steel squeal over the wheels' rumble; the sewer's (sewer.js) wet steps.
  brakes: () => (tone(2900, 2620, 2.6, 'sawtooth', 0.01), tone(3420, 3180, 2.3, 'triangle', 0.009, 0.2), noise(2.8, 0.05, 3300, 0, 'bandpass', 5), noise(2.6, 0.08, 380)),
  wade: () => (noise(0.16, 0.11, 1200, 0, 'bandpass', 0.8), tone(240, 130, 0.09, 'sine', 0.05), noise(0.22, 0.04, 3600, 0.06, 'highpass')),
});

// The climb: slow and tense, a low string bed on D minor, a soft kick like a pulse, a ticking hat; brass swells at the reveal. And the
// hold before the roof goes: only the pulse.
const CLIMB_CHORDS = [Dm, Dm, Bb, A];
SONGS.climb = {
  bpm: 84,
  brass: 0.02,
  chords: CLIMB_CHORDS,
  melody: [0, 8, 62, 4, 65, 4, 0, 8, 64, 8, 0, 8, 62, 4, 58, 4, 0, 8, 61, 8],
  backing(chord, s, when, step, bar) {
    if (s === 0) for (const n of chord) musicNote(n - 12, step * 16, when, { vol: 0.012, cut: 700, attack: 0.8, release: 1 });
    if (s === 0) musicNote(low(chord) - 12, step * 16, when, { type: 'sine', vol: 0.06, cut: 200, attack: 0.3, release: 0.6 });
    if (s === 0 || s === 8) boom(48, 0.14, when);
    if (s === 3 || s === 11) boom(46, 0.07, when);
    if (s % 2 === 0) drumNoise('highpass', 7800, 0.025, s % 4 === 0 ? 0.016 : 0.009, when);
    if (bar % 4 === 3 && s === 12) drumNoise('bandpass', 1900, 0.4, 0.03, when);
  },
};
SONGS.climbhold = {
  bpm: 84,
  brass: 0,
  chords: [Dm],
  melody: [0, 16],
  backing(chord, s, when) {
    if (s === 0 || s === 3) boom(46, s ? 0.08 : 0.13, when);
    if (s === 0) musicNote(38, 4, when, { vol: 0.01, cut: 500, attack: 1.2, release: 1.4 });
  },
};
for (const name of ['climb', 'climbhold']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

// ---------- Big Juno's radio (Dec 6, Adrian: "the best hip-hop beat", from his radio, his fight and the run to the climb) ----------
// One record in three parts, D minor like the rest, 100 bpm so a bar (2.4 s) is his card. 'junoradio': the verse out of his radio, a
// dark electric piano riff over boom-bap drums and an 808, vinyl crackle; it comes in under the road's song on a crossfade (setSong's
// `mix`), out of a small speaker first. 'junobuild': one bar under his card, the drums gone, a snare roll and a riser into a breath of
// silence. 'juno': the hook on FIGHT!, the peak: brass doubled an octave down on the tune, a choir, driving strings, timpani, crashes,
// the 808 and the drums at full; then eight bars of the verse and a roll back into the hook. His: hip-hop, the radio, the mix on your
// landing, the hook on FIGHT!. Mine, unheard by him: every note, sound and level.
// Root first (the 808's), then the keys' rootless voicing: Dm9, B flat maj7, Gm7, A7 flat 9.
const JD = [38, 53, 57, 60, 64];
const JBb = [46, 53, 57, 58, 62];
const JGm = [43, 55, 58, 62, 65];
const JA = [45, 55, 58, 61, 64];
const JUNO_CHORDS = [JD, JBb, JGm, JA];
// The record's riff, four bars, on the electric piano.
const RIFF = [
  69, 3, 72, 3, 76, 4, 74, 2, 72, 4,
  70, 3, 74, 3, 77, 4, 76, 2, 74, 4,
  70, 3, 74, 3, 77, 4, 79, 2, 77, 4,
  76, 6, 73, 6, 0, 4,
];
const RIFF_AT = {};
for (let i = 0, s = 0; i < RIFF.length; s += RIFF[i + 1], i += 2) if (RIFF[i]) RIFF_AT[s] = RIFF[i];
// An electric piano: a sine with its tine (the octave, a fast bright decay) and a little bark on top.
function ep(n, when, dur, vol) {
  const end = when + dur;
  for (const [mult, k, hold, type] of [[1, 1, 0.4, 'sine'], [2, 0.22, 0.04, 'sine'], [3.01, 0.06, 0.02, 'triangle']]) {
    const o = ac.createOscillator();
    const v = ac.createGain();
    o.type = type;
    o.frequency.value = noteHz(n) * mult;
    v.gain.setValueAtTime(0, when);
    v.gain.linearRampToValueAtTime(vol * k, when + 0.005);
    v.gain.exponentialRampToValueAtTime(vol * k * hold, when + Math.min(dur, mult > 1 ? 0.22 : 1.1));
    v.gain.exponentialRampToValueAtTime(0.0001, end + 0.25);
    o.connect(v).connect(songBus);
    o.start(when);
    o.stop(end + 0.3);
  }
}
// The 808: a long sine on the root, sliding in from `from`; its octave as a quiet triangle so a phone's speaker hears the line.
function eight(n, when, dur, vol, from = n) {
  const o = ac.createOscillator();
  const v = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(noteHz(from), when);
  o.frequency.exponentialRampToValueAtTime(noteHz(n), when + (from === n ? 0.01 : 0.11));
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.006);
  v.gain.setValueAtTime(vol, when + dur * 0.5);
  v.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.12);
  o.connect(v).connect(songBus);
  o.start(when);
  o.stop(when + dur + 0.15);
  musicNote(n + 12, dur * 0.6, when, { type: 'triangle', vol: vol * 0.16, cut: 700, attack: 0.005, release: 0.12 });
}
function clap(when, vol) {
  drumNoise('bandpass', 1250, 0.03, vol * 0.5, when);
  drumNoise('bandpass', 1250, 0.03, vol * 0.6, when + 0.011);
  drumNoise('bandpass', 1150, 0.16, vol, when + 0.022);
}
const crash = (when, vol) => (drumNoise('highpass', 4200, 0.95, vol, when), drumNoise('bandpass', 7000, 0.6, vol * 0.5, when));
// A record on a radio: crackle and a hiss.
function crackle(s, when, step) {
  if (Math.random() < 0.55) drumNoise('highpass', 2600, 0.003, 0.004 + Math.random() * 0.012, when + Math.random() * step);
  if (s % 4 === 0) drumNoise('bandpass', 5200, step * 4.1, 0.003, when);
}
// The swung sixteenths every hat sits on.
const swung = (s, when, step) => when + (s % 2 ? step * 0.12 : 0);
// The verse: boom-bap kicks with the 808 under them, snare and clap on 2 and 4, swung hats, the riff on the piano and the chord under it.
function junoVerse(chord, s, when, step, bar) {
  const root = low(chord);
  const odd = bar % 2 === 1;
  const kicks = odd ? [0, 2, 10] : [0, 7, 10];
  if (kicks.includes(s)) {
    kick(when, 0.25);
    eight(s === 7 ? root + 12 : root, when, step * (s === 10 ? 5 : s === 0 ? 6 : 2.5), 0.11, s === 10 && odd ? root + 5 : root);
  }
  if (s === 4 || s === 12) (crack(when, 0.13), clap(when, 0.05));
  if (odd && s === 15) crack(when, 0.04);
  hat(swung(s, when, step), s % 4 === 2 ? 0.016 : s % 2 ? 0.006 : 0.011, s === 14 && !odd);
  junoKeys(chord, s, when, step, bar, 1);
}
// The record: the chord struck on 1 and pushed on the "and" of 2, the riff over it.
function junoKeys(chord, s, when, step, bar, k) {
  if (s === 0 || s === 6) for (const n of chord.slice(1)) ep(n, when, step * (s ? 9 : 5.5), 0.016 * k);
  const r = RIFF_AT[(bar % 4) * 16 + s];
  if (r) ep(r, when, step * 2.6, 0.034 * k);
}
Object.assign(SOUNDS, {
  // The needle dragged off the record when the shooting starts (The Rocket): a fast falling scrape and a thump.
  needle: () => (noise(0.22, 0.12, 2600, 0, 'bandpass', 2.5), tone(900, 120, 0.22, 'sawtooth', 0.04), tone(110, 50, 0.12, 'sine', 0.2, 0.18)),
});
SONGS.junoradio = {
  bpm: 100,
  brass: 0,
  chords: [...JUNO_CHORDS, ...JUNO_CHORDS, ...JUNO_CHORDS, ...JUNO_CHORDS],
  melody: [0, 256],
  backing(chord, s, when, step, bar) {
    crackle(s, when, step);
    // Two bars of the record alone, a pickup, then the beat.
    if (bar < 2) {
      junoKeys(chord, s, when, step, bar, 1.1);
      if (bar === 0 && s === 0) eight(low(chord), when, step * 14, 0.1);
      if (bar === 1 && s >= 12) crack(when, 0.03 + (s - 12) * 0.025);
      return;
    }
    junoVerse(chord, s, when, step, bar);
  },
};
// Under his card: the beat pulls out, the snare rolls faster and louder, a riser climbs, the A chord swells on brass and choir, and the
// last sixteenth is silence before the drop.
SONGS.junobuild = {
  bpm: 100,
  brass: 0,
  chords: [JA],
  melody: [0, 16],
  backing(chord, s, when, step) {
    if (s === 15) return;
    if (s === 0) {
      kick(when, 0.36);
      eight(low(chord), when, step * 4, 0.16);
      for (const n of chord.slice(1)) {
        musicNote(n, step * 14, when, { vol: 0.011, cut: 2200, attack: step * 12, release: 0.08, detune: 6 });
        musicNote(n + 12, step * 14, when, { vol: 0.006, cut: 1600, attack: step * 13, release: 0.08, detune: -6 });
      }
    }
    const v = 0.03 + s * 0.0065;
    if (s >= 8 || s % 2 === 0) crack(when, v);
    if (s >= 8) crack(when + step / 2, v * 0.8);
    drumNoise('bandpass', 700 + s * 520, step * 1.05, 0.004 + s * 0.0017, when);
    hat(when, 0.008 + s * 0.001);
  },
};
// Under fire (Dec 6, Adrian: the silence when the Boss's men open up was bad, give it its own sound): from the first rounds in "The
// Rocket" till the launcher fires (about 10 s, four bars and a bit), where the hook drops. The record's D held as a pedal with its flat
// second rubbing against it: low strings stabbing in sixteenths, war drums in an uneven pattern, a ticking hat like a clock, a string
// cluster swelling bar by bar, then the A (the hook's way in) from bar 3 at full tension. Mine, unheard: every note and level.
const FIRE_DRUMS = [0, 3, 6, 10, 12, 14];
SONGS.junofire = {
  bpm: 100,
  brass: 0,
  chords: [JD, JD, JBb, JA, JA, JA],
  melody: [0, 96],
  backing(chord, s, when, step, bar) {
    const lift = Math.min(1, bar / 3);
    const pedal = bar < 3 ? 38 : 33;
    // The opening hit, the moment the rounds come.
    if (bar === 0 && s === 0) (boom(55, 0.22, when), crash(when, 0.04));
    if (FIRE_DRUMS.includes(s)) boom(s === 0 ? 62 : 82, (s === 0 ? 0.16 : 0.09) * (0.7 + 0.3 * lift), when);
    if (bar >= 3 && (s === 4 || s === 12)) crack(when, 0.08);
    // Low strings, sixteenths, accents on the drums, the flat second on the off accents.
    const accent = FIRE_DRUMS.includes(s);
    musicNote(pedal + 12 + (s % 8 === 7 ? 1 : 0), step * 0.6, when, { vol: accent ? 0.028 : 0.015, cut: 900 + lift * 700, attack: 0.004, release: 0.05, detune: 3 });
    if (s % 2 === 0) musicNote(pedal, step * 0.9, when, { type: 'triangle', vol: 0.03, cut: 400, attack: 0.004, release: 0.06 });
    hat(when, s % 4 === 0 ? 0.012 : 0.006);
    if (s === 0) {
      eight(pedal, when, step * 12, 0.08 + 0.04 * lift);
      // The cluster: the chord with its flat second, swelling as the bars go on.
      for (const n of [...chord.slice(1), chord[1] + 1]) musicNote(n + 12, step * 16, when, { vol: 0.004 + 0.007 * lift, cut: 1400 + lift * 1200, attack: step * 10, release: 0.2, detune: 7 });
    }
    // The last bar before the rocket: the snare rolls in.
    if (bar >= 4 && s >= 8) crack(when, 0.03 + (s - 8) * 0.01);
  },
};
// The hook's tune, brass, eight bars over the four chords twice: the call, its answer up high, the turn on C sharp.
const HOOK = [
  74, 3, 74, 1, 77, 2, 76, 2, 74, 4, 69, 4,
  70, 3, 70, 1, 74, 2, 72, 2, 70, 8,
  67, 3, 67, 1, 70, 2, 74, 2, 79, 6, 77, 2,
  76, 4, 73, 4, 69, 8,
  74, 3, 74, 1, 77, 2, 76, 2, 74, 4, 81, 4,
  82, 3, 81, 1, 77, 4, 74, 8,
  79, 4, 77, 2, 76, 2, 74, 4, 70, 4,
  73, 12, 0, 4,
];
// The hook at its peak: crash and timpani on each phrase, kicks and a heavier 808 with slides, snare and clap, hats with rolls, strings
// driving sixteenths, a choir and brass stabs on the chord, the piano under it.
function junoHook(chord, s, when, step, bar) {
  const root = low(chord);
  if (s === 0) {
    crash(when, bar % 4 === 0 ? 0.07 : 0.035);
    boom(noteHz(root + 12), bar % 4 === 0 ? 0.15 : 0.09, when);
    for (const n of chord.slice(1)) {
      musicNote(n + 12, step * 16, when, { vol: 0.005, cut: 1500, attack: 0.35, release: 0.5, detune: 8 });
      musicNote(n + 12, step * 16, when, { vol: 0.005, cut: 1500, attack: 0.35, release: 0.5, detune: -8 });
    }
  }
  if (s === 0 || s === 10) for (const n of chord.slice(1)) musicNote(n, step * (s ? 3 : 2), when, { vol: 0.013, cut: 2600, attack: 0.008, release: 0.12, detune: s ? 5 : -5 });
  if (s === 14) boom(noteHz(root + 7), 0.08, when);
  if (s === 0 || s === 6 || s === 10 || (bar % 2 === 1 && s === 14)) {
    kick(when, 0.3);
    eight(root, when, step * (s === 0 ? 6 : s === 6 ? 3.5 : 4), 0.14, s === 6 ? root + 12 : s === 14 ? root + 7 : root);
  }
  if (s === 4 || s === 12) (crack(when, 0.16), clap(when, 0.065));
  if (bar % 4 === 3 && s >= 13) crack(when, 0.07 + (s - 13) * 0.03);
  hat(when, s % 4 === 2 ? 0.018 : 0.011, s === 14 && bar % 2 === 0);
  if (bar % 2 === 1 && s >= 12) hat(when + step / 2, 0.008);
  musicNote(root + (s % 4 === 2 ? 31 : 24), step * 0.55, when, { vol: s % 4 === 0 ? 0.016 : 0.01, cut: 2400, attack: 0.005, release: 0.05, detune: 4 });
  if (s === 0 || s === 6) for (const n of chord.slice(1)) ep(n, when, step * 5, 0.009);
}
// The fight and the run: the hook, the verse, a roll back into the hook.
SONGS.juno = {
  bpm: 100,
  brass: 0.04,
  // The tune on trumpets, doubled an octave down, a hair behind, for weight.
  lead(n, dur, when, vol) {
    trumpets(n, dur, when, vol);
    musicNote(n - 12, dur, when + 0.006, { vol: vol * 0.55, cut: 1300, attack: 0.03, release: 0.18 });
  },
  chords: [...JUNO_CHORDS, ...JUNO_CHORDS, ...JUNO_CHORDS, ...JUNO_CHORDS],
  melody: [...HOOK, 0, 128],
  backing(chord, s, when, step, bar) {
    if (bar < 8) return junoHook(chord, s, when, step, bar);
    junoVerse(chord, s, when, step, bar);
    if (bar === 15 && s >= 8) {
      crack(when, 0.04 + (s - 8) * 0.012);
      if (s >= 12) crack(when + step / 2, 0.05 + (s - 12) * 0.015);
      drumNoise('bandpass', 900 + (s - 8) * 600, step * 1.05, 0.004 + (s - 8) * 0.003, when);
    }
  },
};
for (const name of ['junoradio', 'junobuild', 'juno', 'junofire']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

// ---------- The climb film on Juno's record (Dec 6, Adrian: the same theme, but different, connected; beats when things happen) ----------
// His: the climb, Euan and William shown, the men firing and Parcademy striking (those two the chorus), the dodge slowing the music, then
// chill for the climb on and the charges. Mine, unheard: every part below. One record all the way through: the riff, the four chords, the
// hook; each part dressed differently.
// The climb and the roof: half time, chill. A soft kick and a long 808, a rim on 3, quiet swung hats, the chords low on the piano
// (Dec 6, Adrian: the riff's high plucked notes out, the beat only).
SONGS.junoclimb = {
  bpm: 100,
  brass: 0,
  chords: JUNO_CHORDS,
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const root = low(chord);
    if (s === 0 || s === 10) (kick(when, s ? 0.14 : 0.2), eight(root, when, step * (s ? 5 : 9), s ? 0.06 : 0.09));
    if (s === 8) (drumNoise('bandpass', 2600, 0.04, 0.05, when), drumNoise('bandpass', 900, 0.06, 0.03, when));
    if (s % 2 === 0) hat(swung(s, when, step) + (s % 4 === 2 ? step * 0.12 : 0), s % 4 === 2 ? 0.009 : 0.005);
    if (s === 0) for (const n of chord.slice(1)) ep(n - 12, when, step * 14, 0.011);
  },
};
// A held breath (under the window, at the detonator): the chords on the piano, a heartbeat.
SONGS.junohold = {
  bpm: 100,
  brass: 0,
  chords: [JD, JD, JA, JA],
  melody: [0, 64],
  backing(chord, s, when, step) {
    if (s === 0 || s === 3) boom(s ? 52 : 55, s ? 0.07 : 0.11, when);
    if (s === 0) for (const n of chord.slice(1)) ep(n, when, step * 15, 0.009);
  },
};
// Euan and William waiting: the reveal's low hit, a slow menacing 808, the riff's notes rung on a bell one bar in two, a dry tick on each
// beat under the clock's.
function bell(n, when, vol) {
  for (const [m, k, d] of [[1, 1, 2.4], [2.76, 0.3, 0.9], [5.4, 0.1, 0.4]]) {
    const o = ac.createOscillator();
    const v = ac.createGain();
    o.type = 'sine';
    o.frequency.value = noteHz(n) * m;
    v.gain.setValueAtTime(0, when);
    v.gain.linearRampToValueAtTime(vol * k, when + 0.004);
    v.gain.exponentialRampToValueAtTime(0.0001, when + d);
    o.connect(v).connect(songBus);
    o.start(when);
    o.stop(when + d + 0.02);
  }
}
SONGS.junowait = {
  bpm: 100,
  brass: 0,
  chords: [JD, JD, JBb, JA],
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const root = low(chord);
    if (bar === 0 && s === 0) (boom(48, 0.17, when), crash(when, 0.02));
    if (s === 0) (kick(when, 0.18), eight(root, when, step * 14, 0.1));
    if (s === 11) eight(root + 12, when, step * 3, 0.05, root);
    if (s % 4 === 0) drumNoise('bandpass', 3400, 0.02, 0.018, when);
    if (s === 0) for (const n of chord.slice(1)) musicNote(n, step * 16, when, { vol: 0.004, cut: 900, attack: 0.9, release: 0.6, detune: 6 });
    const r = bar % 2 === 0 && RIFF_AT[(bar % 4) * 16 + s];
    if (r) bell(r + 12, when, 0.018);
  },
};
// The men firing, the first chorus: the hook on low brass over a distorted guitar chugging the chords (Area 1's plane riff), the hook's
// drums and 808, no choir.
SONGS.junogun = {
  bpm: 100,
  brass: 0.034,
  lead(n, dur, when, vol) {
    musicNote(n - 12, dur, when, { vol, cut: 1500, attack: 0.02, release: 0.15, detune: -6 });
    musicNote(n - 12, dur, when, { vol, cut: 1500, attack: 0.02, release: 0.15, detune: 6 });
  },
  chords: [...JUNO_CHORDS, ...JUNO_CHORDS],
  melody: HOOK,
  backing(chord, s, when, step, bar) {
    const root = low(chord);
    if (s === 0) (crash(when, bar % 4 === 0 ? 0.06 : 0.03), boom(noteHz(root + 12), bar % 4 === 0 ? 0.15 : 0.09, when));
    if (s === 0 || s === 6 || s === 10) (kick(when, 0.3), eight(root, when, step * (s ? 3.5 : 6), 0.13));
    if (s === 4 || s === 12) (crack(when, 0.16), clap(when, 0.06));
    hat(when, s % 4 === 2 ? 0.016 : 0.009);
    if (CHUG.includes(s)) guitar([root + 12], when, step * 0.55, HARD.includes(s) ? 0.26 : 0.15);
  },
};
for (const name of ['junoclimb', 'junohold', 'junowait', 'junogun']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

// ---------- Area 4: the chase and the duel (Dec 6, Adrian: "epic, fun and adrenaline", still Area 1 and 2's music; the ledge film between
// "small", like The Well). Mine, unheard: every note and level. docs/music.md, docs/mix.md. ----------
// Cable Run: the drop's riff and chords, quicker (112), driving. A (bars 0-7): a galloping palm-muted chug, the kick on the run, hats in
// sixteenths, the brass hook on bars 4-7. B (8-15): the lift, G minor up to A, open chords, a string pad, claps on the backbeat, the hook a
// fourth higher, a snare roll back into A. The hook on trumpets doubled low, as Juno's: the Roman tournament over the beat.
const RUN_A = [Dm, Dm, Bb, A, Dm, Dm, Bb, A];
const RUN_B = [Gm, Bb, Dm, A, Gm, Bb, C, A];
const RUN_HOOK_A = [74, 4, 77, 2, 76, 2, 74, 4, 69, 4, 70, 6, 72, 2, 74, 4, 77, 4, 77, 8, 74, 4, 70, 4, 73, 8, 76, 4, 69, 4];
const RUN_HOOK_B = [79, 4, 77, 2, 74, 2, 70, 4, 67, 4, 70, 6, 72, 2, 74, 4, 77, 4, 79, 8, 76, 4, 72, 4, 73, 8, 76, 4, 81, 4];
const RUN_GALLOP = [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15];
// C (16-23, after /rate: the duel can run minutes, 16 bars came round every 34 s): a breakdown, half time, low horns holding the chord, the
// guitar ringing once a bar; then a build, the kick on every beat, toms climbing, the hats doubling, a roll into the top.
const RUN_C = [Dm, Dm, Bb, Bb, Gm, Gm, A, A];
function runBreak(chord, s, when, step, bar) {
  const r = low(chord);
  const build = bar >= 20;
  if (s === 0 && (bar === 16 || bar === 20)) crash(when, bar === 16 ? 0.07 : 0.04);
  if (!build) {
    if (s === 0) (kick(when, 0.3), eight(r, when, step * 8, 0.13), guitar(chord, when, step * 10, 0.22, true));
    if (s === 8) crack(when, 0.17);
    if (s % 4 === 0) hat(when, 0.008);
    if (s === 0 && bar % 2 === 0) for (const n of [r + 12, r + 19]) horn(n, step * 30, when, 0.02);
    return;
  }
  if (s % 4 === 0) (kick(when, 0.28), eight(r, when, step * 2, 0.1));
  if (s === 4 || s === 12) crack(when, 0.15);
  hat(when, bar >= 22 || s % 2 === 0 ? 0.011 : 0, false);
  if (bar === 23 && s % 2 === 0) boom(noteHz(r + 12 + s / 2), 0.07 + s * 0.004, when);
  if (s === 0) for (const n of chord.slice(1)) horn(n + 12, step * 15, when, 0.012 + (bar - 20) * 0.004);
  if (bar === 23 && s >= 8) {
    crack(when, 0.05 + (s - 8) * 0.014);
    if (s >= 12) crack(when + step / 2, 0.06 + (s - 12) * 0.016);
  }
}
SONGS.cablerun = {
  bpm: 112,
  brass: 0.034,
  lead(n, dur, when, vol) {
    trumpets(n, dur, when, vol);
    musicNote(n - 12, dur, when + 0.006, { vol: vol * 0.55, cut: 1300, attack: 0.03, release: 0.18 });
  },
  chords: [...RUN_A, ...RUN_B, ...RUN_C],
  melody: [0, 64, ...RUN_HOOK_A, 0, 64, ...RUN_HOOK_B, 0, 128],
  backing(chord, s, when, step, bar) {
    if (bar >= 16) return runBreak(chord, s, when, step, bar);
    const r = low(chord);
    const b = bar >= 8;
    if (s === 0 && bar % 4 === 0) (crash(when, 0.06), boom(noteHz(r + 12), 0.14, when));
    if (s === 0 || s === 6 || s === 8 || (s === 14 && bar % 2)) {
      kick(when, s === 0 ? 0.32 : 0.26);
      eight(r, when, step * (s === 0 ? 5 : 2.5), 0.12, s === 6 ? r + 12 : r);
    }
    if (s === 4 || s === 12) (crack(when, 0.16), b && clap(when, 0.06));
    hat(when, s % 4 === 2 ? 0.017 : s % 2 ? 0.006 : 0.011, s === 14 && bar % 2 === 0);
    // The guitar: open on the bar in B, the gallop otherwise.
    if (b && s === 0) guitar(chord, when, step * 6, 0.3, true);
    else if (RUN_GALLOP.includes(s) && !(b && s < 6)) guitar(chord, when, step * 0.5, s % 4 === 0 ? 0.3 : 0.18);
    if (s === 0) for (const n of [r, r + 7]) musicNote(n + 12, step * 16, when, { vol: 0.009, cut: 600, attack: 0.5, release: 0.8, detune: 5 });
    if (b && s === 0) for (const n of chord.slice(1)) for (const d of [-7, 7]) musicNote(n + 12, step * 16, when, { vol: 0.004, cut: 1600, attack: 0.4, release: 0.6, detune: d });
    // A snare roll over the last half bar of A into B (B runs straight into the breakdown, on its crash).
    if (bar === 7 && s >= 8) {
      crack(when, 0.05 + (s - 8) * 0.014);
      if (s >= 12) crack(when + step / 2, 0.06 + (s - 12) * 0.016);
    }
  },
};
// The Ledge: small, the way The Well is: the chase's chords slowed right down, a held low pad, a bell on the chord now and then, a soft
// low pulse once a bar so the shots and lessons sit on something. No drums, no lead.
SONGS.cablequiet = {
  bpm: 76,
  brass: 0,
  chords: [Dm, Bb, Gm, A],
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0) {
      for (const n of [r + 12, r + 19]) musicNote(n, step * 16, when, { vol: 0.005, cut: 520, attack: 1.3, release: 1.5, detune: 5 });
      musicNote(chord[1] + 12, step * 16, when, { type: 'triangle', vol: 0.003, cut: 800, attack: 1.6, release: 1.5 });
      eight(r, when, step * 3, 0.05);
    }
    if (s === 8) eight(r, when, step * 2, 0.025);
    if (s === 6 && bar % 2 === 0) bell(chord[2] + 12, when, 0.007);
    if (s === 12 && bar % 2 === 1) bell(chord[1] + 12, when, 0.005);
  },
};
// ---------- Area 4's lower landing and the tunnel (Dec 6, Adrian: subtle, simple music under the talk with the Boss; Parcademy's arrival
// cold and scary, low, quieter under their lines; a legendary entrance on Parker's round; the tunnel's own, into the Lament at the mouth).
// Mine, unheard: every note and level. docs/music.md, docs/mix.md. ----------
// Embers (the brazier): under the talk on the landing. The Ledge's pulse made colder and slower: a soft kick and a short 808 on 1, a
// softer one on the "and" of 3, a rim on 3, a breath of hat, the low open fifth held, one low pluck every other bar. No lead.
SONGS.raidtalk = {
  bpm: 72,
  brass: 0,
  chords: [Dm, Gm, Bb, A],
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0) {
      kick(when, 0.13);
      eight(r, when, step * 6, 0.06);
      for (const n of [r + 12, r + 19]) musicNote(n, step * 16, when, { vol: 0.005, cut: 520, attack: 1.2, release: 1.4, detune: 5 });
      musicNote(chord[1] + 12, step * 16, when, { type: 'triangle', vol: 0.0025, cut: 760, attack: 1.6, release: 1.4 });
    }
    if (s === 10) (kick(when, 0.08), eight(r, when, step * 3, 0.035));
    if (s === 8) drumNoise('bandpass', 2600, 0.03, 0.018, when);
    if (s % 4 === 2) hat(when, 0.004);
    if (s === 6 && bar % 2 === 1) pluck(chord[2], when, 0.022, { decay: 1.8, bright: 1100 });
  },
};
// Already Here (Parcademy out of Calli's door): cold and low, nothing high. A slow 60: a deep hit on each bar like a step that lands, a
// second, heavier, every other bar; a low string held on the root with its flat second rubbing in on the last two chords; a low muted
// tick on every beat, a clock; low horns on the root, the last bar's rising a tritone; a dark breath of noise swelling into each bar.
SONGS.parcademy = {
  bpm: 60,
  brass: 0,
  chords: [Dm, Bb, Eb, A],
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0) {
      boom(noteHz(r), 0.2, when);
      eight(r, when, step * 14, 0.1);
      musicNote(r, step * 16, when, { vol: 0.02, cut: 380, attack: 0.5, release: 1.2, detune: 4 });
      musicNote(r + 12, step * 16, when, { vol: 0.009, cut: 520, attack: 1.4, release: 1.4, detune: -6 });
      if (bar >= 2) musicNote(r + 13, step * 16, when, { vol: 0.006, cut: 560, attack: 2, release: 1.2, detune: 6 });
      horn(r + 12, step * 12, when, 0.02);
      horn(r + 19, step * 12, when, 0.012);
    }
    if (s === 8 && bar % 2 === 1) boom(noteHz(r), 0.12, when);
    // Measured (Dec 6): the woodblock knock (1.3 kHz) and a hissing breath were most of what you heard; the clock is a low muted tick.
    if (s % 4 === 0) musicNote(r + 24, 0.05, when, { type: 'triangle', vol: s ? 0.016 : 0.022, cut: 650, attack: 0.003, release: 0.06 });
    if (bar === 3 && s === 8) horn(r + 18, step * 8, when, 0.016);
    // A low rumble, not hiss (a band-pass let white noise's top through).
    if (s === 8) drumNoise('lowpass', 240, step * 8.2, 0.03, when);
  },
};
// Across the Gorge (Parker's round, from the moment it lands): the legendary one. Bar 0 is the entrance: one huge hit (two booms, a
// crash), the brass on the D chord held over a timpani roll swelling into bar 1. Then the Drop's beat at its heaviest (his brother's
// music, the plane's) with a brass call on top doubled an octave down: up a fifth, up an octave, the turn on C sharp.
const GORGE = [
  62, 4, 69, 4, 74, 8,
  72, 4, 74, 2, 77, 2, 76, 8,
  74, 4, 70, 4, 65, 4, 70, 4,
  69, 12, 0, 4,
  62, 4, 69, 4, 74, 6, 77, 2,
  81, 8, 79, 4, 77, 4,
  74, 4, 77, 4, 82, 6, 81, 2,
  81, 12, 0, 4,
];
SONGS.parker = {
  bpm: 96,
  brass: 0.045,
  trim: 0.75,
  lead(n, dur, when, vol) {
    trumpets(n, dur, when, vol);
    musicNote(n - 12, dur, when + 0.006, { vol: vol * 0.55, cut: 1300, attack: 0.03, release: 0.18 });
  },
  chords: BEAT_CHORDS,
  melody: GORGE,
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (bar === 0) {
      if (s === 0) {
        boom(55, 0.26, when);
        boom(noteHz(r + 12), 0.2, when);
        crash(when, 0.09);
        for (const n of [r + 12, r + 19, r + 24, r + 28]) horn(n, step * 15, when, 0.022);
        eight(r, when, step * 12, 0.15);
      }
      if (s >= 8) boom(noteHz(r + 12), 0.04 + (s - 8) * 0.012, when);
      if (s >= 12) boom(noteHz(r + 12), 0.05 + (s - 12) * 0.014, when + step / 2);
      return;
    }
    beat(chord, s, when, step, bar, true);
    if (s === 0) {
      if (bar % 4 === 0) crash(when, 0.06);
      for (const n of chord.slice(1)) for (const d of [-7, 7]) musicNote(n + 12, step * 16, when, { vol: 0.004, cut: 1500, attack: 0.4, release: 0.6, detune: d });
    }
    if (s === 4 || s === 12) clap(when, 0.05);
    if (s === 0 || s === 10) brassStab(chord, when, step, s ? 0.014 : 0.02);
  },
};
// The Old Line (the tunnel, the lantern): cold, slow, simple. A soft kick and a long 808 on 1, a ghost of a kick on the "and" of 3, a rim
// on 3, a quiet tick, the low fifth held; a low pluck like a drip on the second beat of every other bar. Crossfades into Larchfall Lament
// as you step out into the day.
SONGS.tunnel = {
  bpm: 80,
  brass: 0,
  chords: [Dm, Bb, Gm, A],
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0) {
      kick(when, 0.14);
      eight(r, when, step * 9, 0.07);
      for (const n of [r + 12, r + 19]) musicNote(n, step * 16, when, { vol: 0.006, cut: 560, attack: 1, release: 1.2, detune: 5 });
    }
    if (s === 10) kick(when, 0.06);
    if (s === 8) drumNoise('bandpass', 1900, 0.04, 0.016, when);
    if (s % 4 === 2) hat(when, 0.004);
    if (s === 4 && bar % 2 === 0) pluck(chord[2], when, 0.02, { decay: 1.3, bright: 1500 });
  },
};
for (const name of ['cablerun', 'cablequiet', 'raidtalk', 'parcademy', 'parker', 'tunnel']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

// ---------- Area 8, Emman (Dec 6, Adrian: revamp his entrance, "add audios"). Mine, unheard: every note and level. docs/music.md,
// docs/mix.md. A poacher's music: D minor with the flat second (E flat) rubbing, hand drums, low plucks, horns; no lead till his fight.
// The Pit: under the walk in and the look across. Sneaking: a low hand drum like a heart (da-dum), a brushed frame drum on 3, the low
// fifth held, a low pluck walking the chord every other bar. No lead, no hats.
const PIT = [Dm, Eb, Dm, A];
SONGS.pitstalk = {
  bpm: 66,
  brass: 0,
  chords: PIT,
  melody: [0, 64],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0) {
      boom(noteHz(r), 0.1, when);
      for (const n of [r + 12, r + 19]) musicNote(n, step * 16, when, { vol: 0.005, cut: 480, attack: 1.4, release: 1.5, detune: 5 });
    }
    if (s === 3) boom(noteHz(r), 0.05, when);
    if (s === 8) drumNoise('bandpass', 700, 0.05, 0.014, when);
    if (bar % 2 === 1 && s % 3 === 0 && s < 10) pluck(chord[s / 3] - 12 + (s ? 12 : 0), when, 0.018, { decay: 1.6, bright: 900 });
  },
};
// The Hunt: from his rise out of the ferns, through his drop, the traps, the card and the face-off. The heart's da-dum doubled into a hunt
// (1, the "a" of 1, 3, the "a" of 3), slaps on 2 and 4, a dry shaker, the pluck on every bar, low horns holding the root, a roll into bar 1.
SONGS.pithunt = {
  bpm: 92,
  brass: 0,
  chords: [Dm, Eb, Dm, A, Dm, Eb, Gm, A],
  melody: [0, 128],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (s === 0 && bar % 4 === 0) crash(when, 0.03);
    if (s === 0 || s === 3 || s === 8 || s === 11) boom(noteHz(r), s % 8 === 0 ? 0.12 : 0.065, when);
    if (s === 4 || s === 12) drumNoise('bandpass', 900, 0.06, 0.045, when);
    drumNoise('highpass', 6500, 0.025, s % 4 === 2 ? 0.008 : 0.004, when);
    if (s === 0) {
      for (const n of [r + 12, r + 19]) musicNote(n, step * 16, when, { vol: 0.007, cut: 560, attack: 0.8, release: 1.2, detune: 5 });
      if (bar % 2 === 0) horn(r + 12, step * 14, when, 0.014);
    }
    if ([0, 3, 6, 10].includes(s)) pluck(chord[[0, 1, 2, 1][[0, 3, 6, 10].indexOf(s)]] - (s ? 0 : 12), when, 0.022, { decay: 0.8, bright: 1300 });
    if (bar === 7 && s >= 8) boom(noteHz(r + 12), 0.03 + (s - 8) * 0.012, when);
  },
};
// The Poacher: his fight, in on FIGHT!. 116 bpm, 24 bars (50 s). A (0-7): the hunt drums at full, a galloping pluck, the hook on trumpets
// doubled low. B (8-15): the lift through G minor and C, horns holding the chords, the hook answered higher, claps on the backbeat.
// C (16-23): a breakdown on the drums alone with long horns, then a build, the kick on every beat, a roll back into A.
const POACH_A = [Dm, Eb, Dm, A, Dm, Eb, Dm, A];
const POACH_B = [Gm, Bb, Eb, A, Gm, Bb, C, A];
const POACH_C = [Dm, Dm, Eb, Eb, Gm, Gm, A, A];
const POACH_HOOK_A = [
  62, 3, 62, 1, 65, 2, 69, 2, 74, 6, 72, 2,
  70, 4, 67, 2, 63, 2, 70, 8,
  69, 3, 69, 1, 74, 4, 77, 6, 76, 2,
  73, 8, 0, 4, 69, 4,
  62, 3, 62, 1, 65, 2, 69, 2, 74, 6, 77, 2,
  79, 4, 75, 4, 70, 8,
  74, 4, 72, 2, 70, 2, 69, 4, 65, 4,
  69, 12, 0, 4,
];
const POACH_HOOK_B = [
  67, 4, 70, 4, 74, 8,
  74, 4, 72, 2, 70, 2, 65, 8,
  67, 4, 70, 4, 75, 8,
  73, 6, 76, 2, 81, 8,
  79, 4, 77, 2, 74, 2, 70, 8,
  77, 4, 74, 4, 70, 8,
  72, 4, 76, 4, 79, 8,
  76, 8, 73, 4, 69, 4,
];
const POACH_GALLOP = [0, 2, 3, 6, 8, 10, 11, 14];
SONGS.poacher = {
  bpm: 116,
  brass: 0.036,
  lead(n, dur, when, vol) {
    trumpets(n, dur, when, vol);
    musicNote(n - 12, dur, when + 0.006, { vol: vol * 0.55, cut: 1300, attack: 0.03, release: 0.18 });
  },
  chords: [...POACH_A, ...POACH_B, ...POACH_C],
  melody: [...POACH_HOOK_A, ...POACH_HOOK_B, 0, 128],
  backing(chord, s, when, step, bar) {
    const r = low(chord);
    if (bar >= 16) {
      const build = bar >= 20;
      if (s === 0 && (bar === 16 || bar === 20)) crash(when, 0.05);
      if (!build) {
        if (s === 0 || s === 3) boom(noteHz(r), s ? 0.07 : 0.12, when);
        if (s === 8) drumNoise('bandpass', 900, 0.07, 0.05, when);
        if (s === 0 && bar % 2 === 0) for (const n of [r + 12, r + 19]) horn(n, step * 30, when, 0.018);
        if (s === 6 && bar % 2 === 1) pluck(chord[2] - 12, when, 0.02, { decay: 1.6, bright: 1000 });
        return;
      }
      if (s % 4 === 0) (kick(when, 0.26), boom(noteHz(r), 0.09, when));
      if (s === 4 || s === 12) drumNoise('bandpass', 900, 0.06, 0.06, when);
      drumNoise('highpass', 6500, 0.025, 0.006, when);
      if (s === 0) for (const n of chord.slice(1)) horn(n + 12, step * 15, when, 0.01 + (bar - 20) * 0.004);
      if (bar === 23 && s >= 8) {
        crack(when, 0.05 + (s - 8) * 0.014);
        if (s >= 12) crack(when + step / 2, 0.06 + (s - 12) * 0.016);
      }
      return;
    }
    const b = bar >= 8;
    if (s === 0 && bar % 4 === 0) (crash(when, 0.05), boom(noteHz(r + 12), 0.12, when));
    if (s === 0 || s === 3 || s === 8 || s === 11) boom(noteHz(r), s % 8 === 0 ? 0.13 : 0.08, when);
    if (s === 0 || s === 8) kick(when, 0.2);
    if (s === 4 || s === 12) (drumNoise('bandpass', 900, 0.06, 0.06, when), b && clap(when, 0.05));
    drumNoise('highpass', 6500, 0.025, s % 4 === 2 ? 0.01 : 0.005, when);
    if (POACH_GALLOP.includes(s)) pluck(r + 12 + (s === 6 ? 7 : s === 14 ? 12 : 0), when, s % 8 === 0 ? 0.03 : 0.02, { decay: 0.5, bright: 1500 });
    if (s === 0) musicNote(r, step * 16, when, { vol: 0.03, cut: 420, attack: 0.05, release: 0.25 });
    if (b && s === 0) for (const n of chord.slice(1)) horn(n, step * 15, when, 0.011);
    if (bar === 7 && s >= 8) {
      crack(when, 0.05 + (s - 8) * 0.014);
      if (s >= 12) crack(when + step / 2, 0.06 + (s - 12) * 0.016);
    }
  },
};
for (const name of ['pitstalk', 'pithunt', 'poacher']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = 0;
  for (let i = 0; i < tune.melody.length; i += 2) {
    if (tune.melody[i]) tune.notes[tune.steps] = [tune.melody[i], tune.melody[i + 1]];
    tune.steps += tune.melody[i + 1];
  }
}

// Area 8 (Dec 6): a rifle's bolt worked, up, back, forward, down: a round chambered in Emman's entrance (perch.js). Mine.
Object.assign(SOUNDS, {
  bolt: () => (click(0, 0.18), noise(0.07, 0.1, 2600, 0.02, 'bandpass', 1.2), tone(760, 520, 0.05, 'triangle', 0.05, 0.03), click(0.16, 0.22), noise(0.06, 0.09, 3200, 0.17, 'bandpass', 1.2), click(0.27, 0.26), tone(1100, 900, 0.03, 'triangle', 0.05, 0.27)),
});

// ---------- Area 6, Ken (Dec 6, Adrian: "I like the western standoff vibe ... that environment, and music") ----------
// Both mine, unheard by him: A minor, the chords falling A minor, G, F, E. A plucked nylon guitar, a whistle, a low bell that tolls, a
// bowed drone, a heartbeat on the kettle drum; his fight the same tune at a gallop with trumpets. Original lines.
const WAm = [45, 57, 60, 64];
const WG = [43, 55, 59, 62];
const WF = [41, 57, 60, 65];
const WE = [40, 56, 59, 64];
const WDm = [50, 57, 62, 65];
const WBb = [46, 58, 62, 65];
// A strum: the chord's strings picked low to high a hair apart.
const strum = (chord, when, vol, gap = 0.014) => chord.forEach((n, j) => pluck(n + 12, when + j * gap, vol * (j ? 0.8 : 1), { decay: 1.1, bright: 2400, body: 0.35 }));
// A lead line in bars: { step: [note, sixteenths] }.
function lineAt(line) {
  const out = {};
  for (let i = 0, at = 0; i < line.length; i += 2) {
    if (line[i]) out[at] = [line[i], line[i + 1]];
    at += line[i + 1];
  }
  return out;
}
// "Dawn Standoff": the entrance. Sparse for the walk (guitar, whistle), the bell and the heartbeat as Ken shows, the horn over the
// standoff. 16 bars, about 60 s.
const DAWN_WHISTLE = lineAt([
  0, 16,
  76, 6, 74, 2, 72, 4, 69, 4,
  72, 3, 74, 1, 72, 4, 69, 8,
  68, 6, 71, 2, 76, 8,
  0, 16,
  74, 6, 72, 2, 71, 4, 67, 4,
  69, 3, 71, 1, 72, 4, 77, 8,
  76, 12, 0, 4,
  0, 16, 0, 16, 0, 16, 0, 16,
  81, 6, 79, 2, 76, 4, 72, 4,
  74, 6, 71, 2, 67, 8,
  69, 4, 72, 4, 77, 6, 76, 2,
  71, 4, 68, 4, 64, 8,
]);
const DAWN_HORN = lineAt([
  0, 128,
  62, 8, 65, 4, 69, 4,
  69, 6, 67, 2, 64, 8,
  70, 6, 69, 2, 65, 4, 62, 4,
  64, 12, 0, 4,
]);
SONGS.kenrise = {
  bpm: 64,
  brass: 0,
  chords: [WAm, WAm, WF, WE, WAm, WG, WF, WE, WDm, WAm, WBb, WE, WAm, WG, WF, WE],
  melody: [0, 256],
  backing(chord, s, when, step, bar) {
    const i = bar * 16 + s;
    const r = low(chord);
    // The guitar: the bass string and a slow climb up the chord, more of it once the bell has tolled.
    if (s === 0) pluck(chord[0], when, 0.05, { decay: 3.2, bright: 1300, body: 0.6 });
    if (s === 4 || s === 8 || s === 12 || (bar >= 4 && s % 2 === 0 && s)) pluck(chord[1 + ((s / 2) % 3)] + 12, when, bar >= 4 ? 0.022 : 0.03, { decay: 1.8, bright: 2200 });
    if (bar % 4 === 0 && s === 0) bell(45, when, 0.05);
    if (bar >= 4 && s === 0) cello(r + 12, step * 16, when, 0.012);
    // The heartbeat: lub, dub.
    if (bar >= 4 && bar < 12 && (s === 0 || s === 8)) boom(noteHz(r), 0.08, when);
    if (bar >= 4 && bar < 12 && (s === 3 || s === 11)) boom(noteHz(r), 0.05, when);
    if (bar === 11 && s >= 12) drumNoise('bandpass', 1900, 0.05, 0.015 + (s - 12) * 0.006, when);
    const w = DAWN_WHISTLE[i];
    if (w) flute(w[0], w[1] * step * 0.92, when, 0.05);
    const h = DAWN_HORN[i];
    if (h) horn(h[0], h[1] * step * 0.92, when, 0.03);
  },
};
// "Sun at His Back": his fight. The whistle's tune on trumpets at a gallop, the guitar strummed, war drums, the bell every eight bars;
// bars 8-15 the whistle over a lighter beat, 16-23 broad and low, 24-31 the opening again. 32 bars, about 61 s.
const SUN_LEAD = lineAt([
  69, 4, 72, 2, 76, 2, 81, 8,
  79, 3, 77, 1, 76, 4, 72, 8,
  67, 4, 71, 2, 74, 2, 79, 8,
  77, 3, 76, 1, 74, 4, 71, 8,
  65, 4, 69, 2, 72, 2, 77, 8,
  76, 3, 74, 1, 72, 4, 69, 8,
  68, 6, 71, 2, 74, 4, 76, 4,
  76, 12, 0, 4,
  76, 6, 74, 2, 72, 4, 69, 4,
  72, 3, 74, 1, 72, 4, 69, 8,
  74, 6, 72, 2, 71, 4, 67, 4,
  68, 6, 71, 2, 76, 8,
  76, 6, 74, 2, 72, 4, 69, 4,
  71, 3, 72, 1, 74, 4, 79, 8,
  77, 6, 76, 2, 74, 4, 72, 4,
  76, 12, 0, 4,
  62, 8, 65, 4, 69, 4,
  74, 12, 72, 2, 69, 2,
  69, 8, 72, 4, 76, 4,
  76, 12, 74, 2, 72, 2,
  70, 8, 74, 4, 77, 4,
  77, 8, 76, 4, 74, 4,
  76, 6, 74, 2, 71, 4, 68, 4,
  64, 12, 0, 4,
  69, 4, 72, 2, 76, 2, 81, 8,
  79, 3, 77, 1, 76, 4, 72, 8,
  67, 4, 71, 2, 74, 2, 79, 8,
  77, 3, 76, 1, 74, 4, 71, 8,
  65, 4, 69, 2, 72, 2, 77, 8,
  76, 3, 74, 1, 72, 4, 69, 8,
  68, 6, 71, 2, 74, 4, 76, 4,
  69, 12, 0, 4,
]);
const SUN_STRUM = [0, 3, 6, 10, 12];
SONGS.kenfight = {
  bpm: 126,
  brass: 0,
  chords: [WAm, WAm, WG, WG, WF, WF, WE, WE, WAm, WG, WF, WE, WAm, WG, WF, WE, WDm, WDm, WAm, WAm, WBb, WBb, WE, WE, WAm, WAm, WG, WG, WF, WF, WE, WE],
  melody: [0, 512],
  backing(chord, s, when, step, bar) {
    const i = bar * 16 + s;
    const r = low(chord);
    const light = bar >= 8 && bar < 16;
    if (s === 0) {
      musicNote(r, step * 16, when, { vol: 0.04, cut: 450, attack: 0.03, release: 0.2 });
      if (bar % 8 === 0) (bell(45, when, 0.045), drumNoise('highpass', 5500, 0.95, 0.035, when));
    }
    if (GALLOP[s] && !light) musicNote(r + 12, step * 0.7, when, { vol: s % 4 === 0 ? 0.05 : 0.03, cut: 1100, attack: 0.005, release: 0.05 });
    if (SUN_STRUM.includes(s)) strum(chord, when, s === 0 ? 0.03 : 0.02);
    if (WAR_DRUM.includes(s)) boom(noteHz(r), s % 8 === 0 ? 0.12 : light ? 0.05 : 0.08, when);
    if ((s === 4 || s === 12) && !light) drumNoise('bandpass', 1900, 0.12, 0.06, when);
    if (light && s % 4 === 2) drumNoise('highpass', 6500, 0.03, 0.012, when);
    if (bar % 8 === 7 && s >= 12) drumNoise('bandpass', 1900, 0.06, 0.03 + (s - 12) * 0.01, when);
    const n = SUN_LEAD[i];
    if (n) light ? flute(n[0], n[1] * step * 0.92, when, 0.055) : trumpets(n[0], n[1] * step * 0.92, when, 0.036);
  },
};
for (const name of ['kenrise', 'kenfight']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = tune.chords.length * 16;
}

// The Rise's own sounds for "Second Swing" (Dec 6): boots on gravel instead of the game's hop, the river and the wind under it all, a
// hawk over the standoff, the net weight's swish. Mine.
Object.assign(SOUNDS, {
  // A boot driving off grit: a scuff and a low push.
  pushoff: () => (noise(0.09, 0.2, 1500, 0, 'bandpass', 0.9), noise(0.05, 0.14, 500), tone(110, 70, 0.07, 'sine', 0.12)),
  // Landing on grit and turf: a soft crunch, a settle.
  gritland: () => (tone(100, 46, 0.14, 'sine', 0.3), noise(0.1, 0.22, 600), noise(0.16, 0.08, 2600, 0.02, 'bandpass', 1.4), click(0.05, 0.06)),
  // A far hawk: one long falling cry with a catch in it, then a shorter one.
  hawk: () => (tone(2500, 1750, 0.85, 'sine', 0.018), tone(5000, 3500, 0.85, 'sine', 0.004), tone(2300, 1600, 0.5, 'sine', 0.012, 1.05), noise(0.8, 0.006, 2600, 0, 'bandpass', 4)),
  // A lead weight on a cord swung past: a short low swish.
  swish: () => noise(0.22, 0.07, 900, 0, 'bandpass', 1.6),
  // A rope taken hand over hand under load: a grab and a creak of fibre.
  haul: () => (noise(0.06, 0.2, 1100), tone(170, 120, 0.2, 'triangle', 0.07), noise(0.18, 0.06, 700, 0.03, 'bandpass', 3)),
});

// ---------- Area 10, Bourbon: "Bedrock" (Dec 6, Adrian's pick of three: earth, natural, epic, a tank). Mine, unheard: every note and level.
// D minor, 70 bpm. His footsteps are the big drum: two heavy hits a bar, then nothing. A drum section drives the rest of the bar from
// both sides, low men's voices on "oh" carry the chords, low strings dig in fifths (doubled an octave up), log drums answer the steps, a
// wooden flute, horns with low brass under them for the hook, a Dorian lift (G major) in the last four bars, a rain stick in the quiet.
// Second pass the same day (Adrian: "it lacks something"): measured 8 dB under the other fights with no punch (peak -18) and dull; the
// drum section, the choir, the low brass and the strings' octave added, then levelled to Big Juno. The film plays it in parts
// (mossrise.js); the rise and the fight are one family, so FIGHT! picks up on the same beat. docs/music.md "Area 10". ----------
const BR_G = [55, 59, 62, 67];
// A way onto the song's bus from one side (-1 left, 1 right).
function brSide(pan) {
  const p = ac.createStereoPanner();
  p.pan.value = pan;
  p.connect(songBus);
  return p;
}
function brSkin(to, type, hz, dur, vol, when, q = 0.8) {
  const src = ac.createBufferSource();
  src.buffer = noiseData;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  const v = ac.createGain();
  v.gain.setValueAtTime(vol, when);
  v.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(f).connect(v).connect(to);
  src.start(when, Math.random() * (1 - dur), dur);
}
function brTone(to, from, mid, end, dur, vol, when) {
  const o = ac.createOscillator();
  const v = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(from, when);
  o.frequency.exponentialRampToValueAtTime(mid, when + 0.08);
  o.frequency.exponentialRampToValueAtTime(end, when + dur);
  v.gain.setValueAtTime(0.0001, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.004);
  v.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  o.connect(v).connect(to);
  o.start(when);
  o.stop(when + dur + 0.02);
}
// The big drum (his footstep): a deep skin that rings on, its body, the stick's crack.
function odaiko(when, vol, pan = 0) {
  const to = brSide(pan);
  brTone(to, 120, 54, 46, 1.2, vol, when);
  brSkin(to, 'bandpass', 170, 0.45, vol * 0.9, when, 1.1);
  brSkin(to, 'bandpass', 1500, 0.04, vol * 0.45, when, 1.4);
}
// The middle drums that drive the bar: shorter, higher, a slap on top.
function okedo(when, vol, pan = 0) {
  const to = brSide(pan);
  brTone(to, 210, 120, 104, 0.32, vol, when);
  brSkin(to, 'bandpass', 420, 0.16, vol * 0.7, when, 1.2);
  brSkin(to, 'bandpass', 2400, 0.025, vol * 0.35, when, 1.5);
}
function logDrum(n, when, vol, pan = 0) {
  const to = brSide(pan);
  brTone(to, noteHz(n) * 1.25, noteHz(n), noteHz(n) * 0.98, 0.22, vol, when);
  brSkin(to, 'bandpass', 700, 0.05, vol * 0.5, when);
}
// Low men's voices on "oh": three a little apart through the vowel's two formants, swelling in.
function choir(n, dur, when, vol, pan = 0) {
  const to = brSide(pan);
  const v = ac.createGain();
  const end = when + dur;
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.5);
  v.gain.setValueAtTime(vol, end);
  v.gain.exponentialRampToValueAtTime(0.0001, end + 0.9);
  v.connect(to);
  for (const [hz, q, k] of [[430, 3.5, 1], [780, 5, 0.55], [2600, 3, 0.12]]) {
    const f = ac.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = hz;
    f.Q.value = q;
    const g = ac.createGain();
    g.gain.value = k;
    f.connect(g).connect(v);
    for (const detune of [-11, 0, 10]) {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = noteHz(n);
      o.detune.value = detune;
      o.connect(f);
      o.start(when);
      o.stop(end + 0.95);
    }
  }
}
// The chord for the voices, low: its three lowest notes inside D3-D4.
const brVoices = (chord) => chord.slice(0, 3).map((n) => (n < 48 ? n + 12 : n > 62 ? n - 12 : n));
// Seeds running down a hollow stick.
const rainStick = (when, dur, vol) => {
  for (let k = 0; k < 8; k++) drumNoise('highpass', 5000 + k * 350, 0.3, vol * (1 - k / 10), when + (k * dur) / 8);
};
// The ground: the chord's root and fifth, low, swelling in slowly.
const ground = (r, when, dur, vol) => {
  for (const [n, d, k] of [[r, 0, 1.4], [r + 7, 4, 1], [r + 12, -4, 0.7]]) musicNote(n, dur, when, { vol: vol * k, cut: 520, attack: 0.9, release: 1.2, detune: d });
};
const lineOf = (pairs, from = 0) => {
  const out = {};
  let i = from;
  for (let k = 0; k < pairs.length; k += 2) {
    if (pairs[k]) out[i] = [pairs[k], pairs[k + 1]];
    i += pairs[k + 1];
  }
  return out;
};
// The hook (bars 1-8, horns), the lift (13-16, horns), the flute's answers (10 and 12).
const BR_HORN = lineOf([
  62, 6, 65, 2, 69, 8,
  67, 3, 65, 1, 64, 4, 62, 8,
  64, 6, 67, 2, 72, 8,
  69, 12, 0, 4,
  74, 6, 72, 2, 69, 8,
  69, 3, 67, 1, 65, 4, 62, 8,
  64, 4, 67, 4, 72, 8,
  73, 8, 69, 8,
  0, 64,
  71, 8, 74, 8,
  74, 6, 72, 2, 70, 8,
  72, 4, 76, 4, 79, 8,
  76, 8, 73, 4, 69, 4,
]);
const BR_FLUTE = lineOf([0, 16, 72, 2, 74, 2, 77, 4, 76, 8, 0, 16, 74, 2, 72, 2, 69, 4, 74, 8], 128);
// The waking: the flute alone, then only the ground and the rain stick.
const BR_WAKE = lineOf([0, 4, 62, 2, 65, 2, 69, 8, 67, 4, 65, 4, 62, 8]);
const BR_DIG = [0, 7, 12, 7, 0, 7, 12, 19];
// The drum section's bar: [step, loudness, side]; the last bar of four rolls into the next.
const BR_DRIVE = [[3, 0.5, 0.4], [8, 0.8, -0.5], [10, 0.7, 0.5], [12, 0.9, -0.3], [14, 0.6, 0.4], [15, 0.7, -0.4]];
function bedrockBar(kind) {
  return (chord, s, when, step, bar) => {
    const i = bar * 16 + s;
    const r = low(chord);
    const lift = kind !== 'quake' && bar >= 12;
    const hush = kind !== 'quake' && bar >= 8 && bar < 12;
    const drive = (kind === 'fight' || kind === 'quake') && !hush;
    if (kind === 'wake') {
      if (s === 0) ground(r, when, step * 16, 0.012);
      // A hum under the flute, barely there.
      if (s === 0 && bar === 0) choir(50, step * 30, when, 0.05);
      if (s === 0 && bar % 2 === 0) rainStick(when, step * 8, 0.01);
      const w = BR_WAKE[i];
      if (w) flute(w[0], w[1] * step * 0.94, when, 0.06);
      return;
    }
    const first = kind !== 'fight' && bar === 0 && s === 0;
    if (s === 0) {
      ground(r, when, step * 16, hush ? 0.016 : 0.022);
      if (bar % 4 === 0) drumNoise('highpass', 4200, 0.9, first ? 0.05 : 0.03, when);
      // The voices: every bar but the quake's first (the earth groaning in from its second), softer in the hush.
      if (!(kind === 'quake' && bar === 0)) for (const [k, n] of brVoices(chord).entries()) choir(n, step * 15.5, when, (hush ? 0.09 : lift ? 0.16 : 0.13) * (k ? 0.8 : 1), k === 1 ? -0.3 : k === 2 ? 0.3 : 0);
    }
    // His footsteps: two heavy hits, then nothing. The film's big moments hit both sides at once.
    if (s === 0) {
      odaiko(when, first ? 0.62 : 0.42, 0);
      if (first) (odaiko(when + 0.012, 0.3, -0.6), odaiko(when + 0.02, 0.3, 0.6));
    }
    if (s === 6) odaiko(when, hush ? 0.2 : 0.32, 0.1);
    if (drive) {
      for (const [at, k, side] of BR_DRIVE) if (s === at) okedo(when, 0.2 * k * (kind === 'quake' ? 0.7 + 0.15 * bar : 1), side);
      // Every fourth bar (and the quake building), a roll on the middle drums into the next.
      if ((bar % 4 === 3 || kind === 'quake') && s >= 8 && s % 2 === 1) okedo(when, 0.1 + (s - 8) * 0.014, s % 4 === 1 ? -0.5 : 0.5);
      // Digging: the low strings in eighths, an octave over them, and the log drums answering the steps.
      if (s % 2 === 0) {
        const n = r + 12 + BR_DIG[s / 2];
        const v = (s % 8 === 0 ? 0.05 : 0.034) * (kind === 'quake' ? 0.7 + 0.1 * bar : 1);
        musicNote(n, step * 1.6, when, { vol: v, cut: 900, attack: 0.015, release: 0.12, detune: -3 });
        musicNote(n + 12, step * 1.4, when, { vol: v * 0.45, cut: 1700, attack: 0.015, release: 0.1, detune: 4 });
      }
      if (s === 9 || s === 11) logDrum(62, when, 0.08, s === 9 ? -0.6 : 0.6);
      if (s === 14) logDrum(57, when, 0.1, 0.2);
    } else if (hush && s === 6) logDrum(57, when, 0.05, -0.4);
    if (kind === 'quake' && bar >= 1 && s === 0) (horn(50, step * 15, when, 0.022), trumpets(38, step * 15, when, 0.012));
    if (hush && s === 0) {
      cello(r + 12, step * 15, when, 0.03);
      if (bar % 2 === 0) rainStick(when, step * 8, 0.012);
    }
    if (lift && s === 0) cello(r + 24, step * 15, when, 0.022);
    if (kind === 'quake') return;
    // The hook: horns, low brass an octave under for its bite.
    const h = BR_HORN[i];
    if (h) {
      horn(h[0], h[1] * step * 0.95, when, lift ? 0.044 : 0.04);
      trumpets(h[0] - 12, h[1] * step * 0.9, when, lift ? 0.016 : 0.012);
    }
    const f = BR_FLUTE[i];
    if (f) flute(f[0], f[1] * step * 0.92, when, 0.055);
  };
}
const BR_CHORDS = [Dm, Dm, C, A, Dm, Dm, C, A, Bb, F, C, Dm, BR_G, Bb, C, A];
SONGS.bedrockquake = { bpm: 70, brass: 0, trim: 1.1, chords: [Dm, Dm, Bb, A], backing: bedrockBar('quake') };
SONGS.bedrockwake = { bpm: 70, brass: 0, chords: [Dm, Dm, C, Dm], backing: bedrockBar('wake') };
SONGS.bedrockrise = { bpm: 70, brass: 0, trim: 1.2, family: 'bedrock', chords: BR_CHORDS, backing: bedrockBar('rise') };
SONGS.bedrock = { bpm: 70, brass: 0, trim: 1.35, family: 'bedrock', chords: BR_CHORDS, backing: bedrockBar('fight') };
for (const name of ['bedrockquake', 'bedrockwake', 'bedrockrise', 'bedrock']) {
  const tune = SONGS[name];
  tune.notes = {};
  tune.steps = tune.chords.length * 16;
}
Object.assign(SOUNDS, {
  // His weight: a deep thump tuned to the song's D, and the earth under it.
  bedrockhit: () => (tone(110, 36.7, 0.5, 'sine', 0.5), tone(73.4, 55, 0.35, 'triangle', 0.1), noise(0.4, 0.26, 300), noise(0.12, 0.1, 1200, 0, 'bandpass', 1)),
  // A stone joint settling: two dry knocks and a short grind.
  joint: () => (click(0, 0.1), click(0.06, 0.08), noise(0.08, 0.14, 900, 0.02, 'bandpass', 2), tone(140, 90, 0.08, 'triangle', 0.06, 0.02)),
  // His breath: slow, low, through stone.
  stonebreath: () => (swell(55, 1.3, 0.05), [0, 0.25, 0.5, 0.75].forEach((d, k) => noise(0.4, 0.03 - k * 0.005, 420, d, 'lowpass', 0.6))),
});

// ---------- Areas 9-11, "Mossglass" (Dec 6, Adrian: the big cave's music, "kinda magical", and Bourbon's fight on the same theme; he
// picked "Mossglass" of my three pitches, and kept Bedrock's entrance). Mine, unheard: every note and level. D, his key.
// `mossglass`, calm: glass bells climbing his chords in eighths over a low drone,
// water dropping, a far wooden flute with the theme, a rubbed glass voice taking it over, a Dorian lift.
// `mossfight`, "Glass and Stone": the same theme on horns (doubled lengths, low brass under), low strings running the
// same arpeggio in sixteenths, the glass on top; a breakdown where the flute sings the calm song's theme; the lift with his voices.
// Dec 6, later (Adrian: "messy", the beats bad): every drum gone from both, the log knocks, Bedrock's kit, the rolls, the cymbals. ----------
// Chords: the root low, then the tones the glass climbs through (9ths and 7ths for the shimmer).
const MG = {
  Dm: [50, 57, 62, 64, 65, 69],
  Bb: [46, 58, 62, 65, 69],
  F: [41, 57, 60, 64, 65],
  C: [48, 55, 60, 62, 64, 67],
  Gm: [43, 58, 62, 65, 69],
  As: [45, 57, 62, 64, 69],
  A: [45, 57, 61, 64, 69],
  G: [43, 59, 62, 67, 69],
};
// A glass bell: a pure tone and a hair-detuned twin beating against it, an octave ringing briefly over them, a touch of the twelfth.
function glass(n, when, vol, decay = 1.8, pan = 0) {
  const hz = noteHz(n);
  const to = brSide(pan);
  for (const [m, k, d, det] of [[1, 1, 1, 0], [1, 0.45, 1, 6], [2, 0.2, 0.35, 0], [3, 0.05, 0.14, 0]]) {
    const o = ac.createOscillator();
    const v = ac.createGain();
    o.type = 'sine';
    o.frequency.value = hz * m;
    o.detune.value = det;
    v.gain.setValueAtTime(0, when);
    v.gain.linearRampToValueAtTime(vol * k, when + 0.005);
    v.gain.exponentialRampToValueAtTime(0.0001, when + decay * d);
    o.connect(v).connect(to);
    o.start(when);
    o.stop(when + decay * d + 0.02);
  }
}
// Rubbed glass: it swells in, trembles a little, an octave faint over it.
function rubbed(n, dur, when, vol) {
  const hz = noteHz(n);
  const end = when + Math.max(dur, 0.2);
  const v = ac.createGain();
  const lfo = ac.createOscillator();
  const depth = ac.createGain();
  lfo.frequency.value = 5.4;
  depth.gain.value = vol * 0.14;
  lfo.connect(depth).connect(v.gain);
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.14);
  v.gain.setValueAtTime(vol, end);
  v.gain.exponentialRampToValueAtTime(0.0001, end + 0.7);
  v.connect(songBus);
  for (const [m, k] of [[1, 1], [2, 0.12]]) {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.value = hz * m;
    g.gain.value = k;
    o.connect(g).connect(v);
    o.start(when);
    o.stop(end + 0.72);
  }
  lfo.start(when);
  lfo.stop(end + 0.72);
}
// A drop of water into a still pool, tuned to the chord.
function drip(n, when, vol, pan = 0) {
  const hz = noteHz(n);
  const o = ac.createOscillator();
  const v = ac.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(hz, when);
  o.frequency.exponentialRampToValueAtTime(hz * 1.6, when + 0.05);
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.003);
  v.gain.exponentialRampToValueAtTime(0.0001, when + 0.18);
  o.connect(v).connect(brSide(pan));
  o.start(when);
  o.stop(when + 0.2);
}
// The theme (four bars) and its answer over the lift (four bars); `twice` doubles every length for the fight's horns.
const MG_THEME = [74, 4, 69, 2, 77, 2, 76, 6, 74, 2, 72, 4, 74, 2, 77, 2, 81, 8, 79, 4, 77, 2, 76, 2, 74, 4, 72, 4, 74, 12, 0, 4];
const MG_ANSWER = [83, 4, 81, 2, 79, 2, 81, 8, 77, 4, 74, 4, 77, 8, 76, 4, 79, 4, 81, 8, 81, 8, 73, 8];
const twice = (pairs, shift = 0) => pairs.map((v, i) => (i % 2 ? v * 2 : v && v + shift));
// The glass climbs and falls through the chord's tones an octave up, one note an eighth.
const MG_ARP = [0, 1, 2, 3, 4, 3, 2, 1];
const arpNote = (chord, k) => {
  const t = chord.slice(1);
  const ext = [...t, ...t.map((n) => n + 12)];
  return ext[MG_ARP[k % 8]] + 12;
};
const MG_CALM = { chords: [MG.Dm, MG.Dm, MG.Bb, MG.C, MG.Dm, MG.Dm, MG.Bb, MG.As, MG.Bb, MG.F, MG.Gm, MG.Dm, MG.G, MG.Bb, MG.C, MG.A] };
MG_CALM.flute = { ...lineOf(MG_THEME, 4 * 16), ...lineOf(MG_ANSWER, 12 * 16) };
MG_CALM.glass = lineOf(MG_THEME, 8 * 16);
const MG_FIGHT = {
  chords: [
    ...[MG.Dm, MG.Dm, MG.Dm, MG.Dm, MG.Bb, MG.Bb, MG.As, MG.A],
    ...[MG.Bb, MG.Bb, MG.F, MG.F, MG.Gm, MG.Gm, MG.Dm, MG.Dm],
    ...[MG.Dm, MG.Dm, MG.Bb, MG.C, MG.Dm, MG.Dm, MG.Bb, MG.As],
    ...[MG.G, MG.G, MG.Bb, MG.Bb, MG.C, MG.C, MG.A, MG.A],
  ],
  // The hook low on the horns (bars 1-8), again where it was written (9-16), the answer over the lift (25-32).
  horn: { ...lineOf(twice(MG_THEME, -12)), ...lineOf(twice(MG_THEME), 8 * 16), ...lineOf(twice(MG_ANSWER, -12), 24 * 16) },
  // The breakdown: the calm song's own flute, at its own pace (21-24).
  flute: lineOf(MG_THEME, 20 * 16),
};
function mossCalm(chord, s, when, step, bar) {
  const i = bar * 16 + s;
  const r = low(chord);
  if (s === 0) {
    ground(r, when, step * 16, 0.012);
    // A soft high air over the chord from the flute's entry on.
    if (bar >= 4) for (const n of chord.slice(2, 4)) musicNote(n + 12, step * 15, when, { type: 'triangle', vol: 0.007, cut: 2400, attack: 1.4, release: 1.4 });
  }
  // The glass: eighths, every quarter while the rubbed glass sings (bars 9-12).
  const thin = bar >= 8 && bar < 12;
  if (s % 2 === 0 && (!thin || s % 4 === 0)) glass(arpNote(chord, s / 2), when, s === 0 ? 0.036 : 0.029, 1.9, s % 4 ? 0.35 : -0.35);
  if ((bar % 2 === 1 && s === 10) || (bar % 4 === 2 && s === 3)) drip(chord[chord.length - 1] + 12, when, 0.03, bar % 4 === 2 ? -0.5 : 0.5);
  if (bar >= 12 && s === 0) cello(r + 12, step * 15, when, 0.018);
  const f = MG_CALM.flute[i];
  if (f) flute(f[0], f[1] * step * 0.94, when, 0.042);
  const g = MG_CALM.glass[i];
  if (g) rubbed(g[0], g[1] * step * 0.96, when, 0.03);
}
function mossFight(chord, s, when, step, bar) {
  const i = bar * 16 + s;
  const r = low(chord);
  const part = bar >> 3;
  const hush = part === 2 && bar < 22;
  const lift = part === 3;
  if (s === 0) {
    ground(r, when, step * 16, hush ? 0.014 : 0.02);
    // His voices (Bedrock's) under the second time round and the lift.
    if (part === 1 || lift) for (const [k, n] of brVoices(chord).entries()) choir(n, step * 15.5, when, (lift ? 0.13 : 0.1) * (k ? 0.8 : 1), k === 1 ? -0.3 : k === 2 ? 0.3 : 0);
    if (hush) cello(r + 12, step * 15, when, 0.026);
  }
  if (!hush) {
    // The low strings run the glass's arpeggio in sixteenths, an octave over them for the bite.
    const n = arpNote(chord, s) - 24;
    musicNote(n, step * 0.9, when, { vol: s % 4 === 0 ? 0.034 : 0.024, cut: 1300, attack: 0.01, release: 0.08, detune: -3 });
    musicNote(n + 12, step * 0.8, when, { vol: 0.01, cut: 2200, attack: 0.01, release: 0.06, detune: 4 });
  }
  if (hush && s === 0 && bar % 2 === 0) rainStick(when, step * 8, 0.012);
  // The glass on top: eighths, out front in the breakdown.
  if (s % 2 === 0) glass(arpNote(chord, s / 2), when, hush || part === 2 ? 0.032 : 0.022, hush ? 1.6 : 0.9, s % 4 ? 0.4 : -0.4);
  const h = MG_FIGHT.horn[i];
  if (h) {
    horn(h[0], h[1] * step * 0.95, when, lift ? 0.046 : 0.04);
    trumpets(h[0] - 12, h[1] * step * 0.9, when, lift ? 0.016 : 0.012);
  }
  const f = MG_FIGHT.flute[i];
  if (f) flute(f[0], f[1] * step * 0.94, when, 0.05);
}
SONGS.mossglass = { bpm: 72, brass: 0, trim: 1.3, chords: MG_CALM.chords, backing: mossCalm };
SONGS.mossfight = { bpm: 144, brass: 0, trim: 1.8, chords: MG_FIGHT.chords, backing: mossFight };
for (const name of ['mossglass', 'mossfight']) {
  SONGS[name].notes = {};
  SONGS[name].steps = SONGS[name].chords.length * 16;
}

// ---------- Area 11's hidden cave, "The Drowned Temple" (Dec 7, Adrian: "ancient vibe", related to Bourbon's and Mossglass). Mine, unheard:
// every note and level. The temple is older than his cave, so it plays the cave's own song in an older mode: Mossglass's theme and answer
// in D Phrygian (every E an E flat, the Eb-to-D close), Bedrock's men's voices held as a chant, his low horn on the answer, far off.
// 60 bpm, 16 bars, 64 s: a lyre in slow fifths over the ground, the chant on the open fifth, a low bowl struck every four bars, the
// glass ringing twice a bar like the runes lighting, drips (1-4); a far flute with the theme (5-8); the rubbed glass takes it, the chant
// opens to the full chord (9-12); the answer on the low horn and a cello (13-16), thinning into the loop. No drums.
const TP = {
  Dm: [50, 57, 62, 65, 69],
  Eb: [51, 58, 63, 67, 70],
  Bb: [46, 58, 62, 65, 70],
  Gm: [43, 58, 62, 67, 70],
};
const TP_THEME = MG_THEME.map((v, i) => (i % 2 === 0 && v === 76 ? 75 : v));
const TP_ANSWER = [82, 4, 81, 2, 79, 2, 81, 8, 77, 4, 74, 4, 77, 8, 75, 4, 79, 4, 82, 8, 79, 4, 77, 4, 74, 8];
const TP_CHORDS = [TP.Dm, TP.Dm, TP.Eb, TP.Dm, TP.Dm, TP.Bb, TP.Eb, TP.Dm, TP.Dm, TP.Bb, TP.Eb, TP.Dm, TP.Gm, TP.Bb, TP.Eb, TP.Dm];
const TP_FLUTE = lineOf(TP_THEME, 4 * 16);
const TP_GLASS = lineOf(TP_THEME, 8 * 16);
const TP_HORN = lineOf(TP_ANSWER.map((v, i) => (i % 2 ? v : v - 12)), 12 * 16);
// The lyre: [sixteenth, which of the chord's upper tones].
const TP_LYRE = [[0, 0], [6, 2], [8, 1], [12, 3]];
// The bowl: a low D struck, its partials ringing out long.
const bowl = (when, vol) => {
  for (const [n, k, rel] of [[38, 1, 4.5], [50, 0.45, 3.6], [57, 0.2, 2.8], [62, 0.1, 2]]) musicNote(n, 0.02, when, { type: 'sine', vol: vol * k, cut: 4000, attack: 0.004, release: rel });
};
function temple(chord, s, when, step, bar) {
  const i = bar * 16 + s;
  const r = low(chord);
  const open = bar >= 8;
  const tail = bar === 15 && s >= 8;
  if (s === 0) {
    ground(r, when, step * 16, 0.011);
    // Bedrock's voices: the open fifth on D as a chant, then the full chord from bar 9.
    const voices = open ? brVoices(chord) : [50, 57];
    for (const [k, n] of voices.entries()) choir(n, step * 15.5, when, (open ? 0.05 : 0.055) * (k ? 0.75 : 1), k === 1 ? -0.3 : k === 2 ? 0.3 : 0);
    if (bar % 4 === 0) bowl(when, 0.05);
    if (bar >= 12) cello(r + 12, step * 15, when, 0.012);
  }
  const ly = TP_LYRE.find(([at]) => at === s);
  if (ly && !tail) pluck(chord[1 + ly[1]], when, s === 0 ? 0.03 : 0.022, { decay: 2.4, bright: 1700, body: 0.6 });
  // The runes: the chord's top tone and its fifth over, high and slow.
  if (s === 4 || s === 12) glass(chord[chord.length - 1] + (s === 4 ? 12 : 7), when, bar >= 4 && bar < 12 ? 0.018 : 0.024, 3, s === 4 ? -0.4 : 0.4);
  if ((bar % 2 === 1 && s === 10) || (bar % 4 === 2 && s === 3)) drip(chord[chord.length - 1] + 12, when, 0.026, bar % 4 === 2 ? -0.5 : 0.5);
  const f = TP_FLUTE[i];
  if (f) flute(f[0], f[1] * step * 0.94, when, 0.04);
  const g = TP_GLASS[i];
  if (g) rubbed(g[0], g[1] * step * 0.96, when, 0.028);
  const h = TP_HORN[i];
  if (h) horn(h[0], h[1] * step * 0.95, when, 0.02);
}
SONGS.temple = { bpm: 60, brass: 0, trim: 0.95, chords: TP_CHORDS, backing: temple, notes: {}, steps: TP_CHORDS.length * 16 };

// ---------- Areas 11-13, Rods (Dec 6, Adrian: two songs for Rods, "oceany", one calm and one for the fight; the calm one from Area 11's
// drains down into his Fishery and on through Area 13 to the cage, under water muffled (setUnderwater), the fight's as you come up).
// Mine, unheard: every note and level. E minor; one theme, its answer.
// `rodscalm`, "Low Tide": a harp rolling up and down the chord like a swell, surf washing in and out every two bars, a bell buoy far off,
// the deep water swelling under it; the theme on a cello (5-8), a far horn calling and sinking (9-12), the answer on the cello over low
// voices (13-16). Drips. No drums.
// `rodsfight`, "Riptide": the sea's 3+3+2 on a big drum and two middle drums, low strings running it in sixteenths, a ship's bell on each
// part; the hook on horns like a shanty (1-8), up into A minor with the voices (9-16); a breakdown where the harp rolls again and a far
// horn plays the calm song's theme at its own pace (17-22), a build (23-24); the answer on horns and voices (25-32). ----------
const RT = {
  Em: [40, 55, 59, 62, 64, 66],
  C: [36, 55, 59, 60, 64, 67],
  D: [38, 57, 62, 64, 66, 69],
  B: [35, 54, 59, 63, 66, 69],
  Am: [45, 57, 60, 64, 67, 71],
  F: [41, 57, 60, 64, 65, 69],
};
// The swell: noise through a band that opens as it comes in and closes as it draws back.
function wash(when, dur, vol, pan = 0) {
  const src = ac.createBufferSource();
  src.buffer = noiseData;
  src.loop = true;
  const f = ac.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.8;
  f.frequency.setValueAtTime(240, when);
  f.frequency.exponentialRampToValueAtTime(950, when + dur * 0.45);
  f.frequency.exponentialRampToValueAtTime(280, when + dur);
  const v = ac.createGain();
  v.gain.setValueAtTime(0.0001, when);
  v.gain.exponentialRampToValueAtTime(vol, when + dur * 0.45);
  v.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  src.connect(f).connect(v).connect(brSide(pan));
  src.start(when, Math.random() * 0.5);
  src.stop(when + dur + 0.05);
}
// A bell on the water (a buoy far off, the ship's bell in the fight): a struck bronze, its partials apart, the low ones ringing longest.
function seaBell(n, when, vol, pan = 0) {
  const hz = noteHz(n);
  const to = brSide(pan);
  for (const [m, k, d] of [[0.5, 0.5, 4], [1, 1, 3.4], [1.19, 0.35, 2.2], [2, 0.3, 1.6], [2.74, 0.16, 0.9], [4.1, 0.06, 0.4]]) {
    const o = ac.createOscillator();
    const v = ac.createGain();
    o.type = 'sine';
    o.frequency.value = hz * m;
    v.gain.setValueAtTime(0, when);
    v.gain.linearRampToValueAtTime(vol * k, when + 0.004);
    v.gain.exponentialRampToValueAtTime(0.0001, when + d);
    o.connect(v).connect(to);
    o.start(when);
    o.stop(when + d + 0.02);
  }
  brSkin(to, 'bandpass', 3000, 0.02, vol * 0.4, when, 2);
}
// A far horn calling, its last moment sinking a little, like something heard across water.
function seaCall(n, dur, when, vol) {
  const hz = noteHz(n);
  const end = when + dur;
  const v = ac.createGain();
  v.gain.setValueAtTime(0, when);
  v.gain.linearRampToValueAtTime(vol, when + 0.45);
  v.gain.setValueAtTime(vol, end - 0.35);
  v.gain.exponentialRampToValueAtTime(0.0001, end + 0.6);
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = Math.min(hz * 2.2, 900);
  f.connect(v).connect(songBus);
  for (const detune of [-6, 6]) {
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(hz, when);
    o.frequency.setValueAtTime(hz, end - 0.35);
    o.frequency.exponentialRampToValueAtTime(hz * 0.95, end + 0.4);
    o.detune.value = detune;
    o.connect(f);
    o.start(when);
    o.stop(end + 0.65);
  }
}
// The harp's swell: up the chord's tones over two octaves and back down, one note an eighth.
const RT_WAVE = [0, 1, 2, 3, 4, 5, 4, 2];
const waveNote = (chord, k) => {
  const t = chord.slice(1);
  return [...t, ...t.map((n) => n + 12)][RT_WAVE[k % 8]];
};
// The theme (four bars) and its answer (four bars), as written for the calm song.
const RT_THEME = [64, 4, 67, 2, 71, 6, 69, 4, 67, 4, 66, 4, 64, 8, 72, 6, 71, 2, 67, 4, 64, 4, 66, 4, 63, 4, 66, 8];
const RT_ANSWER = [71, 4, 72, 2, 74, 2, 76, 8, 79, 4, 76, 4, 72, 8, 72, 4, 71, 2, 69, 2, 72, 4, 76, 4, 75, 8, 71, 8];
const RT_CALM = { chords: [RT.Em, RT.Em, RT.C, RT.D, RT.Em, RT.Em, RT.C, RT.B, RT.Am, RT.Em, RT.C, RT.D, RT.Em, RT.C, RT.Am, RT.B] };
const octDown = (pairs) => pairs.map((v, i) => (i % 2 ? v : v && v - 12));
RT_CALM.cello = { ...lineOf(octDown(RT_THEME), 4 * 16), ...lineOf(octDown(RT_ANSWER), 12 * 16) };
// The far horn's calls (bars 9-12): long, low, answering each other.
RT_CALM.call = lineOf([0, 2, 64, 12, 0, 6, 59, 12, 0, 4, 60, 10, 0, 2, 62, 14, 0, 2]);
function lowTide(chord, s, when, step, bar) {
  const i = bar * 16 + s;
  const r = low(chord);
  const calls = bar >= 8 && bar < 12;
  if (s === 0) {
    ground(r, when, step * 16, 0.01);
    // The deep water: a swell an octave under the ground, every four bars.
    if (bar % 4 === 0) musicNote(r - 12 < 28 ? r : r - 12, step * 60, when, { type: 'sine', vol: 0.018, cut: 300, attack: 4, release: 3 });
    if (bar % 2 === 0) wash(when, step * 28, 0.05, bar % 4 ? 0.45 : -0.45);
    if (bar === 0 || bar === 8) seaBell(76, when + step * 2, 0.022, bar ? -0.6 : 0.6);
    // Low voices under the answer, far back.
    if (bar >= 12) for (const [k, n] of brVoices(chord).entries()) choir(n, step * 15.5, when, 0.06 * (k ? 0.8 : 1), k === 1 ? -0.35 : k === 2 ? 0.35 : 0);
  }
  // The harp: eighths, quarters under the horn's calls.
  if (s % 2 === 0 && (!calls || s % 4 === 0)) pluck(waveNote(chord, s / 2) + 12, when, s === 0 ? 0.03 : 0.022, { decay: 2.4, bright: 3000, body: 0.5 });
  if ((bar % 2 === 1 && s === 11) || (bar % 4 === 2 && s === 5)) drip(chord[chord.length - 1] + 12, when, 0.024, bar % 4 === 2 ? -0.5 : 0.5);
  const c = RT_CALM.cello[i];
  if (c) cello(c[0], c[1] * step * 0.95, when, 0.034);
  const h = calls && RT_CALM.call[i - 8 * 16];
  if (h) seaCall(h[0], h[1] * step, when, 0.03);
  if (calls && s === 0) rubbed(chord[4] + 12, step * 14, when, 0.012);
}
const RT_FIGHT = {
  chords: [
    ...[RT.Em, RT.Em, RT.C, RT.D, RT.Em, RT.Em, RT.C, RT.B],
    ...[RT.Am, RT.Am, RT.Em, RT.Em, RT.C, RT.C, RT.B, RT.B],
    ...[RT.Em, RT.Em, RT.Em, RT.Em, RT.C, RT.C, RT.B, RT.B],
    ...[RT.Em, RT.Em, RT.C, RT.C, RT.Am, RT.Am, RT.B, RT.B],
  ],
};
// The hook: the theme's first notes pushed like a shanty, then up into A minor; the answer over the last part, at half speed.
RT_FIGHT.horn = {
  ...lineOf([
    64, 3, 64, 1, 67, 2, 71, 4, 69, 2, 67, 2, 69, 2,
    67, 4, 66, 2, 64, 10,
    72, 3, 72, 1, 71, 2, 67, 4, 64, 2, 67, 2, 72, 2,
    74, 6, 69, 2, 66, 8,
    64, 3, 64, 1, 67, 2, 71, 4, 74, 2, 76, 2, 74, 2,
    71, 4, 69, 2, 67, 10,
    72, 3, 71, 1, 69, 2, 67, 2, 64, 2, 67, 2, 72, 4,
    71, 8, 75, 4, 71, 4,
    69, 3, 69, 1, 72, 2, 76, 4, 74, 2, 72, 2, 74, 2,
    72, 4, 71, 2, 69, 10,
    71, 3, 71, 1, 74, 2, 79, 4, 76, 2, 74, 2, 76, 2,
    76, 4, 74, 2, 71, 10,
    72, 3, 72, 1, 76, 2, 79, 4, 81, 2, 79, 2, 76, 2,
    79, 4, 76, 2, 72, 10,
    75, 6, 78, 2, 83, 8,
    81, 4, 78, 4, 75, 8,
  ]),
  ...lineOf(twice(RT_ANSWER, -12), 24 * 16),
};
// The breakdown: the calm song's theme on a far horn, at the calm song's pace.
RT_FIGHT.far = lineOf(twice(RT_THEME, -12), 16 * 16);
// The sea's bar: 3+3+2 in eighths. [step, drum, loudness, side]: the big drum on the one, the middle drums on the rest, ghosts between.
const RT_DRUMS = [[0, 'big', 0.34, 0], [6, 'mid', 0.22, -0.4], [12, 'mid', 0.24, 0.4], [3, 'mid', 0.07, 0.5], [9, 'mid', 0.07, -0.5], [14, 'mid', 0.09, 0.3]];
const RT_RUN = [0, 0, 12, 0, 0, 12, 0, 0, 7, 0, 12, 7, 0, 12, 10, 7];
const RT_ACC = new Set([0, 3, 6, 8, 11, 14]);
function riptide(chord, s, when, step, bar) {
  const i = bar * 16 + s;
  const r = low(chord);
  const part = bar >> 3;
  const hush = part === 2 && bar < 22;
  const build = bar === 22 || bar === 23;
  const lift = part === 3;
  if (s === 0) {
    ground(r, when, step * 16, hush ? 0.014 : 0.02);
    if (bar % 8 === 0) seaBell(76, when, hush ? 0.03 : 0.04, bar % 16 ? -0.5 : 0.5);
    if (!hush && !build) for (const [k, n] of brVoices(chord).entries()) choir(n, step * 15.5, when, (lift ? 0.11 : part === 1 ? 0.1 : 0.07) * (k ? 0.8 : 1), k === 1 ? -0.3 : k === 2 ? 0.3 : 0);
    if (hush && bar % 2 === 0) wash(when, step * 30, 0.06, bar % 4 ? 0.5 : -0.5);
    if (hush) cello(r + 12, step * 15, when, 0.022);
  }
  // A swell rising into every fourth bar's downbeat (and the build's).
  if (!hush && s === 8 && (bar % 4 === 3 || build)) wash(when, step * 9, build ? 0.09 : 0.06, bar % 8 === 3 ? -0.3 : 0.3);
  if (hush) {
    if (s === 0) odaiko(when, 0.22, 0);
    if (s % 2 === 0) pluck(waveNote(chord, s / 2), when, s === 0 ? 0.03 : 0.022, { decay: 1.8, bright: 1800, body: 0.6 });
  } else {
    for (const [at, kind, k, side] of RT_DRUMS) if (s === at) (kind === 'big' ? odaiko : okedo)(when, k * (build ? 0.6 + 0.2 * (bar - 22) : 1), side);
    if ((bar % 4 === 3 || build) && s >= 8 && s % 2 === 1) okedo(when, 0.08 + (s - 8) * 0.016, s % 4 === 1 ? -0.5 : 0.5);
    // The low strings run the bar's 3+3+2, an octave over them for the bite.
    const n = r + 12 + RT_RUN[s];
    const acc = RT_ACC.has(s);
    musicNote(n, step * 0.9, when, { vol: acc ? 0.044 : 0.028, cut: acc ? 1600 : 1200, attack: 0.01, release: 0.08, detune: -3 });
    musicNote(n + 12, step * 0.8, when, { vol: lift ? 0.013 : 0.009, cut: 2300, attack: 0.01, release: 0.06, detune: 4 });
  }
  const h = RT_FIGHT.horn[i];
  if (h) {
    horn(h[0], h[1] * step * 0.95, when, lift ? 0.044 : 0.04);
    trumpets(h[0] - 12, h[1] * step * 0.9, when, lift ? 0.015 : 0.012);
  }
  const f = RT_FIGHT.far[i];
  if (f) seaCall(f[0], f[1] * step * 0.95, when, 0.036);
}
// `caged`, "Iron" (Dec 6, Adrian: the cage "cut music, or give me better beats here"): the calm song cut dead on the cage's slam, then
// this from the lamps on: an E held low, a slow iron toll, a low pulse like a heart, a glass note rubbing a half step over it. Mine.
function iron(chord, s, when, step, bar) {
  const r = low(chord);
  if (s === 0) {
    ground(r, when, step * 16, 0.014);
    if (bar % 2 === 0) seaBell(52, when, 0.05, -0.2);
    rubbed(bar === 2 ? 77 : 76, step * 15, when, 0.012);
    if (bar === 3) cello(r + 12, step * 15, when, 0.024);
  }
  if (s === 0 || s === 3) boom(41.2, s ? 0.08 : 0.12, when);
}
SONGS.rodscalm = { bpm: 64, brass: 0, trim: 1.25, chords: RT_CALM.chords, backing: lowTide };
SONGS.rodsfight = { bpm: 132, brass: 0, trim: 1.25, chords: RT_FIGHT.chords, backing: riptide };
SONGS.caged = { bpm: 56, brass: 0, trim: 1.2, chords: [RT.Em, RT.Em, RT.F, RT.Em], backing: iron };
for (const name of ['rodscalm', 'rodsfight', 'caged']) {
  SONGS[name].notes = {};
  SONGS[name].steps = SONGS[name].chords.length * 16;
}
// Rods' film and his shark (Dec 6, Adrian: "all necessary sound effects for the shark scene"). Mine.
Object.assign(SOUNDS, {
  // Into the water from high up: a deep muffled whump, the rush of it closing over you, the air going up.
  plunge: () => (tone(90, 32, 0.7, 'sine', 0.5), noise(0.9, 0.3, 420), bandSweep(0.8, 0.14, 300, 900, 0.05, 1.2), [0.08, 0.17, 0.26, 0.33, 0.45, 0.58].forEach((d, k) => tone(260 + k * 40, 700 + k * 90, 0.07, 'sine', 0.05, d))),
  // One bubble off your mouth, and a smaller one after it.
  bubble: () => (tone(340, 880, 0.08, 'sine', 0.045), tone(520, 1200, 0.05, 'sine', 0.025, 0.11)),
  // A round going into the water: a hiss that dies in a few feet.
  waterzip: () => (noise(0.3, 0.22, 1600, 0.03, 'bandpass', 2), tone(1300, 260, 0.3, 'sine', 0.04, 0.03)),
  // Up through the surface: the water tearing open over your head, then one long breath in.
  surface: () => (bandSweep(0.5, 0.3, 380, 2200, 0, 0.8), noise(0.14, 0.26, 2400, 0.15, 'bandpass', 0.8)),
  gasp: () => (bandSweep(0.55, 0.2, 800, 1900, 0.18, 1.6), noise(0.06, 0.08, 3000, 0.2, 'bandpass', 2)),
  // The lamp finding its eye: the bottom drops out, a glassy rub high over it.
  sharkeye: () => (tone(58, 29, 2.6, 'sine', 0.45), swell(659, 2.4, 0.011), swell(698, 2.4, 0.009, 'sine', 0.05), noise(1.2, 0.05, 240)),
  // It sliding past close: the water pushed ahead of it, three beats of its tail.
  sharkpass: () => (swell(42, 2.2, 0.32), bandSweep(1.9, 0.3, 260, 1100, 0, 0.7), swell(98, 2, 0.12, 'triangle'), [0.35, 0.8, 1.25].forEach((d) => tone(72, 38, 0.28, 'sine', 0.22, d))),
  // The take: the water heaving up, then the jaws shutting, the crunch, the splash back down.
  jaws: () => (bandSweep(0.4, 0.3, 280, 1400, 0, 0.9), click(0.3, 0.5), noise(0.14, 0.5, 1700, 0.3, 'bandpass', 1), tone(170, 48, 0.42, 'sawtooth', 0.26, 0.3), tone(110, 36, 0.6, 'sine', 0.45, 0.3), noise(1, 0.34, 900, 0.42)),
});
GAP.bubble = 0.9;
// Area 11's cave-in (Dec 6, Adrian: "better sound effects, eg cracking"): the floor straining, grit running off it, the stone splitting,
// and the floor going. Mine.
Object.assign(SOUNDS, {
  stonegroan: () => (bandSweep(1.7, 0.2, 150, 62, 0, 2.5), tone(52, 39, 1.6, 'sawtooth', 0.045), noise(1.2, 0.1, 260, 0.2)),
  pebbles: () => [0, 0.06, 0.15, 0.21, 0.33, 0.4, 0.52, 0.66].forEach((d, i) => (click(d, 0.16 - i * 0.014), noise(0.03, 0.1, 1900 + (i % 3) * 500, d, 'bandpass', 2))),
  stonesplit: () => (click(0, 0.55), click(0.018, 0.4), noise(0.05, 0.5, 4200, 0, 'highpass'), noise(0.28, 0.32, 950, 0.01, 'bandpass', 1.1), tone(130, 46, 0.42, 'sine', 0.45), noise(0.5, 0.12, 380, 0.05)),
  cavein: () => (tone(74, 27, 1.5, 'sine', 0.65), noise(1.7, 0.5, 560), noise(0.16, 0.55, 2100, 0, 'bandpass', 0.8), [0.12, 0.25, 0.33, 0.48, 0.6, 0.79, 0.95, 1.18].forEach((d, i) => (click(d, 0.3 - i * 0.025), noise(0.06, 0.18, 1200 - i * 60, d, 'bandpass', 1.5)))),
});
GAP.stonegroan = 0.6;
// Swimming in Rods' basin (Dec 6, Adrian: "add swimming sfx ... more sfx to make it feel like im underwater"). Mine.
Object.assign(SOUNDS, {
  // A stroke: the water pushed back past you, a few bubbles off your hands.
  stroke: () => (bandSweep(0.5, 0.16, 170, 560, 0, 0.9), noise(0.32, 0.06, 320, 0.04), tone(420, 950, 0.06, 'sine', 0.025, 0.2), tone(560, 1150, 0.05, 'sine', 0.018, 0.28)),
  // Treading: a short low push.
  kick: () => (bandSweep(0.32, 0.2, 140, 360, 0, 0.9), noise(0.2, 0.08, 260)),
  // The basin against its stone and the boats once you're up.
  lap: () => (bandSweep(0.6, 0.07, 420, 900, 0, 1.4), noise(0.08, 0.04, 1500, 0.32, 'bandpass', 1.2)),
});
Object.assign(GAP, { stroke: 0.25, kick: 0.3, lap: 0.8 });
// Area 11's smithy and surge (Dec 6, Adrian: "small hammer punches, subtle"; "small sfx of waves, 2 waves per set"). Mine; played by
// distance (playAt) from sunkworks.js.
Object.assign(SOUNDS, {
  // The old smith's hammer on the hot piece: a short dull tap with a little ring (the hot iron deadens it), the anvil's thud under.
  smithtap: () => (noise(0.03, 0.18, 3400, 0, 'bandpass', 1.4), tone(1980, 1960, 0.32, 'triangle', 0.035), tone(2900, 2880, 0.2, 'sine', 0.014), tone(150, 90, 0.07, 'triangle', 0.12)),
  // The trip hammer's head dropping onto its block: a low knock.
  triphammer: () => (tone(110, 55, 0.16, 'sine', 0.22), noise(0.06, 0.12, 900, 0, 'bandpass', 1), click(0, 0.06)),
  // A wave out of the outfall and down the channel: a rush that swells and goes.
  surgewave: () => (bandSweep(1.1, 0.22, 240, 1000, 0, 0.6), noise(0.9, 0.1, 520, 0.05), tone(62, 44, 0.8, 'sine', 0.16)),
  // Part of it pouring off a walkway's end into the gap.
  spill: () => (noise(0.5, 0.26, 700, 0, 'lowpass', 0.7), bandSweep(0.6, 0.2, 900, 400, 0.05, 1)),
});
Object.assign(GAP, { smithtap: 0.3, triphammer: 0.3, surgewave: 0.3, spill: 0.2 });
// Rods' flood in the fight (Dec 6, Adrian: revamp it): the walls' mouths starting to pour through the warning, and the rush as it climbs.
Object.assign(SOUNDS, {
  pour: () => (bandSweep(2.6, 0.2, 260, 1300, 0, 0.6), noise(2.4, 0.14, 500, 0.3), [0.5, 0.9, 1.3, 1.8, 2.2].forEach((d) => tone(380, 820, 0.07, 'sine', 0.03, d))),
  floodrush: () => (bandSweep(1.3, 0.34, 200, 950, 0, 0.7), tone(82, 40, 1, 'sine', 0.4), noise(0.9, 0.2, 2600, 0.15, 'bandpass', 0.6)),
});
