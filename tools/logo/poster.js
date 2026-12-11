(async () => {
  // The Sniper's poster stance (poster.js), drawn crisp and big by the game's own code.
  const { SNIPER } = await import('./sim.js');
  const { setSpriteScale } = await import('./heroes.js');
  const S = await import('./sniper.js');
  const { drawPoster } = await import('./poster.js');
  setSpriteScale(30);
  S.SNIPER_C.maxK = 30;
  const c = document.createElement('canvas');
  c.width = 2600; c.height = 2400;
  const g = c.getContext('2d');
  drawPoster(g, { hero: SNIPER, color: '#ffc94d', x: 1000, y: 2300, scale: 30 });
  return c.toDataURL('image/png');
})()
