# Bakes the Sniper's clothes, each alone as an object, into site/clothes/<slot><index>.webp: python tools/clothes/bake.py [outDir]
# Shapes and colours are sniper.js's own (`watchCap`, `faceCloth`, `drawTorso`, `harness`, `paintBack`, `shoe`, `backpack`, kit 'ghost'):
# change one there, change it here. rifle.png is sniper.js `heldRifle` on a clear canvas (scale 22), only lit here.
import os
import sys
from relief import *

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../../site/clothes')
os.makedirs(OUT, exist_ok=True)


def span(m):
    """Across a shape, row by row: -1 at its left edge, 1 at its right."""
    any_ = m.any(1)
    l = np.where(any_, m.argmax(1), 0); r = np.where(any_, N - 1 - m[:, ::-1].argmax(1), 1)
    l, r = blur(l.astype(np.float32), 4), blur(r.astype(np.float32), 4)
    return np.clip((xx * S - (l + r)[:, None] / 2) / np.maximum((r - l)[:, None] / 2, 1), -1, 1)


def knit(u, v, n, rows, a=0.22):
    """Stocking stitch: columns of little Vs, n across half the round, rows per unit down."""
    c = np.arcsin(np.clip(u, -0.999, 0.999)) / (np.pi / 2) * n
    f = np.abs(c - np.round(c)) * 2
    return a * ((1 - f ** 2) * 0.9 + 0.5 * np.sin((v * rows + f * 0.9) * 2 * np.pi) * (1 - f * 0.4))


def cap():
    k, rx, ry = 4.25, 12.6, 12
    g = lambda x, y: (71 + x * rx * k, 99 + y * ry * k)
    dome = mask('M-1.07 -.12 C-1.12 -1.02 -.42 -1.3 .2 -1.24 C.85 -1.15 1.1 -.7 1.05 -.3 Q0 -.5 -1.07 -.12 Z', g)
    cuff = mask('M-1.1 -.24 Q0 -.68 1.09 -.46 Q1.16 -.26 1.07 -.06 Q0 -.24 -1.08 .16 Q-1.16 -.04 -1.1 -.24 Z', g)
    ic = Icon()
    # Empty: the far side of the cuff and the lining, seen under the near edge.
    inside = mask('M-1.1 -.1 C-1.02 .62 .98 .4 1.08 -.28 Z', g)
    ic.part(inside, '#121215', r=7, puff=0.6, h=0.5 * np.abs(np.cos(xx * 0.27 * np.pi)), sheen=0.04, ink=1.3)
    h = knit(span(dome), yy, 15, 0.52) * np.clip((yy - 34) / 10, 0.35, 1)
    # The crown's gathers, and the knit sagging over the cuff.
    for x, b in ((-.62, -.5), (-.22, -.12), (.2, .24), (.6, .62)):
        h = h + fold(f'M{.12 + x * .12} -1.2 Q{x * .8} -1.0 {b * 1.25} -.62', 2.2, -0.9, g)
    h = h + fold('M-1 -.42 Q-.2 -.78 .9 -.6', 3.2, 0.9, g) + fold('M-.8 -.62 Q-.4 -.8 -.05 -.78', 2, -0.6, g) + noise(5, 1) * 0.35
    ic.part(dome, '#1a1a1e', r=30, puff=1.1, h=h, sheen=0.16, spec=0.07, gloss=7)
    mid = np.interp(xx, *np.array(sorted([p for p in flat('M-1.1 -.05 Q0 -.46 1.1 -.26', g)[0]])).T)
    u = (xx - 71) / (1.12 * rx * k)
    c = np.arcsin(np.clip(u, -0.999, 0.999)) / (np.pi / 2) * 11
    rib = np.abs(np.cos(c * np.pi)) ** 0.7 * 0.95 + 0.12 * np.sin(((yy - mid) * 0.62 + np.abs(c - np.round(c))) * 2 * np.pi)
    ic.part(cuff, '#131316', r=11, puff=1.15, h=rib + noise(4, 2) * 0.25, sheen=0.17, spec=0.06, gloss=7, shadow=0.8)
    ic.save(OUT + '/cap0.webp')


def cloth():
    k, rx, ry = 3.65, 12.6, 12
    g = lambda x, y: (83 + x * rx * k, 42 + y * ry * k)
    ic = Icon()
    ink = dict(sheen=0.13, spec=0.05, gloss=8)
    # The band round the back of the head, its inside showing.
    ic.part(mask('M-1.02 .3 C-.7 -.24 .72 -.3 1.04 .34 Q1.1 .5 1.04 .72 L0 .9 L-.98 .62 Z', g), '#101013', r=5, puff=0.5,
            h=fold('M-.9 .2 Q0 -.06 .9 .46', 1.5, 0.6, g) + weave(), sheen=0.05)
    # The ribbon's tail (sniper.js `tailUnder`), then the two short ends, from the knot.
    ic.part(mask('M-1.02 .3 C-1.32 .42 -1.42 .78 -1.28 1.12 C-1.2 1.36 -1.3 1.56 -1.52 1.78 L-1.24 1.86 L-1.12 1.74 C-.96 1.5 -.94 1.3 -1.0 1.08 C-1.1 .8 -1.02 .62 -.86 .5 Z', g), '#17181c', r=6, puff=0.9,
            h=fold('M-1.0 .4 C-1.24 .6 -1.26 .84 -1.14 1.1 C-1.06 1.34 -1.12 1.5 -1.3 1.8', 1.2, -0.7, g) + twill(0.03), **ink)
    ic.part(mask('M-.98 .34 C-1.3 .5 -1.5 .72 -1.6 1.02 L-1.44 1.02 L-1.36 1.16 C-1.22 .88 -1.06 .72 -.86 .52 Z', g), '#151519', r=5, puff=0.9,
            h=fold('M-1.0 .46 Q-1.3 .7 -1.46 1.04', 1, -0.6, g) + twill(0.03), **ink)
    face = mask('M-1.02 .28 Q.1 .72 1.04 .5 Q1.12 .56 1.07 .7 C.96 1.06 .56 1.42 .08 1.5 C-.46 1.44 -.98 .98 -1.02 .28 Z', g)
    h = noise(6, 5) * 0.5 + twill(0.035)
    # Folds pulled from the knot across the face, and the sag under the nose.
    for p, w, a in (('M-.96 .36 C-.5 .74 .2 .92 .94 .78', 2.4, 1.7), ('M-.96 .4 C-.6 .86 -.05 1.12 .7 1.04', 2.6, 1.7), ('M-.96 .46 C-.74 .9 -.4 1.2 .2 1.32', 2.4, 1.4),
                    ('M-.9 .42 C-.5 .86 .1 1.02 .84 .9', 1.4, -1.3), ('M-.94 .5 C-.7 .94 -.3 1.18 .46 1.18', 1.4, -1.2), ('M.2 .74 Q.5 .84 .9 .7', 1.5, 0.9)):
        h = h + fold(p, w, a, g)
    ic.part(face, '#1a1a1e', r=20, puff=0.9, h=h, shadow=0.8, **ink)
    ic.stitch('M-.97 .37 Q.1 .79 1.03 .67', '#4c4d55', 0.4, 1.7, g, 0.6)
    knot = mask('M-1.14 .3 C-1.12 .16 -.9 .14 -.82 .26 C-.76 .4 -.82 .56 -.96 .56 C-1.1 .56 -1.18 .44 -1.14 .3 Z', g)
    ic.part(knot, '#1a1a1e', r=6, puff=1.2, h=fold('M-1.08 .24 Q-.96 .36 -.86 .5', 1, -0.9, g) + fold('M-1.0 .2 Q-.88 .3 -.84 .42', 0.9, 0.5, g) + twill(0.03), **ink)
    ic.save(OUT + '/mask0.webp')


def jacket():
    ic = Icon()
    far, shirt, wrapc, web = '#262930', '#33363d', '#1c1d21', '#1f1e1b'
    cl = dict(sheen=0.09, spec=0.04, gloss=8)
    cotton = noise(5, 11) * 0.45 + weave(2.2, 0.045)
    # Sleeves, hanging, the black forearm wraps at the ends (paintBack: tube then wrap).
    for side in (-1, 1):
        g = lambda x, y, s=side: (72 + s * x, y)
        sl = mask('M34 26 C45 28 51 36 53 48 C57 66 60 82 61 98 C56 102 47 103 42 101 C41 84 37 66 30 52 Z', g)
        h = cotton + fold('M52 60 Q44 66 36 62', 2, 1.3, g) + fold('M54 68 Q46 74 39 70', 1.6, -1.1, g) + fold('M56 80 Q49 86 42 82', 2, 1.2, g) + fold('M50 44 Q42 52 34 50', 2.2, -1.2, g)
        ic.part(sl, shirt if side < 0 else '#2d3037', r=11, puff=1.1, h=h, **cl)
        cu = mask('M40 96 C47 99 56 98 62 95 L64 112 C57 116 47 117 41 114 Z', g)
        wr = sum(fold(f'M38 {y} Q52 {y + 4} 66 {y - 1}', 0.8, -0.9, g) for y in (100.5, 105, 109.5))
        ic.part(cu, wrapc, r=8, puff=1.1, h=wr + weave(3, 0.04), **cl)
    # Inside the neck, then the body (torsoPath's barrel), open collar over it.
    ic.part('M52 18 Q72 12 92 18 L90 52 L54 52 Z', '#131418', r=6, puff=0.5, h=fold('M54 23 Q72 18 90 23', 1.2, 0.5), sheen=0.03)
    body = mask('M50 22 C42 24 36 28 33 34 C37 60 35 92 34 122 Q72 130 110 122 C109 92 107 60 111 34 C108 28 102 24 94 22 L72 48 Z')
    h = cotton
    for p, w, a in (('M36 56 Q46 64 56 60', 2.4, -1.2), ('M108 52 Q100 60 90 58', 2.4, -1.2), ('M38 96 Q50 103 64 98', 2.6, 1.2), ('M36 104 Q50 110 62 106', 1.8, -1), ('M106 94 Q96 102 82 99', 2.6, 1.2), ('M108 104 Q94 110 84 106', 1.8, -1), ('M42 34 Q48 46 46 58', 2.4, 0.9)):
        h = h + fold(p, w, a)
    ic.part(body, shirt, r=15, puff=0.95, h=h, shadow=0.75, **cl)
    ic.part('M69 44 L76 44 L76.5 125.5 L68.5 125.5 Z', '#2b2e35', r=2, puff=0.5, h=weave(2.2, 0.04), ink=0.7, shadow=0.5, **cl)
    ic.stitch('M70 50 L69.8 124', '#5a5e68', 0.35, 1.8, None, 0.6).stitch('M36 117.5 Q72 125 108 117.5', '#5a5e68', 0.4, 2, None, 0.6)
    for s in (-1, 1):
        g = lambda x, y, s=s: (72 + s * x, y)
        ic.part(mask('M22 18 C16 14 10 16 8 20 L3 44 C9 46 14 50 17 54 C24 46 27 34 22 18 Z', g), '#3a3d45' if s < 0 else '#30333a', r=5, puff=0.8, h=cotton * 0.6, shadow=0.8, **cl)
        ic.stitch('M19.5 21 C23.5 34 22 43 16.6 50.6', '#62666f', 0.35, 1.7, g, 0.6)
        ic.part(mask('M9 74 L31 74 L31 97 Q20 100 9 97 Z', g), '#2a2d33', r=4, puff=0.7, h=cotton * 0.7 + fold('M20 80 L20 98', 1.6, 0.5, g), ink=1.1, **cl)
        ic.part(mask('M7.5 70 L32.5 70 L32.5 79 L20 84 L7.5 79 Z', g), '#202328', r=3.5, puff=0.8, h=cotton * 0.5, ink=1.1, shadow=0.8, **cl)
        ic.stitch('M9.6 78 L20 82 L30.4 78', '#50545d', 0.35, 1.7, g, 0.6)
        x = 72 + s * 20
        ic.part(((xx - x) ** 2 + (yy - 78) ** 2) < 2.6, '#4c5058', r=1.6, puff=1.2, ink=0.5, spec=0.3, gloss=30, shadow=0.6)
    # The harness's chest strap and its steel buckle (harness).
    tape = 0.16 * np.sin(yy * 3.4 * np.pi) + 0.05 * np.sin(xx * 5 * np.pi)
    for p in ('M51 20 C46 60 45 90 46 124', 'M93 20 C98 60 99 90 98 124'):
        ic.part(ribbon(p, 6.4) & body, web, r=2, puff=0.5, h=tape, ink=0.9, shadow=0.7, sheen=0.1)
    ic.part(ribbon('M35 62 Q72 66 109 62', 6.4) & body, web, r=2, puff=0.5, h=0.16 * np.sin(xx * 3.4 * np.pi), ink=0.9, shadow=0.7, sheen=0.1)
    ic.part(mask('M65 58 L79 58 Q81 58 81 60 L81 69 Q81 71 79 71 L65 71 Q63 71 63 69 L63 60 Q63 58 65 58 Z'), '#8d949b', r=2, puff=1, ink=1, spec=0.35, gloss=24, shadow=0.8)
    ic.part(mask('M68 61.6 L76 61.6 L76 67.4 L68 67.4 Z'), '#26272b', r=1.4, puff=0.8, ink=0.8, spec=0.1)
    ic.save(OUT + '/top0.webp')


def boot(ic, ox, oy, k, near_):
    g = lambda x, y: (ox + x * k, oy + y * k)
    LB, lb = 9.6, 5.2
    # shoe(): the fat toe cap, the brown sole; here with its shaft, empty.
    col = '#1d1b1a' if near_ else '#151413'
    lea = dict(spec=0.2, gloss=20, sheen=0.1, grain=0.04)
    ic.part(mask('M-3.1 -8.6 Q0 -9.8 3.1 -8.6 L3.1 -7.2 Q0 -6.4 -3.1 -7.2 Z', g), '#0e0d0d', r=2, puff=0.4, ink=1)
    ic.part(mask('M-3.3 -8 Q0 -6.8 3.3 -8 L3.5 -2.6 C5.6 -2.6 6.9 -1.8 6.9 .3 L6.9 2.9 L-3.1 2.9 Q-3.4 -2 -3.3 -8 Z', g), col, r=2.6 * k, puff=0.9,
            h=noise(3, 21) * 0.3 + fold('M2.6 -3.2 Q1.2 -1 2 1.6', 1.2, -1, g) + fold('M3.6 -2.4 Q2.4 -.4 3 1.8', 1.3, 0.8, g) + fold('M-3 -3.4 Q-.4 -2.4 2.2 -3.6', 1.2, -0.7, g) + fold('M-3 -1.2 Q-1 -.2 1 -1', 1.1, -0.5, g), shadow=0.8, **lea)
    ic.part(mask('M-3.3 2 L7 2 Q7.2 4 6.2 4.1 L-2.7 4.1 Q-3.4 4 -3.3 2 Z', g), '#4a3018', r=2, puff=0.8, ink=0.9, shadow=0.5, h=0.07 * np.sin(xx * 1.1 * np.pi), spec=0.05)
    ic.stitch('M-3 1.65 L6.5 1.65', '#7a5a34', 0.4, 1.7, g, 0.8)
    for i in range(4):
        y = -7 + i * 1.35
        ic.part(ribbon(f'M1.5 {y} L3.5 {y - .35}', 1.5, g), '#3a3734', r=0.8, puff=0.9, ink=0.35, shadow=0.6)


def trousers():
    ic = Icon()
    near_, farc, web = '#1f2024', '#1a1b1f', '#1f1e1b'
    cl = dict(sheen=0.09, spec=0.04, gloss=8)
    cotton = noise(5, 31) * 0.45 + twill(0.05)
    ic.part('M30 12 Q62 7 94 12 L93 24 L31 24 Z', '#0d0d0f', r=3, puff=0.4, ink=1, sheen=0.02)
    for s, col in ((1, farc), (-1, near_)):
        g = lambda x, y, s=s: (62 + s * x, y)
        leg = mask('M-1 20 L32 18 C35 44 36 84 35 124 Q24 128 11 125 C11 96 8 70 -1 50 Z', g)
        h = cotton
        for p, w, a in (('M1 44 Q12 48 26 40', 2.2, -1.5), ('M2 52 Q14 56 30 50', 2.4, 1.4), ('M8 64 Q18 69 33 63', 1.8, -1.1), ('M11 101 Q22 108 34 101', 2, 1.6), ('M12 108 Q24 115 35 107', 1.8, -1.4), ('M12 116 Q24 121 35 115', 2, 1.2), ('M24 26 Q20 60 23 100', 1.1, 0.45)):
            h = h + fold(p, w, a, g)
        ic.part(leg, col, r=13, puff=1.05, h=h, **cl)
        ic.stitch('M32.2 28 C33.4 50 33.8 90 32.8 121', '#4d5059', 0.35, 1.8, g, 0.55)
        # The webbing loop and the knee pad (legLoop, paintBack).
        ic.part(ribbon('M4 41 Q18 46 34 40', 5.4, g) & leg, '#26241f' if s < 0 else '#1b1a16', r=2, puff=0.5, ink=0.9, h=0.16 * np.sin(xx * 3.4 * np.pi), shadow=0.6, sheen=0.1)
        pad = mask('M12 70 Q22 66 32 70 Q36 82 32 95 Q22 99 13 95 Q8 82 12 70 Z', g)
        ic.part(pad, '#2e3036' if s < 0 else '#24262b', r=6, puff=1, ink=1.3, shadow=0.8, h=fold('M12 77.5 Q22 74.5 33 77.5', 0.9, -0.9, g) + fold('M12 88 Q22 91 33 88', 0.9, -0.9, g) + weave(2, 0.05), sheen=0.08, spec=0.1, gloss=12)
        ic.stitch('M14 72.5 Q22 69 30.4 72.5 Q33.4 82 30.4 93 Q22 96 14.6 93 Q10.6 82 14 72.5', '#565a63', 0.35, 1.7, g, 0.6)
    ic.part(ribbon('M62 22 L62 50', 2.2), '#222328', r=1.1, puff=0.6, ink=0, shadow=0.3)
    # Belt: black webbing, its gold buckle (drawTorso).
    ic.part('M29 15 Q62 11 95 15 L95.5 27 Q62 31 28.5 27 Z', web, r=3, puff=0.7, h=0.16 * np.sin(yy * 2.2 * np.pi), sheen=0.12, shadow=0.8)
    for x in (39, 84): ic.part(mask(f'M{x - 2.6} 12 L{x + 2.6} 12 L{x + 2.6} 30.5 L{x - 2.6} 30.5 Z'), near_, r=1.8, puff=0.7, ink=0.9, shadow=0.7, h=cotton * 0.4, **cl)
    ic.part('M55 11.5 L71 11.5 Q73 11.5 73 13.5 L73 29.5 Q73 31.5 71 31.5 L55 31.5 Q53 31.5 53 29.5 L53 13.5 Q53 11.5 55 11.5 Z', '#b98a34', r=2.4, puff=1, ink=1.1, spec=0.5, gloss=22, shadow=0.8)
    ic.part('M57.5 16 L68.5 16 L68.5 27 L57.5 27 Z', '#17150f', r=1.6, puff=0.5, ink=0.8)
    ic.part('M61 18.6 L71 18.6 L71 22 L61 22 Z', '#d0a044', r=1.4, puff=1, ink=0.6, spec=0.5, gloss=22)
    boot(ic, 112, 116, 3.6, False)
    boot(ic, 91, 120, 3.9, True)
    ic.save(OUT + '/bot0.webp')


def pack():
    ic = Icon()
    OD, OD_D, OD_L, WEB = '#3e4249', '#2f3238', '#575b63', '#141416'
    cv = dict(sheen=0.08, spec=0.05, gloss=8)
    canvas = noise(5, 41) * 0.4 + weave(2.0, 0.08)
    # The near side pouch, its flap and button.
    for s in (-1, 1):
        g = lambda x, y, s=s: (72 + s * x, y)
        ic.part(mask('M34 70 L50 71 Q55 72 55 77 L54 108 Q54 113 49 113 L34 113 Z', g), OD_D, r=7, puff=1, h=canvas, **cv)
        ic.part(mask('M33 67 L50 67 Q56.5 67 56.5 73 L56 82 Q45 85 33 82 Z', g), OD if s < 0 else '#34383f', r=5, puff=0.9, h=canvas, shadow=0.8, **cv)
        ic.part(((xx - 72 - s * 46) ** 2 + (yy - 79) ** 2) < 3, '#9a9680', r=1.7, puff=1.2, ink=0.5, spec=0.2, gloss=20)
    bag = mask('M42 38 L102 38 Q108 38 109 46 L112 122 Q112 132 102 132 L42 132 Q32 132 32 122 L35 46 Q36 38 42 38 Z')
    h = canvas + fold('M36 88 Q44 100 38 118', 2.4, 1.1) + fold('M108 86 Q100 100 106 118', 2.4, 1.1) + fold('M42 70 Q72 76 102 70', 3, 1)
    ic.part(bag, OD, r=14, puff=1, h=h, shadow=0.7, **cv)
    # Webbing rows with their bar tacks, the rubbed base.
    tape = 0.14 * np.sin(xx * 3 * np.pi)
    for y in (82, 94):
        ic.part(ribbon(f'M33 {y} Q72 {y + 3} 111 {y}', 5) & bag, '#1b1b1e', r=1.6, puff=0.5, ink=0.6, h=tape, shadow=0.6, sheen=0.1)
        for x in (45, 59, 72, 85, 99): ic.stitch(f'M{x} {y - .6} L{x} {y + 5}', '#5a5e66', 0.7, 2.2, None, 0.8)
    ic.part(mask('M33.5 116 Q72 121 110.5 116 L112 122 Q112 132 102 132 L42 132 Q32 132 32 122 Z'), '#1a1a1d', r=6, puff=0.9, h=canvas, sheen=0.08, spec=0.1, shadow=0.4, ink=1.2)
    # The lid, its thread, two straps down to dull steel buckles.
    lid = mask('M38 34 Q72 29 106 34 Q112 36 112 43 L111 66 Q111 71 105 72 Q72 79 39 72 Q33 71 33 66 L32 43 Q32 36 38 34 Z')
    ic.part(lid, OD_D, r=10, puff=1, h=canvas + fold('M38 52 Q72 60 106 52', 3, 0.9) + fold('M46 64 Q60 60 70 66', 1.8, -0.7), shadow=0.9, **cv)
    ic.stitch('M36 65.5 Q37 67.6 40 68 Q72 75 104 68 Q107 67.6 108 65.5', '#a29c82', 0.45, 2, None, 0.7)
    for x in (53, 91):
        ic.part(mask(f'M{x - 3.6} 32 L{x + 3.6} 32 L{x + 3.6} 104 L{x} 108 L{x - 3.6} 104 Z'), '#1b1b1e', r=2.2, puff=0.6, ink=0.9, h=0.16 * np.sin(yy * 3 * np.pi), shadow=0.8, sheen=0.12)
        ic.part(mask(f'M{x - 6} 80 L{x + 6} 80 Q{x + 7} 80 {x + 7} 81 L{x + 7} 91 Q{x + 7} 92 {x + 6} 92 L{x - 6} 92 Q{x - 7} 92 {x - 7} 91 L{x - 7} 81 Q{x - 7} 80 {x - 6} 80 Z'), '#8f8d7b', r=2, puff=1, ink=1, spec=0.3, gloss=22, shadow=0.8)
        ic.part(mask(f'M{x - 3.4} 83.4 L{x + 3.4} 83.4 L{x + 3.4} 88.6 L{x - 3.4} 88.6 Z'), '#33332b', r=1.2, puff=0.6, ink=0.6)
    # The bedroll: tan canvas, its spiral end, two ties.
    roll = mask('M36 12 L108 12 Q116 13 116 25 Q116 37 108 38 L36 38 Z')
    ic.part(roll, '#6f6142', r=13, puff=1.25, h=noise(5, 44) * 0.3 + weave(2.0, 0.07) + fold('M36 31 Q72 33 115 31', 0.9, -0.9) + fold('M40 20 Q62 23 88 19', 2, 0.5), shadow=0.9, sheen=0.06, spec=0.04)
    end = (((xx - 36) / 8.6) ** 2 + ((yy - 25) / 13.2) ** 2) < 1
    a = np.arctan2((yy - 25) / 13.2, (xx - 36) / 8.6); rr = np.hypot((yy - 25) / 13.2, (xx - 36) / 8.6)
    ic.part(end, '#80714e', r=2.5, puff=0.8, h=0.7 * np.cos((rr * 3.6 - a / (2 * np.pi)) * 2 * np.pi), shadow=0.3, spec=0.03)
    for x in (53, 91): ic.part(ribbon(f'M{x} 10 Q{x + 3.4} 24 {x} 40', 6.4) & (roll | lid | ribbon(f'M{x} 10 L{x} 13', 6)), '#1b1b1e', r=2, puff=0.6, ink=0.9, h=0.16 * np.sin(yy * 3 * np.pi), shadow=0.8, sheen=0.12)
    ic.save(OUT + '/back0.webp')


def shell():
    """The Storm Shell (sniper.js JACKETS 1): a black hooded shell, the hood hanging open, red down the zip and the sleeves."""
    ic = Icon()
    near_, far, light, red, dark = '#24272e', '#1e2026', '#343841', '#b5352e', '#15161a'
    sh = dict(sheen=0.12, spec=0.16, gloss=14)
    rain = noise(6, 81) * 0.5 + noise(1.6, 82) * 0.05
    for s in (-1, 1):
        g = lambda x, y, s=s: (72 + s * x, y)
        sl = mask('M30 38 C43 40 50 48 53 60 C57 78 60 94 61 108 C56 112 47 113 42 111 C40 94 36 78 28 62 Z', g)
        h = rain + fold('M53 70 Q44 76 35 71', 2.2, 1.5, g) + fold('M55 79 Q46 86 37 80', 1.8, -1.3, g) + fold('M58 92 Q50 98 41 92', 2.2, 1.3, g) + fold('M51 54 Q42 60 33 57', 2.2, -1.2, g)
        ic.part(sl, near_ if s < 0 else far, r=11, puff=1.15, h=h, **sh)
        ic.part(ribbon('M47 45 C52 64 55 84 56 106', 2.6, g) & sl, red, r=1.2, puff=0.8, ink=0.5, shadow=0.4, spec=0.2)
        ic.part(mask('M40 104 C47 107 56 106 62 103 L63.5 116 C57 120 47 121 41 118 Z', g), dark, r=5, puff=1, ink=1.2, h=rain * 0.4 + fold('M41 111 Q52 114 63 109', 0.9, -0.8, g), **sh)
    body = mask('M42 38 Q72 30 102 38 C112 46 109 70 110 96 L112 130 Q72 139 32 130 L34 96 C35 70 32 46 42 38 Z')
    h = rain
    for p, w, k in (('M38 62 Q48 70 60 66', 2.6, -1.4), ('M106 60 Q96 69 84 65', 2.6, -1.4), ('M37 108 Q50 114 66 107', 2.6, 1.4), ('M107 106 Q94 114 80 108', 2.6, 1.4), ('M36 117 Q50 122 64 117', 2, -1.1)): h = h + fold(p, w, k)
    ic.part(body, near_, r=14, puff=1, h=h, shadow=0.8, **sh)
    # The yoke, taped; the slanted pockets and their red pulls; the drawcord at the hem.
    ic.part(mask('M42 38 Q72 30 102 38 Q109 46 108.6 60 Q90 67 72 67 Q54 67 35.4 60 Q35 46 42 38 Z'), light, r=7, puff=0.7, ink=1, h=rain * 0.6, shadow=0.5, **sh)
    for s in (-1, 1):
        g = lambda x, y, s=s: (72 + s * x, y)
        ic.part(ribbon('M13 106 L27 84', 4.4, g), dark, r=2, puff=0.8, ink=0.8, shadow=0.6, **sh)
        ic.part(ribbon('M26 85 L29.5 92', 2.4, g), red, r=1.2, puff=1.2, ink=0.6, shadow=0.6, spec=0.3)
        ic.part(ribbon('M22 124 Q23 131 20 137', 1.9, g), red, r=0.9, puff=1.3, ink=0.5, shadow=0.6)
    ic.stitch('M34 125 Q72 133.5 110 125', '#50555f', 0.4, 2, None, 0.6)
    ic.part(ribbon('M72 52 L72 133', 4.6), dark, r=2, puff=0.7, ink=0.9, shadow=0.6, h=0.2 * np.sin(yy * 1.5 * np.pi))
    ic.part(ribbon('M72 54 L72 132', 1.5), red, r=0.7, puff=1, ink=0, shadow=0, h=0.2 * np.sin(yy * 1.5 * np.pi), spec=0.3)
    # The hood, lying open round its dark inside; its cords.
    ic.part('M36 44 C32 18 52 6 72 6 C92 6 112 18 108 44 C100 56 86 60 72 66 C58 60 44 56 36 44 Z', near_, r=12, puff=1.2, h=rain + fold('M44 40 C42 22 56 13 72 13 C88 13 102 22 100 40', 2, 1.2), shadow=1, **sh)
    ic.part('M47 41 C45 24 58 17 72 17 C86 17 99 24 97 41 C91 50 82 53 72 58 C62 53 53 50 47 41 Z', '#0d0e11', r=8, puff=-0.5, ink=1.3, shadow=0, h=rain * 0.6)
    ic.stitch('M42 43 C39 22 56 11.5 72 11.5 C88 11.5 105 22 102 43', '#555b66', 0.4, 2, None, 0.6)
    for s in (-1, 1):
        g = lambda x, y, s=s: (72 + s * x, y)
        ic.part(ribbon('M14 53 Q17 64 14 76', 2.2, g), red, r=1.1, puff=1.4, ink=0.6, shadow=0.8, spec=0.2)
        ic.part(ribbon('M14 75 L14 80', 3.2, g), '#9aa1a8', r=1.5, puff=1.3, ink=0.6, shadow=0.6, metal=0.5, spec=0.4)
    ic.save(OUT + '/top1.webp')


def courier():
    """The Courier's Pack (sniper.js courierPack): brown leather, a deep flap, one brass buckle, two straps to wear it high."""
    ic = Icon()
    hide, flapc, edge, brass = '#3a281d', '#4a3324', '#2b1e17', '#c9a24a'
    lea = dict(spec=0.24, gloss=18, sheen=0.1, grain=0.035)
    grain = noise(4, 91) * 0.25 + noise(0.8, 92) * 0.025
    # The shoulder straps showing behind, the grab loop on top.
    for s in (-1, 1):
        g = lambda x, y, s=s: (72 + s * x, y)
        ic.part(ribbon('M22 34 C44 34 60 56 58 88 C57 108 48 120 38 126', 7.6, g), edge, r=3.4, puff=1, h=grain * 0.5, ink=1.2, **lea)
        ic.stitch('M24 36.5 C43 37 57 57 55.4 88', '#8a6a48', 0.4, 2, g, 0.6)
    ic.part(ribbon('M58 24 C58 6 86 6 86 24', 6), edge, r=3, puff=1.3, ink=1.2, **lea)
    for s in (-1, 1):
        g = lambda x, y, s=s: (72 + s * x, y)
        ic.part(mask('M36 82 L48 84 Q54 85 54 92 L52 118 Q51 125 44 125 L35 125 Z', g), edge, r=7, puff=1.1, h=grain, **lea)
        ic.part(mask('M36 79 L49 80 Q55.5 81 55.5 87 L55 94 Q45 98 35 95 Z', g), flapc if s < 0 else hide, r=4, puff=1, ink=1.1, h=grain, shadow=0.8, **lea)
    bag = mask('M36 40 Q36 28 50 26 L94 26 Q108 28 108 40 L112 122 Q112 136 98 136 L46 136 Q32 136 32 122 Z')
    ic.part(bag, hide, r=15, puff=1.05, h=grain + fold('M38 106 Q48 116 44 130', 2.6, 1.2) + fold('M106 104 Q96 116 100 130', 2.6, 1.2), shadow=0.8, **lea)
    ic.part(mask('M32.6 112 Q72 120 111.4 112 L112 122 Q112 136 98 136 L46 136 Q32 136 32 122 Z'), edge, r=7, puff=1, ink=1.1, h=grain, shadow=0.4, **lea)
    ic.stitch('M36 116 Q72 124 108 116', '#a07e56', 0.45, 2.2, None, 0.6)
    flap = mask('M33 42 Q33 24 50 22 L94 22 Q111 24 111 42 L112 76 Q110 92 72 98 Q34 92 32 76 Z')
    ic.part(flap, flapc, r=13, puff=1.05, h=grain + fold('M42 50 Q72 58 102 50', 3.4, 1) + fold('M44 80 Q58 74 64 82', 2, -0.7), shadow=1, **lea)
    ic.stitch('M36.6 42 Q37 27 51 25.6 L93 25.6 Q107 27 107.4 42 L108 74 Q106 88 72 93.6 Q38 88 36 74 Z', '#b58f62', 0.5, 2.3, None, 0.7)
    ic.part(mask('M65 60 L79 60 L79 116 L72 121 L65 116 Z'), edge, r=3, puff=0.9, ink=1.1, h=grain * 0.4, shadow=0.9, **lea)
    for y in (109, 103): ic.part(((xx - 72) ** 2 + (yy - y) ** 2) < 1.6, '#0e0a07', r=1, puff=-0.5, ink=0, shadow=0)
    ic.part(mask('M61 78 L83 78 Q86 78 86 81 L86 95 Q86 98 83 98 L61 98 Q58 98 58 95 L58 81 Q58 78 61 78 Z') & ~mask('M64 83 L80 83 L80 93 L64 93 Z'), brass, r=2.6, puff=1.5, ink=1.1, shadow=0.9, spec=0.5, gloss=24, metal=0.5)
    ic.part(mask('M70.4 80 L73.6 80 L73.6 96 L70.4 96 Z'), '#dcb75c', r=1.4, puff=1.3, ink=0.6, metal=0.4, spec=0.5)
    ic.save(OUT + '/back1.webp')


def rifle():
    """The game's own drawing of it, turned and lit: the paint stays, each piece between the ink lines is rounded off."""
    src = Image.open(os.path.join(HERE, 'rifle.png')).convert('RGBA')
    src = src.crop(src.getbbox())
    k = N * 1.14 / src.width
    src = src.resize((round(src.width * k), round(src.height * k)), Image.LANCZOS).rotate(33, expand=True, resample=Image.BICUBIC)
    src = src.crop(src.getbbox()); f = N * 0.93 / max(src.size)
    src = src.resize((round(src.width * f), round(src.height * f)), Image.LANCZOS)
    im = Image.new('RGBA', (N, N)); im.paste(src, ((N - src.width) // 2, (N - src.height) // 2))
    p = np.asarray(im).astype(np.float32) / 255
    al = p[..., 3] > 0.5
    live = al & (p[..., :3].max(2) > 0.085)
    ic = Icon(); ic.a = al; ic.rgb[:] = INK
    t = np.deg2rad(33); along = xx * np.cos(t) - yy * np.sin(t); across = xx * np.sin(t) + yy * np.cos(t)
    grain = noise(1.2, 51)
    col = p[..., :3] * (p[..., 3:] > 0.5)
    sat = col[..., 0] - col[..., 2]
    metal = (sat < 0.05) | (col[..., 0] > 0.72)
    ic.a = np.zeros_like(al)
    h = np.where(metal, 0, 0.16 * np.sin((across * 1.5 + grain * 0.35 + noise(6, 52) * 0.8) * 2 * np.pi))
    ic.part(live, col, r=7, puff=1, h=h, ink=0, spec=np.where(metal, 0.34, 0.1), gloss=18, shadow=0, light=1.0)
    ic.a = al
    ic.save(OUT + '/gun0.webp', ink=0.4)


for f in (sys.argv[2:] and [globals()[n] for n in sys.argv[2:]]) or (cap, cloth, jacket, trousers, pack, shell, courier, rifle): f()
