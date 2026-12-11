(async () => {
  // The Parcades emblem, toned down: gunmetal and black, gold only as a thin line; the Sniper's poster stance (the game's drawing).
  const { THREE, place, LOOKS } = window.B;
  const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  const P = await load('poster-full.png');
  const HD = await load('head-cold.png');
  await document.fonts.load('italic 800 80px Tourney');
  await document.fonts.load('600 40px Sora');
  const T = 1000, PH = [1050, 1230], PR = 420;
  const RR = 0.8;
  // a gunmetal ring with one thin gold line inside it
  LOOKS.ringG = { span: 2.6, cy: 0, build(n, M) {
    const g = new THREE.Group();
    const gun = new THREE.MeshPhysicalMaterial({ color: '#2b2d31', metalness: 1, roughness: 0.38, clearcoat: 0.3, envMapIntensity: 0.9 });
    g.add(place(new THREE.Mesh(new THREE.TorusGeometry(RR, 0.075, 40, 200), gun), 0, 0, 0, 0.06));
    g.add(place(new THREE.Mesh(new THREE.TorusGeometry(RR - 0.115, 0.012, 16, 200), M.trim), 0, 0, 0, 0.06));
    return g;
  } };
  const ppu = T / (2.6 * 0.94 / 0.9);
  const canvas = () => { const c = document.createElement('canvas'); c.width = c.height = T; return [c, c.getContext('2d')]; };
  const sil = (src, col) => { const [c, g] = canvas(); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, T, T); return c; };
  const outline = (src, w, col, dx = 0, dy = 0) => {
    const [c, g] = canvas(); const s = sil(src, col);
    for (let i = 0; i < 40; i++) g.drawImage(s, Math.cos((i / 40) * 6.283) * w + dx, Math.sin((i / 40) * 6.283) * w + dy);
    g.drawImage(src, 0, 0); return c;
  };
  const placeHim = (img, hc, hr, H, r) => { const [c, g] = canvas(); const s = r / hr; g.translate(H[0], H[1]); g.scale(s, s); g.drawImage(img, -hc[0], -hc[1]); return c; };
  // his edge: ink, with (optionally) a thin dull-gold line of light along the top right only
  const edge = (c, rim) => {
    let e = outline(c, 5, '#070707');
    if (rim) {
      const [r, rg] = canvas();
      rg.drawImage(sil(e, '#a8843f'), 3, -3);
      rg.globalCompositeOperation = 'destination-out'; rg.drawImage(sil(e, '#000'), 0, 0);
      const [o, og] = canvas(); og.drawImage(r, 0, 0); og.drawImage(e, 0, 0); e = o;
    }
    return e;
  };
  const word = (g, y, size, fill, spacing) => {
    g.font = `italic 800 ${size}px Tourney, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.letterSpacing = `${spacing}px`; g.fillStyle = fill; g.fillText('PARCADES', T / 2 + spacing / 2, y); g.letterSpacing = '0px';
  };
  const field = (g, C, r, warm) => {
    g.save(); g.beginPath(); g.arc(C[0], C[1], r, 0, 6.283); g.clip();
    const gr = g.createRadialGradient(C[0], C[1] - r * 0.3, 10, C[0], C[1], r);
    gr.addColorStop(0, warm ? '#2a2620' : '#232427'); gr.addColorStop(1, '#0e0e0f');
    g.fillStyle = gr; g.fillRect(0, 0, T, T); g.restore();
  };

  // A: Gunmetal. A gunmetal ring with a thin gold line, him in ink with a thin line of light, the name in cream.
  // B: Flat. No 3D at all: a flat black disc, one gold hairline, him in ink, the name in muted gold with a rule.
  // C: Spine. Tale of the Tape: him over a black disc, a thin gold rule each side of the name.
  function make(kind, withName) {
    const [c, g] = canvas();
    g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, T, T);
    const C = [T / 2, withName ? 420 : 500];
    const rIn = (RR - 0.09) * ppu;
    if (kind === 'A') {
      field(g, C, rIn, true);
      g.drawImage(window.shot('ringG', 4, T), 0, C[1] - T / 2);
    } else {
      field(g, C, rIn + 20, false);
      g.beginPath(); g.arc(C[0], C[1], rIn + 4, 0, 6.283); g.lineWidth = 3; g.strokeStyle = '#a8843f'; g.stroke();
      if (kind === 'C') { g.beginPath(); g.arc(C[0], C[1], rIn + 20, 0, 6.283); g.lineWidth = 1.5; g.strokeStyle = 'rgba(168,132,63,0.5)'; g.stroke(); }
    }
    const him = placeHim(P, PH, PR, [C[0] - 100, C[1] - 160], 140);
    g.drawImage(edge(him, kind !== 'B'), 0, 0);
    if (withName) {
      if (kind === 'A') word(g, 850, 96, '#e8e2d4', 10);
      if (kind === 'B') { word(g, 840, 96, '#b8964a', 10); g.fillStyle = '#b8964a'; g.fillRect(T / 2 - 150, 912, 300, 3); }
      if (kind === 'C') {
        word(g, 850, 90, '#e8e2d4', 12);
        g.fillStyle = '#a8843f'; g.fillRect(70, 848, 120, 3); g.fillRect(T - 190, 848, 120, 3);
      }
    }
    return c;
  }
  function small(kind) {
    const [c, g] = canvas();
    const C = [T / 2, T / 2], rIn = (RR - 0.09) * ppu;
    field(g, C, rIn + 20, kind === 'A');
    if (kind === 'A') g.drawImage(window.shot('ringG', 4, T), 0, 0);
    else { g.beginPath(); g.arc(C[0], C[1], rIn + 4, 0, 6.283); g.lineWidth = 12; g.strokeStyle = '#a8843f'; g.stroke(); }
    g.save(); g.beginPath(); g.arc(C[0], C[1], rIn - 2, 0, 6.283); g.clip();
    g.drawImage(edge(placeHim(HD, [810, 750], 540, [C[0] + 4, C[1] + 20], rIn * 0.95), false), 0, 0);
    g.restore();
    return c;
  }
  // D: Silhouette. Him in solid ink against a dim warm light; only his gold (scope ring, rifle scope) keeps its colour.
  const keepGold = (c) => {
    const [o, og] = canvas(); og.drawImage(c, 0, 0);
    const d = og.getImageData(0, 0, T, T), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const r = p[i], gg = p[i + 1], b = p[i + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      const goldish = r > 150 && gg > 100 && b < 110 && mx - mn > 90 && r >= gg;
      if (!goldish) { p[i] = 10; p[i + 1] = 10; p[i + 2] = 11; }
    }
    og.putImageData(d, 0, 0); return o;
  };
  function makeD(withName, smallCut) {
    const [c, g] = canvas();
    g.fillStyle = '#0b0b0b'; g.fillRect(0, 0, T, T);
    const C = [T / 2, withName ? 420 : 500], rIn = (RR - 0.09) * ppu;
    g.save(); g.beginPath(); g.arc(C[0], C[1], rIn + 20, 0, 6.283); g.clip();
    const gr = g.createRadialGradient(C[0] + 40, C[1] - 30, 10, C[0], C[1], rIn + 20);
    gr.addColorStop(0, '#8a6a34'); gr.addColorStop(0.45, '#4a3a20'); gr.addColorStop(1, '#141210');
    g.fillStyle = gr; g.fillRect(0, 0, T, T); g.restore();
    g.beginPath(); g.arc(C[0], C[1], rIn + 20, 0, 6.283); g.lineWidth = smallCut ? 12 : 3; g.strokeStyle = '#a8843f'; g.stroke();
    if (smallCut) {
      g.save(); g.beginPath(); g.arc(C[0], C[1], rIn + 14, 0, 6.283); g.clip();
      g.drawImage(keepGold(placeHim(HD, [810, 750], 540, [C[0] + 4, C[1] + 30], rIn * 0.98)), 0, 0); g.restore();
    } else g.drawImage(keepGold(placeHim(P, PH, PR, [C[0] - 100, C[1] - 160], 140)), 0, 0);
    if (withName) { word(g, 850, 96, '#e8e2d4', 10); }
    return c;
  }
  const out = {};
  for (const k of ['A', 'B', 'C']) { out[`${k}name`] = make(k, true); out[`${k}icon`] = make(k, false); out[`${k}small`] = small(k); }
  out.Dname = makeD(true); out.Dicon = makeD(false); out.Dsmall = makeD(false, true);
  const sh = document.createElement('canvas'); sh.width = 2800; sh.height = 1000;
  const sg = sh.getContext('2d'); sg.fillStyle = '#0b0b0b'; sg.fillRect(0, 0, sh.width, sh.height);
  sg.font = '600 26px Sora, sans-serif'; sg.fillStyle = '#e8e2d4';
  ['A · Gunmetal', 'B · Flat', 'C · Spine', 'D · Silhouette'].forEach((n, i) => {
    const x = i * 700;
    sg.drawImage(out[`${'ABCD'[i]}name`], x + 20, 20, 660, 660);
    sg.drawImage(out[`${'ABCD'[i]}icon`], x + 40, 720, 200, 200);
    for (const [s, dx] of [[96, 280], [48, 400], [32, 470], [16, 520]]) sg.drawImage(out[`${'ABCD'[i]}small`], x + dx, 820 - s / 2, s, s);
    sg.fillText(n, x + 40, 965);
  });
  const res = { sheet: sh.toDataURL('image/png') };
  for (const k of Object.keys(out)) res[k] = out[k].toDataURL('image/png');
  return JSON.stringify(res);
})()
