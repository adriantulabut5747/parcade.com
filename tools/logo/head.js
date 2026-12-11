(async () => {
  // The Sniper's head alone, drawn by the game's own code (sniper.js SNIPER_C.head), outlined like the game does, big.
  const S = await import('./sniper.js');
  const out = {};
  for (const face of ['calm', 'cold', 'focus']) {
    const k = 40, W = 1500;
    const c = document.createElement('canvas');
    c.width = c.height = W;
    const g = c.getContext('2d');
    g.translate(W / 2 + 60, W / 2);
    g.scale(k, k);
    S.SNIPER_C.head(g, face, false, 0);
    // the game's ink outline: the silhouette stamped round itself
    const sil = document.createElement('canvas');
    sil.width = sil.height = W;
    const s = sil.getContext('2d');
    s.drawImage(c, 0, 0);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = '#0b0b0b';
    s.fillRect(0, 0, W, W);
    const o = document.createElement('canvas');
    o.width = o.height = W;
    const x = o.getContext('2d');
    const w = 0.85 * k;
    for (let i = 0; i < 24; i++) x.drawImage(sil, Math.cos((i / 24) * Math.PI * 2) * w, Math.sin((i / 24) * Math.PI * 2) * w);
    x.drawImage(c, 0, 0);
    out[face] = o.toDataURL('image/png');
  }
  return JSON.stringify(out);
})()
