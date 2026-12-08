// Area 5, Larchfall's village board, up close (Nov 21, later, Adrian: J at the board opens it; a wooden board, lots of news and
// decoration, textured, real; stickers, ads, anything the village has). Plain DOM over the frozen road (campaign.js phase `board`);
// J, K, Enter, Esc or the button closes it and the road goes on. Styles in style.css (`.nb-`). Every notice, name and word on it is
// mine, unseen by Adrian.

// Tally marks in fives, the fifth struck through (style.css draws the stroke).
const tally = (n) => (n ? '<span class="nb-t5">||||</span>'.repeat(Math.floor(n / 5)) + (n % 5 ? `<span class="nb-t">${'|'.repeat(n % 5)}</span>` : '') : '—');
const NOTES = [
  // [class, left %, top %, width %, rotation deg, html]
  ['nb-seal-note', 2.5, 6, 18, -2, `<h3>Ken’s Peace</h3><p>Inside the gate no blade is drawn and no shot is fired.</p><p>Quarrels go to the Long Hall.</p><p class="nb-sign">— by order of the Rise</p><i class="nb-wax nb-wax-red"><svg viewBox="0 0 40 40"><path d="M20 30c-3 0-5-3-5-7 0-3 2-5 5-5s5 2 5 5c0 4-2 7-5 7zM15 19c-2-3-3-6-2-10M13 13l-4-2M14 9l-2-4M25 19c2-3 3-6 2-10M27 13l4-2M26 9l2-4" /></svg></i>`],
  ['nb-bounty', 22, 4, 17, 2, `<b>Bounty</b><h3>Wolf</h3><svg class="nb-wolf" viewBox="0 0 60 44"><path d="M6 40 12 8l10 12h16l10-12 6 32-12-6-8 8-8-8z"/><circle cx="23" cy="26" r="2"/><circle cx="37" cy="26" r="2"/></svg><p>Grey. Torn left ear. Took two goats from the pen.</p><p class="nb-price">12 silver for the pelt</p><p class="nb-sign">See Hessa, the knoll</p>`],
  ['nb-print', 41.5, 6, 18, -1.5, `<div class="nb-cut"><svg viewBox="0 0 40 30"><path d="M8 26V10h16v16M24 13h4c3 0 3 8 0 8h-4M8 10c1-5 5-4 7-2 2-3 7-3 9 2"/></svg></div><h3>The Long Hall</h3><p>The band plays from first light.</p><p>Ale, cider, broth, bread.</p><p class="nb-small">Rifles stay off the tables.</p>`],
  ['nb-ad nb-leather', 61, 4, 18, 2, `<h3>Leather</h3><div class="nb-row"><svg viewBox="0 0 34 36"><path d="M9 2 2 7 0 27h4l2-15-1 23h24l-1-23 2 15h4L32 7 25 2l-8 6z"/></svg><p>Buckskin jackets, caps, belts and boots, cut to fit you.</p></div><p class="nb-small">Hides bought. The tanner’s, up on the bench — look for the jacket.</p>`],
  ['nb-kid', 80.5, 7, 16.5, -3, `<p>BRIDGE DARE</p><p>Cross it while it swings and you get my good stick.</p><p>— PIP</p><svg viewBox="0 0 80 30"><path d="M2 8c20 14 56 14 76 0M2 8v16M78 8v16M14 14v10M26 17v8M40 18v7M54 17v8M66 14v10"/></svg>`],
  ['nb-note', 41.5, 37, 18, 1.5, `<h4>Notice</h4><p>Three of our boys came home hurt from the old stair at dawn. They will mend.</p><p>Keep your children off the cliffs.</p>`],
  ['nb-map', 21.5, 49, 18, -1, `<h4>The valley</h4><svg viewBox="0 0 120 80"><path class="nb-river" d="M0 62c18-6 30 4 46-2s22-18 40-14 22 10 34 4"/><path class="nb-path" d="M8 20c14 6 22 14 30 22s24 2 34-6 22-10 34-4"/><path class="nb-hills" d="M70 30l8-12 8 12M88 26l10-16 10 16"/><circle cx="38" cy="42" r="3"/><circle cx="96" cy="24" r="2.4"/><path class="nb-x" d="M108 54l6 6M114 54l-6 6"/></svg><p class="nb-legend"><span>Larchfall</span><span>The Rise</span><span>The range ✕</span></p>`],
  ['nb-note nb-torn', 2.5, 38, 18, 2, `<h4>Gate watch</h4><table><tr><td>Dawn</td><td>Old Bram, with his glass</td></tr><tr><td>Noon</td><td>The bunkhouse</td></tr><tr><td>Dusk</td><td>The bunkhouse</td></tr><tr><td>Night</td><td>Ken’s boys</td></tr></table>`],
  ['nb-tally', 2.5, 66, 18, -2, `<h4>The season’s tally</h4><table>${[['Stag', 14], ['Boar', 2], ['Hare', 23], ['Grouse', 18], ['Wolf', 0]].map(([k, n]) => `<tr><td>${k}</td><td>${tally(n)}</td></tr>`).join('')}</table>`],
  ['nb-ad nb-bread', 41.5, 64, 17, 2.5, `<div class="nb-cut"><svg viewBox="0 0 40 24"><path d="M3 20C3 9 11 4 20 4s17 5 17 16zM12 9l2 6M20 7v7M28 9l-2 6"/></svg></div><h3>Bakehouse</h3><p>Rye at dawn. Honey cakes on market day.</p><p class="nb-small">Bring your own cloth.</p>`],
  ['nb-note nb-blue', 61, 63, 17, -2, `<h4>Mill</h4><p>Grinding on the second and fifth day. Sacks in before the sluice opens.</p><p class="nb-small">Do not fish above the wheel. — Orm</p>`],
  ['nb-note nb-lost', 61, 40, 17, 1.5, `<h4>Lost</h4><p>One brown goat. White socks. Answers to nothing.</p><p class="nb-small">Last seen by the rope bridge.</p>`],
  ['nb-note', 80.5, 43, 16, -1.5, `<h4>Smith</h4><p>Traps mended, axes ground, hinges, nails.</p><p class="nb-small">Leave it on the anvil with your mark.</p>`],
  ['nb-note nb-yellow', 80.5, 64, 16, 1, `<h4>Market</h4><p>Traders up from the valley floor every seventh day. Salt, iron, cloth, news.</p><p class="nb-small">The King’s toll at the falls is doubled.</p>`],
  ['nb-note', 80.5, 83, 15, 2.5, `<h4>The range</h4><p>Closed while Ken trains. Stay behind the rail.</p>`],
  // Nov 30 (mine, his to change): Ken's word to the gate.
  ['nb-scrap', 23, 84, 13, 4, `<p>The stranger with the rifle: let him through. He’s mine.</p><p class="nb-sign">— K.</p>`],
];
// Things pinned or stuck about the board: [class, left %, top %, rotation].
const BITS = [
  ['nb-sprig', 17.5, 2, -18],
  ['nb-feather', 93.5, 20, 24],
  ['nb-wax nb-wax-gold nb-loose', 59, 34, 0],
  ['nb-wax nb-wax-blue nb-loose', 18.5, 63, 0],
  ['nb-tag', 76, 82, -10],
];
const ICONS = {
  'nb-sprig': '<svg viewBox="0 0 40 70"><path class="nb-twig" d="M20 70V6"/><g class="nb-needles"><path d="M20 10l-8-4M20 10l8-4M20 18l-10-3M20 18l10-3M20 26l-11-2M20 26l11-2M20 34l-11-1M20 34l11-1M20 42l-10 0M20 42l10 0M20 50l-8 1M20 50l8 1"/></g><circle cx="20" cy="58" r="3.4"/></svg>',
  'nb-feather': '<svg viewBox="0 0 20 80"><path class="nb-vane" d="M10 4c8 10 8 40 0 66C2 44 2 14 10 4z"/><path class="nb-quill" d="M10 4v74"/><path class="nb-barbs" d="M10 16l-5 4M10 24l5 4M10 32l-6 4M10 40l6 4M10 48l-5 4"/></svg>',
  'nb-tag': '<svg viewBox="0 0 30 46"><path d="M15 2v8M4 12h22v30H4z"/><circle cx="15" cy="16" r="2"/></svg><span>Paid</span>',
};
let root = null;
let done = null;
function build() {
  root = document.createElement('div');
  root.id = 'noticeboard';
  root.hidden = true;
  root.innerHTML = `<div class="nb-board" role="dialog" aria-label="The village board"><div class="nb-hood"></div><div class="nb-face"><div class="nb-title">Larchfall</div>${NOTES.map(([c, x, y, w, r, html]) => `<div class="nb-paper ${c}" style="left:${x}%;top:${y}%;width:${w}%;--r:${r}deg"><i class="nb-pin"></i>${html}</div>`).join('')}${BITS.map(([c, x, y, r]) => `<div class="nb-bit ${c}" style="left:${x}%;top:${y}%;--r:${r}deg">${ICONS[c.split(' ')[0]] ?? ''}</div>`).join('')}<i class="nb-nail" style="left:1.2%;top:2%"></i><i class="nb-nail" style="right:1.2%;top:2%"></i><i class="nb-nail" style="left:1.2%;bottom:2%"></i><i class="nb-nail" style="right:1.2%;bottom:2%"></i></div><button class="nb-close" type="button">Done <kbd>J</kbd></button></div>`;
  document.body.append(root);
  root.querySelector('.nb-close').addEventListener('click', close);
  root.addEventListener('pointerdown', (e) => {
    if (e.target === root) close();
  });
}
function onKey(e) {
  if (root.hidden) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.type === 'keydown' && !e.repeat && ['KeyJ', 'KeyX', 'KeyK', 'KeyC', 'Enter', 'Escape', 'Space'].includes(e.code)) close();
}
function close() {
  if (!root || root.hidden) return;
  root.hidden = true;
  removeEventListener('keydown', onKey, true);
  const f = done;
  done = null;
  f?.();
}
export function openNoticeBoard(onClose) {
  if (!root) build();
  done = onClose;
  root.hidden = false;
  root.classList.remove('nb-in');
  void root.offsetWidth;
  root.classList.add('nb-in');
  addEventListener('keydown', onKey, true);
}
