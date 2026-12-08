// Rank badge studio: real 3D (extruded, bevelled shapes, PBR metal, guilloché enamel, faceted gems, cast shadows) rendered to PNGs.
import * as THREE from 'three';

const S = 1024;
const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
gl.setPixelRatio(1);
gl.setSize(S, S);
gl.toneMapping = THREE.ACESFilmicToneMapping;
gl.toneMappingExposure = 1.3;
gl.outputColorSpace = THREE.SRGBColorSpace;
gl.setClearColor(0x000000, 0);
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFSoftShadowMap;
const pmrem = new THREE.PMREMGenerator(gl);

// A product-shot studio: a black room with softboxes, so metal gets dark and bright bands and facets sparkle.
function studio() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.BackSide })));
  const panel = (w, h, x, y, z, k, col = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  // A big wall behind the camera, one smooth gradient: bright at the upper left, falling to near black low right. Every flat face
  // reflects it, so faces shade across instead of filling flat.
  {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 380, 512);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.35, '#a0a0a0');
    gr.addColorStop(0.7, '#3a3a3a');
    gr.addColorStop(1, '#141414');
    x.fillStyle = gr;
    x.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 22), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.9, 1.9, 1.9), side: THREE.DoubleSide }));
    m.position.set(0, 1, 13);
    m.lookAt(0, 0, 0);
    s.add(m);
  }
  panel(14, 5, 0, 10, 5, 5.5); // top box
  panel(3, 14, -10, 2, 6, 4.0); // left strip
  panel(2.5, 12, 10, 0, 4, 2.6, 0xffe6c8); // warm right strip
  panel(8, 3, 0, -6, 9, 0.9); // low front bounce
  panel(4, 4, -4, 4, 12, 1.6); // key-side small box, makes the bright spot on bevels
  return pmrem.fromScene(s, 0.015).texture;
}

const scene = new THREE.Scene();
scene.environment = studio();
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(-3, 5, 7);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = key.shadow.camera.bottom = -3;
key.shadow.camera.right = key.shadow.camera.top = 3;
key.shadow.camera.near = 1;
key.shadow.camera.far = 20;
key.shadow.bias = -0.0015;
key.shadow.normalBias = 0.035;
key.shadow.radius = 4;
scene.add(key);
const rim = new THREE.DirectionalLight(0xfff0dc, 0.9);
rim.position.set(5, 1, 3);
scene.add(rim);
const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

const V = (x, y) => new THREE.Vector2(x, y);
const rad = (d) => (d * Math.PI) / 180;

// Guilloché: fine engine-turned rays, a bump map for the enamel fields. UVs on an extrude are the shape's x,y.
function guilloche(rays = 180, rings = 0) {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d');
  x.fillStyle = '#808080';
  x.fillRect(0, 0, 1024, 1024);
  x.translate(512, 512);
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 0.5) / rays) * Math.PI * 2;
    x.fillStyle = '#a8a8a8';
    x.beginPath();
    x.moveTo(0, 0);
    x.arc(0, 0, 760, a0, a1);
    x.closePath();
    x.fill();
  }
  if (rings) for (let r = 40; r < 740; r += rings) { x.strokeStyle = 'rgba(40,40,40,0.35)'; x.lineWidth = 3; x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.stroke(); }
  const t = new THREE.CanvasTexture(c);
  t.repeat.set(0.5, 0.5);
  t.offset.set(0.5, 0.5);
  t.anisotropy = 8;
  return t;
}
// A soft radial light for the enamel fields' inner glow, centred on the badge.
function radial() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, '#ffffff');
  gr.addColorStop(0.3, '#6a6a6a');
  gr.addColorStop(0.62, '#141414');
  gr.addColorStop(1, '#000000');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(0.5, 0.5);
  t.offset.set(0.5, 0.5);
  return t;
}
const GLOW = radial();
const BUMP = { rays: guilloche(40), rings: guilloche(48, 90) };

export const TIERS = [
  { name: 'Bronze', metal: '#c06c38', trim: '#a95c2c', enamel: '#2e1008', gem: '#ff8a2a', inner: '#ff7a2a' },
  { name: 'Silver', metal: '#e4e8ee', trim: '#c9cfd8', enamel: '#0b1626', gem: '#d9f0ff', inner: '#6fa8ff' },
  { name: 'Jade', metal: '#2fb36c', trim: '#e4e8ee', enamel: '#04241a', gem: '#19e07a', inner: '#22ff96' },
  { name: 'Gold', metal: '#ffbc32', trim: '#ffbc32', enamel: '#140e04', gem: '#fff6dc', inner: '#ffbf3a' },
  { name: 'Crimson', metal: '#d8262a', trim: '#ffbc32', enamel: '#220306', gem: '#ff1830', inner: '#ff2a2a', glow: 'rgba(255,36,36,0.6)' },
];

function mats(t, bump = BUMP.rays) {
  return {
    metal: new THREE.MeshPhysicalMaterial({ color: t.metal, metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 1.5 }),
    trim: new THREE.MeshPhysicalMaterial({ color: t.trim, metalness: 1, roughness: 0.22, clearcoat: 0.5, clearcoatRoughness: 0.1, envMapIntensity: 1.5 }),
    field: new THREE.MeshPhysicalMaterial({ color: t.enamel, metalness: 0.3, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03, emissive: t.inner, emissiveMap: GLOW, emissiveIntensity: 0.55, envMapIntensity: 1.1 }),
    enamel: new THREE.MeshPhysicalMaterial({ color: t.enamel, metalness: 0.2, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.03 }),
    gem: new THREE.MeshPhysicalMaterial({ color: t.gem, metalness: 0.55, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0, flatShading: true, emissive: t.gem, emissiveIntensity: 0.28, envMapIntensity: 2.8 }),
    dark: new THREE.MeshPhysicalMaterial({ color: '#25282d', metalness: 1, roughness: 0.32, clearcoat: 0.4, envMapIntensity: 1.1 }),
    red: new THREE.MeshPhysicalMaterial({ color: '#7c0610', metalness: 0.5, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
  };
}

// ---------- shapes ----------
function poly(pts) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) s.lineTo(p[0], p[1]);
  s.closePath();
  return s;
}
function circle(r, x = 0, y = 0) {
  const s = new THREE.Shape();
  s.absarc(x, y, r, 0, Math.PI * 2, false);
  return s;
}
function withHole(outer, inner) {
  outer.holes.push(inner);
  return outer;
}
function star(n, ro, ri, rot = 90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rad(rot + (i * 180) / n);
    const r = i % 2 ? ri : ro;
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return poly(pts);
}
function hex(r) {
  // Rounded corners: each corner cut by a small curve, so no hard ruled point.
  const s = new THREE.Shape();
  const P = [...Array(6)].map((_, i) => [Math.cos(rad(90 + i * 60)) * r, Math.sin(rad(90 + i * 60)) * r]);
  const cut = 0.12;
  for (let i = 0; i < 6; i++) {
    const p = P[i], a = P[(i + 5) % 6], b = P[(i + 1) % 6];
    const p0 = [p[0] + (a[0] - p[0]) * cut, p[1] + (a[1] - p[1]) * cut];
    const p1 = [p[0] + (b[0] - p[0]) * cut, p[1] + (b[1] - p[1]) * cut];
    i ? s.lineTo(p0[0], p0[1]) : s.moveTo(p0[0], p0[1]);
    s.quadraticCurveTo(p[0], p[1], p1[0], p1[1]);
  }
  s.closePath();
  return s;
}
// A Roman scutum: tall, its long sides gently bowed, top and bottom arched, corners rounded.
function scutum(k = 1) {
  const w = 0.78 * k, h = 1.12 * k, c = 0.2 * k;
  const s = new THREE.Shape();
  s.moveTo(-w + c, h);
  s.quadraticCurveTo(0, h + 0.1 * k, w - c, h);
  s.quadraticCurveTo(w, h, w, h - c);
  s.quadraticCurveTo(w + 0.08 * k, 0, w, -h + c);
  s.quadraticCurveTo(w, -h, w - c, -h);
  s.quadraticCurveTo(0, -h - 0.1 * k, -w + c, -h);
  s.quadraticCurveTo(-w, -h, -w, -h + c);
  s.quadraticCurveTo(-w - 0.08 * k, 0, -w, h - c);
  s.quadraticCurveTo(-w, h, -w + c, h);
  return s;
}
function vesica(k = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, 1.12 * k);
  s.bezierCurveTo(0.72 * k, 0.72 * k, 0.72 * k, -0.48 * k, 0, -1.12 * k);
  s.bezierCurveTo(-0.72 * k, -0.48 * k, -0.72 * k, 0.72 * k, 0, 1.12 * k);
  return s;
}
function almond(L, W, bluntness = 0.45) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(L * bluntness, W, L, 0);
  s.quadraticCurveTo(L * bluntness, -W, 0, 0);
  return s;
}
function feather(L, W) {
  const s = new THREE.Shape();
  s.moveTo(0, -W * 0.5);
  s.bezierCurveTo(L * 0.35, -W * 0.8, L * 0.78, -W * 0.5, L, 0.05 * W);
  s.bezierCurveTo(L * 0.72, W * 0.62, L * 0.3, W * 0.66, 0, W * 0.5);
  s.quadraticCurveTo(-W * 0.45, 0, 0, -W * 0.5);
  return s;
}
function chevron(w, a, th) {
  return poly([[-w, -a], [0, a], [w, -a], [w, -a - th], [0, a - th], [-w, -a - th]]);
}
function rhombus(w, h) {
  return poly([[0, h], [w, 0], [0, -h], [-w, 0]]);
}
function rect(x, y, w, h) {
  return poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
}
function ringPath(r) {
  const p = new THREE.Path();
  p.absarc(0, 0, r, 0, Math.PI * 2, true);
  return p;
}

// ---------- meshes ----------
function ext(shape, mat, { depth = 0.12, bevel = 0.04, seg = 6, z = 0 } = {}) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.85, bevelSegments: seg, curveSegments: 72 });
  const m = new THREE.Mesh(g, mat);
  m.position.z = z;
  return m;
}
function place(m, x, y, rotDeg = 0, z) {
  m.position.x = x;
  m.position.y = y;
  if (z !== undefined) m.position.z = z;
  m.rotation.z = rad(rotDeg);
  return m;
}
// A brilliant cut: table, star and crown facets, girdle, pavilion.
function gem(r, mat, { seg = 12, sy = 1, spin = 15 } = {}) {
  const g = new THREE.LatheGeometry([V(0.0001, -0.85 * r), V(0.55 * r, -0.4 * r), V(r, 0), V(r, 0.06 * r), V(0.8 * r, 0.24 * r), V(0.52 * r, 0.38 * r), V(0.0001, 0.38 * r)], seg);
  const m = new THREE.Mesh(g, mat);
  m.rotation.x = Math.PI / 2;
  m.rotation.y = rad(spin);
  const holder = new THREE.Group();
  holder.add(m);
  holder.scale.set(1, sy, 1);
  holder.userData.glint = r;
  return holder;
}
// A gem in a metal bezel cup.
function setGem(r, M, opts) {
  const g = new THREE.Group();
  g.add(ext(circle(r * 1.16), M.trim, { depth: 0.03, bevel: 0.03, z: -0.06 }));
  const s = gem(r, M.gem, opts);
  s.position.z = 0.02;
  g.add(s);
  if (opts?.sy) g.scale.set(1, 1, 1);
  return g;
}
function ball(r, mat) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), mat);
}
function dome(r, h, mat) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  m.rotation.x = Math.PI / 2;
  m.scale.set(1, h / r, 1);
  return m;
}
// A raised framed field: a base slab, an engraved enamel field, a raised rim and a thin bead line inside it.
// f(k) gives the outline at scale k round the origin.
function framed(f, M, { depth = 0.16, z = 0, rimIn = 0.86, bead = true } = {}) {
  const g = new THREE.Group();
  g.add(ext(f(1), M.metal, { depth, bevel: 0.06, z }));
  g.add(ext(f(rimIn - 0.015), M.field, { depth: 0.03, bevel: 0.01, z: z + depth + 0.035 }));
  g.add(ext(withHole(f(1), f(rimIn)), M.metal, { depth: 0.06, bevel: 0.035, z: z + depth + 0.02 }));
  if (bead) g.add(ext(withHole(f(rimIn - 0.07), f(rimIn - 0.095)), M.trim, { depth: 0.01, bevel: 0.012, seg: 3, z: z + depth + 0.05 }));
  return g;
}
const TOP = 0.3;

function laurel(M, { r = 1.25, from = -82, to = 18, n = 8, size = 0.34, z = -0.05, mat } = {}) {
  const g = new THREE.Group();
  const mt = mat ?? M.trim;
  for (const side of [1, -1]) {
    for (let i = 0; i < n; i++) {
      const t = from + ((to - from) * i) / (n - 1);
      const a = rad(t);
      const x = Math.cos(a) * r * side;
      const y = Math.sin(a) * r;
      const tang = Math.atan2(Math.cos(a), -Math.sin(a));
      for (const [off, dz] of [[30, 0.02], [-26, 0]]) {
        const th = side > 0 ? tang + rad(off) : Math.PI - tang - rad(off);
        const s = size * (0.7 + 0.3 * (i / (n - 1)));
        const leaf = new THREE.Group();
        leaf.add(ext(almond(s, s * 0.34), mt, { depth: 0.035, bevel: 0.035, seg: 5 }));
        leaf.add(ext(almond(s * 0.9, s * 0.03, 0.5), M.dark, { depth: 0.005, bevel: 0.006, seg: 2, z: 0.07 }));
        g.add(place(leaf, x, y, (th * 180) / Math.PI, z + dz));
      }
    }
    const stem = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 12, 80, rad(to - from)), mt);
    stem.rotation.z = side > 0 ? rad(from) : Math.PI - rad(from) - rad(to - from);
    stem.position.z = z + 0.03;
    g.add(stem);
  }
  return g;
}
function wings(M, { n = 5, ax = 0.8, ay = 0.25, len = 1.1, from = 38, to = -42, z = -0.25, mat, w = 0.24, drop = 0.07 } = {}) {
  const g = new THREE.Group();
  const mt = mat ?? M.trim;
  for (const side of [1, -1]) {
    for (let i = 0; i < n; i++) {
      const t = from + ((to - from) * i) / Math.max(1, n - 1);
      const L = len * (1 - 0.45 * (i / Math.max(1, n - 1)));
      const th = side > 0 ? t : 180 - t;
      const f = new THREE.Group();
      f.add(ext(feather(L, w), mt, { depth: 0.04, bevel: 0.035, seg: 5 }));
      f.add(ext(almond(L * 0.82, w * 0.06, 0.5), M.dark, { depth: 0.004, bevel: 0.008, seg: 2, z: 0.075 }));
      g.add(place(f, side * ax, ay - i * drop, th, z + i * 0.018));
    }
  }
  return g;
}
function crown(M, { w = 0.62, h = 0.55, y = 1.0, z = 0 } = {}) {
  const g = new THREE.Group();
  const tips = [[-w, 0.78 * h], [-0.5 * w, 0.92 * h], [0, 1.15 * h], [0.5 * w, 0.92 * h], [w, 0.78 * h]];
  const shape = poly([[-0.9 * w, 0], [0.9 * w, 0], tips[4], [0.75 * w, 0.38 * h], tips[3], [0.25 * w, 0.4 * h], tips[2], [-0.25 * w, 0.4 * h], tips[1], [-0.75 * w, 0.38 * h], tips[0]]);
  g.add(ext(shape, M.trim, { depth: 0.1, bevel: 0.04 }));
  g.add(ext(rect(-0.95 * w, -0.06, 1.9 * w, 0.16), M.trim, { depth: 0.12, bevel: 0.035 }));
  for (const [x, yy] of tips) g.add(place(ball(0.065, M.trim), x, yy + 0.04, 0, 0.08));
  g.add(place(gem(0.09, M.gem), 0, 0.25 * h, 0, 0.17));
  g.position.set(0, y, z);
  return g;
}
function guard(M, w = 0.46) {
  const s = new THREE.Shape();
  s.moveTo(-w, 0.1);
  s.quadraticCurveTo(0, -0.06, w, 0.1);
  s.lineTo(w, 0.0);
  s.quadraticCurveTo(0, -0.18, -w, 0.0);
  s.closePath();
  const g = new THREE.Group();
  g.add(ext(s, M.trim, { depth: 0.07, bevel: 0.04 }));
  g.add(place(ball(0.065, M.trim), w, 0.05, 0, 0.06));
  g.add(place(ball(0.065, M.trim), -w, 0.05, 0, 0.06));
  return g;
}
function sword(M, { L = 1.5, bw = 0.12, z = 0, pommelGem = false, grip = 0.42 } = {}) {
  const g = new THREE.Group();
  g.add(ext(poly([[0, L], [bw, L - 0.3], [bw * 0.9, 0], [-bw * 0.9, 0], [-bw, L - 0.3]]), M.metal, { depth: 0.05, bevel: 0.045, seg: 5 }));
  g.add(ext(poly([[0, L - 0.12], [0.022, L - 0.34], [0.022, 0.06], [-0.022, 0.06], [-0.022, L - 0.34]]), M.dark, { depth: 0.006, bevel: 0.008, seg: 2, z: 0.1 }));
  g.add(place(guard(M), 0, -0.02));
  g.add(place(ext(rect(-0.055, -grip - 0.04, 0.11, grip), M.dark, { depth: 0.06, bevel: 0.03 }), 0, 0));
  for (const yy of [-0.08, -grip + 0.02]) g.add(place(ext(rect(-0.075, -0.035, 0.15, 0.07), M.trim, { depth: 0.07, bevel: 0.03 }), 0, yy));
  g.add(place(pommelGem ? setGem(0.085, M) : ball(0.09, M.trim), 0, -grip - 0.13, 0, 0.07));
  g.position.z = z;
  return g;
}
function spear(M, L = 3.0) {
  const g = new THREE.Group();
  g.add(ext(rect(-0.035, -L / 2, 0.07, L - 0.3), M.dark, { depth: 0.04, bevel: 0.025 }));
  const head = new THREE.Shape();
  head.moveTo(0, L / 2 + 0.25);
  head.bezierCurveTo(0.2, L / 2 - 0.05, 0.16, L / 2 - 0.3, 0, L / 2 - 0.4);
  head.bezierCurveTo(-0.16, L / 2 - 0.3, -0.2, L / 2 - 0.05, 0, L / 2 + 0.25);
  g.add(ext(head, M.trim, { depth: 0.04, bevel: 0.04 }));
  return g;
}
function plume(M, { y = 1.1, r = 0.62, n = 15, z = -0.15 } = {}) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const t = 160 - (140 * i) / (n - 1);
    const a = rad(t);
    const L = 0.55 + 0.12 * Math.sin((i / (n - 1)) * Math.PI);
    g.add(place(ext(almond(L, 0.1, 0.4), M.red, { depth: 0.04, bevel: 0.04, seg: 5 }), Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.35, t, z + (i % 2) * 0.02));
  }
  g.add(place(ext(rect(-0.3, -0.06, 0.6, 0.12), M.trim, { depth: 0.08, bevel: 0.04 }), 0, y - 0.05, 0, z + 0.1));
  return g;
}
// A curved ribbon banner with notched tails folded behind.
function banner(M, { y = -0.95, R = 2.4, h = 0.26, span = 30, z = TOP + 0.02 } = {}) {
  const g = new THREE.Group();
  const cy = y + R;
  const band = new THREE.Shape();
  const N = 24;
  for (let i = 0; i <= N; i++) {
    const a = rad(270 - span + (2 * span * i) / N);
    const p = [Math.cos(a) * R, cy + Math.sin(a) * R];
    i ? band.lineTo(p[0], p[1]) : band.moveTo(p[0], p[1]);
  }
  for (let i = N; i >= 0; i--) {
    const a = rad(270 - span + (2 * span * i) / N);
    band.lineTo(Math.cos(a) * (R + h), cy + Math.sin(a) * (R + h));
  }
  band.closePath();
  g.add(ext(band, M.metal, { depth: 0.05, bevel: 0.035, z }));
  for (const side of [1, -1]) {
    const a = rad(270 + side * (span - 2));
    const x = Math.cos(a) * (R + h / 2), yy = cy + Math.sin(a) * (R + h / 2);
    const tw = 0.42, th = h * 1.15;
    const tail = poly([[0, -th / 2], [side * tw, -th / 2], [side * (tw - 0.1), 0], [side * tw, th / 2], [0, th / 2]]);
    g.add(place(ext(tail, M.trim, { depth: 0.04, bevel: 0.035 }), x - side * 0.04, yy - 0.16, side * -14, z - 0.12));
  }
  return g;
}
function rivets(M, pts, r = 0.045, z = TOP) {
  const g = new THREE.Group();
  for (const [x, y] of pts) g.add(place(dome(r, r * 0.7, M.trim), x, y, 0, z));
  return g;
}

// ---------- the five looks ----------
// Each takes the tier index n (1-5) and its materials, built round the origin; tiers escalate their own way.
export const LOOKS = {
  // A: a Roman scutum with a domed boss. Laurels from Silver, a spear behind from Jade, wings from Gold, a plume crest at Crimson.
  shield: {
    span: 3.5, cy: 0.18,
    build(n, M) {
      const g = new THREE.Group();
      if (n >= 3) { const s = spear(M, 2.5); s.position.set(0, 0.27, -0.45); g.add(s); }
      if (n >= 4) g.add(wings(M, { n: n === 5 ? 6 : 5, ax: 0.6, ay: 0.7, len: n === 5 ? 1.2 : 1.05, from: 42, to: -24, z: -0.36 }));
      if (n === 5) g.add(plume(M, { y: 1.2, z: -0.25 }));
      if (n >= 2) g.add(laurel(M, { r: 1.2, from: -66, to: n >= 3 ? 14 : -10, n: n >= 3 ? 8 : 6, size: 0.4, z: -0.14 }));
      g.add(framed(scutum, M));
      g.add(ext(rect(-0.07, -0.9, 0.14, 1.8), M.metal, { depth: 0.03, bevel: 0.03, z: TOP - 0.08 }));
      g.add(rivets(M, [[0, 0.82], [0, -0.82], [0.56, 0.86], [-0.56, 0.86], [0.56, -0.86], [-0.56, -0.86]], 0.04, TOP - 0.02));
      g.add(place(ext(circle(0.34), M.metal, { depth: 0.04, bevel: 0.04 }), 0, 0, 0, TOP - 0.07));
      g.add(place(dome(0.27, 0.16, M.metal), 0, 0, 0, TOP + 0.02));
      if (n >= 3) g.add(place(setGem(n === 5 ? 0.15 : 0.12, M), 0, 0, 0, TOP + 0.15));
      return g;
    },
  },
  // B: a struck medallion with a scope's reticle. Studs from Silver, gems from Jade, a ray burst from Gold, a red-and-gold double burst at Crimson.
  reticle: {
    span: 3.55, cy: 0,
    build(n, M) {
      const g = new THREE.Group();
      if (n >= 4) g.add(ext(star(8, n === 5 ? 1.75 : 1.6, 0.42, 90), M.trim, { depth: 0.05, bevel: 0.045, z: -0.26 }));
      if (n >= 4) g.add(ext(star(8, n === 5 ? 1.42 : 1.3, 0.4, 90 + 22.5), n === 5 ? M.metal : M.dark, { depth: 0.04, bevel: 0.04, z: -0.36 }));
      g.add(ext(star(90, 1.04, 1.0), M.metal, { depth: 0.12, bevel: 0.02, seg: 2, z: 0.02 }));
      g.add(framed(circle, M, { rimIn: 0.82 }));
      g.add(ext(withHole(circle(0.5), ringPath(0.43)), M.metal, { depth: 0.035, bevel: 0.03, z: TOP - 0.08 }));
      for (let i = 0; i < 4; i++) {
        const bar = ext(poly([[0.14, -0.018], [0.62, -0.05], [0.62, 0.05], [0.14, 0.018]]), M.metal, { depth: 0.035, bevel: 0.025, z: TOP - 0.08 });
        bar.rotation.z = rad(i * 90);
        g.add(bar);
      }
      if (n >= 2) for (let i = 0; i < 4; i++) g.add(place(dome(0.07, 0.05, M.trim), Math.cos(rad(45 + i * 90)) * 0.91, Math.sin(rad(45 + i * 90)) * 0.91, 0, TOP + 0.01));
      if (n >= 3) for (let i = 0; i < 4; i++) g.add(place(setGem(0.065, M), Math.cos(rad(i * 90)) * 0.91, Math.sin(rad(i * 90)) * 0.91, 0, TOP + 0.04));
      g.add(place(n >= 3 ? setGem(n === 5 ? 0.12 : 0.1, M) : dome(0.06, 0.05, M.metal), 0, 0, 0, TOP - 0.01));
      return g;
    },
  },
  // C: a hex plate with chevrons. One chevron per tier to three, crossed swords from Gold, a set star and wings at Crimson.
  hex: {
    span: 3.6, cy: 0.04,
    build(n, M) {
      const g = new THREE.Group();
      if (n === 5) g.add(wings(M, { n: 5, ax: 0.9, ay: 0.32, len: 1.0, from: 28, to: -40, z: -0.5 }));
      g.add(framed(hex.bind(null), M, { rimIn: 0.85 }));
      const k = Math.min(n, 3);
      const y0 = n >= 4 ? -0.36 : -0.06 - (k - 1) * 0.12;
      for (let i = 0; i < k; i++) g.add(place(ext(chevron(0.42, 0.16, 0.14), M.metal, { depth: 0.05, bevel: 0.035 }), 0, y0 + i * 0.24, 0, TOP - 0.07));
      if (n >= 4) g.add(banner(M, { y: -1.08, R: 2.2, h: 0.28, span: 27 }));
      if (n >= 4) g.add(place(ext(star(5, 0.24, 0.1), M.trim, { depth: 0.04, bevel: 0.035 }), 0, 0.44, 0, TOP - 0.06));
      if (n === 5) g.add(place(gem(0.085, M.gem, { seg: 10 }), 0, 0.44, 0, TOP + 0.04));
      return g;
    },
  },
  // D: a brilliant gem held by claws in a lozenge frame. The gem grows each tier, side spikes from Silver, top and bottom from Jade,
  // blade wings from Gold, a long ray star behind at Crimson.
  gemcrest: {
    span: 3.7, cy: 0,
    build(n, M) {
      const g = new THREE.Group();
      if (n === 5) g.add(ext(star(8, 1.75, 0.5, 90), M.metal, { depth: 0.04, bevel: 0.03, z: -0.5 }));
      if (n >= 4) for (const side of [1, -1]) for (let i = 0; i < (n === 5 ? 4 : 3); i++) {
        const th = side > 0 ? 28 - i * 24 : 152 + i * 24;
        g.add(place(ext(almond(1.05 - i * 0.15, 0.13, 0.3), M.trim, { depth: 0.035, bevel: 0.035, seg: 5 }), side * 0.5, 0.04 - i * 0.05, th, -0.32 + i * 0.015));
      }
      if (n >= 3) {
        g.add(place(ext(rhombus(0.17, 0.5), M.trim, { depth: 0.05, bevel: 0.04 }), 0, 1.22, 0, -0.1));
        g.add(place(ext(rhombus(0.15, 0.42), M.trim, { depth: 0.05, bevel: 0.04 }), 0, -1.18, 0, -0.1));
      }
      if (n >= 2) for (const side of [1, -1]) {
        g.add(place(ext(rhombus(0.44, 0.14), M.trim, { depth: 0.05, bevel: 0.04 }), side * 0.8, 0, 0, -0.08));
        if (n >= 3) g.add(place(setGem(0.065, M), side * 0.92, 0, 0, 0.1));
      }
      g.add(framed((k) => rhombus(0.82 * k, 1.08 * k), M, { rimIn: 0.8 }));
      const r = 0.34 + n * 0.03;
      g.add(place(gem(r, M.gem, { seg: 16, sy: 1.32, spin: 0 }), 0, 0, 0, TOP + 0.02));
      for (const [x, y, a] of [[0, r * 1.32, -90], [0, -r * 1.32, 90], [r, 0, 180], [-r, 0, 0]]) g.add(place(ext(almond(0.14, 0.05, 0.5), M.trim, { depth: 0.03, bevel: 0.03, seg: 4 }), x, y, a, TOP + 0.1));
      return g;
    },
  },
  // E: a winged sword. A boss at the guard; wings grow each tier, the boss takes a gem from Jade, a second row from Gold, a sunburst
  // behind at Crimson.
  wings: {
    span: 3.6, cy: 0.12,
    build(n, M) {
      const g = new THREE.Group();
      const gy = -0.32;
      if (n === 5) g.add(place(ext(star(12, 1.55, 0.42, 90), M.trim, { depth: 0.035, bevel: 0.035 }), 0, gy + 0.25, 0, -0.55));
      g.add(wings(M, { n: [0, 2, 3, 4, 5, 6][n], ax: 0.2, ay: gy + 0.1, len: 0.8 + n * 0.13, from: 58, to: 4, z: -0.12, w: 0.26, drop: 0.035 }));
      if (n >= 4) g.add(wings(M, { n: n === 5 ? 5 : 4, ax: 0.18, ay: gy + 0.22, len: 0.7 + n * 0.1, from: 76, to: 30, z: -0.24, w: 0.2, mat: M.metal, drop: 0.03 }));
      const s = sword(M, { L: 1.75, bw: 0.165, pommelGem: false, grip: 0.46 });
      s.position.set(0, gy, 0);
      g.add(s);
      g.add(place(ext(circle(0.25), M.metal, { depth: 0.08, bevel: 0.045 }), 0, gy - 0.02, 0, 0.1));
      g.add(place(ext(circle(0.17), M.field, { depth: 0.02, bevel: 0.01 }), 0, gy - 0.02, 0, 0.24));
      g.add(place(n >= 3 ? setGem(0.13, M) : dome(0.11, 0.07, M.trim), 0, gy - 0.02, 0, 0.3));
      return g;
    },
  },
};

// ---------- render ----------
// Higher tiers grow outward: the camera widens with them, but less than the ornaments do, so the core grows a little too.
function frameCam(look, n) {
  const d = (look.span * [0.74, 0.8, 0.87, 0.94, 1][n - 1]) / 2 / Math.tan(rad(cam.fov / 2)) / 0.9;
  cam.position.set(0, look.cy + d * 0.04, d);
  cam.lookAt(0, look.cy, 0);
}
function dispose(o) {
  o.traverse((x) => x.geometry?.dispose());
}

window.shot = (name, n, px = 512) => {
  const t = TIERS[n - 1];
  const look = LOOKS[name];
  const M = mats(t, name === 'reticle' ? BUMP.rings : BUMP.rays);
  const group = look.build(n, M);
  group.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(group);
  frameCam(look, n);
  gl.render(scene, cam);
  // Where the biggest gem sits on screen, for its glint.
  let glint = null;
  group.traverse((o) => {
    const r = o.userData.glint;
    if (!r || (glint && glint.r >= r)) return;
    const p = new THREE.Vector3(-0.38 * r, 0.42 * r, 0.45 * r).applyMatrix4(o.matrixWorld).project(cam);
    const q = new THREE.Vector3(0.6 * r, 0.42 * r, 0.45 * r).applyMatrix4(o.matrixWorld).project(cam);
    glint = { r, x: (p.x + 1) / 2, y: (1 - p.y) / 2, size: Math.abs(q.x - p.x) / 2 };
  });
  scene.remove(group);
  dispose(group);
  const out = document.createElement('canvas');
  out.width = out.height = px;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  const sil = document.createElement('canvas');
  sil.width = sil.height = px;
  const sc = sil.getContext('2d');
  sc.drawImage(gl.domElement, 0, 0, px, px);
  sc.globalCompositeOperation = 'source-in';
  sc.fillStyle = '#050505';
  sc.fillRect(0, 0, px, px);
  if (t.glow) {
    ctx.save();
    ctx.filter = `blur(${px * 0.04}px)`;
    ctx.drawImage(sil, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = t.glow;
    ctx.fillRect(0, 0, px, px);
    ctx.restore();
  }
  ctx.save();
  ctx.filter = `blur(${px * 0.014}px)`;
  ctx.globalAlpha = 0.8;
  ctx.drawImage(sil, 0, px * 0.02);
  ctx.restore();
  const o = Math.max(1, px * 0.004);
  for (let a = 0; a < 16; a++) ctx.drawImage(sil, Math.cos((a / 16) * Math.PI * 2) * o, Math.sin((a / 16) * Math.PI * 2) * o);
  ctx.drawImage(gl.domElement, 0, 0, px, px);
  if (glint && n >= 2) {
    // A four-point glint on the gem: a soft core and two thin tapered beams.
    const gx = glint.x * px, gy = glint.y * px, L = Math.max(px * 0.03, glint.size * px * 1.25);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const core = ctx.createRadialGradient(gx, gy, 0, gx, gy, L * 0.45);
    core.addColorStop(0, 'rgba(255,255,255,0.95)');
    core.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    core.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(gx, gy, L * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (const [dx, dy, l] of [[1, 0, L], [0, 1, L * 0.8]]) {
      const w = L * 0.045;
      ctx.beginPath();
      ctx.moveTo(gx - dx * l, gy - dy * l);
      ctx.lineTo(gx + dy * w, gy + dx * w);
      ctx.lineTo(gx + dx * l, gy + dy * l);
      ctx.lineTo(gx - dy * w, gy - dx * w);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  return out;
};
window.png = (name, n, px) => window.shot(name, n, px).toDataURL('image/png');

window.sheet = (name, title) => {
  const cell = 360;
  const c = document.createElement('canvas');
  c.width = cell * 5;
  c.height = cell + 110;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0b0b0b';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#e3b23c';
  ctx.font = 'italic 800 34px Tourney, sans-serif';
  ctx.fillText(title, 28, 52);
  for (let i = 0; i < 5; i++) {
    ctx.drawImage(window.shot(name, i + 1, 340), i * cell + 10, 66);
    ctx.fillStyle = '#e8e2d4';
    ctx.font = '600 22px Sora, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(TIERS[i].name, i * cell + cell / 2, cell + 90);
    ctx.textAlign = 'left';
  }
  return c.toDataURL('image/png');
};
window.ready = true;
