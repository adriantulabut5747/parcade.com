// Area 2's vault films (Nov 16; docs/hotel.md). Both in the vault's own picture (hotel.js bakeVault, the fight's map), one lamp.
//
// "He Hears It" (createHears, ~9.5 s, between the climb's roof blast and the War Room; intro.js's short mode set in the vault, Adrian):
//  his hand stacking bars under the lamp; a far-off boom: dust sifts down, the lamp swings, a bar slides off the stack; The Boss at his
//  desk doesn't look up; the lift's bell, Vic steps out, hat off to his chest: "Someone just blew in the War Room’s roof."; close on The
//  Boss, the cigar: "Let him come." Black.
// "The Cards" (the old ending after the fight) is gone since Nov 17: Area 3's end is lastcall.js ("Last Call").
// Mine (confirmed Nov 16): every shot, timing, pose and word but "Let him come." and the beats Adrian named.
import { ffRate } from './paint.js';
import { audioReady, play, setSong } from './audio.js';
import { MAPS } from './sim.js';
import { bossBody, bossGrip, vicBody } from './boss.js';
import { VAULT, bakeVault, drawVaultLive, liftDoors, rifleCase } from './hotel.js';
import { canvas, clamp01, ease, easeIn, easeOut, filmKit, glow, light, makeBits, mix, readMs, seeded, span, subtitle } from './film.js';

const PLATS = MAPS.find((m) => m.name === 'The Vault').platforms;

// The vault, baked at the film's sharpness (the arena's own art, wider).
let pic = null;
export function vaultPic(px, caseBroken = 0) {
  const k = Math.min(px, 2.6);
  const key = `${k}|${caseBroken}`;
  if (pic?.key === key) return pic;
  const box = [-220, -140, 1400, 760];
  const c = canvas(box[2] * k, box[3] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.translate(-box[0], -box[1]);
  bakeVault(g, { l: box[0], t: box[1], w: box[2], h: box[3] }, seeded(4217 + 15 * 991), box[0], box[1], box[2], box[3], PLATS, { noCase: true, liftOpen: true });
  pic = { c, box, key };
  return pic;
}
function drawVault(g, K, now, o = {}) {
  const p = vaultPic(K.px);
  g.drawImage(p.c, p.box[0], p.box[1], p.box[2], p.box[3]);
  rifleCase(g, VAULT.caseX, VAULT.caseY, o.caseBroken ?? 0, o.rifleGone);
  // The lift: its doors (open 0-1) and the light behind them.
  const x = VAULT.lift;
  if ((o.lift ?? 0) > 0) {
    g.fillStyle = '#1a120a';
    g.fillRect(x - 44, 322, 88, 98);
    light(g, '255,214,150', x, 360, 50, 0.6 * o.lift, 50);
  }
  liftDoors(g, x, o.lift ?? 0, true);
  drawVaultLive(g, now, { open: 0, dial: o.dial ?? 0 });
}

// ======================================================================================================================================
// He Hears It
// ======================================================================================================================================
const HT = { BOOM: 2100, MED: 3000, DING: 4500, VIC: 5000, LINE: 5600, CLOSE: 8000, BOSS: 8300, BLACK: 9800, END: 10400 };
export function createHears(name, onDone) {
  void name;
  const K = filmKit();
  const bits = makeBits(500);
  let t = 0;
  let clock = 0;
  let last = null;
  let started = false;
  let done = false;
  const fired = new Set();
  const once = (k, at, fn) => t >= at && !fired.has(k) && (fired.add(k), fn());
  const finish = () => {
    if (done) return;
    done = true;
    onDone();
  };
  return {
    frame(g, view, q, keys, now) {
      if (done) return 'play';
      const dt = last === null ? 16 : Math.min(60 * ffRate(), now - last);
      last = now;
      K.setup(g, view, q);
      if (!started) {
        if (!audioReady() && !keys) {
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.fillStyle = '#000';
          g.fillRect(0, 0, g.canvas.width, g.canvas.height);
          return 'play';
        }
        started = true;
        setSong('none');
      }
      t += dt;
      clock += dt;
      bits.step(dt);
      K.decay(dt);
      once('tick', 300, () => play('clocktick'));
      once('tick2', 1300, () => play('clocktock'));
      once('boom', HT.BOOM, () => {
        play('farboom');
        K.kick(0.5);
        for (let k = 0; k < 40; k++) bits.add({ k: 'drop', x: 420 + Math.random() * 400, y: -40 - Math.random() * 60, vx: 0, vy: 20 + Math.random() * 40, g: 120, life: 3000 + Math.random() * 1500, c: 'rgba(210,190,150,.7)' });
        bits.burst('puff', 640, 0, 8, { v: 30, g: 30, life: 3600, s: 3, w: 300, c: '#6a5a44' });
      });
      once('slide', HT.BOOM + 300, () => play('clank'));
      once('ding', HT.DING, () => play('ding'));
      once('step', HT.VIC + 200, () => play('woodstep'));
      once('cigar', HT.BOSS + 600, () => play('exhale'));
      if (t >= HT.END) {
        finish();
        return 'play';
      }
      // The lamp swings after the boom.
      const swing = t > HT.BOOM ? Math.sin((t - HT.BOOM) / 300) * 0.14 * Math.exp(-(t - HT.BOOM) / 2600) : 0;
      let cam;
      if (t < HT.MED) cam = { x: mix(600, 612, t / HT.MED), y: 372, z: 4.2 };
      else if (t < HT.DING) cam = { x: 560, y: 340, z: 1.8 };
      else if (t < HT.CLOSE) cam = { x: mix(330, 380, span(t, HT.DING, HT.CLOSE)), y: 350, z: 1.7 };
      else cam = { x: VAULT.desk + 90, y: 380, z: mix(3.2, 3.5, span(t, HT.CLOSE, HT.END)) };
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#000';
      g.fillRect(0, 0, g.canvas.width, g.canvas.height);
      K.camera(g, cam, clock, 0.5);
      drawVault(g, K, clock + swing * 4000, { lift: clamp01((t - HT.DING) / 500) * (t < HT.CLOSE ? 1 : 0), dial: t > HT.DING - 1500 ? clamp01((t - HT.DING + 1500) / 1500) : 0 });
      // The Boss at his desk, seated, the cigar coming up at the end.
      // Beside the desk, in his chair, facing the lift.
      const BX = VAULT.desk + 96;
      const lift = t > HT.BOSS ? ease(clamp01((t - HT.BOSS) / 700)) * (t > HT.BOSS + 1600 ? 0.6 : 1) : 0.2 + Math.sin(clock / 1200) * 0.05;
      g.fillStyle = '#2a110c';
      g.beginPath();
      g.roundRect(BX - 2, 360, 26, 60, 6);
      g.fill();
      g.save();
      g.translate(BX, 420);
      g.scale(-1.05, 1.05);
      bossBody(g, { lift, t: clock });
      g.restore();
      // His cigar's coal and smoke.
      const gp = bossGrip(lift);
      light(g, '255,140,60', BX - 1.05 * (gp[0] + 4), 420 + 1.05 * (gp[1] - 1), 5, 0.8);
      if (t > HT.BOSS + 600) glow(g, '200,196,186', VAULT.desk + 86 - (t - HT.BOSS - 600) / 60, 368 - (t - HT.BOSS - 600) / 50, 16 + (t - HT.BOSS - 600) / 80, 0.35 * Math.max(0, 1 - (t - HT.BOSS - 600) / 1800));
      // A bar sliding off the stack at the boom.
      const sl = clamp01((t - HT.BOOM - 250) / 500);
      g.fillStyle = '#d9a83a';
      g.save();
      g.translate(VAULT.desk - 52 + sl * 18, 368 + easeIn(sl) * 9);
      g.rotate(sl * 0.6);
      g.fillRect(-6, -3, 12, 5);
      g.restore();
      // Vic out of the lift, his hat to his chest.
      if (t > HT.VIC && t < HT.CLOSE) {
        const w = clamp01((t - HT.VIC) / 1100);
        const x = mix(VAULT.lift, VAULT.lift + 150, easeOut(w));
        g.save();
        g.translate(x, 420);
        g.scale(1.02, 1.02);
        vicBody(g, w < 1 ? { walkD: (x - VAULT.lift), t: clock } : { hat: clamp01((t - HT.VIC - 1300) / 700), t: clock });
        g.restore();
      }
      bits.draw(g);
      const black = t < 500 ? 1 - t / 500 : t > HT.BLACK ? clamp01((t - HT.BLACK) / 500) : 0;
      K.post(g, view, { black, bars: 1, vig: 1 });
      if (t > HT.LINE) subtitle(g, view, 'Vic', 'Someone just blew in the War Room’s roof.', t - HT.LINE, Math.min(HT.CLOSE - HT.LINE, readMs('Someone just blew in the War Room’s roof.')));
      if (t > HT.BOSS) subtitle(g, view, 'The Boss', 'Let him come.', t - HT.BOSS, HT.BLACK - HT.BOSS);
      return 'play';
    },
    skip: () => finish(),
    // J skips the line on screen (Adrian, Nov 20).
    skipLine(ms) {
      t += ms;
      clock += ms;
    },
    close() {},
  };
}
