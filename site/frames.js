// Avatar borders (Dec 13, Adrian: "avatar border ... anywhere there is avatar profile, its there too"; five: one Christmas, one Mafia,
// three mine: Victor's Laurel, Molten, Blossom). A border rides in the save's `wear` as `wear.frame`, so the board, friends and cards
// get it from the server with no SQL change. Each is drawn once on a canvas (ink edges, light from high on the left) and laid over the face by CSS (`.framed`,
// ink.css): the art's 160-unit box is the face's box grown 27% each way, the face's own circle radius 52 in it.
// All free for now (his call to come: how they're earned).

export const FRAMES = [
  { id: 'holly', name: 'Holly Wreath', line: 'Fir, holly and a red bow.' },
  { id: 'mafia', name: 'Made Man', line: 'Pinstripe, a fedora and a rose.' },
  { id: 'laurel', name: "Victor's Laurel", line: 'Gold leaves for the arena.' },
  { id: 'ember', name: 'Molten', line: 'Basalt cracked over lava.' },
  { id: 'sakura', name: 'Blossom', line: 'A branch in flower.' },
];
// The border in a wear (anyone's, from the server too), or null.
export const frameOf = (wear) => (FRAMES.some((f) => f.id === wear?.frame) ? wear.frame : null);

const INK = '#14110d';
const C = 80;
const TAU = Math.PI * 2;
const at = (r, a) => [C + r * Math.cos(a), C + r * Math.sin(a)];
// Two '#rrggbb' mixed, t of the second.
const mix = (a, b, t) => {
  const n = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * Math.min(1, Math.max(0, t)))).join()})`;
};
// The light is high on the left for all five: how lit the ring's outside is at an angle, 0 to 1.
const lit = (a) => 0.5 + 0.5 * Math.cos(a + 2.2);
// A steady wobble per piece, so nothing repeats evenly and it's the same on every screen.
const wob = (i, k = 1) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};
const sheen = (g, light, dark) => {
  const f = g.createLinearGradient(38, 24, 122, 136);
  f.addColorStop(0, light);
  f.addColorStop(1, dark);
  return f;
};
// Fill a path with an ink edge under it, the Ink way.
const inked = (g, path, fill, w = 3) => {
  g.beginPath();
  path();
  g.lineWidth = w;
  g.strokeStyle = INK;
  g.lineJoin = 'round';
  g.stroke();
  g.fillStyle = fill;
  g.fill();
};
const arc = (g, r, w, style, a0 = 0, a1 = TAU) => {
  g.beginPath();
  g.arc(C, C, r, a0, a1);
  g.lineWidth = w;
  g.strokeStyle = style;
  g.lineCap = a1 - a0 >= TAU ? 'butt' : 'round';
  g.stroke();
};
const line = (g, pts, w, style) => {
  g.beginPath();
  pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.lineWidth = w;
  g.strokeStyle = style;
  g.lineCap = g.lineJoin = 'round';
  g.stroke();
};
// Draw in a piece's own place: moved, turned, sized.
const put = (g, x, y, a, s, draw) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  draw();
  g.restore();
};
// A leaf with a fold: its lit half, its shaded half, the rib between.
const leaf = (g, x, y, a, l, w, light, dark, edge = 2.6) =>
  put(g, x, y, a, 1, () => {
    const half = (s) => {
      g.moveTo(0, 0);
      g.bezierCurveTo(l * 0.25, s * w, l * 0.7, s * w * 0.9, l, 0);
    };
    inked(g, () => (half(-1), half(1)), light, edge);
    // The half that faces away from the light.
    const down = Math.cos(a) * 0.8 + Math.sin(a) * 0.6 > 0 ? 1 : -1;
    g.beginPath();
    half(down);
    g.fillStyle = dark;
    g.fill();
  });
const berry = (g, x, y, r, light, dark) => {
  inked(g, () => g.arc(x, y, r, 0, TAU), dark, 2.4);
  g.fillStyle = light;
  g.beginPath();
  g.arc(x - r * 0.18, y - r * 0.2, r * 0.72, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,244,220,.85)';
  g.beginPath();
  g.arc(x - r * 0.4, y - r * 0.42, r * 0.24, 0, TAU);
  g.fill();
};
// A branch as one shape, thick at its foot and thin at its tip: pts [x, y, width].
const branch = (g, pts, light, dark) => {
  const side = (s) =>
    pts.map(([x, y, w], i) => {
      const [p, q] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
      return [x + (Math.cos(a) * w * s) / 2, y + (Math.sin(a) * w * s) / 2];
    });
  const shape = [...side(1), ...side(-1).reverse()];
  inked(g, () => (shape.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))), g.closePath()), dark, 3);
  g.save();
  g.clip();
  g.translate(-1, -1.3);
  line(g, pts.map(([x, y]) => [x, y]), Math.max(...pts.map((p) => p[2])) * 0.42, light);
  g.restore();
};

const ART = {
  holly(g) {
    // Fir sprays in three rows, the outer and inner ones breaking the edge; one ink edge round them all, then each a shade apart.
    const sprays = [];
    const row = (n, r, turn, l, w, lift) => {
      for (let i = 0; i < n; i++) {
        const a = ((i + wob(i, r) * 0.25) / n) * TAU;
        sprays.push([...at(r + wob(i, r + 1) * 1.2, a), a + Math.PI / 2 + turn + wob(i, r + 2) * 0.16, l + wob(i, r + 3) * 2.5, w, lift + lit(a) * 0.55 + wob(i, r + 4) * 0.1]);
      }
    };
    row(30, 57, -0.62, 15, 4, 0);
    row(26, 53, 0.55, 12, 3.6, 0.04);
    row(24, 55, -0.08, 16, 4.2, 0.3);
    const spray = ([x, y, a, l, w]) => {
      const tip = [x + Math.cos(a) * l, y + Math.sin(a) * l];
      const [nx, ny] = [-Math.sin(a) * w, Math.cos(a) * w];
      const mid = [x + Math.cos(a) * l * 0.35, y + Math.sin(a) * l * 0.35];
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(mid[0] + nx, mid[1] + ny, ...tip);
      g.quadraticCurveTo(mid[0] - nx, mid[1] - ny, x, y);
    };
    arc(g, 55, 15, INK);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.lineJoin = 'round';
    for (const s of sprays) spray(s), g.stroke();
    arc(g, 55, 10, '#16331f');
    for (const s of sprays) {
      spray(s);
      g.lineWidth = 1.1;
      g.strokeStyle = '#12291a';
      g.stroke();
      g.fillStyle = mix('#1d4729', '#5c9a55', s[5]);
      g.fill();
    }
    // Berries tucked in, in twos and threes.
    for (const [a, r, s] of [[-2.55, 56, 3.6], [-2.42, 52, 3.1], [-0.5, 57, 3.7], [-0.36, 53, 3.1], [0.42, 55, 3.5], [2.72, 56, 3.5], [2.86, 52, 3]]) berry(g, ...at(r, a), s, '#e04a3f', '#9d1d22');
    // A little snow on its shoulders.
    for (const [a, n] of [[-2.13, 4], [-2.98, 3], [-1.02, 3]]) {
      const lumps = Array.from({ length: n }, (_, k) => [...at(61 + wob(k, a) * 0.7, a + (k - (n - 1) / 2) * 0.068), 4.1 - Math.abs(k - (n - 1) / 2) * 1.1]);
      const all = (grow, fill, dx = 0, dy = 0) => {
        g.fillStyle = fill;
        for (const [x, y, r] of lumps) g.beginPath(), g.ellipse(x + dx, y + dy, (r + grow) * 1.15, r + grow, a + Math.PI / 2, 0, TAU), g.fill();
      };
      all(1.5, INK);
      all(0, '#b9c6cb');
      all(-0.7, '#f4f5ee', -0.5, -0.7);
    }
    // Holly at the foot: scalloped leaves out to both sides, three berries between.
    const holly = (x, y, a, s, light, dark) =>
      put(g, x, y, a, s, () => {
        const edge = (d) => {
          g.moveTo(0, 0);
          for (const [tx, ty, mx, my] of [[6, 6.5, 2.5, 2.6], [13, 7, 9.5, 3.6], [19.5, 4.6, 16, 3.2], [25, 0, 21.5, 1.6]]) g.quadraticCurveTo(mx, my * d, tx, ty * d);
        };
        inked(g, () => (edge(-1), edge(1)), light, 2.8);
        g.beginPath();
        edge(Math.cos(a) > 0 ? 1 : -1);
        g.fillStyle = dark;
        g.fill();
        line(g, [[2, 0], [21, 0]], 0.9, '#17402a');
      });
    holly(C + 3, 137, 0.5, 0.82, '#3f8a4b', '#27653a');
    holly(C - 3, 137, Math.PI - 0.5, 0.82, '#4c9a56', '#2d7040');
    holly(C + 2, 136, -0.28, 1.08, '#4c9a56', '#2d7040');
    holly(C - 2, 136, Math.PI + 0.28, 1.08, '#5aaa60', '#327846');
    berry(g, C - 5.4, 138.5, 5.2, '#e04a3f', '#9d1d22');
    berry(g, C + 5.6, 139, 5, '#d63f37', '#8f191f');
    berry(g, C + 0.4, 131, 5.2, '#e85548', '#a82026');
    // The bow: tails first, down along the wreath and off the face, then loops with their insides, then the knot.
    for (const s of [-1, 1]) {
      inked(g, () => {
        g.moveTo(C + s * 2, 21);
        g.quadraticCurveTo(C + s * 15, 24, C + s * 27, 36);
        g.lineTo(C + s * 24.5, 30.5 + 8);
        g.lineTo(C + s * 18.5, 41);
        g.quadraticCurveTo(C + s * 11, 30, C + s * 1, 27);
        g.closePath();
      }, s < 0 ? '#b3262a' : '#97191f');
      inked(g, () => {
        g.moveTo(C, 21);
        g.bezierCurveTo(C + s * 7, 9, C + s * 22, 4, C + s * 25, 10);
        g.bezierCurveTo(C + s * 28, 17, C + s * 25, 27, C + s * 20, 28);
        g.bezierCurveTo(C + s * 13, 29, C + s * 6, 26, C, 23);
        g.closePath();
      }, s < 0 ? '#d93a38' : '#c22c2e');
      g.fillStyle = '#7d1419';
      g.beginPath();
      g.moveTo(C + s * 7, 20);
      g.bezierCurveTo(C + s * 13, 15, C + s * 20, 13, C + s * 20.5, 17);
      g.bezierCurveTo(C + s * 20.5, 23, C + s * 13, 23, C + s * 7, 20);
      g.fill();
      line(g, [[C + s * 6, 14.4], [C + s * 13, 9.8], [C + s * 19, 8.4]], 1.5, s < 0 ? '#f2857a' : '#e0625a');
    }
    inked(g, () => g.roundRect(C - 5.5, 15, 11, 13, 4), '#cf3233');
    line(g, [[C - 2.6, 18], [C - 2.8, 23.5]], 1.6, '#f2857a');
  },

  mafia(g) {
    // Black enamel between two gold rails, a cream pinstripe running the way the band does.
    arc(g, 55, 19, INK);
    arc(g, 55, 14, sheen(g, '#3a3940', '#17161a'));
    for (const r of [53, 57]) arc(g, r, 0.8, 'rgba(226,216,190,.5)');
    for (const [r, w] of [[47.8, 2.8], [62.2, 3.2]]) {
      arc(g, r, w, sheen(g, '#f3d484', '#8a6526'));
      arc(g, r - w * 0.42, 0.7, 'rgba(60,40,12,.55)');
    }
    // Stepped deco plates, off the quarters so it doesn't read as a dial.
    for (const [a, s] of [[2.98, 1], [0.32, 1], [1.28, 0.8], [-2.22, 0.8]]) {
      put(g, ...at(55, a), a + Math.PI / 2, s, () => {
        for (const [w, h, f] of [[17, 12, '#a87c30'], [10.5, 16, '#cda04a'], [4.4, 20, '#f0cf80']]) inked(g, () => g.roundRect(-w / 2, -h / 2, w, h, 1), f, 2.2);
      });
    }
    // The rose, low on the left: leaves, outer petals, then the folds round its heart.
    const [x, y] = at(55, 2.12);
    leaf(g, x - 4, y - 5, -2.15, 21, 6.5, '#5f8f4a', '#34602f');
    leaf(g, x + 6, y + 4, 0.22, 20, 6, '#54833f', '#2e5729');
    for (let k = 0; k < 5; k++) {
      const a = -2.3 + (k / 5) * TAU;
      inked(g, () => g.ellipse(x + Math.cos(a) * 6.6, y + Math.sin(a) * 6.6, 7.6, 6.6, a + Math.PI / 2, 0, TAU), mix('#7a1219', '#c4313a', lit(a)), 2.4);
    }
    for (let k = 0; k < 3; k++) {
      const a = -1.5 + (k / 3) * TAU;
      inked(g, () => g.ellipse(x + Math.cos(a) * 2.9, y + Math.sin(a) * 2.9, 5.6, 4.6, a + Math.PI / 2, 0, TAU), mix('#8d161e', '#d8434a', lit(a)), 1.5);
    }
    inked(g, () => g.ellipse(x, y, 3.4, 2.9, 0.5, 0, TAU), '#6b0f16', 1.2);
    line(g, [[x - 1.7, y + 0.2], [x - 0.4, y - 1.4], [x + 1.5, y - 0.5]], 1.2, '#d8434a');
    // The fedora, cocked on the top right.
    put(g, 111, 33, 0.38, 1.2, () => {
      inked(g, () => {
        g.moveTo(-31, 4);
        g.bezierCurveTo(-20, 1, 20, 1, 31, 2);
        g.bezierCurveTo(32, 8, 16, 13, 0, 13);
        g.bezierCurveTo(-16, 13, -31, 10, -31, 4);
      }, '#2c2b31');
      g.fillStyle = '#19181c';
      g.beginPath();
      g.moveTo(-29, 7.5);
      g.bezierCurveTo(-16, 10, 16, 10, 30, 5.5);
      g.bezierCurveTo(27, 10, 12, 12.4, 0, 12.4);
      g.bezierCurveTo(-13, 12.4, -25, 10.6, -29, 7.5);
      g.fill();
      line(g, [[-28, 4.4], [-18, 3.4]], 1.2, '#6a6872');
      const crown = () => {
        g.moveTo(-18, 6);
        g.bezierCurveTo(-18, -6, -17, -19, -8, -20);
        g.bezierCurveTo(-3, -20.5, -2, -16, 2, -16);
        g.bezierCurveTo(6, -16, 7, -19, 11, -17.5);
        g.bezierCurveTo(17, -15, 18, -5, 18, 5);
        g.quadraticCurveTo(0, 10, -18, 6);
      };
      inked(g, crown, '#3b3a42');
      g.save();
      g.beginPath();
      crown();
      g.clip();
      g.fillStyle = '#25242a';
      g.beginPath();
      g.moveTo(3, -24);
      g.bezierCurveTo(7, -12, 6, -2, 9, 12);
      g.lineTo(24, 12);
      g.lineTo(24, -24);
      g.fill();
      line(g, [[-13.5, -5], [-12.6, -12], [-8.5, -16.6]], 2, '#777581');
      line(g, [[-2.5, -17.5], [1, -11.5], [5, -15.5]], 1.6, '#1b1a1f');
      // The ribbon, round the crown's foot, its knot on the near side.
      line(g, [[-20, 0.2], [-8, 3.3], [4, 3.6], [20, 0]], 9.4, INK);
      line(g, [[-20, 0.2], [-8, 3.3], [4, 3.6], [20, 0]], 6.8, '#a32329');
      line(g, [[-20, -1.8], [-8, 1.3], [0, 1.6]], 1.3, '#d4544f');
      g.restore();
      inked(g, () => g.roundRect(9, -3.2, 6, 9.6, 1.6), '#bb2c30', 1.8);
    });
  },

  laurel(g) {
    arc(g, 51, 7.5, INK);
    arc(g, 51, 3.4, sheen(g, '#b98a34', '#6b4a18'), -1.15, Math.PI + 1.15);
    // Two branches up from the foot: a leaf out, one in and one along at every joint, smaller to the tip; each joint lies over the one above.
    for (const s of [-1, 1]) {
      for (let i = 10; i >= 0; i--) {
        const a = Math.PI / 2 - s * (0.2 + i * 0.262);
        const way = a - (s * Math.PI) / 2;
        const k = 1 - i * 0.032;
        const tone = lit(a) * 0.75 + wob(i, s + 3) * 0.08;
        const [light, dark] = [mix('#c18f35', '#f8dc8c', tone), mix('#79531c', '#bb8832', tone)];
        leaf(g, ...at(51, a), way - s * 0.42, 15 * k, 4.7 * k, light, dark, 2.4);
        leaf(g, ...at(54, a), way + s * 0.72, 21 * k, 6.2 * k, light, dark, 2.4);
        leaf(g, ...at(53, a), way + s * 0.12, 20 * k, 5.6 * k, mix('#d3a243', '#ffeaa8', tone), dark, 2.2);
      }
    }
    // The ribbon that ties them: two tails, two loops, a knot.
    for (const s of [-1, 1]) {
      inked(g, () => {
        g.moveTo(C + s * 1, 136);
        g.quadraticCurveTo(C + s * 9, 144, C + s * 17, 156);
        g.lineTo(C + s * 11.5, 154.2);
        g.lineTo(C + s * 8, 158);
        g.quadraticCurveTo(C + s * 4, 147, C - s * 1, 140);
        g.closePath();
      }, s < 0 ? '#b3262a' : '#931a20', 2.6);
      inked(g, () => {
        g.moveTo(C, 135);
        g.bezierCurveTo(C + s * 6, 126, C + s * 18, 126, C + s * 18, 133);
        g.bezierCurveTo(C + s * 18, 141, C + s * 7, 142, C, 138);
        g.closePath();
      }, s < 0 ? '#d23b38' : '#b8292c', 2.6);
      g.fillStyle = '#741318';
      g.beginPath();
      g.ellipse(C + s * 11, 134.4, 4.2, 2.2, s * -0.15, 0, TAU);
      g.fill();
      line(g, [[C + s * 6, 130.8], [C + s * 12, 129]], 1.3, s < 0 ? '#f08a7c' : '#dc645c');
    }
    inked(g, () => g.roundRect(C - 4.5, 131.5, 9, 10, 3.4), '#cb3534', 2.4);
    line(g, [[C - 2, 134], [C - 2.1, 138]], 1.4, '#f08a7c');
  },

  ember(g) {
    // The lava lies under: deep at its edges, hot down the middle. Uneven slabs ride on it and what shows between them is the cracks.
    const hot = g.createRadialGradient(C, C, 46, C, C, 64);
    for (const [at0, c] of [[0, '#a83409'], [0.28, '#e8620f'], [0.5, '#ffa236'], [0.72, '#e8620f'], [1, '#a83409']]) hot.addColorStop(at0, c);
    arc(g, 54.5, 17, INK);
    arc(g, 54.5, 13.5, hot);
    // [from, to, how far out it stands]
    const slabs = [[-2.99, -2.2, 4], [-2.16, -1.68, 10], [-1.5, -0.98, 3], [-0.94, -0.2, 7], [0.02, 0.3, 2], [0.35, 1.02, 6], [1.06, 1.46, 11], [1.68, 2.28, 3], [2.32, 2.62, 8], [2.72, 3.2, 4]];
    slabs.forEach(([from, to, out], i) => {
      const [a0, a1] = [from + 0.03, to - 0.03];
      const n = Math.max(3, Math.round((a1 - a0) / 0.16));
      const o = [];
      const m = [];
      const q = [];
      for (let k = 0; k <= n; k++) {
        const a = a0 + ((a1 - a0) * k) / n;
        const end = k === 0 || k === n;
        // The ends slant, so no crack is a straight spoke.
        const slant = end ? wob(i, k + 9) * 0.045 : 0;
        o.push(at(61 + (end ? 0.5 : out * (0.55 + 0.45 * wob(i * 7 + k, 2))), a + slant));
        m.push(at(57.5 + wob(i * 5 + k, 4) * 2.2, a + (end ? 0 : 0.02)));
        q.push(at(47.3 + (end ? 1.6 : Math.abs(wob(i * 3 + k, 3)) * 1.2), a - slant));
      }
      const poly = (pts) => (pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))), g.closePath());
      const tone = lit((a0 + a1) / 2);
      inked(g, () => poly([...o, ...q.slice().reverse()]), mix('#2a1f1b', '#4a3a32', tone), 2.4);
      // Its outer faces catch the light, its inner ones the lava.
      for (let k = 0; k < n; k++) {
        g.beginPath();
        poly([o[k], o[k + 1], m[k + 1], m[k]]);
        g.fillStyle = mix('#3a2c26', '#8d7565', tone * 0.85 + wob(i * 9 + k, 6) * 0.16);
        g.fill();
      }
      line(g, q.slice(1, -1), 1.5, 'rgba(226,100,32,.8)');
    });
    // Hairline splits running in from the cracks, wide where they start and dying out in the rock.
    for (const pts of [[[52, -0.95], [54.5, -0.82], [52.5, -0.7], [54.5, -0.56], [53.6, -0.46]], [[57, 1.58], [54.5, 1.7], [56.8, 1.82], [55, 1.96]], [[54, -2.2], [56.5, -2.34], [54.2, -2.48], [55.8, -2.64]], [[56, 0.32], [53.5, 0.44], [55.2, 0.58]]]) {
      const p = pts.map(([r, a]) => at(r, a));
      for (let k = 0; k < p.length - 1; k++) line(g, [p[k], p[k + 1]], 3 - k * 0.55, '#1b1310');
      for (let k = 0; k < p.length - 2; k++) line(g, [p[k], p[k + 1]], 1.5 - k * 0.4, '#e0661a');
    }
    // Embers off the top, each smaller the higher it gets.
    for (const [x, y, r] of [[57, 12, 1.9], [66, 5, 1.2], [104, 9, 1.7], [120, 17, 1.3], [33, 24, 1.3]]) {
      g.fillStyle = '#b8430f';
      g.beginPath();
      g.arc(x, y, r + 0.9, 0, TAU);
      g.fill();
      g.fillStyle = '#ffb04a';
      g.beginPath();
      g.arc(x, y, r * 0.7, 0, TAU);
      g.fill();
    }
  },

  sakura(g) {
    const [light, dark] = ['#8a5f44', '#4b3021'];
    // Two boughs, each thick at its foot and thin at its tip, crossing at both ends so the ring closes; twigs grow out from under them.
    const bough = (a0, a1, w0, w1, k0) => {
      const n = 30;
      return Array.from({ length: n + 1 }, (_, k) => {
        const u = k / n;
        return [...at(54.5 + Math.sin(u * 9 + k0) * 1.2 + wob(k, k0) * 1.1 + (u > 0.85 ? (u - 0.85) * 40 : 0), a0 + (a1 - a0) * u), (w0 + (w1 - w0) * u) * (1 + wob(k, k0 + 5) * 0.16 + (k % 7 === 3 ? 0.28 : 0))];
      });
    };
    const twig = (a, out, along, w) => branch(g, [[...at(54, a), w], [...at(54 + out * 0.5, a + along * 0.65), w * 0.75], [...at(54 + out, a + along), w * 0.35]], light, dark);
    twig(-1.95, 14, 0.3, 4);
    twig(0.1, 13, -0.26, 4);
    twig(2.4, 14, 0.26, 4);
    arc(g, 50.5, 9, INK);
    for (const b of [bough(0.85, 4.1, 9, 3, 0.5), bough(3.75, 7.3, 9, 3, 2)]) {
      branch(g, b, light, dark);
      // Bark: short bands across it, as cherry has, and a knot or two.
      b.forEach(([x, y, w], k) => {
        if (k < 2 || k > 26 || k % 3 === 1) return;
        const a = Math.atan2(y - C, x - C) + wob(k, 8) * 0.25;
        const [c, d] = [Math.cos(a) * w * 0.3, Math.sin(a) * w * 0.3];
        line(g, [[x - c, y - d], [x + c * wob(k, 9), y + d * wob(k, 9)]], 1, k % 2 ? '#37221a' : '#b08562');
        if (k % 12 === 9) inked(g, () => g.ellipse(x, y, w * 0.3, w * 0.22, a + 1.5, 0, TAU), '#37221a', 0.8);
      });
    }
    // A flower: five notched petals, pale at the rim and deep at the heart, its stamens over them.
    const petal = (r) => {
      g.moveTo(r * 0.12, 0);
      g.bezierCurveTo(r * 0.25, -r * 0.62, r * 0.85, -r * 0.6, r * 1.02, -r * 0.2);
      g.lineTo(r * 0.88, 0);
      g.lineTo(r * 1.02, r * 0.2);
      g.bezierCurveTo(r * 0.85, r * 0.6, r * 0.25, r * 0.62, r * 0.12, 0);
    };
    const flower = (x, y, r, turn) => {
      for (let k = 0; k < 5; k++) {
        const a = turn + (k / 5) * TAU;
        put(g, x, y, a, 1, () => {
          inked(g, () => petal(r), mix('#e7a3b3', '#fde6ea', lit(a)), 2.3);
          g.fillStyle = 'rgba(205,92,120,.5)';
          g.beginPath();
          g.ellipse(r * 0.34, 0, r * 0.3, r * 0.17, 0, 0, TAU);
          g.fill();
        });
      }
      for (let k = 0; k < 5; k++) {
        const a = turn + ((k + 0.5) / 5) * TAU;
        line(g, [[x, y], [x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42]], 0.9, '#a83a58');
      }
      g.fillStyle = '#ffdf8e';
      g.beginPath();
      g.arc(x, y, r * 0.15, 0, TAU);
      g.fill();
    };
    const bud = (a, r, turn) =>
      put(g, ...at(r, a), turn, 1, () => {
        inked(g, () => g.ellipse(4, 0, 4.6, 3.3, 0, 0, TAU), '#eda9ba', 2.2);
        line(g, [[2, -1.4], [5.5, -1.6]], 1.1, '#fde6ea');
        inked(g, () => g.ellipse(0, 0, 2.2, 2.6, 0, 0, TAU), '#6f4a34', 1.6);
      });
    bud(-1.64, 68, -0.9);
    bud(-0.17, 67, -0.35);
    bud(2.67, 68, 2.95);
    bud(1.75, 57, 1.5);
    // Two clusters across from each other, one big and one small, and a lone flower.
    for (const [a, r, s, t] of [[3.42, 64, 8.5, 0.3], [4.12, 62, 9.5, 1.1], [3.76, 55, 12.5, 0.1], [1.16, 63, 8, 0.8], [0.52, 62, 9, 0.2], [0.83, 55, 12, 1], [-0.72, 56, 7.5, 0.5]]) flower(...at(r, a), s, t);
  },
};

const urls = new Map();
// The border's picture as a data URL, drawn once. 400 px: the account panel's face is the biggest, about 370 on a sharp screen.
export function frameUrl(id) {
  if (!ART[id]) return '';
  if (!urls.has(id)) {
    const c = Object.assign(document.createElement('canvas'), { width: 400, height: 400 });
    const g = c.getContext('2d');
    g.scale(2.5, 2.5);
    // Its shadow on the face, so it sits on the picture.
    const f = g.createRadialGradient(C, C, 40, C, C, 50);
    f.addColorStop(0, 'rgba(10,8,6,0)');
    f.addColorStop(1, 'rgba(10,8,6,.6)');
    arc(g, 45, 10, f);
    ART[id](g);
    urls.set(id, c.toDataURL());
  }
  return urls.get(id);
}
// Put a border on (or take it off) a face's box: any element that can carry a ::before.
export function frameEl(el, id) {
  if (!el) return;
  const on = !!ART[id];
  el.classList.toggle('framed', on);
  if (on) {
    el.dataset.frame = id;
    el.style.setProperty('--frame', `url(${frameUrl(id)})`);
  } else {
    delete el.dataset.frame;
    el.style.removeProperty('--frame');
  }
}
