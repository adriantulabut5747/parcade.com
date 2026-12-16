# The sets' wardrobe pictures (site/wardrobe.js), each piece alone as an object, hand-modelled in relief like bake.py's:
# python tools/clothes/sets.py [outDir] [name ...]. Colours are wardrobe.js's own palettes (FELT, SILK, DOUBLE, ...): change one there,
# change it here. Never lighter than on him (docs/clothes.md).
import os
import sys
from relief import *

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../../site/clothes')
os.makedirs(OUT, exist_ok=True)
side = lambda s, cx=72: (lambda x, y: (cx + s * x, y))


def mix(a, b, k):
    a = hexc(a) if isinstance(a, str) else a
    b = hexc(b) if isinstance(b, str) else b
    return a * (1 - k) + b * k


def stripes(base, gap=4.2, w=0.45, k=0.3, tilt=0.0, col='#b4b4cd'):
    """A chalk pinstripe as a picture: thin lines every `gap` units, `k` of the way to the chalk."""
    u = (xx + yy * tilt) / gap
    f = np.abs(u - np.round(u)) * gap
    line = np.clip((w - f) / 0.25 + 0.5, 0, 1) * k
    return mix(base, col, line[..., None])


def curls(seed, a=0.5):
    """Astrakhan: tight raised curls."""
    n = noise(0.7, seed)
    return a * np.clip(n, -1, 2) + 0.18 * np.sin(n * 6)


GOLD = '#d4a548'


# ---------------------------------------------------------------------------------------------------------- The Don
def fedora():
    """The Undertaker Fedora: black felt, teardrop crown creased and pinched, a wide brim snapped down in front, oxblood band edged in gold."""
    ic = Icon()
    crown_c, brim_c, band_c = '#24242c', '#1d1d24', '#6a1824'
    felt = dict(sheen=0.14, spec=0.05, gloss=8, grain=0.05)
    nap = noise(3, 101) * 0.25 + noise(0.5, 102) * 0.04
    brim = mask('M6 90 C6 74 38 66 72 66 C106 66 138 74 138 90 C138 104 110 118 72 122 C34 118 6 104 6 90 Z')
    ic.part(brim, brim_c, r=9, puff=0.6, h=nap + fold('M14 92 C30 106 52 114 72 115 C92 114 114 106 130 92', 3, -0.9) + fold('M24 82 Q72 70 120 82', 4, 0.5), shadow=0.6, **felt)
    ic.stitch('M10 92 C16 104 40 115.5 72 118.5 C104 115.5 128 104 134 92', '#3a3a46', 0.45, 2, None, 0.55)
    # The crown's shadow on the brim, behind and to the right.
    crown = mask('M36 86 C34 64 38 42 47 30 C54 21 64 23 72 29 C80 23 90 21 97 30 C106 42 110 64 108 86 C96 94 48 94 36 86 Z')
    h = nap + fold('M72 30 Q71 44 72 58', 2.4, -2.2) + fold('M54 40 Q50 54 52 66', 4, -2.4) + fold('M90 40 Q94 54 92 66', 4, -2.4)
    h = h + fold('M46 34 Q60 26 70 32', 2, 1.2) + fold('M74 32 Q84 26 98 34', 2, 1.2) + fold('M40 70 Q72 64 104 70', 5, 0.6)
    ic.part(crown, crown_c, r=18, puff=1.05, h=h, shadow=0.9, **felt)
    band = mask('M35.5 72 C50 79 94 79 108.5 72 L108 86 C96 94 48 94 36 86 Z')
    silk = 0.2 * np.sin(yy * 2.3 * np.pi) + noise(2, 103) * 0.12
    ic.part(band, band_c, r=4, puff=0.7, h=silk, ink=1, shadow=0.6, sheen=0.14, spec=0.22, gloss=22)
    ic.part(ribbon('M35.5 73 C50 80 94 80 108.5 73', 1.8), GOLD, r=0.8, puff=1.2, ink=0.4, shadow=0.4, spec=0.5, gloss=24, metal=0.4)
    # The flat bow on the side.
    ic.part(mask('M34 76 L45 78 Q47 82 45 86 L34 86 Q31 81 34 76 Z'), '#5a1520', r=2.5, puff=0.9, ink=1, shadow=0.8, h=fold('M35 81 L44 82', 1, -0.5), sheen=0.12, spec=0.2, gloss=20)
    ic.part(mask('M38 77.5 L42 78 L42 86 L38 86 Z'), band_c, r=1.5, puff=1, ink=0.8, shadow=0.6, spec=0.2)
    # A crow's feather tucked in the band behind the bow, swept up and back.
    vane = mask('M43 80 C38 62 29 44 12 28 C22 48 28 66 36 82 Z')
    ic.part(vane, mix('#17181d', '#6e96a0', np.clip(0.18 - near('M41 78 C35 62 27 46 15 32') / 20, 0, 0.18)[..., None]), r=2.6, puff=0.9, ink=0.9, shadow=0.9,
            h=0.2 * np.sin((xx * 0.6 + yy) * 2.2 * np.pi), sheen=0.24, spec=0.35, gloss=26)
    for t in (0.4, 0.6, 0.78):
        x, y = 40 - t * 25, 80 - t * 48
        ic.part(ribbon(f'M{x} {y} L{x - 5.2} {y + 3.6}', 0.9) & vane, '#0b0b0d', r=0.4, puff=0, ink=0, shadow=0)
    ic.part(ribbon('M40.6 81 C35 64 27 47 15.6 32', 0.8), '#b4bccc', r=0.4, puff=1, ink=0, shadow=0, spec=0.3)
    ic.save(OUT + '/cap1.webp')


def silk():
    """The Black Silk: a crisp face cloth to the eyes, one gold thread along its top, knotted at the side, its fringed tail."""
    ic = Icon()
    face_c = '#202027'
    sk = dict(sheen=0.22, spec=0.2, gloss=22, grain=0.02)
    # The tail first, under the knot, falling to a fringe.
    tail = mask('M30 54 C20 66 16 84 20 102 C22 112 20 120 16 126 L32 128 C34 118 34 108 32 98 C30 82 34 68 40 58 Z')
    ic.part(tail, '#1a1a20', r=6, puff=0.9, h=fold('M28 60 C22 78 24 100 24 122', 2.2, 1.1) + fold('M34 62 C30 80 30 100 28 124', 1.6, -0.9), shadow=0.8, **sk)
    for i in range(6):
        x = 16.5 + i * 2.8
        ic.part(ribbon(f'M{x} 126 L{x - .6 + (i % 2)} {134 + (i % 3)}', 1.3), '#17171c', r=0.6, puff=1, ink=0.35, shadow=0.5, sheen=0.1)
    face = mask('M30 50 C50 38 100 36 124 48 C130 70 120 100 84 114 C60 112 36 96 30 50 Z')
    h = fold('M36 56 C60 58 92 66 112 92', 4, 1.6) + fold('M38 66 C60 74 80 90 92 108', 2.2, -1.6) + fold('M40 82 C54 92 64 102 70 110', 2, -1.4)
    h = h + fold('M50 46 Q86 42 120 52', 3, 0.8) + noise(4, 111) * 0.12
    ic.part(face, face_c, r=14, puff=1.0, h=h, shadow=0.8, **sk)
    ic.stitch('M33 52.5 C52 41 99 39.5 121.5 50.5', '#d6aa4e', 0.55, 1.7, None, 0.85)
    # The knot.
    ic.part(mask('M22 48 C24 40 38 40 42 48 C44 56 38 64 30 63 C24 62 20 56 22 48 Z'), '#1c1c22', r=7, puff=1.5, ink=1.1, shadow=0.9,
            h=fold('M24 50 Q32 46 40 52', 1.4, -0.9) + fold('M26 58 Q32 54 39 58', 1.2, -0.7), **sk)
    ic.save(OUT + '/mask1.webp')


def double():
    """The Pallbearer Double: black pinstripe, padded square shoulders, wide peaked lapels, black shirt, oxblood tie, gold bar and chain."""
    ic = Icon()
    near_, far = '#2b2b34', '#1e1e25'
    wool = dict(sheen=0.1, spec=0.05, gloss=8, grain=0.04)
    nap = noise(5, 121) * 0.35 + twill(0.035)
    for s in (-1, 1):
        g = side(s)
        sl = mask('M38 24 C48 26 52 34 53 46 C56 66 58 84 58 104 C53 107 45 108 40 106 C39 86 37 68 32 52 Z', g)
        h = nap + fold('M52 60 Q44 66 37 62', 2, 1.1, g) + fold('M55 76 Q47 82 39 78', 1.8, -1.0, g) + fold('M57 92 Q49 97 41 93', 2, 1.1, g)
        ic.part(sl, stripes(near_ if s < 0 else far, tilt=-0.08 * s, k=0.14), r=10, puff=1.05, h=h, **wool)
        ic.part(mask('M41 104 C47 106 54 106 58.5 103 L59.5 111 C54 114 46 114 41.5 112 Z', g), '#121214', r=3, puff=0.9, ink=1, shadow=0.7, sheen=0.1)
        ic.part(disc(72 + s * 50, 108.5, 1.6), GOLD, r=1.6, puff=1.6, ink=0.5, spec=0.5, gloss=26, metal=0.4)
    body = mask('M34 22 L50 18 L72 44 L94 18 L110 22 L114 30 C110 60 110 100 112 132 Q72 138 32 132 C34 100 34 60 30 30 Z')
    h = nap
    for p, w, a in (('M36 58 Q44 64 54 60', 2.2, -1.0), ('M108 58 Q100 64 90 60', 2.2, -1.0), ('M38 112 Q48 118 60 114', 2.2, 0.9), ('M106 112 Q96 118 84 114', 2.2, 0.9)):
        h = h + fold(p, w, a)
    ic.part(body, stripes(near_, k=0.15), r=14, puff=0.95, h=h, shadow=0.8, **wool)
    # The padded shoulders, square.
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M22 21 L38 17 L42 24 L40 30 L18 34 Z', g) & body, stripes(near_ if s < 0 else far, k=0.15), r=5, puff=1.2, ink=0.6, shadow=0.5, h=nap * 0.5, **wool)
    ic.stitch('M33 127 Q72 133 111 127', '#4a4a58', 0.4, 2, None, 0.5)
    # The shirt's V, the tie, its gold bar.
    ic.part(mask('M50 18 L72 21 L94 18 L72 70 Z'), '#121214', r=4, puff=0.6, ink=1, shadow=0.6, sheen=0.08, h=fold('M60 22 L70 60', 1.2, -0.4) + fold('M84 22 L74 60', 1.2, -0.4))
    ic.part(mask('M66.5 24 L77.5 24 L76 32 L68 32 Z'), '#6e1520', r=2.4, puff=1.3, ink=1, shadow=0.8, sheen=0.14, spec=0.25, gloss=22)
    ic.part(mask('M68 32 L76 32 L79 60 L72 70 L65 60 Z'), '#7e1824', r=3.6, puff=0.9, ink=1, shadow=0.7, h=fold('M72 34 L72 66', 1.4, 0.6) + 0.08 * np.sin((xx + yy) * 2.4 * np.pi), sheen=0.14, spec=0.25, gloss=22)
    ic.part(mask('M63 45 L81 45 L81 48 L63 48 Z'), GOLD, r=1.2, puff=1.3, ink=0.6, shadow=0.7, spec=0.6, gloss=26, metal=0.5)
    # The peaked lapels, wide, their satin faces lit.
    for s in (-1, 1):
        g = side(s)
        lap = mask('M22 18 L28 24 L37 13 L41 26 L35 44 L10 82 L4 74 L18 40 L12 22 Z', g)
        ic.part(lap, '#363641', r=4, puff=0.8, ink=1, shadow=0.9, sheen=0.2, spec=0.24, gloss=22, h=fold('M20 24 L14 44 L6 70', 3, 0.7, g) + noise(3, 122) * 0.06)
        ic.stitch('M33.5 18 L37 27 L32 43 L9 78', '#5a5a6a', 0.35, 1.7, g, 0.5)
    # Two rows of buttons, the watch chain from one to the pocket.
    for x in (62, 82):
        for y in (88, 100, 112):
            ic.ball(x, y, 2.2, '#17171c', spec=0.35, gloss=24, puff=1.2)
    ic.part(ribbon('M82 100 Q92 110 101 99', 1.2), GOLD, r=0.6, puff=1.5, ink=0.35, shadow=0.7, spec=0.6, gloss=26, metal=0.5, h=0.25 * np.sin((xx * 1.0) * 2 * np.pi))
    ic.part(mask('M92 96 L108 95 L108 99 L92 100 Z'), '#141418', r=1, puff=-0.4, ink=0.8, shadow=0)
    # The breast pocket's gold-edged square, the carnation.
    ic.part(mask('M88 56 L104 54 L104 58 L88 60 Z'), '#141418', r=1, puff=-0.4, ink=0.8, shadow=0)
    ic.part(mask('M90 57 L93 51 L97 54 L101 50 L102.5 56 Z'), '#18181c', r=1.4, puff=1, ink=0.7, shadow=0.7, sheen=0.1)
    ic.part(ribbon('M90.5 56 L93 51.5 L97 54 L101 50.5', 0.8), GOLD, r=0.4, puff=1, ink=0, shadow=0, spec=0.5, metal=0.4)
    for a in range(7):
        t = a / 7 * 2 * np.pi
        ic.ball(45 + 2.2 * np.cos(t), 47 + 2.2 * np.sin(t), 2.0, '#8a1a22', spec=0.15, gloss=12, puff=1.1, shadow=0.5)
    ic.ball(45, 47, 1.8, '#a5222a', spec=0.15, gloss=12, puff=1.2, shadow=0.4)
    ic.save(OUT + '/top2.webp')


def spat(ic, ox, oy, k, near_):
    """A pointed black shoe under a grey spat buttoned on the outside (wardrobe.js spatShoe), seen from the side."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    pol = dict(spec=0.45, gloss=30, sheen=0.12, grain=0.02)
    ic.part(mask('M-3.4 -3 Q-3.6 1 -3.2 2.6 L8.6 2.6 Q9.8 2.2 9.4 1.2 C8 -.4 5.8 -1.6 3.4 -2.2 Z', g), '#111113' if near_ else '#0d0d0f', r=1.8 * k, puff=1.1, shadow=0.8,
            h=fold('M3 -1.8 Q6.2 -.6 8.8 1.2', 0.7, 0.8, g), **pol)
    ic.part(mask('M-3.3 2.4 L9.2 2.4 Q9.4 3.2 8.6 3.3 L-3 3.3 Z', g), '#0b0b0c', r=1, puff=0.6, ink=0.6, shadow=0.5, spec=0.1)
    ic.stitch('M-3 2.9 L8.6 2.9', '#c8cddc', 0.3, 1.2, g, 0.25)
    sp = mask('M-3.4 -7.5 Q0 -8.4 3.2 -7.5 L3.4 -2.2 C4.6 -1.8 5.6 -1 6 -.2 Q2 .6 -3.4 .2 Z', g)
    ic.part(sp, '#3c3c45' if near_ else '#2b2b32', r=2 * k, puff=0.9, shadow=0.7, h=weave(2.4, 0.05) + fold('M-3 -4 Q0 -3.4 3.2 -4', 0.8, -0.5, g), sheen=0.08, spec=0.05, gloss=8)
    for i in range(4):
        ic.ball(*g(2.4, -6.6 + i * 1.6), 0.36 * k, '#3a3a42', spec=0.3)


def pinstripes():
    """The Wake Pinstripes: black, a sharp crease lit, faint chalk stripe; grey spats over black shoes."""
    ic = Icon()
    near_, far = '#2b2b34', '#1e1e25'
    wool = dict(sheen=0.1, spec=0.05, gloss=8, grain=0.04)
    nap = noise(5, 131) * 0.35 + twill(0.035)
    ic.part('M30 12 Q62 7 94 12 L93 24 L31 24 Z', '#0d0d0f', r=3, puff=0.4, ink=1, sheen=0.02)
    for s, col in ((1, far), (-1, near_)):
        g = side(s, 62)
        leg = mask('M-1 20 L32 18 C33 44 33 84 31 124 Q22 127 11 125 C11 96 8 70 -1 50 Z', g)
        h = nap + fold('M20 22 Q21 70 21 124', 0.9, 1.3, g) + fold('M23 22 Q24 70 24 124', 0.7, -0.6, g)
        for p, w, a in (('M2 46 Q12 50 26 44', 2.2, -1.0), ('M12 108 Q22 113 31 108', 2, 1.0), ('M12 116 Q22 120 31 115', 1.8, -0.9)):
            h = h + fold(p, w, a, g)
        ic.part(leg, stripes(col, k=0.13), r=12, puff=1.0, h=h, **wool)
        ic.stitch('M29.6 28 C30.6 50 30.6 90 29.4 121', '#4a4a58', 0.35, 1.8, g, 0.45)
        ic.part(ribbon('M20.5 24 Q21.4 70 21.4 123', 0.6, g) & leg, '#5a5a68', r=0.3, puff=0.5, ink=0, shadow=0, h=0)
    ic.part(ribbon('M62 22 L62 46', 2.0), '#18181d', r=1, puff=0.6, ink=0, shadow=0.3)
    band = mask('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z')
    ic.part(band, stripes(near_, k=0.12), r=3, puff=0.7, h=nap * 0.5, shadow=0.8, **wool)
    for x in (38, 50, 74, 86):
        ic.part(mask(f'M{x - 1.8} 13 L{x + 1.8} 13 L{x + 1.8} 28.5 L{x - 1.8} 28.5 Z'), near_, r=1.4, puff=0.8, ink=0.8, shadow=0.6, **wool)
    ic.ball(62, 20.5, 2.2, '#17171c', spec=0.35, gloss=24, puff=1.2)
    spat(ic, 110, 124, 3.0, False)
    spat(ic, 93, 128, 3.2, True)
    ic.save(OUT + '/bot1.webp')


def cape():
    """The Widow's Cape: an opera cape, black wool over an oxblood lining, an astrakhan collar, a gold chain across the front."""
    ic = Icon()
    near_, far, lin, linD = '#202027', '#16161c', '#7e1824', '#561019'
    wool = dict(sheen=0.12, spec=0.05, gloss=8, grain=0.04)
    nap = noise(5, 141) * 0.35 + twill(0.03)
    # Inside the back of the cape, the lining in its own shadow.
    ic.part('M56 28 C54 70 50 100 44 134 Q72 138 100 134 C94 100 90 70 88 28 Z', linD, r=6, puff=0.4, ink=1.2, shadow=0, sheen=0.1, spec=0.12, gloss=16,
            h=fold('M60 40 C58 80 54 110 50 134', 3, -1) + fold('M84 40 C86 80 90 110 94 134', 3, -1) + fold('M72 40 L72 136', 3, 0.8))
    for s in (-1, 1):
        g = side(s)
        panel = mask('M15 30 C17 70 21 100 25 134 Q46 139 68 131 C60 96 52 60 42 30 C36 22 22 22 15 30 Z', g)
        h = nap + fold('M30 40 C34 70 38 100 40 134', 3.4, 1.4, g) + fold('M36 44 C42 80 48 110 52 134', 2.6, -1.2, g) + fold('M42 50 C50 80 56 110 62 132', 2.4, 1.0, g)
        ic.part(panel, near_ if s < 0 else far, r=12, puff=1.0, h=h, shadow=0.9, **wool)
        # The lining turned back down the front edge.
        ic.part(mask('M14 30 C16 70 20 100 24 136 L31 136 C27 100 23 70 21 30 Z', g) & panel, lin, r=2.4, puff=0.9, ink=0.8, shadow=0.7, sheen=0.16, spec=0.25, gloss=22, h=0.06 * np.sin(yy * 2 * np.pi))
        ic.stitch('M32 134.5 Q48 137 65 130', '#4a4a58', 0.4, 2, g, 0.45)
    # The astrakhan collar round the neck.
    col = mask('M30 24 C36 10 108 10 114 24 C116 32 108 38 100 36 C90 27 54 27 44 36 C36 38 28 32 30 24 Z')
    ic.part(col, '#2e2c33', r=7, puff=1.2, h=curls(142, 0.45), shadow=1, sheen=0.16, spec=0.12, gloss=14, grain=0.06)
    # The chain: a clasp each side, three loops of gold between.
    for s in (-1, 1):
        ic.part(disc(72 + s * 24, 42, 4.2), GOLD, r=3, puff=1.4, ink=0.8, shadow=0.9, spec=0.6, gloss=26, metal=0.55)
        ic.part(disc(72 + s * 24, 42, 1.8), '#8a6a2a', r=1.5, puff=-0.6, ink=0.4, shadow=0, spec=0.2, metal=0.3)
    t = np.linspace(0, 1, 13)
    for i, a in enumerate(t[1:-1]):
        x, y = 50 + a * 44, 42 + 9 * np.sin(a * np.pi)
        ic.part(((xx - x) / 2.0) ** 2 + ((yy - y) / 1.3) ** 2 < 1 if i % 2 else ((xx - x) / 1.3) ** 2 + ((yy - y) / 2.0) ** 2 < 1, GOLD, r=1, puff=1.6, ink=0.4, shadow=0.6, spec=0.6, gloss=28, metal=0.5)
    ic.save(OUT + '/back2.webp')


# ---------------------------------------------------------------------------------------------------------- The Ronin
RGOLD = '#c49a40'


def rot(cx, cy, a, k=1):
    """A frame along a line: x along it (from cx, cy, at angle a in degrees), y across."""
    c, s = np.cos(np.deg2rad(a)), np.sin(np.deg2rad(a))
    return lambda x, y: (cx + (x * c - y * s) * k, cy + (x * s + y * c) * k)


def kasa():
    """The Split Kasa: a wide flat cone of black-lacquered straw, a V bitten out of its back edge, frayed; a crimson cord."""
    ic = Icon()
    top, under, cord = '#25232a', '#121114', '#b02a22'
    lac = dict(sheen=0.16, spec=0.4, gloss=26, grain=0.03)
    # The cord under it, from inside the brim to a knot and two ends.
    ic.part(ribbon('M42 100 C44 124 60 132 72 132 C84 132 100 124 102 100', 2.4), cord, r=1.2, puff=1.4, ink=0.6, shadow=0.7, spec=0.2, h=0.25 * np.sin((xx + yy) * 1.6 * np.pi))
    ic.part(ribbon('M72 132 C70 136 66 138 63 141', 2.2), cord, r=1.1, puff=1.4, ink=0.6, shadow=0.7)
    ic.part(ribbon('M72 132 C74 136 78 138 80 141', 2.2), cord, r=1.1, puff=1.4, ink=0.6, shadow=0.7)
    ic.ball(72, 131.5, 2.8, '#8e2019', spec=0.2, gloss=14, puff=1.3)
    rim = mask('M3 88 C24 70 52 52 72 42 C92 52 120 70 141 88 C141 100 112 112 72 113 C32 112 3 100 3 88 Z')
    cut = mask('M2 80 L32 92 L10 104 Z')
    ic.part(mask('M4 90 C30 108 112 108 140 90 C141 100 112 116 72 116 C32 116 3 100 4 90 Z') & ~cut, under, r=3, puff=0.5, ink=1, shadow=0.5, sheen=0.06)
    h = noise(4, 201) * 0.15
    a = np.arctan2(yy - 42, xx - 72)
    h = h + 0.22 * np.abs(np.sin(a * 46)) + fold('M72 42 C56 60 34 80 12 96', 6, 1.2) + fold('M72 42 C90 56 108 74 126 98', 5, -0.8)
    straw = mix(top, '#c8b482', (0.08 + 0.06 * np.abs(np.sin(a * 46)))[..., None])
    ic.part(rim & ~cut, straw, r=14, puff=0.9, h=h, shadow=0.9, **lac)
    ic.stitch('M8 92 C34 109 110 109 136 92', '#4a4650', 0.4, 2.2, None, 0.4)
    # The frayed straw at the cut.
    for i, (x0, y0, x1, y1) in enumerate(((10, 84, 15, 87), (14, 86, 19, 91), (19, 89, 24, 95), (23, 92, 29, 96), (15, 100, 19, 96), (20, 98, 24, 95), (12, 102, 17, 99))):
        ic.part(ribbon(f'M{x0} {y0} L{x1} {y1}', 0.9), '#6e6248', r=0.4, puff=1, ink=0.3, shadow=0.5)
    ic.part(disc(72, 43, 2.6), '#2e2c33', r=2.6, puff=1.4, ink=0.7, spec=0.4, gloss=24)
    ic.save(OUT + '/cap2.webp')


def menpo():
    """The Oni Menpo: black iron from the cheekbones down, a hooked nose, a snarl with bone teeth on red, a white bristle moustache, three lames."""
    ic = Icon()
    face, light, tooth, mouth, bristle = '#2b2a31', '#4c4b53', '#e8e0c8', '#6a0e12', '#c9c3b4'
    iron = dict(sheen=0.2, spec=0.4, gloss=22, metal=0.25, grain=0.05)
    # The throat lames, laced in crimson.
    for i, y in enumerate((118, 108, 98)):
        w = 30 + i * -3
        lame = mask(f'M{72 - w - 6} {y - 8} Q72 {y - 2} {72 + w + 6} {y - 8} L{72 + w + 8} {y + 6} Q72 {y + 14} {72 - w - 8} {y + 6} Z')
        ic.part(lame, face, r=4, puff=0.9, ink=1, shadow=0.9, h=fold(f'M{72 - w} {y - 5} Q72 {y + 1} {72 + w} {y - 5}', 1.4, 0.6), **iron)
        for x in np.linspace(72 - w, 72 + w, 7):
            ic.part(ribbon(f'M{x} {y - 6} L{x} {y + 4}', 1.4), '#a82222', r=0.7, puff=1.2, ink=0.4, shadow=0.5)
    plate = mask('M20 30 C32 40 50 40 60 32 L72 22 L84 32 C94 40 112 40 124 30 C128 56 120 80 104 92 C94 100 84 104 72 104 C60 104 50 100 40 92 C24 80 16 56 20 32 Z')
    h = fold('M28 40 C36 52 46 58 56 60', 4, 1.6) + fold('M116 40 C108 52 98 58 88 60', 4, 1.6) + fold('M40 66 C46 82 58 94 72 96', 4, -0.8) + fold('M104 66 C98 82 86 94 72 96', 4, -0.8)
    h = h + noise(3, 211) * 0.15
    ic.part(plate, face, r=14, puff=1.1, h=h, shadow=0.9, **iron)
    # The snarl: a red slot, bone teeth top and bottom, two fangs.
    slot = mask('M46 68 C58 62 86 62 98 68 C96 80 84 88 72 88 C60 88 48 80 46 68 Z')
    ic.part(slot, mouth, r=5, puff=-0.7, ink=1.2, shadow=0, sheen=0.05, spec=0.1)
    for x in np.linspace(54, 90, 8):
        ic.part(mask(f'M{x - 2} 65.6 L{x + 2} 65.4 L{x + 1.3} 71 L{x - 1.3} 71 Z'), tooth, r=1, puff=1.2, ink=0.5, shadow=0.7, spec=0.2, gloss=18)
    for x in np.linspace(58, 86, 6):
        ic.part(mask(f'M{x - 1.8} 86 L{x + 1.8} 86 L{x + 1.2} 81.6 L{x - 1.2} 81.6 Z'), tooth, r=1, puff=1.2, ink=0.5, shadow=0.6, spec=0.2, gloss=18)
    for s in (-1, 1):
        ic.part(mask(f'M{72 + s * 22} 84 L{72 + s * 28} 84 L{72 + s * 26} 70 Z'), tooth, r=1.4, puff=1.3, ink=0.6, shadow=0.8, spec=0.25, gloss=20)
    # The hooked nose.
    nose = mask('M67 22 C70 32 66 44 57 54 C58 62 66 61 72 58 C78 61 86 62 87 54 C78 44 74 32 77 22 Z')
    ic.part(nose, face, r=8, puff=1.6, shadow=1, h=fold('M72 26 Q71 42 72 54', 2, 0.8) + fold('M60 55 Q72 50 84 55', 1.6, 0.6), **iron)
    for s in (-1, 1):
        ic.part(disc(72 + s * 6.5, 57, 1.8, 1.2), '#0c0c0e', r=1, puff=-0.5, ink=0.3, shadow=0)
    # The bristle over the lip, sweeping out and down.
    for s in (-1, 1):
        for i in range(8 if s < 0 else 7):
            t = i / 8
            x0 = 72 + s * (6 + t * 12); y0 = 62 + t * 1.5
            ic.part(ribbon(f'M{x0} {y0} Q{x0 + s * 8} {y0 + 2} {x0 + s * (12 + t * 4)} {y0 + 8 + t * 6}', 1.1), bristle, r=0.5, puff=1.2, ink=0.3, shadow=0.6, sheen=0.1, spec=0.15)
    # Cheek ridges lit along their tops; the cords at the sides.
    for s in (-1, 1):
        g = side(s)
        ic.part(ribbon('M50 36 C44 48 36 54 30 56', 1.6, g), light, r=0.8, puff=1, ink=0, shadow=0, metal=0.4, spec=0.4)
        ic.part(ribbon('M52 34 C56 36 60 40 64 46', 2.2, g) & ~plate, '#a82222', r=1, puff=1.3, ink=0.5, shadow=0.7)
        ic.ball(*g(51, 34), 2.4, '#a82222', spec=0.2)
    ic.save(OUT + '/mask2.webp')


def haori():
    """The Ash Haori: black kimono over a crimson under-collar, crimson obi and the short sword's hilt, one great plate laced in red, armoured forearms."""
    ic = Icon()
    near_, far, red, redL, under, plate, plateL, lace = '#27242a', '#1b191d', '#8a171c', '#b02a22', '#6a1218', '#2e2d34', '#4c4b53', '#a82222'
    cl = dict(sheen=0.1, spec=0.05, gloss=8, grain=0.04)
    hatch = noise(5, 221) * 0.35 + 0.05 * np.sin((xx - yy) * 2.6 * np.pi)
    # The forearm armour, below the wide sleeves.
    for s in (-1, 1):
        g = side(s)
        for i in range(4):
            y = 92 + i * 7
            ic.part(mask(f'M{44 + i * 0.6} {y} L{60 - i * 0.6} {y} L{59.5 - i * 0.6} {y + 7.5} L{44.5 + i * 0.6} {y + 7.5} Z', g), plate if s < 0 else '#262529', r=2.4, puff=1.1, ink=0.9, shadow=0.8, spec=0.35, gloss=20, metal=0.25)
            ic.ball(*g(52, y + 3.6), 0.9, RGOLD, spec=0.5, metal=0.4)
        ic.part(mask('M45 120 L59 120 L58.6 125 L45.4 125 Z', g), '#141316', r=1.5, puff=0.8, ink=0.8, shadow=0.6)
    for s in (-1, 1):
        g = side(s)
        sl = mask('M34 18 C46 20 56 32 60 50 L67 94 C58 100 46 100 37 96 C38 76 36 56 34 40 Z', g)
        h = hatch + fold('M46 30 C52 54 56 76 58 96', 3, 1.4, g) + fold('M40 40 C42 60 42 80 44 98', 2.4, -1.2, g)
        ic.part(sl, near_ if s < 0 else far, r=10, puff=1.0, h=h, shadow=0.8, **cl)
        ic.part(ribbon('M38 95 Q52 100 66 94', 3, g), under, r=1.4, puff=0.8, ink=0.7, shadow=0.5, sheen=0.1)
    body = mask('M40 20 L58 14 L72 28 L86 14 L104 20 L110 32 C108 70 108 100 110 136 Q72 141 34 136 C36 100 36 70 34 32 Z')
    h = hatch
    for p, w, a in (('M44 104 C46 116 46 126 44 136', 2.4, 1.2), ('M100 104 C98 116 98 126 100 136', 2.4, 1.2), ('M58 104 C60 118 60 128 58 138', 2, -1.0), ('M86 104 C84 118 84 128 86 138', 2, -1.0)):
        h = h + fold(p, w, a)
    ic.part(body, near_, r=14, puff=0.95, h=h, shadow=0.8, **cl)
    # The crossing: crimson under-collar both ways, the black over-collar on top, left over right.
    ic.part(ribbon('M58 13 C62 40 70 64 82 86', 8), red, r=2.4, puff=0.9, ink=0.9, shadow=0.7, sheen=0.14, spec=0.2, gloss=18)
    ic.part(ribbon('M86 13 C82 40 74 64 62 86', 8), red, r=2.4, puff=0.9, ink=0.9, shadow=0.7, sheen=0.14, spec=0.2, gloss=18)
    ic.part(ribbon('M92 14 C88 42 80 64 66 88', 8.5), '#1c1a1f', r=3, puff=1, ink=1, shadow=0.9, h=hatch * 0.4, sheen=0.14, spec=0.1, gloss=14)
    ic.part(ribbon('M88.2 14 C84.4 42 76.6 64 62.8 87', 1.0), '#56535c', r=0.4, puff=0.6, ink=0, shadow=0)
    # The obi, its black cord.
    obi = mask('M33.6 84 Q72 90 110.4 84 L110 100 Q72 106 34 100 Z')
    ic.part(obi, red, r=4, puff=0.9, ink=1, shadow=0.9, h=0.12 * np.sin(yy * 2.4 * np.pi) + fold('M34 92 Q72 98 110 92', 1.2, -0.5), sheen=0.14, spec=0.15, gloss=16)
    ic.part(ribbon('M34 93 Q72 99 110 93', 2.4), '#141316', r=1.2, puff=1.3, ink=0.6, shadow=0.7, h=0.3 * np.sin(xx * 2.2 * np.pi))
    ic.ball(86, 97, 3, '#141316', spec=0.15, puff=1.3)
    # The short sword's hilt out of the obi, angled forward and up.
    g = rot(62, 96, -152)
    ic.part(mask('M0 -2.6 L30 -2.4 L30 2.4 L0 2.6 Z', g), '#141316', r=2, puff=1.3, ink=0.8, shadow=0.9, spec=0.2)
    grip = mask('M4 -2.4 L28 -2.2 L28 2.2 L4 2.4 Z', g)
    gx, gy = g(0, 0)
    t = np.deg2rad(-152); al = (xx - gx) * np.cos(t) + (yy - gy) * np.sin(t); ac = -(xx - gx) * np.sin(t) + (yy - gy) * np.cos(t)
    dia = np.abs(((al + ac * 1.6) / 4.4) % 1 - 0.5) < 0.16
    ic.part(grip & dia, redL, r=0.7, puff=1.3, ink=0.3, shadow=0.5, spec=0.2)
    ic.part(grip & np.roll(dia, 14, 1) & ~dia, redL, r=0.7, puff=1.1, ink=0.3, shadow=0.4, spec=0.15)
    ic.part(mask('M27 -3 L33 -3 L33 3 L27 3 Z', g), RGOLD, r=1.5, puff=1.3, ink=0.6, shadow=0.6, spec=0.5, metal=0.5)
    ic.part(((xx - g(1.4, 0)[0]) / 2.2) ** 2 + ((yy - g(1.4, 0)[1]) / 5.6) ** 2 < 1, RGOLD, r=1.6, puff=1.4, ink=0.7, shadow=0.8, spec=0.5, gloss=24, metal=0.5)
    # The great shoulder plate on the near side: four lacquered lames laced in crimson.
    for i in range(4):
        y = 18 + i * 13
        lame = mask(f'M{98 + i * 1.5} {y} L{132 + i * 1.2} {y + 5} Q{134 + i} {y + 10} {132 + i * 1.2} {y + 16} L{100 + i * 1.5} {y + 12} Q{97 + i * 1.5} {y + 6} {98 + i * 1.5} {y} Z')
        ic.part(lame, plate, r=3.4, puff=1.1, ink=1, shadow=1, spec=0.45, gloss=26, sheen=0.16, metal=0.2, h=fold(f'M{100 + i * 1.5} {y + 1.6} L{132 + i * 1.2} {y + 6.6}', 0.9, 0.5))
        ic.part(ribbon(f'M{100 + i * 1.5} {y + 1.2} L{132 + i * 1.2} {y + 6.2}', 0.9), plateL, r=0.4, puff=0.6, ink=0, shadow=0, metal=0.4)
        for j in range(5):
            x = 104 + i * 1.5 + j * 6.4
            ic.part(ribbon(f'M{x} {y + 4 + j * 0.9} L{x + 0.3} {y + 13 + j * 0.9}', 1.3), lace, r=0.6, puff=1.2, ink=0.35, shadow=0.5)
    ic.part(ribbon('M100 18 Q116 12 132 22', 2.6), RGOLD, r=1.2, puff=1.3, ink=0.6, shadow=0.8, spec=0.5, metal=0.5)
    ic.save(OUT + '/top3.webp')


def waraji(ic, ox, oy, k, near_):
    """A straw sandal under a black split-toe sock, its cord over the instep (wardrobe.js hakama foot), from the side."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-3.8 1.6 L8.6 1.6 Q10 2.6 9 4.2 L-3.2 4.2 Q-4.2 3 -3.8 1.6 Z', g), '#9c8656' if near_ else '#7e6c45', r=1, puff=0.9, ink=0.7, shadow=0.6,
            h=0.2 * np.sin(xx * 3 * np.pi), spec=0.05)
    ic.part(mask('M-3.2 -6 Q0 -6.8 3 -6 L3.2 -2 C5.6 -1.6 8 -.4 8.4 1.2 Q8.6 2.2 7.6 2.2 L-3.2 2.2 Q-3.6 -2 -3.2 -6 Z', g), '#18171a' if near_ else '#121114', r=1.8 * k, puff=1.0, shadow=0.8,
            h=fold('M6 -.6 L6.4 2', 0.4, -0.6, g) + weave(2.6, 0.04), sheen=0.1, spec=0.08, gloss=10)
    ic.part(ribbon('M1 2 Q3 -1.8 6.4 -.8', 0.7 * k, g), '#9c8656', r=0.4 * k, puff=1.2, ink=0.4, shadow=0.6)


def hakama():
    """The Ash Hakama: charcoal, wide and pleated, cut below the knee; black shin wraps bound in a cross; tabi on straw sandals."""
    ic = Icon()
    near_, far, wrap = '#36353c', '#27262c', '#48474f'
    cl = dict(sheen=0.1, spec=0.05, gloss=8, grain=0.04)
    hatch = noise(5, 231) * 0.3 + 0.045 * np.sin((xx - yy) * 2.6 * np.pi)
    for s, col in ((1, far), (-1, near_)):
        g = side(s, 64)
        # The shin, wrapped, under the leg.
        ic.part(mask('M10 96 L28 96 L27 122 L12 122 Z', g), '#1d1c21' if s > 0 else '#24232a', r=4, puff=1, shadow=0.6, h=hatch * 0.5, **cl)
        for a, b in (('M11 100 L27 116', 1.2), ('M27 100 L11 116', 1.2)):
            ic.part(ribbon(a, 2.2, g), '#5a5962', r=1, puff=1.3, ink=0.5, shadow=0.7, sheen=0.12)
        leg = mask('M-1 20 L34 16 C40 44 48 72 54 100 Q32 108 4 102 C2 74 2 46 -1 20 Z', g)
        h = hatch
        for p, w, a in (('M8 24 C8 50 8 76 10 102', 1.8, -2.4), ('M13 23 C14 50 16 76 18 103', 2.2, 1.8), ('M20 22 C22 50 26 78 28 104', 1.8, -2.4), ('M27 20 C31 48 37 76 42 102', 2.2, 1.8), ('M33 19 C38 46 44 74 49 101', 1.6, -2.0)):
            h = h + fold(p, w, a, g)
        ic.part(leg, col, r=10, puff=1.0, h=h, shadow=0.8, **cl)
        ic.stitch('M5 98.5 Q30 104.5 51 96.5', '#55545e', 0.4, 2, g, 0.45)
        for p in ('M10.6 26 C10.6 50 10.8 76 12.4 100', 'M23.6 22 C25.8 50 29.8 78 32 103'):
            ic.part(ribbon(p, 0.6, g) & leg, '#4e4d57', r=0.3, puff=0.5, ink=0, shadow=0)
    # The waist: ties round, a stiff back plate showing above.
    ic.part('M34 6 L94 6 L96 18 L32 18 Z', '#232227', r=3, puff=0.8, ink=1, shadow=0.6, **cl)
    ic.part('M28 14 Q64 10 100 14 L101 24 Q64 28 27 24 Z', '#2c2b31', r=3, puff=0.8, h=0.12 * np.sin(yy * 2.2 * np.pi), shadow=0.8, **cl)
    ic.part(ribbon('M28 19 Q64 24 100 19', 1.8), '#141316', r=0.9, puff=1.2, ink=0.5, shadow=0.6)
    ic.ball(64, 22, 3, '#141316', puff=1.2, spec=0.1)
    waraji(ic, 108, 126, 3.0, False)
    waraji(ic, 90, 130, 3.2, True)
    ic.save(OUT + '/bot2.webp')


def nodachi():
    """The Nodachi: a long blade in a black lacquered scabbard, gold fittings, a crimson-wrapped hilt, its crimson cord and tassel."""
    ic = Icon()
    lac = dict(sheen=0.18, spec=0.45, gloss=28, grain=0.02)
    g = rot(14, 126, -38)
    L = 150
    # The cord from the guard, hanging down and swinging.
    gx, gy = g(104, 0)
    ic.part(ribbon(f'M{gx} {gy + 2} C{gx + 2} {gy + 18} {gx - 8} {gy + 26} {gx - 4} {gy + 40}', 2), '#b02a22', r=1, puff=1.4, ink=0.5, shadow=0.8, h=0.25 * np.sin((xx + yy) * 1.8 * np.pi))
    tx, ty = gx - 4, gy + 40
    ic.ball(tx, ty, 2.6, '#8e2019', puff=1.3, spec=0.15)
    for i in range(6):
        ic.part(ribbon(f'M{tx - 2.2 + i * 0.9} {ty + 1} L{tx - 3 + i * 1.2} {ty + 10 + (i % 2)}', 0.9), '#a82222', r=0.4, puff=1.1, ink=0.3, shadow=0.5)
    sc = mask('M0 -5.2 L104 -5.6 L104 5.6 L0 5 Q-5 0 0 -5.2 Z', g)
    ic.part(sc, '#1c1b20', r=5, puff=1.3, shadow=0.9, h=noise(4, 241) * 0.05, **lac)
    for x in (34, 70):
        ic.part(mask(f'M{x} -6 L{x + 4} -6 L{x + 4} 6 L{x} 6 Z', g), RGOLD, r=1.5, puff=1.3, ink=0.6, shadow=0.7, spec=0.55, gloss=24, metal=0.5)
    ic.part(mask('M-3.6 -5 L6 -5.4 L6 5.4 L-3.6 4.6 Q-7.6 0 -3.6 -5 Z', g), RGOLD, r=2, puff=1.3, ink=0.7, shadow=0.8, spec=0.55, gloss=24, metal=0.5)
    ic.part(mask('M100 -6.2 L105 -6.2 L105 6.2 L100 6.2 Z', g), RGOLD, r=1.5, puff=1.3, ink=0.6, shadow=0.7, spec=0.55, gloss=24, metal=0.5)
    # The guard: a dark iron disc edged gold, seen edge-on.
    ic.part(mask('M105 -10 L109 -10 L109 10 L105 10 Z', g), '#26252a', r=1.8, puff=1.2, ink=0.8, shadow=0.9, spec=0.35, metal=0.4)
    ic.part(mask('M105 -10 L109 -10 L109 -8.6 L105 -8.6 Z', g) | mask('M105 8.6 L109 8.6 L109 10 L105 10 Z', g), RGOLD, r=0.6, puff=1, ink=0.3, metal=0.5, spec=0.5)
    # The hilt, crimson wrap in diamonds over black.
    grip = mask('M109 -4.4 L144 -4.0 L144 4.0 L109 4.4 Z', g)
    ic.part(grip, '#141316', r=2.4, puff=1.3, ink=0.9, shadow=0.9, spec=0.2)
    ox, oy = g(0, 0); t = np.deg2rad(-38)
    al = (xx - ox) * np.cos(t) + (yy - oy) * np.sin(t); ac = -(xx - ox) * np.sin(t) + (yy - oy) * np.cos(t)
    for sg in (1, -1):
        band = np.abs(((al + sg * ac * 1.4) / 6.2) % 1 - 0.5) < 0.17
        ic.part(grip & band, '#b02a22', r=0.8, puff=1.3, ink=0.35, shadow=0.5, spec=0.2, gloss=14)
    ic.part(mask('M143 -4.6 L149 -4.2 Q151 0 149 4.2 L143 4.6 Z', g), RGOLD, r=2, puff=1.4, ink=0.7, shadow=0.8, spec=0.55, gloss=24, metal=0.5)
    ic.save(OUT + '/back3.webp')


# ---------------------------------------------------------------------------------------------------------- The Outlaw
SILVER = '#d4d7dd'


def concho(ic, x, y, r, col=SILVER):
    ic.part(disc(x, y, r), col, r=r * 0.7, puff=1.3, ink=0.6, shadow=0.8, spec=0.6, gloss=26, metal=0.6)
    a = np.arctan2(yy - y, xx - x)
    ic.part(disc(x, y, r * 0.62) & (np.cos(a * 8) > 0.2), col, r=0.4, puff=0.8, ink=0, shadow=0, metal=0.6, spec=0.4)
    ic.part(disc(x, y, r * 0.24), '#8a8e96', r=0.5, puff=1, ink=0.2, shadow=0, metal=0.5, spec=0.4)


def brim():
    """Dead Man's Brim: a flat black brim, the crown creased with a dent each side, a band of silver conchos, a bullet hole through it."""
    ic = Icon()
    felt_c, brim_c, band_c, hole = '#2b231a', '#231c15', '#4c3626', '#d9c9a0'
    felt = dict(sheen=0.12, spec=0.05, gloss=8, grain=0.06)
    nap = noise(3, 301) * 0.3 + noise(0.5, 302) * 0.05 + noise(9, 303) * 0.4
    br = mask('M4 92 C4 78 36 72 72 72 C108 72 140 78 140 92 C140 104 108 112 72 112 C36 112 4 104 4 92 Z')
    ic.part(br, brim_c, r=8, puff=0.55, h=nap + fold('M16 98 Q72 112 128 98', 4, -0.6) + fold('M8 86 C10 80 24 78 30 80', 2, 0.9) + fold('M114 80 C120 78 134 80 136 86', 2, 0.9), shadow=0.6, **felt)
    ic.stitch('M8 94 C14 104 40 109.5 72 109.5 C104 109.5 130 104 136 94', '#5a4a38', 0.45, 2, None, 0.45)
    crown = mask('M38 90 C36 70 38 50 42 36 C52 32 62 34 72 38 C82 34 92 32 102 36 C106 50 108 70 106 90 C96 96 48 96 38 90 Z')
    h = nap + fold('M72 38 Q71 50 72 62', 2.6, -2.2) + fold('M52 46 Q48 60 50 72', 4, -2) + fold('M92 46 Q96 60 94 72', 4, -2) + fold('M42 38 Q72 34 102 38', 2.2, 1.3)
    ic.part(crown, felt_c, r=14, puff=1.0, h=h, shadow=0.9, **felt)
    band = mask('M37.4 78 C50 84 94 84 106.6 78 L106 90 C96 96 48 96 38 90 Z')
    ic.part(band, band_c, r=3, puff=0.8, ink=1, shadow=0.6, h=noise(2, 304) * 0.15, spec=0.2, gloss=18, sheen=0.1, grain=0.05)
    for x in (44, 58, 72, 86, 100):
        concho(ic, x, 86 + 0.002 * (x - 72) ** 2, 3.6)
    # The bullet hole, torn, light through it.
    ic.part(disc(88, 56, 4.2), '#120e0a', r=1.4, puff=-0.8, ink=0.3, shadow=0)
    ic.part(disc(88.6, 56.6, 2.3), hole, r=1, puff=0.4, ink=0, shadow=0, glow=1.1)
    for a in range(6):
        t = a * 1.05 + 0.3
        ic.part(ribbon(f'M{88 + 4 * np.cos(t)} {56 + 4 * np.sin(t)} L{88 + 6.2 * np.cos(t)} {56 + 6.2 * np.sin(t)}', 1.2), felt_c, r=0.5, puff=1.2, ink=0.3, shadow=0.5, grain=0.05)
    # The rattlesnake's rattle on its thong from the back of the brim.
    ic.part(ribbon('M14 96 C12 104 14 110 12 116', 1.6), band_c, r=0.8, puff=1.2, ink=0.5, shadow=0.7, grain=0.05)
    for k in range(6):
        w, y = 4.6 - k * 0.55, 118 + k * 3.6
        ic.part(disc(12.5, y, w, 2.1), '#d2c29a' if k % 2 == 0 else '#a8966c', r=1.6, puff=1.3, ink=0.6, shadow=0.8, spec=0.25, gloss=18, h=noise(0.6, 305) * 0.05)
    ic.save(OUT + '/cap3.webp')


def rag():
    """The Dust Rag: a bandana pulled up over the nose, its point hanging below the chin, a worn bone-white pattern along its edges."""
    ic = Icon()
    cloth = '#5e1a17'
    cot = dict(sheen=0.08, spec=0.04, gloss=8, grain=0.06)
    weave_ = noise(4, 311) * 0.3 + weave(2.4, 0.06)
    for s in (-1, 1):
        g = side(s)
        ic.part(ribbon('M52 36 C60 42 64 54 62 68', 4.4, g), '#4e1513', r=2, puff=1.1, ink=1, shadow=0.7, h=weave_ * 0.5, **cot)
        ic.part(ribbon('M54 37 C64 40 68 48 68 60', 3.6, g), '#45120f', r=1.6, puff=1.1, ink=1, shadow=0.7, h=weave_ * 0.5, **cot)
    face = mask('M16 40 C44 28 100 28 128 40 C124 66 100 100 72 128 C44 100 20 66 16 40 Z')
    h = weave_ + fold('M24 48 C40 62 56 82 70 120', 3, -1.4) + fold('M120 48 C104 62 88 82 74 120', 3, -1.4) + fold('M40 44 C54 56 64 74 72 100', 2.4, 1.2)
    h = h + fold('M104 44 C90 56 80 74 72 100', 2.4, 1.2) + fold('M22 38 Q72 30 122 38', 3, 1)
    ic.part(face, cloth, r=12, puff=0.95, h=h, shadow=0.9, **cot)
    # The worn pattern along the two lower edges: rings and dots.
    for s in (-1, 1):
        for i in range(8 if s < 0 else 7):
            t = i / 8
            x = 72 + s * (52 - t * 48)
            y = 46 + t * 74 - 0.0 * t
            ic.part(disc(x - s * 5.6, y - 3.2, 2.0) & ~disc(x - s * 5.6, y - 3.2, 1.1), '#d8cdb2', r=0.4, puff=0.6, ink=0, shadow=0, h=weave_ * 0.3)
            if i < 8:
                ic.part(disc(x - s * (5.6 + 2.8), y + 1.6, 0.8), '#d8cdb2', r=0.4, puff=0.6, ink=0, shadow=0)
    ic.stitch('M20 41 C46 30.5 98 30.5 124 41', '#e8dcc4', 0.45, 2.4, None, 0.4)
    ic.save(OUT + '/mask3.webp')


def duster():
    """The Long Ride Duster: dust brown, a shoulder cape, open over a black vest with silver buttons; a gun belt of brass, the revolver at the hip."""
    ic = Icon()
    coat, far, vest, belt, brass, bone = '#5c4a37', '#443629', '#201b1d', '#5c3e25', '#d4a444', '#e6dcc2'
    cv = dict(sheen=0.1, spec=0.05, gloss=8, grain=0.05)
    dust = noise(5, 321) * 0.35 + twill(0.04) + noise(1.2, 322) * 0.05
    dusty = lambda c: mix(c, '#d2b88c', np.clip(noise(8, 323) * 0.08 + (yy - 100) / 300, 0, 0.18)[..., None])
    for s in (-1, 1):
        g = side(s)
        sl = mask('M34 22 C46 24 54 34 56 48 C60 70 62 92 62 112 C56 116 48 116 42 114 C42 92 38 70 32 52 Z', g)
        h = dust + fold('M55 60 Q46 66 38 62', 2, 1.2, g) + fold('M58 80 Q50 86 41 82', 1.8, -1.1, g) + fold('M60 98 Q52 103 43 99', 2, 1.2, g)
        ic.part(sl, dusty(coat if s < 0 else far), r=10, puff=1.05, h=h, **cv)
        ic.part(mask('M41 104 C48 108 56 107 63 103 L64 114 C57 119 48 119 41.5 116 Z', g), dusty('#4e3e2e'), r=3, puff=1, ink=1, shadow=0.7, h=dust * 0.5, **cv)
        ic.part(mask('M43 116 L62 115 L61 122 C55 125 48 125 44 123 Z', g), '#151214', r=2.5, puff=1.1, ink=0.9, shadow=0.7, spec=0.25, gloss=18)
    body = mask('M36 22 L72 30 L108 22 L112 34 C110 70 112 104 116 140 Q100 142 80 141 L72 116 L64 141 Q44 142 28 140 C32 104 34 70 32 34 Z')
    h = dust
    for p, w, a in (('M40 70 C38 100 36 120 34 140', 3, 1.4), ('M104 70 C106 100 108 120 110 140', 3, 1.4), ('M52 100 C50 116 48 128 46 140', 2.4, -1.2), ('M92 100 C94 116 96 128 98 140', 2.4, -1.2)):
        h = h + fold(p, w, a)
    ic.part(body, dusty(coat), r=14, puff=0.95, h=h, shadow=0.8, **cv)
    # The vest down the open front, silver buttons.
    ic.part('M58 30 L86 30 L84 92 L72 98 L60 92 Z', vest, r=5, puff=0.8, ink=1, shadow=0.9, h=noise(3, 324) * 0.15, sheen=0.1, spec=0.1, gloss=12)
    ic.part('M64 28 L80 28 L72 46 Z', '#4a3a2c', r=2, puff=0.6, ink=0.8, shadow=0.6, **cv)
    for y in (52, 62, 72, 82):
        ic.ball(72, y, 1.6, '#c4c7ce', spec=0.6, gloss=28, metal=0.5)
    # The open fronts, their edges.
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M12 28 L16 30 C16 60 15 90 14 118 L8 141 L2 140 L8 116 C9 90 10 60 10 30 Z', g) & body, dusty('#4a3b2c'), r=2.4, puff=1, ink=0.8, shadow=0.8, h=dust * 0.5, **cv)
    # The gun belt of brass rounds, the buckle, the holster and the revolver's bone grip.
    gb = mask('M32 96 Q72 108 114 94 L115 104 Q72 118 31 106 Z')
    ic.part(gb, belt, r=3, puff=0.8, ink=1, shadow=0.9, spec=0.25, gloss=18, sheen=0.1, grain=0.05, h=noise(2, 325) * 0.1)
    for i in range(13):
        t = i / 12
        x = 36 + t * 74
        y = 101 + 10 * np.sin(t * np.pi) * 0.6 - 1
        if abs(x - 72) < 8: continue
        ic.part(mask(f'M{x - 1.1} {y - 3.4} L{x + 1.1} {y - 3.4} L{x + 1.1} {y + 3} L{x - 1.1} {y + 3} Z'), brass, r=0.8, puff=1.4, ink=0.4, shadow=0.6, spec=0.6, gloss=26, metal=0.6)
    ic.part(mask('M65 100 L79 100 L79 112 L65 112 Z') & ~mask('M68 103 L76 103 L76 109 L68 109 Z'), '#c4c7ce', r=1.6, puff=1.3, ink=0.8, shadow=0.8, spec=0.5, metal=0.6)
    hol = mask('M96 102 L110 100 L108 132 Q103 136 98 132 Z')
    ic.part(hol, '#4e311b', r=4, puff=1.1, ink=1, shadow=1, spec=0.25, gloss=18, grain=0.05, h=noise(2, 326) * 0.12)
    ic.stitch('M98.6 104 L97.6 131', '#a07e56', 0.4, 1.8, None, 0.6)
    ic.part(mask('M99 90 C104 86 110 88 110 94 L110 103 L99 104 Z'), bone, r=3, puff=1.3, ink=0.9, shadow=0.9, spec=0.3, gloss=18, h=noise(1, 327) * 0.08)
    ic.part(mask('M98 98 L112 97 L112 102 L98 103 Z'), '#76797f', r=1.2, puff=1.2, ink=0.7, shadow=0.6, metal=0.6, spec=0.5)
    # The shoulder cape and the collar turned up behind the neck.
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M14 22 C30 16 44 18 50 26 C56 36 58 48 56 60 C44 64 30 62 22 56 C20 46 18 34 14 28 Z', g), dusty(coat if s < 0 else far), r=8, puff=1.05, shadow=1, h=dust + fold('M30 22 C40 34 44 46 44 60', 2.4, 1.2, g) + fold('M20 30 C28 40 34 50 36 60', 2, -1, g), **cv)
        ic.stitch('M22 54.5 C32 59.5 44 60.5 54.5 57', '#2c2218', 0.4, 2, g, 0.5)
    ic.part('M46 12 C58 8 86 8 98 12 L96 26 C86 20 58 20 48 26 Z', dusty('#4a3b2c'), r=4, puff=1, ink=1, shadow=1, h=dust * 0.6 + fold('M50 18 Q72 13 94 18', 1.6, 0.6), **cv)
    ic.save(OUT + '/top4.webp')


def spurboot(ic, ox, oy, k, near_):
    """A pointed riding boot, an underslung heel, a star spur (wardrobe.js chaps boot), from the side."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    lea = dict(spec=0.3, gloss=20, sheen=0.12, grain=0.05)
    ic.part(mask('M-3.4 -9 Q0 -10 3 -9 L3.2 -2.4 C6 -2 8.4 -.6 10.4 1.4 Q10.6 2.4 9.4 2.4 L-1 2.4 L-1.6 3.6 L-3.6 3.6 L-3.6 -2 Z', g), '#30231a' if near_ else '#271c15', r=1.8 * k, puff=1.0, shadow=0.8,
            h=noise(2, 331) * 0.2 + fold('M-3 -5 Q0 -4.4 3 -5', 0.7, -0.6, g) + fold('M3.4 -1.8 Q7 -.6 9.6 1.6', 0.6, 0.6, g), **lea)
    ic.part(ribbon('M-3.2 -8.8 Q0 -9.6 3 -8.8', 0.9 * k, g), '#5c4432', r=0.5 * k, puff=1, ink=0.5, shadow=0.5, **lea)
    ic.stitch('M-2.4 -7.6 L-2.4 1', '#8a6a48', 0.35, 1.6, g, 0.5)
    # The spur.
    sx, sy = g(-5.6, 0.2)
    ic.part(ribbon(f'M{g(-3.4, .2)[0]} {g(-3.4, .2)[1]} L{sx} {sy}', 0.5 * k), SILVER, r=0.3 * k, puff=1.2, ink=0.4, shadow=0.6, metal=0.6, spec=0.5)
    a = np.arctan2(yy - sy, xx - sx); rr = np.hypot(xx - sx, yy - sy)
    star = rr < (1.0 + 0.9 * (np.cos(a * 6) > 0.5)) * 0.9 * k
    ic.part(star, SILVER, r=0.3 * k, puff=1.2, ink=0.4, shadow=0.7, metal=0.6, spec=0.6, gloss=26)


def chaps():
    """Rattler Chaps: black trousers under dark leather chaps, silver conchos down the outside, pointed boots with star spurs."""
    ic = Icon()
    leg_c, far_c, lea_c, lea_d = '#26242b', '#1b191e', '#6e4629', '#4e311b'
    cl = dict(sheen=0.09, spec=0.04, gloss=8, grain=0.04)
    lea = dict(spec=0.28, gloss=18, sheen=0.12, grain=0.06)
    cotton = noise(5, 341) * 0.4 + twill(0.045)
    grain = noise(3, 342) * 0.25 + noise(0.7, 343) * 0.05
    for s, col, lc in ((1, far_c, lea_d), (-1, leg_c, lea_c)):
        g = side(s, 62)
        leg = mask('M-1 20 L32 18 C33 44 33 84 31 124 Q22 127 11 125 C11 96 8 70 -1 50 Z', g)
        ic.part(leg, col, r=12, puff=1.0, h=cotton + fold('M12 110 Q22 115 31 110', 2, 1), **cl)
        ch = mask('M2 22 L35 20 C38 48 40 84 38 118 Q24 122 9 118 C8 90 6 60 2 40 Z', g)
        h = grain + fold('M10 30 C12 60 14 90 14 116', 2.6, 1.3, g) + fold('M20 30 C22 60 24 90 24 118', 2.6, -1.2, g) + fold('M4 60 Q20 66 36 58', 3, 0.7, g)
        ic.part(ch, lc, r=8, puff=1.0, h=h, shadow=0.9, **lea)
        ic.stitch('M33.4 24 C36 50 37.6 84 35.6 115', '#b08a5a', 0.45, 2, g, 0.6)
        for i in range(5):
            y = 34 + i * 17
            ic.part(ribbon('M33 {0} L39 {1}'.format(y, y + 0.6), 1.6, g), '#3a2414', r=0.8, puff=1, ink=0.5, shadow=0.5)
            concho(ic, *g(36.6 + i * 0.4, y), 2.8 if s < 0 else 2.4)
    ic.part('M30 12 Q62 7 94 12 L93 24 L31 24 Z', '#0d0d0f', r=3, puff=0.4, ink=1, sheen=0.02)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', lea_c, r=3, puff=0.8, h=grain * 0.6, shadow=0.8, ink=1, **lea)
    ic.stitch('M31 17.6 Q62 13.6 93 17.6', '#b08a5a', 0.4, 2, None, 0.55).stitch('M31 23.8 Q62 27.6 93 23.8', '#b08a5a', 0.4, 2, None, 0.55)
    ic.part('M54 11.5 L70 11.5 Q72 11.5 72 13.5 L72 28.5 Q72 30.5 70 30.5 L54 30.5 Q52 30.5 52 28.5 L52 13.5 Q52 11.5 54 11.5 Z', SILVER, r=2.4, puff=1.1, ink=1.1, spec=0.55, gloss=24, metal=0.6, shadow=0.8)
    ic.part('M56.5 15 L67.5 15 L67.5 27 L56.5 27 Z', '#3a2a1a', r=1.4, puff=0.6, ink=0.7)
    a = np.arctan2(yy - 21, xx - 62)
    ic.part(disc(62, 21, 4.2) & (np.cos(a * 4) > -0.2), '#b8bcc4', r=0.8, puff=1, ink=0.4, metal=0.6, spec=0.5)
    spurboot(ic, 112, 122, 3.0, False)
    spurboot(ic, 93, 127, 3.2, True)
    ic.save(OUT + '/bot3.webp')


def roll():
    """The Trail Roll: a striped blanket rolled and strapped, a lariat coiled behind it, a canteen hanging below."""
    ic = Icon()
    a_c, b_c, strap, rope, can, canD = '#702824', '#30231f', '#4c3521', '#a08055', '#6e6960', '#4a4640'
    lea = dict(spec=0.28, gloss=18, sheen=0.1, grain=0.05)
    # The lariat coil, behind.
    for i, r_ in enumerate((34, 30.5, 27)):
        ring = (np.abs(np.hypot((xx - 72) / 1.0, (yy - 50) / 0.7) - r_) < 1.7)
        ic.part(ring, rope, r=1.2, puff=1.4, ink=0.5, shadow=0.7, h=0.3 * np.sin((np.arctan2(yy - 50, xx - 72) * 40)), spec=0.08, grain=0.06)
    # The canteen's strap and the canteen.
    ic.part(ribbon('M50 60 C46 80 52 96 62 104', 3), strap, r=1.4, puff=1, ink=0.7, shadow=0.7, **lea)
    ic.part(ribbon('M94 60 C98 80 92 96 82 104', 3), strap, r=1.4, puff=1, ink=0.7, shadow=0.7, **lea)
    body = disc(72, 116, 22, 21)
    ic.part(body, can, r=14, puff=1.25, h=noise(3, 351) * 0.1 + 0.2 * np.exp(-((np.hypot(xx - 72, yy - 116) - 17) / 1.2) ** 2), shadow=0.9, spec=0.35, gloss=18, metal=0.25, grain=0.05)
    ic.part(np.abs(np.hypot(xx - 72, yy - 116) - 21) < 1.6, canD, r=1, puff=1.2, ink=0.4, shadow=0.4, metal=0.3, spec=0.3)
    wool = noise(2.2, 352) * 0.3
    ic.part(disc(72, 116, 15) & ~disc(72, 116, 13.2), '#5a4a38', r=0.6, puff=0.6, ink=0, shadow=0, h=wool * 0.3)
    ic.part(mask('M66 92 L78 92 L77 100 L67 100 Z'), '#7e7a70', r=2, puff=1.2, ink=0.8, shadow=0.8, metal=0.5, spec=0.5)
    ic.part(mask('M67.6 86 L76.4 86 L76 93 L68 93 Z'), '#3a2a1a', r=2, puff=1.2, ink=0.8, shadow=0.7, spec=0.2)
    # The roll: a fat cylinder across, stripes, two straps; its spiral end.
    rl = mask('M20 34 Q72 26 124 34 Q132 46 124 60 Q72 68 20 60 Q12 46 20 34 Z')
    u = (xx - 72) / 52
    stripe = (np.abs(((xx - 6) / 14) % 1 - 0.5) < 0.16) | (np.abs(((xx - 6) / 14) % 1 - 0.5) > 0.44)
    pic = np.where(stripe[..., None], hexc(b_c), hexc(a_c)) + 0 * xx[..., None]
    pic = np.where((np.abs(((xx - 6) / 14) % 1 - 0.5) < 0.05)[..., None], hexc('#c8b896') * 0.8, pic)
    ic.part(rl, pic, r=14, puff=1.4, h=noise(3, 353) * 0.25 + weave(2.2, 0.08) + fold('M24 40 Q72 34 120 40', 3, 0.6), shadow=0.9, sheen=0.08, spec=0.05, gloss=8, grain=0.06)
    rr = np.hypot((xx - 124) / 0.62, yy - 47); ang = np.arctan2(yy - 47, xx - 124)
    end = disc(124, 47, 8.2, 13)
    ic.part(end, '#5a2220', r=2.4, puff=0.8, h=0.6 * np.cos((rr * 0.62 - ang / (2 * np.pi) * 3.2) * 2 * np.pi), shadow=0.4, spec=0.04, grain=0.06)
    for x in (44, 100):
        ic.part(ribbon(f'M{x} 26 Q{x + 3} 46 {x} 66', 5.6) & (rl | ribbon(f'M{x} 25 L{x} 67', 5.6)), strap, r=2, puff=0.8, ink=0.9, shadow=0.8, **lea)
        ic.part(mask(f'M{x - 3.8} 52 L{x + 4.8} 52 L{x + 4.8} 60 L{x - 3.8} 60 Z') & ~mask(f'M{x - 1.8} 54 L{x + 2.8} 54 L{x + 2.8} 58 L{x - 1.8} 58 Z'), '#c4c7ce', r=1.2, puff=1.2, ink=0.7, shadow=0.7, metal=0.6, spec=0.5)
    ic.save(OUT + '/back4.webp')


# ---------------------------------------------------------------------------------------------------------- The Stalker
def scales(sx=4.2, sy=3.4, a=0.5, seed=0):
    """Croc hide: rounded plates in staggered rows, each a little dome."""
    wx, wy = noise(2.5, seed + 7) * 0.9, noise(2.5, seed + 8) * 0.9
    v = (yy + wy) / sy
    row = np.floor(v)
    u = (xx + wx) / sx + 0.5 * (row % 2)
    du, dv = u - np.floor(u) - 0.5, v - row - 0.5
    d = np.clip(du ** 2 * 3.6 + dv ** 2 * 3.0, 0, 1)
    size = 0.7 + 0.3 * np.clip(noise(3, seed + 9), -1, 1)
    return a * size * (1 - d) ** 1.2 + noise(1.5, seed) * 0.08 + noise(5, seed + 10) * 0.25


def caked(base, seed, k=0.7, col='#5c4832', lo=0.0, hi=1.0):
    """Mud over a cloth as a picture: patches, heavier toward the bottom between lo and hi (units of y)."""
    n = noise(3, seed) * 0.6 + noise(1, seed + 1) * 0.4
    w = np.clip((yy - lo) / max(hi - lo, 1), 0, 1)
    m = np.clip((n + w * 2.2 - 1.2) * 1.6, 0, 1) * k
    return mix(base, col, m[..., None]), m


def shred(path, w, seed):
    """A torn strip: a ribbon whose edges wander and bite in."""
    return near(path) < w / 2 * (0.84 + 0.2 * np.clip(noise(1.4, seed), -1.5, 1.5))


def crocjaw():
    """The Croc Jaw: a crocodile's head worn as a helm: its upper jaw over the brow, teeth hanging, its gold slit eye on top, scutes down the back."""
    ic = Icon()
    hide, hideD, tooth, gum, eye, ridge = '#2d3c29', '#1f2a1d', '#e6dcc0', '#5a1c16', '#e8b03a', '#425638'
    hd = dict(sheen=0.14, spec=0.2, gloss=16, grain=0.05)
    # Inside the helm, under its rim.
    ic.part('M12 100 C34 112 70 114 92 102 L92 114 C70 124 34 122 12 112 Z', '#121610', r=4, puff=-0.3, ink=1.1, shadow=0)
    dome = mask('M10 106 C4 80 16 52 40 44 C60 38 82 42 94 54 C100 68 100 90 92 106 C70 116 30 116 10 106 Z')
    ic.part(dome, mix(hide, hideD, np.clip((70 - xx) / 60, 0.4, 0.85)[..., None]), r=18, puff=1.0, h=scales(4.4, 3.6, 0.4, 401), shadow=0.9, **hd)
    # The scutes down the back of the head.
    for row, off in ((0, 0), (1, 7)):
      for i in range(6):
        t = i / 5
        x, y = 16 + off * 0.6 + t * 44, 92 - off * 0.2 - t * 44 + t * t * 10
        ic.part(mask(f'M{x - 3.4} {y + 2.4} L{x - 1.4} {y - 4.6} L{x + 3} {y - 5.2} L{x + 4} {y + 2} Z'), ridge, r=1.8, puff=1.3, ink=0.8, shadow=0.9, spec=0.3, gloss=18, grain=0.06)
    # Teeth hanging under the jaw, then the jaw over them, gum along its underside.
    for i, x in enumerate(np.linspace(84, 132, 9)):
        ln = 9 + 5 * (i % 3 == 1) + 2 * (i % 4 == 0) - (x - 84) * 0.05
        y0 = 80 + (x - 84) * -0.08
        ic.part(mask(f'M{x - 2.6} {y0} C{x - 2} {y0 + ln * 0.5} {x - 0.6} {y0 + ln * 0.8} {x + 0.6} {y0 + ln} C{x + 1.2} {y0 + ln * 0.6} {x + 2.4} {y0 + ln * 0.3} {x + 2.6} {y0} Z'), tooth, r=1, puff=1.3, ink=0.5, shadow=0.8, spec=0.3, gloss=20)
    jaw = mask('M74 52 C96 52 118 56 132 60 C141 62 143 71 136 75 C130 77 126 76 120 78 C112 80 108 78 100 81 C94 83 88 81 76 86 Z')
    ic.part(jaw, mix(hide, hideD, 0.4), r=10, puff=1.1, h=scales(3.2, 2.6, 0.35, 402) + fold('M78 56 C98 55 118 58 136 64', 1.6, 0.8) + fold('M80 70 C100 70 118 70 134 70', 2.4, -0.5), shadow=1, **hd)
    ic.part(ribbon('M76 85 C88 81 94 83 100 81 C108 78 112 80 120 78 C126 76 130 77 136 75', 2.2) & jaw, gum, r=1, puff=0.8, ink=0.5, shadow=0, spec=0.2)
    ic.part(disc(134, 61, 4.6, 3.6), hide, r=3, puff=1.5, ink=0.8, shadow=0.8, h=scales(2, 2, 0.2, 403), **hd)
    for dx in (-1.6, 1.6):
        ic.part(disc(134 + dx, 60, 0.8, 0.6), '#0c100a', r=0.5, puff=-0.4, ink=0, shadow=0)
    # The beast's eye: a raised brow and a gold eye with a slit.
    ic.part(mask('M64 54 C62 40 72 32 86 36 C92 40 90 48 86 54 Z'), mix(hide, hideD, 0.3), r=6, puff=1.4, ink=1, shadow=1, h=scales(3, 2.6, 0.3, 404), **hd)
    ic.part(ribbon('M65 42 C69 35 78 33 87 38', 2.4), ridge, r=1.2, puff=1.3, ink=0.6, shadow=0.7, spec=0.3, gloss=18)
    ic.part(disc(76, 45, 4.4, 2.8), eye, r=2.4, puff=1.3, ink=0.8, shadow=0.6, spec=0.6, gloss=30, glow=0.9)
    ic.part(disc(76, 45, 0.8, 2.6), '#120c04', r=0.5, puff=0.5, ink=0, shadow=0)
    ic.save(OUT + '/cap4.webp')


def veil():
    """The Mud Veil: swamp cloth over the lower face, caked in mud, hanging in torn strips below the chin."""
    ic = Icon()
    cloth = '#40382a'
    strips = ['#3c4630', '#55503a', '#2c3324', '#64543a', '#424e2c']
    cot = dict(sheen=0.06, spec=0.03, gloss=6, grain=0.08)
    rough = noise(3, 411) * 0.4 + weave(2.0, 0.08) + noise(0.6, 412) * 0.08
    rng = np.random.default_rng(413)
    # The strips, behind the cloth, cut uneven.
    for i in range(11):
        x = 30 + i * 8.4 + rng.uniform(-1.5, 1.5)
        ln = 22 + rng.uniform(0, 22) - abs(x - 72) * 0.25
        bend = rng.uniform(-4, 4)
        p = f'M{x} 80 C{x + bend} {84 + ln * 0.4} {x - bend} {84 + ln * 0.7} {x + bend * 0.5} {86 + ln}'
        pic, _ = caked(strips[i % 5], 420 + i, 0.6, lo=86, hi=86 + ln)
        ic.part(shred(p, 6.8 - (i % 3) * 0.8, 520 + i), pic, r=1.6, puff=0.55, ink=0.55, shadow=0.8, h=rough * 0.6 + fold(p, 0.8, -0.5), **cot)
        for k_ in (-1.6, 0.4, 2.2):
            ic.part(ribbon(f'M{x + bend * 0.5 + k_} {85 + ln} L{x + bend * 0.5 + k_ * 1.4} {89 + ln + (k_ > 0)}', 1.0), strips[(i + 2) % 5], r=0.4, puff=0.6, ink=0.4, shadow=0.4)
    face = mask('M24 44 C46 32 98 32 120 44 C124 62 116 82 104 92 C84 98 60 98 40 92 C28 82 20 62 24 44 Z')
    pic, mud = caked(cloth, 414, 0.8, lo=40, hi=96)
    h = rough + mud * 0.6 + fold('M32 52 C48 64 62 76 70 92', 2.6, -1.2) + fold('M112 52 C96 64 84 76 76 92', 2.6, -1.2) + fold('M30 44 Q72 36 114 44', 3, 0.8)
    ic.part(face, pic, r=12, puff=0.95, h=h, shadow=0.9, **cot)
    ic.stitch('M27 46 C48 35.5 96 35.5 117 46', '#7a6e52', 0.5, 2.6, None, 0.45)
    # Ties at the corners.
    for s in (-1, 1):
        g = side(s)
        ic.part(ribbon('M48 42 C54 50 54 60 50 70', 3.4, g), '#3a3226', r=1.6, puff=0.8, ink=0.9, shadow=0.7, h=rough * 0.5, **cot)
    ic.save(OUT + '/mask4.webp')


def mantle():
    """The Ghillie Mantle: a dark olive wrap bound with strips, a mantle of shredded burlap over the shoulders, a rope belt with a hide pouch."""
    ic = Icon()
    near_, far, wrap, rope, bone = '#37422c', '#283020', '#59573c', '#8f7850', '#e2d7bb'
    strips = ['#4e5f3c', '#6e6646', '#3b4631', '#7c6842', '#57693d', '#2f3725']
    cot = dict(sheen=0.07, spec=0.03, gloss=6, grain=0.07)
    rough = noise(4, 431) * 0.4 + weave(2.0, 0.07) + noise(0.6, 432) * 0.07
    rng = np.random.default_rng(433)
    # Forearms bound in strips below the sleeves.
    for s in (-1, 1):
        g = side(s)
        sl = mask('M34 22 C46 24 54 34 56 48 C60 70 62 92 62 116 C56 120 48 120 42 118 C42 92 38 70 32 52 Z', g)
        ic.part(sl, near_ if s < 0 else far, r=10, puff=1.0, h=rough + fold('M54 64 Q46 70 38 66', 2, 1, g), **cot)
        for j in range(6):
            y = 84 + j * 6
            ic.part(ribbon(f'M40 {y + 2} Q52 {y + 5} 63 {y - 1}', 3.4, g) & sl, strips[(j + (s > 0)) % 6], r=1.4, puff=1, ink=0.7, shadow=0.7, h=rough * 0.5, **cot)
        ic.part(ribbon('M50 118 C52 124 50 130 52 136', 2.6, g), strips[3], r=1.2, puff=1, ink=0.7, shadow=0.7, h=rough * 0.4, **cot)
    body = mask('M36 22 L72 28 L108 22 L112 34 C110 70 110 100 112 124 Q72 130 32 124 C34 100 34 70 32 34 Z')
    ic.part(body, near_, r=14, puff=0.95, h=rough, shadow=0.8, **cot)
    for j, (a, b) in enumerate(((40, 60), (54, 74), (70, 88))):
        p = f'M32 {a} Q72 {(a + b) / 2 + 6} 112 {b}'
        ic.part(ribbon(p, 6.4) & body, wrap, r=2.4, puff=1, ink=0.9, shadow=0.8, h=rough * 0.5 + fold(p, 1.2, 0.4), **cot)
    # The rope belt, the hide pouch.
    ic.part(ribbon('M32 104 Q72 112 112 104', 3.4), rope, r=1.6, puff=1.4, ink=0.6, shadow=0.8, h=0.35 * np.sin((xx - yy * 0.8) * 1.4 * np.pi), spec=0.08, grain=0.06)
    ic.part(mask('M84 106 L100 104 L101 122 Q93 128 85 122 Z'), '#394b2f', r=4, puff=1.1, ink=1, shadow=0.9, h=scales(3, 2.6, 0.3, 434), sheen=0.12, spec=0.2, gloss=16)
    ic.part(mask('M83 104 L101 102 L101 110 Q92 113 83 112 Z'), '#283623', r=2.4, puff=1, ink=0.9, shadow=0.8, h=scales(3, 2.6, 0.25, 435), sheen=0.12, spec=0.2, gloss=16)
    # The short skirt of strips at the hips.
    for i in range(12):
        x = 34 + i * 7 + rng.uniform(-1.5, 1.5)
        ln = 12 + rng.uniform(0, 12)
        p = f'M{x} 116 C{x + 1} {120 + ln * 0.4} {x - 2} {120 + ln * 0.7} {x + rng.uniform(-2, 2)} {120 + ln}'
        ic.part(shred(p, 6.4, 500 + i), strips[i % 6], r=1.4, puff=0.55, ink=0.55, shadow=0.8, h=rough * 0.5, **cot)
    # The mantle over the shoulders: ragged strips, layered, over the chest and the tops of the arms.
    for layer in range(3):
        for i in range(15):
            x = 22 + i * 7.2 + rng.uniform(-2, 2)
            top = 14 + 0.012 * (x - 72) ** 2 + layer * 3
            ln = 20 + layer * 8 + rng.uniform(0, 14) - 0.006 * (x - 72) ** 2 * (layer == 0)
            bend = rng.uniform(-3, 3)
            p = f'M{x} {top} C{x + bend} {top + ln * 0.4} {x - bend} {top + ln * 0.7} {x + bend * 0.4} {top + ln}'
            col = strips[(i * 3 + layer) % 6]
            ic.part(shred(p, 7.6 - layer * 0.8, 470 + layer * 20 + i), col, r=1.6, puff=0.55, ink=0.55, shadow=0.9, h=rough * 0.6 + fold(p, 0.9, -0.5), **cot)
            for k_ in (-1.8, 0.2, 2):
                ic.part(ribbon(f'M{x + bend * 0.4 + k_} {top + ln - 1} L{x + bend * 0.4 + k_ * 1.3} {top + ln + 3 + (k_ > 0)}', 1.0), col, r=0.4, puff=0.6, ink=0.4, shadow=0.4)
    ic.save(OUT + '/top5.webp')


def jungleboot(ic, ox, oy, k, near_):
    """A mud-black jungle boot, a lugged sole, mud on the toe (wardrobe.js swamp boot), from the side."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    lea = dict(spec=0.12, gloss=12, sheen=0.08, grain=0.07)
    ic.part(mask('M-3.4 -9 Q0 -10 3.2 -9 L3.4 -2.6 C6 -2.4 8.6 -1.2 9.2 1 L9.2 2.6 L-3.6 2.6 Z', g), '#261e15' if near_ else '#1f1810', r=1.8 * k, puff=1.0, shadow=0.8,
            h=noise(2, 441) * 0.2 + fold('M-3 -5 Q0 -4.4 3.2 -5', 0.6, -0.6, g) + fold('M-3 -2 Q0 -1.4 3.2 -2', 0.6, -0.6, g), **lea)
    for i in range(4):
        ic.part(ribbon(f'M1.2 {-7.6 + i * 1.5} L3.6 {-7.9 + i * 1.5}', 0.5 * k, g), '#5c5739', r=0.3 * k, puff=1, ink=0.3, shadow=0.5)
    pic, _ = caked('#261e15', 442, 0.9, lo=oy - 4 * k, hi=oy + 2 * k)
    ic.part(mask('M-3.4 -1 L9.4 -1 L9.4 2.6 L-3.4 2.6 Z', g) & mask('M-3.4 -9 Q0 -10 3.2 -9 L3.4 -2.6 C6 -2.4 8.6 -1.2 9.2 1 L9.2 2.6 L-3.6 2.6 Z', g), pic, r=1, puff=0.5, ink=0, shadow=0, h=noise(0.8, 443) * 0.4)
    for i in range(6):
        x = -3.2 + i * 2.2
        ic.part(mask(f'M{x} 2.4 L{x + 1.6} 2.4 L{x + 1.4} 3.8 L{x + 0.2} 3.8 Z', g), '#141010', r=0.6, puff=1, ink=0.4, shadow=0.5)
    ic.part(mask('M-3.6 2.2 L9.4 2.2 L9.4 2.9 L-3.6 2.9 Z', g), '#141010', r=0.5, puff=0.6, ink=0.4, shadow=0.4)


def wraps():
    """The Swamp Wraps: olive trousers caked in mud from the knee down, bound at the knee and the shin; mud-black jungle boots."""
    ic = Icon()
    near_, far, band = '#3b4631', '#2b3323', '#5c5739'
    cot = dict(sheen=0.07, spec=0.03, gloss=6, grain=0.06)
    rough = noise(4, 451) * 0.4 + twill(0.05) + noise(0.6, 452) * 0.06
    ic.part('M30 12 Q62 7 94 12 L93 24 L31 24 Z', '#141712', r=3, puff=0.4, ink=1, sheen=0.02)
    for s, col in ((1, far), (-1, near_)):
        g = side(s, 62)
        leg = mask('M-1 20 L32 18 C35 44 36 84 34 124 Q24 128 11 125 C11 96 8 70 -1 50 Z', g)
        pic, mud = caked(col, 453 + s, 0.85, lo=60, hi=126)
        h = rough + mud * 0.7
        for p, w, a in (('M1 44 Q12 48 26 40', 2.2, -1.4), ('M2 52 Q14 56 30 50', 2.4, 1.3), ('M24 26 Q20 60 23 100', 1.1, 0.45)):
            h = h + fold(p, w, a, g)
        ic.part(leg, pic, r=13, puff=1.05, h=h, **cot)
        for y, w_ in ((70, 6.0), (98, 5.2), (110, 5.2)):
            p = f'M8 {y + 2} Q22 {y + 5} 35 {y - 1}'
            ic.part(ribbon(p, w_, g) & leg, band, r=2, puff=1.1, ink=0.8, shadow=0.8, h=rough * 0.5 + fold(p, 0.8, 0.4, g), **cot)
        ic.part(ribbon('M24 72 C26 80 24 86 26 92', 2.2, g), band, r=1, puff=1.1, ink=0.7, shadow=0.7, h=rough * 0.4, **cot)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', '#59573c', r=3, puff=0.8, ink=1, h=rough * 0.6, shadow=0.8, **cot)
    ic.part(ribbon('M29 20.5 Q62 16 95 20.5', 2.2), '#8f7850', r=1, puff=1.3, ink=0.5, shadow=0.6, h=0.3 * np.sin(xx * 1.6 * np.pi))
    jungleboot(ic, 111, 123, 3.0, False)
    jungleboot(ic, 92, 127, 3.2, True)
    ic.save(OUT + '/bot4.webp')


def hidepack():
    """The Croc Hide Pack: scaled hide strapped high, scutes down its spine, the parang sheathed down the side, its grip up past the shoulder."""
    ic = Icon()
    a_c, b_c, blade, grip, cord = '#394b2f', '#283623', '#3a3934', '#6a4628', '#9a7f52'
    hd = dict(sheen=0.14, spec=0.2, gloss=16, grain=0.05)
    lea = dict(spec=0.2, gloss=14, sheen=0.1, grain=0.05)
    for s in (-1, 1):
        g = side(s)
        ic.part(ribbon('M22 30 C44 30 58 52 56 86 C55 106 46 118 36 124', 7, g), '#3a2a1a', r=3.2, puff=1, ink=1.2, h=noise(2, 461) * 0.12, **lea)
    bag = mask('M34 38 Q34 26 48 24 L92 24 Q106 26 106 38 L110 118 Q110 132 96 132 L44 132 Q30 132 30 118 Z')
    pic = mix(a_c, b_c, np.clip((np.abs(xx - 70) - 10) / 40 + 0.3, 0.3, 0.8)[..., None])
    ic.part(bag, pic, r=15, puff=1.05, h=scales(4.4, 3.6, 0.5, 463), shadow=0.9, **hd)
    flap = mask('M31 40 Q31 22 48 20 L92 20 Q109 22 109 40 L110 70 Q106 84 70 88 Q34 84 30 70 Z')
    ic.part(flap, mix(a_c, b_c, 0.35), r=13, puff=1.05, h=scales(3.8, 3.0, 0.45, 464) + fold('M38 48 Q70 54 102 48', 3, 0.8), shadow=1, **hd)
    ic.stitch('M34.6 40 Q35 25 49 23.6 L91 23.6 Q105 25 105.4 40 L106 68 Q103 80 70 84 Q37 80 34 68 Z', '#9a7f52', 0.5, 2.4, None, 0.6)
    # The parang: hide sheath down the right side, the grip up past the top.
    g = rot(114, 134, -97)
    ic.part(mask('M0 -6 L70 -7 L76 -4 L78 4 L0 6 Q-4 0 0 -6 Z', g), b_c, r=4, puff=1.2, shadow=0.9, h=scales(3, 2.4, 0.35, 462), **hd)
    for x in (18, 46):
        ic.part(mask(f'M{x} -7 L{x + 4} -7 L{x + 4} 7 L{x} 7 Z', g), cord, r=1.2, puff=1.2, ink=0.6, shadow=0.7, h=0.3 * np.sin(yy * 3 * np.pi), grain=0.06)
    ic.part(mask('M78 -4.4 L82 -4.8 L82 4.8 L78 4.4 Z', g), blade, r=1.4, puff=1.1, ink=0.7, shadow=0.8, metal=0.5, spec=0.4)
    ic.part(mask('M82 -3.4 L112 -3.6 Q116 -3 116 0 Q116 3 112 3.6 L82 3.4 Z', g), grip, r=2.4, puff=1.3, ink=0.9, shadow=0.9, spec=0.2, gloss=14, grain=0.06,
            h=0.25 * np.sin(((xx - 112) * np.cos(np.deg2rad(-100)) + (yy - 132) * np.sin(np.deg2rad(-100))) * 0.9 * np.pi))
    ic.part(ribbon(f'M{g(114, 0)[0]} {g(114, 0)[1]} C{g(116, 6)[0]} {g(116, 6)[1]} {g(110, 12)[0]} {g(110, 12)[1]} {g(104, 14)[0]} {g(104, 14)[1]}', 1.6), cord, r=0.8, puff=1.3, ink=0.5, shadow=0.7)
    # The scutes down its spine.
    for i in range(8):
        y = 30 + i * 12.4
        ic.part(mask(f'M66 {y + 4} L70 {y - 3} L74 {y + 4} L70 {y + 7} Z'), '#425638', r=1.8, puff=1.4, ink=0.8, shadow=0.9, spec=0.3, gloss=18)
    ic.part(mask('M60 84 L80 84 L80 98 L60 98 Z'), '#3a2a1a', r=2, puff=1, ink=1, shadow=0.9, **lea)
    ic.part(mask('M66 86 L74 86 Q76 91 74 96 L66 96 Q64 91 66 86 Z'), '#e2d7bb', r=1.6, puff=1.3, ink=0.6, shadow=0.7, spec=0.3, gloss=18)
    ic.save(OUT + '/back5.webp')


TILES = dict(cap1=fedora, mask1=silk, top2=double, bot1=pinstripes, back2=cape, cap2=kasa, mask2=menpo, top3=haori, bot2=hakama, back3=nodachi, cap3=brim, mask3=rag, top4=duster, bot3=chaps, back4=roll, cap4=crocjaw, mask4=veil, top5=mantle, bot4=wraps, back5=hidepack)
# ---------------------------------------------------------------------------------------------------------- The Plague Doctor
def physhat():
    """The Physician's Hat: a tall straight crown of waxed black leather, a wide flat brim, a leather band and brass buckle, the waxed hood under it."""
    ic = Icon()
    crown_c, brim_c, band_c, hood_c, brass = '#1f1d21', '#19171b', '#4a3424', '#2c292d', '#cfa448'
    wax = dict(sheen=0.28, spec=0.55, gloss=30, grain=0.03)
    lea = dict(spec=0.28, gloss=18, sheen=0.12, grain=0.05)
    # The hood hanging under the brim: a waxed cowl, gathered.
    hood = mask('M30 96 C30 116 36 132 48 140 L96 140 C108 132 114 116 114 96 Z')
    ic.part(hood, hood_c, r=10, puff=0.9, shadow=0.6, h=noise(3, 501) * 0.15 + fold('M50 104 Q48 122 52 140', 3, -1.4) + fold('M94 104 Q96 122 92 140', 3, -1.4) + fold('M72 104 Q71 124 72 140', 3, 1.2), **wax)
    ic.part(mask('M50 112 C58 122 86 122 94 112 L92 140 L52 140 Z'), '#100e10', r=4, puff=-0.4, ink=1, shadow=0)
    br = mask('M4 96 C4 84 36 78 72 78 C108 78 140 84 140 96 C140 106 108 112 72 112 C36 112 4 106 4 96 Z')
    ic.part(br, brim_c, r=8, puff=0.55, h=noise(3, 502) * 0.1 + fold('M16 102 Q72 114 128 102', 4, -0.6), shadow=0.6, **wax)
    ic.stitch('M8 98 C14 106 40 110 72 110 C104 110 130 106 136 98', '#6a5a46', 0.45, 2, None, 0.45)
    crown = mask('M40 94 L44 18 C58 12 86 12 100 18 L104 94 C92 100 52 100 40 94 Z')
    h = noise(4, 503) * 0.08 + fold('M58 22 L56 92', 4, 0.8) + fold('M44 20 Q72 14 100 20', 2.2, 1.0) + fold('M66 52 Q74 48 82 54', 3, -0.7)
    ic.part(crown, mix(crown_c, '#000000', np.clip((xx - 60) / 120, 0, 0.3)[..., None]), r=10, puff=0.9, h=h, shadow=0.9, **wax)
    # The hard shine down the near front of the crown.
    ic.part(ribbon('M54 24 L52 76', 2.4), '#5d5c66', r=1.2, puff=0.8, ink=0, shadow=0, spec=0.6, gloss=30)
    band = mask('M41.4 74 C54 79 90 79 102.6 74 L103.6 92 C92 98 52 98 40.4 92 Z')
    ic.part(band, band_c, r=3, puff=0.8, ink=1, shadow=0.6, h=noise(2, 504) * 0.12, **lea)
    ic.stitch('M43 77 C56 81 88 81 101 77', '#a07e56', 0.4, 2, None, 0.5)
    ic.part(mask('M78 75 L92 75 L92 93 L78 93 Z') & ~mask('M81.5 78.5 L88.5 78.5 L88.5 89.5 L81.5 89.5 Z'), brass, r=1.6, puff=1.3, ink=0.9, shadow=0.8, spec=0.6, gloss=26, metal=0.6)
    ic.part(ribbon('M76 84 L86 84', 1.4), '#8e7a5a', r=0.6, puff=1.2, ink=0.5, shadow=0.6, metal=0.4, spec=0.4)
    ic.save(OUT + '/cap5.webp')


def beak():
    """The Bone Beak: a waxed leather face piece and a long curved beak of bone-white leather, stitched down its ridge, a brass ring at the root."""
    ic = Icon()
    bone, boneD, face, seam, brass, vent = '#d9cdb1', '#a2937a', '#2a272b', '#5e4c38', '#cfa448', '#231d1a'
    lea = dict(spec=0.3, gloss=20, sheen=0.14, grain=0.05)
    # The straps round the back of the head.
    for y0, y1 in ((40, 30), (74, 82)):
        ic.part(ribbon(f'M30 {y0} C20 {y0 - 2} 10 {y1} 6 {y1 + 4}', 3.4), '#3a2a1e', r=1.6, puff=1.1, ink=0.6, shadow=0.7, **lea)
    fp = mask('M18 34 C30 24 46 24 52 30 L54 92 C46 104 28 104 18 94 C12 76 12 52 18 34 Z')
    ic.part(fp, face, r=10, puff=1.0, h=noise(3, 511) * 0.12 + fold('M24 44 Q20 64 24 88', 3, 1), shadow=0.8, **lea)
    # The eye holes, dark glass.
    ic.part(disc(36, 44, 7, 6.4), '#cfa448', r=2.4, puff=1.3, ink=0.8, shadow=0.8, spec=0.6, gloss=26, metal=0.6)
    ic.part(disc(36, 44, 5, 4.6), '#1a2226', r=2, puff=1.2, ink=0.5, shadow=0, spec=0.8, gloss=40)
    bk = mask('M46 40 C80 34 114 48 136 92 C140 100 138 108 134 108 C126 96 112 86 94 82 C78 80 62 82 48 86 C42 70 42 54 46 40 Z')
    h = noise(3, 512) * 0.08 + fold('M48 52 C82 50 112 64 132 96', 3, 1.2) + fold('M50 80 C78 76 104 82 126 98', 3, -1.0)
    ic.part(bk, mix(bone, boneD, np.clip((yy - 50) / 60, 0, 0.6)[..., None]), r=12, puff=1.2, h=h, shadow=1, **lea)
    ic.stitch('M50 60 C84 56 112 70 132 100', seam, 0.5, 2.2, None, 0.7)
    for x, y in ((60, 54), (68, 53)):
        ic.part(disc(x, y, 1.8, 1.2), vent, r=0.8, puff=-0.6, ink=0.3, shadow=0)
    # The brass ring round the root.
    ic.part(mask('M44 36 C50 34 54 36 56 40 C54 56 54 72 58 88 C54 92 48 92 44 88 C40 72 40 54 44 36 Z'), brass, r=3, puff=1.3, ink=0.9, shadow=0.9, spec=0.6, gloss=26, metal=0.6)
    for y in (44, 62, 80):
        ic.ball(49, y, 1.3, '#e8c870', spec=0.7, gloss=30, metal=0.6)
    ic.save(OUT + '/mask5.webp')


def gown():
    """The Waxed Gown: black and oiled to the ankle, brass buttons to the throat, the hood's cape over the shoulders, a belt with three amber vials."""
    ic = Icon()
    coat, far, belt, brass, vial = '#262429', '#1a191d', '#4a3424', '#cfa448', '#d98a24'
    wax = dict(sheen=0.3, spec=0.5, gloss=28, grain=0.03)
    lea = dict(spec=0.28, gloss=18, sheen=0.12, grain=0.05)
    hw = noise(4, 521) * 0.1
    for s in (-1, 1):
        g = side(s)
        sl = mask('M34 22 C46 24 54 34 56 48 C60 70 62 92 62 110 C56 114 48 114 42 112 C42 92 38 70 32 52 Z', g)
        ic.part(sl, coat if s < 0 else far, r=10, puff=1.05, h=hw + fold('M56 60 Q46 66 38 62', 2, 1.2, g) + fold('M60 90 Q50 96 42 92', 2, -1.1, g), **wax)
        ic.part(mask('M40 102 C48 106 58 106 64 102 L66 116 C58 120 46 120 40 116 Z', g), '#2e2218', r=3, puff=1.1, ink=1, shadow=0.7, **lea)
    body = mask('M36 22 L72 28 L108 22 L112 34 C110 70 112 104 118 142 Q96 144 76 143 L72 120 L68 143 Q48 144 26 142 C32 104 34 70 32 34 Z')
    h = hw
    for p, w, a in (('M44 50 C42 90 38 120 34 142', 3, 1.4), ('M100 50 C102 90 106 120 110 142', 3, 1.4), ('M56 100 C54 116 52 130 50 142', 2.4, -1.2), ('M88 100 C90 116 92 130 94 142', 2.4, -1.2)):
        h = h + fold(p, w, a)
    ic.part(body, coat, r=14, puff=0.95, h=h, shadow=0.8, **wax)
    ic.part(ribbon('M58 34 C60 60 60 90 62 140', 2.2), '#55545e', r=1.1, puff=0.8, ink=0, shadow=0, spec=0.6, gloss=30)
    ic.part(ribbon('M72 30 L72 120', 1.0), '#0c0b0d', r=0.5, puff=-0.4, ink=0, shadow=0)
    for y in (40, 52, 64, 76):
        ic.ball(75.5, y, 1.8, brass, spec=0.7, gloss=30, metal=0.6)
    # The belt, high, its buckle and three vials in loops.
    ic.part(mask('M33 82 Q72 90 111 82 L111 92 Q72 100 33 92 Z'), belt, r=3, puff=0.8, ink=1, shadow=0.9, h=noise(2, 522) * 0.1, **lea)
    ic.part(mask('M78 84 L90 84 L90 96 L78 96 Z') & ~mask('M81 87 L87 87 L87 93 L81 93 Z'), brass, r=1.4, puff=1.3, ink=0.8, shadow=0.8, spec=0.6, metal=0.6)
    for i, x in enumerate((44, 52, 60)):
        y = 78 + (i % 2) * 2
        ic.part(mask(f'M{x - 2.6} {y} L{x + 2.6} {y} L{x + 2.6} {y + 16} Q{x} {y + 19} {x - 2.6} {y + 16} Z'), vial, r=2.2, puff=1.4, ink=0.7, shadow=0.9, spec=0.8, gloss=36, glow=0.7)
        ic.part(mask(f'M{x - 2} {y - 4} L{x + 2} {y - 4} L{x + 2} {y} L{x - 2} {y} Z'), '#3a2c20', r=1, puff=1.2, ink=0.5, shadow=0.6)
    # The hood's cape over the shoulders, the waxed hood behind the neck.
    ic.part('M44 8 C58 2 86 2 100 8 L98 26 C86 20 58 20 46 26 Z', '#2c292d', r=5, puff=1.1, ink=1, shadow=1, h=fold('M50 14 Q72 8 94 14', 1.6, 0.8), **wax)
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M12 22 C30 14 46 16 54 24 C62 36 64 50 62 64 C46 70 28 66 18 58 C16 46 14 34 12 28 Z', g), '#2c292d' if s < 0 else '#221f23', r=9, puff=1.05, shadow=1, h=hw + fold('M30 20 C40 34 44 48 46 64', 2.4, 1.2, g) + fold('M20 30 C28 40 32 52 34 62', 2, -1, g), **wax)
    ic.save(OUT + '/top6.webp')


def tarboot(ic, ox, oy, k, near_):
    """A tall riding boot to the knee, two buckled straps, a turned-down cuff (wardrobe.js tarLeg), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    wax = dict(sheen=0.24, spec=0.5, gloss=28, grain=0.03)
    shaft = mask('M-5 -30 L5 -30 L5.4 -2 C8 -1 11 1 12 3.6 L-5.6 3.6 Z', g)
    ic.part(shaft, '#1c1816' if near_ else '#141110', r=2.4 * k, puff=1.0, shadow=0.8, h=fold('M-4 -20 Q0 -19 4 -20', 0.8, -0.6, g) + fold('M5 -1 Q8 0 11 3', 0.6, 0.6, g), **wax)
    ic.part(ribbon(f'M{g(2, -28)[0]} {g(2, -28)[1]} L{g(2.4, -4)[0]} {g(2.4, -4)[1]}', 0.8 * k), '#4d4a50', r=0.4 * k, puff=0.8, ink=0, shadow=0, spec=0.6, gloss=30)
    ic.part(mask('M-5.6 -33 L5.6 -33 L5.2 -28 L-5.2 -28 Z', g), '#2a2420', r=0.8 * k, puff=1.1, ink=0.6, shadow=0.7, spec=0.25, gloss=18)
    for y in (-22, -12):
        ic.part(mask(f'M-5.4 {y} L5.4 {y} L5.4 {y + 2.4} L-5.4 {y + 2.4} Z', g), '#4a3424', r=0.6 * k, puff=1, ink=0.5, shadow=0.6, spec=0.25, gloss=18)
        ic.part(mask(f'M1.4 {y - 0.4} L4 {y - 0.4} L4 {y + 2.8} L1.4 {y + 2.8} Z', g), '#cfa448', r=0.4 * k, puff=1.2, ink=0.4, shadow=0.6, spec=0.6, metal=0.6)
    ic.part(mask('M-5.8 3.4 L12.2 3.4 L12 5.2 L-5.6 5.2 Z', g), '#0b0a09', r=0.6 * k, puff=0.8, ink=0.5, shadow=0.5)


def tarred():
    """The Tarred Boots: black trousers into tall oiled riding boots to the knee, two buckled straps each."""
    ic = Icon()
    leg_c, far_c = '#222026', '#17161a'
    cl = dict(sheen=0.1, spec=0.06, gloss=10, grain=0.04)
    cotton = noise(5, 531) * 0.3 + twill(0.04)
    for s, col in ((1, far_c), (-1, leg_c)):
        g = side(s, 62)
        ic.part(mask('M-1 20 L32 18 C33 44 33 84 31 124 Q22 127 11 125 C11 96 8 70 -1 50 Z', g), col, r=12, puff=1.0, h=cotton + fold('M12 110 Q22 115 31 110', 2, 1, g) + fold('M24 26 Q20 60 23 100', 1.1, 0.45, g), sheen=0.22, spec=0.3, gloss=24, grain=0.03)
    ic.part('M30 12 Q62 7 94 12 L93 24 L31 24 Z', '#0d0d0f', r=3, puff=0.4, ink=1, sheen=0.02)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', '#2e2218', r=3, puff=0.8, shadow=0.8, ink=1, spec=0.28, gloss=18, sheen=0.12, grain=0.05)
    ic.part('M56 13 L68 13 L68 28 L56 28 Z', '#cfa448', r=1.8, puff=1.2, ink=0.9, spec=0.6, gloss=26, metal=0.6, shadow=0.8)
    ic.part('M59 16 L65 16 L65 25 L59 25 Z', '#2e2218', r=1, puff=0.6, ink=0.6)
    tarboot(ic, 118, 127, 1.55, False)
    tarboot(ic, 100, 131, 1.65, True)
    ic.save(OUT + '/bot5.webp')


def censer():
    """The Censer Bag: a physician's bag of dark leather on a brass frame, and a pierced brass censer on a chain, embers in it, smoke rising."""
    ic = Icon()
    bag, bagD, brass, brassD, ember = '#3b2a1f', '#2a1e16', '#c79a3e', '#7c5d24', '#ffb347'
    lea = dict(spec=0.28, gloss=18, sheen=0.12, grain=0.06)
    # The smoke first, behind everything: one thin wisp curling up off the censer.
    for w_, col in ((7, '#5e5b57'), (3.4, '#8c8984')):
        ic.part(ribbon('M122 104 C130 92 112 84 120 70 C128 56 114 48 122 34 C128 24 120 16 126 8', w_), col, r=w_ / 2, puff=0.9, ink=0 if w_ < 5 else 0.8, shadow=0.3, spec=0, sheen=0, grain=0.06)
    # The strap over the top.
    ic.part(ribbon('M30 40 C30 10 80 6 86 30', 4), '#4a3424', r=2, puff=1.1, ink=0.8, shadow=0.8, **lea)
    body = mask('M14 46 C12 40 18 34 26 34 L86 34 C94 34 100 40 98 46 L96 120 C96 128 90 132 82 132 L28 132 C20 132 14 128 14 120 Z')
    ic.part(body, bag, r=14, puff=1.05, h=noise(3, 541) * 0.15 + fold('M26 60 Q56 66 86 60', 3, 0.9) + fold('M30 100 Q56 106 82 100', 3, -0.7), shadow=0.9, **lea)
    ic.stitch('M18 48 L18 120 Q20 128 28 128 L82 128 Q90 128 92 120 L94 48', '#a07e56', 0.45, 2.2, None, 0.55)
    # The brass frame along its mouth, the clasp.
    ic.part(ribbon('M14 42 C24 30 88 30 98 42', 4.4), brass, r=2, puff=1.3, ink=0.8, shadow=0.9, spec=0.6, gloss=26, metal=0.6)
    ic.ball(56, 33, 3.6, '#e2be62', spec=0.7, gloss=30, metal=0.6)
    ic.ball(56, 26, 2.4, '#e2be62', spec=0.7, gloss=30, metal=0.6)
    # The chain off the right corner, and the censer.
    for i in range(5):
        x, y = 98 + i * 3.2, 104 + i * 2.2
        ic.part(disc(x, y, 1.8, 1.3) & ~disc(x, y, 0.9, 0.6), brassD, r=0.6, puff=1.2, ink=0.4, shadow=0.6, metal=0.5, spec=0.5)
    ic.part(disc(120, 124, 13, 12), brass, r=10, puff=1.6, ink=1, shadow=0.9, spec=0.6, gloss=26, metal=0.6)
    ic.part(mask('M108 118 C110 106 130 106 132 118 Z'), brassD, r=3, puff=1.3, ink=0.8, shadow=0.8, metal=0.5, spec=0.4)
    ic.ball(120, 106, 2.4, '#e2be62', spec=0.7, gloss=30, metal=0.6)
    ic.part(ribbon('M109 125 Q120 129 131 125', 1.4), brassD, r=0.6, puff=-0.3, ink=0.3, shadow=0)
    for x, y in ((113, 122), (119, 120), (126, 122), (116, 131), (124, 132), (120, 126)):
        ic.part(disc(x, y, 1.6, 1.3), ember, r=1.2, puff=0.4, ink=0.4, shadow=0, glow=1.4)
    ic.save(OUT + '/back6.webp')


# ---------------------------------------------------------------------------------------------------------- The Berserker
def rings(d=3.2, a=0.5):
    """Mail: rows of small iron rings, offset row to row, as a height map."""
    v = yy / (d * 0.78)
    row = np.floor(v)
    u = xx / d + 0.5 * (row % 2)
    du, dv = (u - np.floor(u) - 0.5) * d, (v - row - 0.5) * d * 0.78
    rr = np.hypot(du, dv * 1.25)
    return a * np.exp(-((rr - d * 0.3) / (d * 0.11)) ** 2)


def fur(seed, a=0.6):
    """Long fur: strands running down, a little clumped."""
    return a * noise(2, seed, 0.12) * 0.5 + noise(2, seed + 1) * 0.25


def helm():
    """The Horned Helm: an iron cap with a ridge, a riveted brow band and nasal, a scowling brow plate, two goat's horns swept up and back, mail below."""
    ic = Icon()
    iron, ironD, band, horn, hornT, mail_c = '#5a5d64', '#3a3c42', '#2e3036', '#c2b496', '#3c3428', '#3a3c42'
    fe = dict(spec=0.45, gloss=24, sheen=0.2, metal=0.35, grain=0.05)
    hn = dict(spec=0.25, gloss=16, sheen=0.1, grain=0.05)
    ic.part(mask('M30 92 L114 92 L118 138 Q72 144 26 138 Z'), mail_c, r=4, puff=0.6, h=rings(3.2, 0.6), shadow=0.7, spec=0.5, gloss=26, metal=0.5, sheen=0.1, grain=0.05)
    # The horns, out of each side, curling up and back, ridged.
    for s in (-1, 1):
        g = side(s)
        hp = 'M40 74 C60 72 70 52 66 30 C64 18 56 10 46 8 C54 18 57 28 55 40 C53 52 46 58 38 58 Z'
        ridges = sum(fold(f'M{42 + i * 2.6} {66 - i * 7} L{56 + i * 1.4} {70 - i * 7.6}', 0.8, -0.8, g) for i in range(8))
        ic.part(mask(hp, g), mix(horn, '#8a7c62', np.clip((70 - yy) / 90, 0, 0.6)[..., None]), r=7, puff=1.3, h=ridges + noise(1, 551) * 0.05, shadow=0.9, **hn)
        ic.part(mask('M64 22 C60 14 54 9 46 8 C51 12 54 17 56 23 Z', g), hornT, r=2, puff=1.2, ink=0.6, shadow=0.6, **hn)
    dome = mask('M28 94 C26 60 44 26 72 24 C100 26 118 60 116 94 C100 100 44 100 28 94 Z')
    ic.part(dome, iron, r=18, puff=1.1, h=noise(3, 552) * 0.15 + fold('M72 26 L72 94', 3, 1.4), shadow=0.9, **fe)
    for x, y in ((50, 56), (90, 48), (60, 40), (96, 74)):
        ic.part(disc(x, y, 3, 2.4), iron, r=2, puff=-0.5, ink=0, shadow=0, **fe)
    ic.part(mask('M26 78 Q72 70 118 78 L118 92 Q72 86 26 92 Z'), band, r=3, puff=0.9, ink=1, shadow=0.9, **fe)
    for x in np.linspace(32, 112, 9):
        if abs(x - 72) < 6: continue
        ic.ball(x, 84.4 - 0.0008 * (x - 72) ** 2 * 0, 1.5, '#a9adb6', spec=0.6, gloss=28, metal=0.6)
    # The scowling brow plates meeting at the nasal, and the nasal.
    for s in (-1, 1):
        ic.part(mask('M38 92 L6 100 L6 106 L36 100 Z', side(s)), iron, r=2, puff=1.1, ink=0.9, shadow=0.9, **fe)
    ic.part(mask('M66 82 L78 82 L77 128 Q72 132 67 128 Z'), iron, r=3, puff=1.2, ink=1, shadow=1, **fe)
    ic.part(ribbon('M72 86 L72 124', 1), '#9da2ac', r=0.5, puff=0.8, ink=0, shadow=0, metal=0.6, spec=0.6)
    ic.save(OUT + '/cap6.webp')


def mailveil():
    """The Mail Veil: iron rings from just under the eyes to the chest, edged in leather, ties at the sides."""
    ic = Icon()
    mail_c, edge = '#55575e', '#3c2a1e'
    for s in (-1, 1):
        g = side(s)
        ic.part(ribbon('M52 37 C60 32 66 26 68 18', 3, g), '#4a3424', r=1.4, puff=1.1, ink=0.6, shadow=0.7, spec=0.25, gloss=18)
    veil = mask('M18 38 C40 30 104 30 126 38 C128 70 120 104 100 124 C88 134 56 134 44 124 C24 104 16 70 18 38 Z')
    ic.part(veil, mix(mail_c, '#2e3036', np.clip((yy - 40) / 120, 0, 0.5)[..., None]), r=8, puff=0.8, h=rings(3.4, 0.75) + fold('M40 44 C46 80 54 110 60 128', 4, -0.8) + fold('M104 44 C98 80 90 110 84 128', 4, -0.8), shadow=0.8, spec=0.55, gloss=28, metal=0.55, sheen=0.15, grain=0.04)
    ic.part(ribbon('M18 39 C40 31 104 31 126 39', 5), edge, r=2.4, puff=1.1, ink=0.8, shadow=0.9, spec=0.25, gloss=18, sheen=0.1, grain=0.05)
    ic.stitch('M20 39 C42 31.6 102 31.6 124 39', '#a07e56', 0.4, 2, None, 0.5)
    ic.save(OUT + '/mask6.webp')


def wolfpelt():
    """The Wolf Pelt: a grey wolf's skin over a mail shirt and wool tunic, the wolf's head at the shoulders, a studded belt, studded bracers."""
    ic = Icon()
    wool, woolD, mail_c, pelt, peltD, tip, belt = '#2c2825', '#1e1b19', '#55575e', '#6e685f', '#48443e', '#b2ab9e', '#3c2a1e'
    cl = dict(sheen=0.08, spec=0.04, gloss=8, grain=0.05)
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M34 26 C46 28 54 38 56 50 C60 72 62 92 62 110 C56 114 48 114 42 112 C42 92 38 70 32 54 Z', g), wool if s < 0 else woolD, r=10, puff=1.05, h=noise(4, 561) * 0.2 + weave(2.2, 0.06), **cl)
        ic.part(mask('M40 88 C48 90 58 90 64 86 L65 112 C58 116 46 116 41 113 Z', g), '#3a2a1f', r=3, puff=1.1, ink=1, shadow=0.8, spec=0.28, gloss=18, sheen=0.12, grain=0.05)
        for y in (94, 100, 106):
            for x in (46, 54, 60):
                ic.ball(*g(x, y), 0.9, '#b7bbc2', spec=0.6, gloss=28, metal=0.6)
    body = mask('M36 26 L108 26 L112 40 C110 70 112 104 116 138 Q72 144 28 138 C32 104 34 70 32 40 Z')
    ic.part(body, mail_c, r=12, puff=0.9, h=rings(3.2, 0.6), shadow=0.8, spec=0.55, gloss=28, metal=0.55, sheen=0.12, grain=0.04)
    ic.part(mask('M32 92 Q72 100 112 92 L113 104 Q72 112 31 104 Z'), belt, r=3, puff=0.8, ink=1, shadow=0.9, spec=0.25, gloss=18, sheen=0.1, grain=0.05)
    for x in np.linspace(38, 106, 10):
        ic.ball(x, 98 + 4 * np.sin((x - 32) / 80 * np.pi) * 0.5, 1.2, '#b7bbc2', spec=0.6, gloss=28, metal=0.6)
    ic.part(mask('M64 94 L80 94 L80 108 L64 108 Z') & ~mask('M68 98 L76 98 L76 104 L68 104 Z'), '#6c6f77', r=1.6, puff=1.3, ink=0.8, shadow=0.8, spec=0.5, metal=0.6)
    # The pelt over the shoulders, ragged edge, strands.
    mass = mask('M6 56 C4 30 20 12 52 10 L92 10 C124 12 140 30 138 56 C128 60 124 54 118 62 C110 56 104 64 96 58 C88 66 80 58 72 66 C64 58 56 66 48 58 C40 64 34 56 26 62 C20 54 14 60 6 56 Z')
    ic.part(mass, mix(pelt, peltD, np.clip(noise(4, 562) * 0.3 + 0.3, 0, 0.7)[..., None]), r=10, puff=1.1, h=fur(563, 0.9), shadow=1, spec=0.1, gloss=10, sheen=0.25, grain=0.08)
    ic.wash(np.clip(noise(2, 564, 0.12) * 0.4 + 0.1, 0, 0.35) * mass, tip)
    # The wolf's head, front-on, at the middle: ears, brow, muzzle, eyes and fangs.
    for s in (-1, 1):
        ic.part(mask('M6 12 L22 -2 L20 14 Z', side(s)), peltD, r=3, puff=1.2, ink=0.9, shadow=0.9, h=fur(565, 0.5), sheen=0.2, grain=0.08)
    hd = mask('M50 10 C54 4 90 4 94 10 C98 22 92 32 84 38 L80 54 Q72 60 64 54 L60 38 C52 32 46 22 50 10 Z')
    ic.part(hd, pelt, r=9, puff=1.2, h=fur(566, 0.7) + fold('M72 8 L72 50', 3, 1), shadow=1, spec=0.1, gloss=10, sheen=0.25, grain=0.08)
    ic.wash(np.clip(noise(2, 567, 0.12) * 0.4 + 0.15, 0, 0.4) * hd, tip)
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M16 20 L7 24 L9 28 L18 25 Z', g), '#0e0d0c', r=1, puff=-0.5, ink=0.4, shadow=0)
        ic.part(mask('M8 52 L5 52 L6 60 Z', g), '#ece4d0', r=0.6, puff=1.2, ink=0.4, shadow=0.6, spec=0.3)
    ic.part(disc(72, 50, 4, 3), '#141313', r=2, puff=1.3, ink=0.5, shadow=0.7, spec=0.5, gloss=30)
    ic.save(OUT + '/top7.webp')


def furboot(ic, ox, oy, k, near_):
    """A short leather boot with a fur cuff, leather straps crossed up the shin (wardrobe.js boundLeg), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    lea = dict(spec=0.28, gloss=18, sheen=0.12, grain=0.06)
    ic.part(mask('M-5 -10 L5 -10 L5.4 -2 C8 -1 11 1 12 3.6 L-5.6 3.6 Z', g), '#2a1f18' if near_ else '#1a130e', r=2.2 * k, puff=1.0, shadow=0.8, h=noise(2, 571) * 0.15, **lea)
    cuff = mask('M-7 -14 C-6 -18 6 -18 7 -14 L7 -8 C6 -6 -6 -6 -7 -8 Z', g)
    ic.part(cuff, '#6a645b', r=2 * k, puff=1.3, ink=0.8, shadow=0.8, h=fur(572, 0.6), sheen=0.25, grain=0.08)
    ic.wash(np.clip(noise(2, 573, 0.12) * 0.4 + 0.15, 0, 0.4) * cuff, '#a39c8f')


def bound():
    """The Bound Wraps: wool trousers, leather straps crossed from knee to ankle, short boots with a fur cuff."""
    ic = Icon()
    leg_c, far_c, strap, strapD = '#2a2622', '#1c1a17', '#5a4330', '#3a2b1f'
    cl = dict(sheen=0.08, spec=0.04, gloss=8, grain=0.05)
    for s, col, st in ((1, far_c, strapD), (-1, leg_c, strap)):
        g = side(s, 62)
        leg = mask('M-1 20 L32 18 C33 44 33 84 31 116 Q22 119 11 117 C11 96 8 70 -1 50 Z', g)
        ic.part(leg, col, r=12, puff=1.0, h=noise(4, 581) * 0.25 + weave(2.2, 0.06), **cl)
        for i in range(5):
            y = 66 + i * 10
            for a, b in ((12, 31), (31, 12)):
                ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(a, y), *g(b, y + 10)), 2.4), st, r=1.1, puff=1.1, ink=0.6, shadow=0.8, spec=0.25, gloss=18, sheen=0.1, grain=0.05)
    ic.part('M30 12 Q62 7 94 12 L93 24 L31 24 Z', '#0d0d0f', r=3, puff=0.4, ink=1, sheen=0.02)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', '#3c2a1e', r=3, puff=0.8, shadow=0.8, ink=1, spec=0.28, gloss=18, sheen=0.12, grain=0.05)
    for x in np.linspace(34, 90, 8):
        ic.ball(x, 21, 1.1, '#b7bbc2', spec=0.6, gloss=28, metal=0.6)
    furboot(ic, 116, 126, 2.2, False)
    furboot(ic, 97, 131, 2.35, True)
    ic.save(OUT + '/bot6.webp')


def axe():
    """The Bearded Axe: a long Dane axe, leather-wrapped haft, a hooked iron head with a long beard, its edge ground bright; a bone charm on a thong."""
    ic = Icon()
    haft, iron, ironD = '#4b3526', '#70737b', '#3a3c42'
    g = rot(22, 132, -58)
    ic.part(mask('M0 -3.2 L140 -2.6 L140 2.6 L0 3.2 Z', g), haft, r=2.4, puff=1.3, ink=1, shadow=0.9, spec=0.25, gloss=16, sheen=0.1, grain=0.08, h=noise(0.5, 591, 6) * 0.1)
    for i in range(7):
        x = 10 + i * 4
        ic.part(mask(f'M{x} -3.6 L{x + 2.6} -3.6 L{x + 3.6} 3.6 L{x + 1} 3.6 Z', g), '#20160f', r=0.8, puff=1.1, ink=0.5, shadow=0.6, spec=0.2, gloss=14)
    ic.part(mask('M-4 -3.8 L2 -3.8 L2 3.8 L-4 3.8 Z', g), ironD, r=1.2, puff=1.2, ink=0.8, shadow=0.8, metal=0.5, spec=0.4)
    # The head: socket and a bearded blade hanging down from the haft.
    blade = mask('M112 -6 L124 -6 L126 4 C132 12 136 24 140 38 C126 42 106 40 92 32 C104 28 110 18 110 4 Z', g)
    ic.part(blade, iron, r=6, puff=0.8, shadow=1, h=noise(2, 592) * 0.12 + fold('M116 4 C118 16 124 28 132 36', 3, -0.6, g), spec=0.55, gloss=28, metal=0.55, sheen=0.15, grain=0.04)
    ic.part(ribbon('M{0} {1} C{2} {3} {4} {5} {6} {7}'.format(*g(140, 37), *g(128, 41), *g(108, 39), *g(94, 32)), 2.4), '#e6eaf0', r=1, puff=1, ink=0.4, shadow=0, metal=0.7, spec=0.8, gloss=40)
    ic.part(mask('M110 -7 L126 -7 L126 7 L110 7 Z', g), ironD, r=2, puff=1.2, ink=0.9, shadow=0.9, metal=0.5, spec=0.4)
    # The charm: a bone tooth on a thong from the socket.
    p = g(118, 7)
    ic.part(ribbon(f'M{p[0]} {p[1]} C{p[0] - 2} {p[1] + 8} {p[0] - 6} {p[1] + 12} {p[0] - 8} {p[1] + 18}', 1.4), '#3c2a1e', r=0.7, puff=1.2, ink=0.5, shadow=0.7)
    q = (p[0] - 8, p[1] + 18)
    ic.part(mask(f'M{q[0] - 2.4} {q[1]} L{q[0] + 2.4} {q[1]} C{q[0] + 2} {q[1] + 6} {q[0]} {q[1] + 10} {q[0] - 1} {q[1] + 12} C{q[0] - 2} {q[1] + 6} {q[0] - 2.6} {q[1] + 3} {q[0] - 2.4} {q[1]} Z'), '#e6dcc4', r=1.4, puff=1.3, ink=0.6, shadow=0.8, spec=0.3, gloss=20)
    ic.save(OUT + '/back7.webp')


# ---------------------------------------------------------------------------------------------------------- The Raider
def sunwrap():
    """The Sun Wrap: bands of bleached cloth wound round the head, brass goggles pushed up on the front, the loose end hanging."""
    ic = Icon()
    sand, sandD, brass, lens = '#bda782', '#8f7a58', '#cfa448', '#2a3438'
    cot = dict(sheen=0.08, spec=0.04, gloss=8, grain=0.07)
    ic.part(shred('M30 96 C22 112 18 126 22 142', 13, 601), sandD, r=5, puff=1.0, h=noise(3, 602) * 0.3 + weave(2.4, 0.06), shadow=0.8, **cot)
    dome = mask('M14 100 C10 60 34 22 72 20 C110 22 134 60 130 100 C110 110 34 110 14 100 Z')
    h = noise(3, 603) * 0.2 + weave(2.6, 0.06)
    for i in range(7):
        y = 30 + i * 11
        h = h + fold(f'M10 {y + 18} C40 {y} 104 {y - 6} 134 {y + 10}', 2.2, -1.4) + fold(f'M10 {y + 14} C40 {y - 4} 104 {y - 10} 134 {y + 6}', 2.4, 0.9)
    pic = mix(sand, '#8c704a', np.clip(noise(6, 604) * 0.1 + (yy - 60) / 260, 0, 0.25)[..., None])
    ic.part(dome, pic, r=16, puff=1.0, h=h, shadow=0.9, **cot)
    ic.part(ribbon('M14 98 C40 106 104 106 130 98', 7), sandD, r=3, puff=1.2, ink=0.8, shadow=0.9, h=weave(2.4, 0.06), **cot)
    # The goggles: a leather strap across and two brass cups with dark lenses.
    ic.part(ribbon('M12 66 C40 54 104 54 132 66', 5), '#3a2a1e', r=2, puff=1.1, ink=0.7, shadow=0.9, spec=0.25, gloss=18, sheen=0.1)
    for x in (52, 92):
        ic.part(disc(x, 60, 15, 13), brass, r=6, puff=1.3, ink=1, shadow=1, spec=0.6, gloss=26, metal=0.6)
        ic.part(disc(x, 60, 10, 8.6), lens, r=4, puff=1.1, ink=0.7, shadow=0, spec=0.9, gloss=44)
        ic.part(disc(x - 3.4, 56, 3, 1.8), '#c8e8f0', r=1, puff=0.6, ink=0, shadow=0, glow=1.0)
    ic.part(ribbon('M66 58 L78 58', 3), '#7c5d24', r=1.2, puff=1.2, ink=0.6, shadow=0.7, metal=0.5, spec=0.4)
    ic.save(OUT + '/cap7.webp')


def grinveil():
    """The Grin Veil: blue-black cloth from under the eyes to a point on the chest, a long grin of bone-white teeth painted across it."""
    ic = Icon()
    cloth, bone, boneD = '#1d2430', '#e6dcc4', '#9d927a'
    cot = dict(sheen=0.12, spec=0.05, gloss=8, grain=0.06)
    wv = noise(4, 611) * 0.3 + weave(2.4, 0.06)
    for s in (-1, 1):
        ic.part(ribbon('M56 34 C64 28 68 20 68 12', 4, side(s)), '#161c26', r=2, puff=1.1, ink=0.7, shadow=0.7, h=wv * 0.5, **cot)
    face = mask('M14 34 C42 26 102 26 130 34 C130 62 120 82 104 92 L72 138 L40 92 C24 82 14 62 14 34 Z')
    h = wv + fold('M30 40 C40 64 54 92 70 132', 3, -1.4) + fold('M114 40 C104 64 90 92 74 132', 3, -1.4) + fold('M18 34 Q72 26 126 34', 3, 1)
    ic.part(face, cloth, r=12, puff=0.95, h=h, shadow=0.9, **cot)
    # The grin (Dec 15, wg003: the teeth ran out past the mask): a dark painted mouth well inside the cloth, the teeth inside it.
    ic.part(mask('M34 62 Q72 70 112 60 Q74 96 34 62 Z'), '#0d1016', r=1.2, puff=-0.4, ink=0.5, shadow=0.2, h=wv * 0.3)
    wear = np.clip(noise(1.2, 612) * 0.5 + 0.75, 0.4, 1)
    q = lambda a, b, c, t: (1 - t) ** 2 * a + 2 * t * (1 - t) * b + t * t * c
    for i in range(8):
        x = 45 + i * 8
        t = (x - 34) / 78
        top = q(62, 70, 60, t)
        bot = q(60, 96, 62, (112 - x) / 78)
        half = (bot - top) * 0.5
        w = min(3, half * 0.5)
        col = boneD if i % 3 == 2 else bone
        ic.part(mask(f'M{x - w} {top + 1.2} L{x + w} {top + 1.2} L{x} {top + half * 0.9} Z'), col, r=0.8, puff=0.4, ink=0, shadow=0, h=wv * 0.5, grain=0.1)
        ic.part(mask(f'M{x - w} {bot - 1.2} L{x + w} {bot - 1.2} L{x} {bot - half * 0.9} Z'), col, r=0.8, puff=0.4, ink=0, shadow=0, h=wv * 0.5, grain=0.1)
    ic.wash(np.clip(noise(0.8, 613) * 0.25, 0, 0.25) * (1 - wear), cloth)
    ic.save(OUT + '/mask7.webp')


def robe():
    """The Sand Robe: a long bleached robe, a rust sash wound at the waist, a brass bandolier across the chest, a curved dagger in the sash."""
    ic = Icon()
    near_, far, sash, sashD, strap, brass = '#b29c76', '#86734f', '#8e3b22', '#5e2414', '#4a3424', '#cfa448'
    cot = dict(sheen=0.08, spec=0.04, gloss=8, grain=0.06)
    wv = noise(4, 621) * 0.3 + weave(2.4, 0.06)
    dusty = lambda c: mix(c, '#7a6040', np.clip(noise(6, 622) * 0.08 + (yy - 90) / 260, 0, 0.2)[..., None])
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M34 22 C46 24 54 34 56 48 C60 70 62 90 62 104 C56 108 48 108 42 106 C42 88 38 68 32 52 Z', g), dusty(near_ if s < 0 else far), r=10, puff=1.05, h=wv + fold('M56 60 Q46 66 38 62', 2, 1.2, g), **cot)
        ic.part(mask('M40 96 C48 100 58 100 64 96 L65 116 C58 120 46 120 41 117 Z', g), '#a8946e', r=3, puff=1.1, ink=1, shadow=0.8, h=sum(fold(f'M40 {100 + i * 4} L65 {98 + i * 4}', 0.8, -0.7, g) for i in range(5)), **cot)
    body = mask('M36 22 L72 30 L108 22 L112 34 C110 70 112 104 116 140 Q96 142 78 141 L72 120 L66 141 Q48 142 28 140 C32 104 34 70 32 34 Z')
    h = wv
    for p, w, a in (('M44 50 C42 90 38 120 34 140', 3, 1.4), ('M100 50 C102 90 106 120 110 140', 3, 1.4), ('M56 100 C54 116 52 130 50 140', 2.4, -1.2), ('M88 100 C90 116 92 130 94 140', 2.4, -1.2)):
        h = h + fold(p, w, a)
    ic.part(body, dusty(near_), r=14, puff=0.95, h=h, shadow=0.8, **cot)
    ic.part(shred('M30 139 L114 139', 3, 623), '#a8946e', r=1.2, puff=1, ink=0.6, shadow=0.6, h=wv * 0.5, **cot)
    # The bandolier, near shoulder to far hip, brass rounds along it.
    bp = 'M38 26 L104 96'
    ic.part(ribbon(bp, 9), strap, r=2.4, puff=1, ink=0.9, shadow=1, spec=0.25, gloss=18, sheen=0.1, grain=0.05)
    for i in range(9):
        t = 0.08 + i * 0.105
        x, y = 38 + 66 * t, 26 + 70 * t
        ic.part(mask(f'M{x - 1.6} {y - 4.6} L{x + 1.6} {y - 4.6} L{x + 1.6} {y + 2.4} L{x - 1.6} {y + 2.4} Z'), brass, r=1, puff=1.4, ink=0.5, shadow=0.7, spec=0.6, gloss=26, metal=0.6)
    # The sash, wound twice, its knot and hanging end; the dagger thrust through it.
    ic.part(mask('M32 88 Q72 98 112 88 L113 106 Q72 116 31 106 Z'), sash, r=4, puff=1.0, ink=1, shadow=0.9, h=wv * 0.6 + fold('M34 97 Q72 107 110 97', 1.6, -1), **cot)
    ic.part(shred('M92 104 C94 114 96 124 98 132', 9, 624), sashD, r=3, puff=1.1, ink=0.9, shadow=0.9, h=wv * 0.6, **cot)
    g = rot(52, 112, -64)
    ic.part(mask('M0 -2.6 L20 -2.6 L20 2.6 L0 2.6 Z', g), '#2a1e16', r=1.6, puff=1.3, ink=0.8, shadow=0.9, spec=0.25, gloss=16)
    ic.part(mask('M20 -6 L24 -6 L24 6 L20 6 Z', g), brass, r=1.2, puff=1.3, ink=0.7, shadow=0.8, spec=0.6, metal=0.6)
    ic.part(mask('M-2 -3 L-6 -3 Q-10 0 -6 3 L-2 3 Z', g), brass, r=1.2, puff=1.3, ink=0.7, shadow=0.8, spec=0.6, metal=0.6)
    ic.save(OUT + '/top8.webp')


def duneboot(ic, ox, oy, k, near_):
    """A soft rust boot with a turned-up toe (wardrobe.js duneBoot), from the side."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-5 -8 L5 -8 C6 -2 9 -1 12 -1.4 C14 -1.6 14.6 0.6 13.4 2.2 C12 3.6 10 3.6 8 3.6 L-5.6 3.6 Z', g), '#7a3a22' if near_ else '#4e2414', r=2.2 * k, puff=1.1, shadow=0.8,
            h=noise(2, 631) * 0.15 + fold('M5 -6 C6 -2 9 -1 12 -1', 0.6, 0.6, g), spec=0.25, gloss=16, sheen=0.12, grain=0.06)


def dune():
    """The Dune Wraps: loose trousers to the knee, bound in sand cloth from the shin down, soft rust boots."""
    ic = Icon()
    leg_c, far_c, wrap, wrapD = '#6e5f48', '#524634', '#bda782', '#8f7a58'
    cot = dict(sheen=0.08, spec=0.04, gloss=8, grain=0.06)
    wv = noise(4, 641) * 0.3 + weave(2.4, 0.06)
    for s, col, wc in ((1, far_c, wrapD), (-1, leg_c, wrap)):
        g = side(s, 62)
        leg = mask('M-3 20 L34 18 C38 40 40 60 36 76 Q22 80 8 76 C6 60 4 44 -3 36 Z', g)
        ic.part(leg, col, r=12, puff=1.0, h=wv + fold('M8 64 Q20 70 34 62', 3, 1.2, g) + fold('M10 44 Q22 50 34 44', 3, -0.9, g), **cot)
        wr = mask('M10 72 L32 72 L31 118 L11 118 Z', g)
        ic.part(wr, wc, r=4, puff=1.1, ink=1, shadow=0.9, h=sum(fold('M{0} {1} L{2} {3}'.format(*g(10, 76 + i * 6), *g(32, 73 + i * 6)), 1, -0.9) for i in range(8)) + wv * 0.5, **cot)
    ic.part('M30 12 Q62 7 94 12 L93 24 L31 24 Z', '#0d0d0f', r=3, puff=0.4, ink=1, sheen=0.02)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', '#8e3b22', r=3, puff=0.8, shadow=0.8, ink=1, h=wv * 0.6, **cot)
    duneboot(ic, 114, 126, 2.5, False)
    duneboot(ic, 95, 131, 2.7, True)
    ic.save(OUT + '/bot7.webp')


def lance():
    """The Sun Lance: a long lance, rust bindings, a leaf blade; a black swallowtail pennant with a gold sun under the blade."""
    ic = Icon()
    haft, iron, flag, sun, band = '#3e3024', '#70737b', '#141418', '#d4a548', '#8e3b22'
    g = rot(12, 140, -58, 1.0)
    ax, ay = g(118, 0)
    # The pennant first, streaming back from under the blade.
    pen = mask(f'M{ax} {ay} C{ax - 18} {ay + 2} {ax - 38} {ay + 2} {ax - 58} {ay + 6} L{ax - 44} {ay + 16} L{ax - 60} {ay + 28} C{ax - 40} {ay + 24} {ax - 20} {ay + 26} {ax - 6} {ay + 30} Z')
    ic.part(pen, flag, r=5, puff=0.8, h=noise(3, 651) * 0.2 + weave(2.6, 0.05) + fold(f'M{ax - 6} {ay + 6} C{ax - 20} {ay + 8} {ax - 36} {ay + 8} {ax - 50} {ay + 10}', 3, 1) + fold(f'M{ax - 8} {ay + 22} C{ax - 24} {ay + 20} {ax - 40} {ay + 22} {ax - 52} {ay + 24}', 3, -1), shadow=0.9, sheen=0.14, spec=0.06, gloss=8, grain=0.05)
    sx, sy = ax - 24, ay + 14
    a = np.arctan2(yy - sy, xx - sx)
    rr = np.hypot(xx - sx, yy - sy)
    ic.part(disc(sx, sy, 4.2), sun, r=2, puff=1.1, ink=0.4, shadow=0.5, spec=0.5, gloss=24, metal=0.5)
    ic.part((rr > 5.4) & (rr < 8.6) & (np.cos(a * 8) > 0.55), sun, r=0.6, puff=1, ink=0.3, shadow=0.4, metal=0.4, spec=0.4)
    ic.part(mask('M0 -3.2 L126 -2.8 L126 2.8 L0 3.2 Z', g), haft, r=2, puff=1.3, ink=1, shadow=0.9, spec=0.25, gloss=16, sheen=0.1, grain=0.08, h=noise(0.5, 652, 6) * 0.1)
    for x in (34, 76, 120):
        ic.part(mask(f'M{x} -3.4 L{x + 6} -3.4 L{x + 6} 3.4 L{x} 3.4 Z', g), band, r=1, puff=1.2, ink=0.6, shadow=0.7, h=sum(fold('M{0} {1} L{2} {3}'.format(*g(x + i * 1.5, -3.4), *g(x + i * 1.5, 3.4)), 0.4, -0.5) for i in range(4)), sheen=0.08, grain=0.06)
    ic.part(mask('M-3 -3 L3 -3 L3 3 L-3 3 Z', g), iron, r=1, puff=1.2, ink=0.7, shadow=0.8, metal=0.5, spec=0.4)
    bl = mask('M124 -3 L132 -3 C140 -7 152 -6 162 0 C152 6 140 7 132 3 L124 3 Z', g)
    ic.part(bl, iron, r=4, puff=1.1, shadow=1, h=fold('M{0} {1} L{2} {3}'.format(*g(132, 0), *g(160, 0)), 1.4, 1.4), spec=0.6, gloss=30, metal=0.6, sheen=0.15)
    ic.save(OUT + '/back8.webp')


TILES.update(cap5=physhat, mask5=beak, top6=gown, bot5=tarred, back6=censer, cap6=helm, mask6=mailveil, top7=wolfpelt, bot6=bound, back7=axe, cap7=sunwrap, mask7=grinveil, top8=robe, bot7=dune, back8=lance)


# ---------------------------------------------------------------------------------------------------------- The Machine
STEEL = dict(plate='#5b616c', plateD='#3c414a', dark='#2a2e35', suit='#202227', suitD='#16171b', bolt='#9aa1ad', rod='#c9ced8', cable='#2a2c31')
RED, REDD = '#ff4a32', '#9e1a12'
fe8 = dict(spec=0.5, gloss=26, sheen=0.2, metal=0.45, grain=0.04)


def lit(ic, m, col=RED, k=1.25):
    """A light: lit from inside, a soft bloom washed onto what's round it."""
    ic.part(m, col, r=1.2, puff=0.6, ink=0.5, shadow=0, glow=k, spec=0.6, gloss=30)
    ic.wash(np.clip(blur((m if not isinstance(m, str) else mask(m)).astype(np.float32), 2.2 * S) * 0.7, 0, 0.45), col)


def hexbolt(ic, x, y, r=2.2):
    ic.part(mask(' '.join(('M' if i == 0 else 'L') + f'{x + r * np.cos(i / 6 * 2 * np.pi + 0.3):.2f} {y + r * np.sin(i / 6 * 2 * np.pi + 0.3):.2f}' for i in range(6)) + ' Z'), STEEL['bolt'], r=0.8, puff=1.2, ink=0.6, shadow=0.6, **fe8)


def chevrons(m, x0, x1, y0, y1, w):
    """Gold hazard stripes inside m."""
    k = np.zeros_like(m)
    for x in np.arange(x0 - (y1 - y0), x1, w * 2):
        k |= mask(f'M{x} {y1} L{x + w} {y1} L{x + w + (y1 - y0)} {y0} L{x + (y1 - y0)} {y0} Z')
    return k & m


def signalhelm():
    """The Dead Signal Helm: faceted gunmetal over the head and neck, a brow plate jutting over the eyes, a red sensor line, heat fins swept back."""
    ic = Icon()
    # The far fin, the neck guard, the shell, the near fin, the audio pod, the brow plate.
    ic.part('M66 34 L18 8 L34 40 Z', STEEL['plateD'], r=3, puff=1, shadow=0.8, **fe8)
    for i in range(3):
        y = 86 + i * 12
        ic.part(f'M44 {y - 4} L12 {y - 6} L{16 + i * 3} {y + 10} L46 {y + 8} Z', STEEL['plate'] if i % 2 == 0 else STEEL['plateD'], r=3, puff=1, shadow=0.8, h=fold(f'M44 {y - 2} L14 {y - 4}', 1, 0.6), **fe8)
    shell = mask('M10 92 L12 50 L36 24 L84 20 L118 40 L130 72 L126 80 L48 82 L34 96 Z')
    h = noise(3, 801) * 0.08 + fold('M36 26 L46 62 L84 60 L118 42', 1.2, -0.9) + fold('M40 30 L84 26 L116 44', 1.4, 0.8)
    ic.part(shell, STEEL['plate'], r=10, puff=0.55, h=h, shadow=0.9, **fe8)
    ic.wash(mask('M10 92 L12 50 L36 24 L46 62 L40 96 Z') * 0.4, '#141619')
    for i in range(4):
        ic.part(f'M{18 + i * 7} {44 + i * 2} L{22 + i * 7} {44 + i * 2} L{22 + i * 7} {66 + i * 2} L{18 + i * 7} {66 + i * 2} Z', STEEL['suitD'], r=1, puff=-0.6, ink=0.4, shadow=0)
    ic.part('M66 54 L124 54 L124 62 L66 62 Z', STEEL['suitD'], r=1.5, puff=-0.8, ink=0.6, shadow=0)
    lit(ic, mask('M69 56.5 L121 56.5 L121 59.5 L69 59.5 Z'))
    ic.part('M70 22 L14 -4 L32 30 Z', STEEL['plate'], r=3, puff=1.1, shadow=0.9, h=sum(fold(f'M{60 - i * 9} {22 - i * 4} L{58 - i * 9} {14 - i * 4}', 0.6, -0.7) for i in range(4)), **fe8)
    ic.part(disc(36, 72, 12), STEEL['dark'], r=4, puff=1.2, shadow=0.9, **fe8)
    ic.part(disc(36, 72, 7.5), STEEL['plateD'], r=2, puff=-0.6, ink=0.8, shadow=0.4, h=sum(fold(f'M30 {72 + i * 3} L42 {72 + i * 3}', 0.5, -0.6) for i in (-1, 0, 1)), **fe8)
    brow = mask('M44 82 L118 74 L136 84 L124 96 L50 94 Z')
    ic.part(brow, STEEL['plateD'], r=4, puff=0.9, shadow=1, h=fold('M48 84 L118 76 L132 84', 1, 0.8), **fe8)
    for x, y in ((62, 88), (104, 85)): hexbolt(ic, x, y, 2.6)
    # Scuffs.
    ic.wash(sum(ribbon(f'M{a} {b} L{a + c} {b + d}', 0.7).astype(np.float32) for a, b, c, d in ((88, 30, 14, 4), (96, 34, 8, 4), (52, 66, 16, -2))) * 0.4, '#e2e8f4')
    ic.save(OUT + '/cap8.webp')


def ventjaw():
    """The Vent Jaw: a steel jaw from under the eyes to under the chin, three slits lit red, a hose to the neck, a gold unit mark."""
    ic = Icon()
    ic.part(ribbon('M40 76 C22 92 18 112 30 130', 9), STEEL['cable'], r=4, puff=1.4, shadow=0.9, h=sum(fold(f'M{20 + i * 0.6} {84 + i * 7} L{34 + i * 0.4} {88 + i * 7}', 0.8, -1.2) for i in range(7)), spec=0.3, gloss=16, sheen=0.15, grain=0.04)
    jaw = mask('M18 32 L60 28 L126 26 L132 58 L116 92 L60 102 L24 88 Z')
    ic.part(jaw, STEEL['plate'], r=8, puff=0.6, shadow=0.9, h=noise(3, 811) * 0.06 + fold('M64 28 L60 102', 1, -0.8), **fe8)
    ic.wash(mask('M18 58 L132 58 L116 92 L60 102 L24 88 Z') * 0.3, '#141619')
    for i in range(3):
        y = 44 + i * 13
        ic.part(f'M78 {y} L124 {y - 1} L124 {y + 6} L78 {y + 7} Z', STEEL['suitD'], r=1.5, puff=-0.8, ink=0.6, shadow=0)
        lit(ic, mask(f'M81 {y + 2} L121 {y + 1.4} L121 {y + 4.2} L81 {y + 4.8} Z'))
    ic.part(disc(40, 74, 8), STEEL['dark'], r=3, puff=1.2, shadow=0.8, **fe8)
    hexbolt(ic, 40, 74, 3)
    for i in range(4):
        ic.part(f'M{30 + i * 6} 42 L{33 + i * 6} 42 L{33 + i * 6} 58 L{30 + i * 6} 58 Z', GOLD, r=0.8, puff=0.6, ink=0.4, shadow=0.3, spec=0.3)
    ic.part(ribbon('M27 56 L56 42', 2), GOLD, r=0.6, puff=0.6, ink=0.4, shadow=0.3, spec=0.3)
    ic.save(OUT + '/mask8.webp')


def cuirass():
    """The Reactor Cuirass: gunmetal plates over a black flex suit, a red reactor core in a hex housing, ribbed belly plates with heat in the seams, a heavy belt, a hazard-marked pauldron."""
    ic = Icon()
    suit = mask('M36 26 L108 26 L112 40 C110 70 112 104 114 134 Q72 140 30 134 C32 104 34 70 32 40 Z')
    ic.part(suit, STEEL['suit'], r=10, puff=0.9, h=sum(fold(f'M30 {40 + i * 6} L40 {40 + i * 6}', 0.8, -0.8) for i in range(14)) + weave(2.4, 0.05), shadow=0.8, sheen=0.12, spec=0.08, gloss=10, grain=0.05)
    chest = mask('M38 28 L106 28 L110 66 L72 74 L34 66 Z')
    ic.part(chest, STEEL['plate'], r=8, puff=0.6, shadow=0.9, h=noise(3, 821) * 0.06 + fold('M72 30 L72 72', 1.4, 0.8), **fe8)
    for i in range(3):
        y = 78 + i * 11
        ic.part(f'M44 {y} L100 {y} L100 {y + 8} L44 {y + 8} Z', STEEL['plate'] if i % 2 == 0 else STEEL['plateD'], r=3, puff=0.8, shadow=0.9, **fe8)
        if i: lit(ic, mask(f'M50 {y - 2.4} L94 {y - 2.4} L94 {y - 1} L50 {y - 1} Z'), k=1)
    hx = mask(' '.join(('M' if i == 0 else 'L') + f'{72 + 15 * np.cos(i / 6 * 2 * np.pi + np.pi / 6):.2f} {50 + 15 * np.sin(i / 6 * 2 * np.pi + np.pi / 6):.2f}' for i in range(6)) + ' Z')
    ic.part(hx, STEEL['dark'], r=4, puff=1, shadow=1, **fe8)
    ic.part(disc(72, 50, 10), REDD, r=3, puff=-0.5, ink=0.8, shadow=0, glow=0.9)
    lit(ic, disc(72, 50, 6.5), k=1.35)
    ic.part(disc(70, 48, 2.6), '#ffd9c8', r=1, puff=0.6, ink=0, shadow=0, glow=1.2)
    for x, y in ((46, 34), (98, 34), (46, 62), (98, 62)): hexbolt(ic, x, y, 2.2)
    belt = mask('M30 112 L114 112 L114 124 L30 124 Z')
    ic.part(belt, STEEL['suitD'], r=3, puff=0.8, shadow=0.9, spec=0.15, gloss=12, sheen=0.1)
    ic.part('M62 108 L82 108 L82 128 L62 128 Z', STEEL['plateD'], r=3, puff=0.9, shadow=0.9, **fe8)
    ic.part(ribbon('M65 111 L79 111 L79 125 L65 125 Z', 1.6), GOLD, r=0.6, puff=0.8, ink=0.4, shadow=0.3, spec=0.5, metal=0.5)
    lit(ic, disc(72, 118, 3.4))
    # The pauldron over the left shoulder (his near one as you look at him), three lames, its top marked in gold.
    for i in (2, 1, 0):
        ic.part(f'M{10 + i * 2} {28 + i * 10} L{50 - i} {22 + i * 10} L{52 - i * 2} {38 + i * 10} L{12 + i * 2} {44 + i * 10} Z', STEEL['plateD'] if i else STEEL['plate'], r=4, puff=0.9, shadow=1, **fe8)
    top = mask('M6 30 L16 10 L50 8 L58 24 L52 34 L10 40 Z')
    ic.part(top, STEEL['plate'], r=5, puff=0.8, shadow=1, h=noise(3, 822) * 0.05, **fe8)
    ic.part(chevrons(top, 6, 58, 10, 20, 4.5), GOLD, r=0.8, puff=0.3, ink=0.3, shadow=0.2, spec=0.4, metal=0.3)
    hexbolt(ic, 20, 30, 2.4)
    ic.save(OUT + '/top9.webp')


def magboot(ic, ox, oy, k, near_):
    """A mag boot: a plated shell, a thick ribbed sole, the ankle actuator (wardrobe.js magBoot), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-7 4 L7 4 L7.4 9 L-7.4 9 Z', g), STEEL['suitD'], r=1.2 * k, puff=0.8, shadow=0.8, h=sum(fold('M{0} {1} L{2} {3}'.format(*g(-6 + i * 2.4, 4.6), *g(-6 + i * 2.4, 8.4)), 0.3 * k, -0.4) for i in range(6)), spec=0.15, gloss=12)
    ic.part(mask('M-6 -12 L6 -12 L6.6 4.4 L-6.6 4.4 Z', g), STEEL['plateD'] if near_ else STEEL['dark'], r=2 * k, puff=0.8, shadow=0.9, **fe8)
    ic.part(disc(*g(0, -6), 2.6 * k), STEEL['plate'], r=1 * k, puff=1.2, shadow=0.7, **fe8)


def greaves():
    """The Servo Greaves: the flex suit's legs under thigh plates, knee caps with a red light, shin greaves on rams, mag boots."""
    ic = Icon()
    for s, near_ in ((1, False), (-1, True)):
        g = side(s, 62)
        col = STEEL['suit'] if near_ else STEEL['suitD']
        ic.part(mask('M-1 18 L32 16 C33 44 33 84 31 116 Q22 119 11 117 C11 96 8 70 -1 50 Z', g), col, r=12, puff=1.0, h=sum(fold('M{0} {1} L{2} {3}'.format(*g(2, 24 + i * 5), *g(30, 24 + i * 5)), 0.7, -0.6) for i in range(18)), sheen=0.12, spec=0.08, gloss=10, grain=0.05)
        pl = STEEL['plate'] if near_ else STEEL['plateD']
        ic.part(mask('M4 22 L30 20 L30 52 L8 54 Z', g), pl, r=5, puff=0.7, shadow=0.9, **fe8)
        ic.part(mask('M12 72 L32 70 L31 110 L13 112 Z', g), pl, r=4, puff=0.7, shadow=0.9, h=fold('M{0} {1} L{2} {3}'.format(*g(22, 72), *g(22, 110)), 1, -0.7), **fe8)
        ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(9, 70), *g(10, 108)), 3), STEEL['rod'], r=1.2, puff=1.4, ink=0.7, shadow=0.7, metal=0.6, spec=0.7)
        ic.part(disc(*g(21, 62), 8), pl, r=4, puff=1.2, shadow=1, **fe8)
        if near_: lit(ic, disc(*g(21, 62), 2.6))
        else: ic.part(disc(*g(21, 62), 2.2), REDD, r=1, puff=0.5, ink=0.5, shadow=0, glow=0.8)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', STEEL['suitD'], r=3, puff=0.8, shadow=0.8, ink=1, spec=0.2, gloss=14)
    magboot(ic, 117, 125, 2.1, False)
    magboot(ic, 98, 130, 2.25, True)
    ic.save(OUT + '/bot8.webp')


def grasprig():
    """The Grasp Rig: a reactor pack with two exhaust stacks, coolant fins and a hazard band, its servo arm reared up, the claw open."""
    ic = Icon()
    # The arm first (behind the pack): turret, a box girder up, a ram, the fore bone, the claw.
    for p, w, col in (('M60 70 L36 22', 11, STEEL['plateD']), ('M36 22 L92 12', 9, STEEL['plate']), ('M92 12 L112 34', 7, STEEL['plateD'])):
        ic.part(ribbon(p, w), col, r=3, puff=1.1, shadow=0.9, h=noise(2, 831) * 0.04, **fe8)
    ic.part(ribbon('M54 58 L62 22', 4), STEEL['dark'], r=1.5, puff=1.3, shadow=0.7, **fe8)
    ic.part(ribbon('M62 22 L70 16', 2), STEEL['rod'], r=0.8, puff=1.3, shadow=0.5, metal=0.7, spec=0.8)
    ic.part(chevrons(ribbon('M50 19 L66 16', 9), 46, 70, 11, 24, 2.6), GOLD, r=0.6, puff=0.4, ink=0.3, shadow=0.2, spec=0.4, metal=0.3)
    for x, y, r in ((36, 22, 8), (92, 12, 7)):
        ic.part(disc(x, y, r), STEEL['dark'], r=3, puff=1.2, shadow=0.9, **fe8)
        ic.part(disc(x, y, r * 0.35), STEEL['bolt'], r=1, puff=1.2, ink=0.4, shadow=0.4, **fe8)
    ic.part(mask('M106 30 L120 30 L122 42 L104 42 Z'), STEEL['dark'], r=2, puff=1, shadow=0.9, **fe8)
    for a, tip in ((-1, (100, 62)), (0, (116, 66)), (1, (132, 58))):
        mid_ = (113 + a * 9, 50)
        ic.part(ribbon(f'M{113 + a * 4} 40 L{mid_[0]} {mid_[1]} L{tip[0]} {tip[1]}', 4.4), STEEL['plate'], r=1.6, puff=1.3, shadow=0.9, **fe8)
        lit(ic, disc(*tip, 2.8))
    # The pack: stacks over it, the box, its fins and band.
    for x, h, col in ((30, 40, STEEL['dark']), (46, 46, STEEL['plateD'])):
        ic.part(f'M{x} {120 - h - 20} L{x + 12} {120 - h - 20} L{x + 12} 90 L{x} 90 Z', col, r=3, puff=1.1, shadow=0.9, h=sum(fold(f'M{x} {110 - h + i * 8} L{x + 12} {110 - h + i * 8}', 0.6, -0.6) for i in range(3)), **fe8)
        lit(ic, mask(f'M{x + 2} {120 - h - 22} L{x + 10} {120 - h - 22} L{x + 10} {120 - h - 18} L{x + 2} {120 - h - 18} Z'), k=0.9)
    box = mask('M20 76 L96 70 L104 132 L26 138 Z')
    ic.part(box, STEEL['plate'], r=8, puff=0.6, shadow=1, h=noise(3, 832) * 0.06 + sum(fold(f'M30 {84 + i * 7} L66 {82 + i * 7}', 0.8, -0.9) for i in range(4)), **fe8)
    ic.part(chevrons(box & mask('M0 114 L144 108 L144 122 L0 128 Z'), 10, 110, 108, 128, 4), GOLD, r=0.6, puff=0.3, ink=0.3, shadow=0.2, spec=0.4, metal=0.3)
    ic.part(disc(60, 70, 13, 7), STEEL['dark'], r=3, puff=1.1, shadow=0.9, **fe8)
    for x, y in ((28, 84), (92, 80), (32, 130), (98, 126)): hexbolt(ic, x, y, 2.2)
    ic.save(OUT + '/back9.webp')


# ---------------------------------------------------------------------------------------------------------- The Leviathan
AB = dict(hide='#25363b', hideD='#172327', belly='#5d6b63', bellyD='#434f49', tooth='#ece5cf', gum='#3e1519', web='#1b2a2e', spine='#cfc6ad', spineD='#7f7762', barn='#b7b2a1', barnD='#77736a', kelp='#3a4628')
GLOW = '#9ff5d8'
wet = dict(spec=0.5, gloss=30, sheen=0.25, grain=0.04)


def scl(d=4.4, a=0.45):
    """Fish scales as a height map: offset rows of rounded plates, each raised at its free edge."""
    v = yy / (d * 0.62)
    row = np.floor(v)
    u = xx / d + 0.5 * (row % 2)
    du = (u - np.floor(u) - 0.5) * d
    dv = (v - row) * d * 0.62
    return a * np.clip(1 - np.hypot(du, dv * 1.4) / (d * 0.62), 0, 1)


def glowdot(ic, x, y, r, k=1.2):
    lit(ic, disc(x, y, r), GLOW, k)
    ic.part(disc(x - r * 0.25, y - r * 0.25, r * 0.4), '#e9ffd2', r=0.5, puff=0.5, ink=0, shadow=0, glow=1.3)


def tooth(ic, x, y, ln, tilt, w, up=True):
    d = -1 if up else 1
    tip = (x + ln * tilt * 2, y + ln * d)
    ic.part(f'M{x - w} {y} Q{x - w * 0.3 + ln * tilt} {y + ln * d * 0.6} {tip[0]} {tip[1]} Q{x + w * 0.5 + ln * tilt} {y + ln * d * 0.5} {x + w} {y} Z', AB['tooth'], r=w * 0.6, puff=1.4, ink=0.7, shadow=0.8, spec=0.45, gloss=28, sheen=0.15)


def barn(ic, x, y, r):
    ic.part(f'M{x - r} {y + r * 0.5} L{x - r * 0.55} {y - r * 0.5} L{x + r * 0.55} {y - r * 0.5} L{x + r} {y + r * 0.5} Z', AB['barn'], r=r * 0.4, puff=1.2, ink=0.6, shadow=0.8, h=noise(0.6, int(x * 7 + y)) * 0.2, spec=0.2, gloss=14, grain=0.08)
    ic.part(disc(x, y - r * 0.45, r * 0.42, r * 0.16), AB['barnD'], r=0.5, puff=-0.6, ink=0.3, shadow=0)


def bonespine(ic, p, q, w, bend=0.0):
    mx, my = (p[0] + q[0]) / 2, (p[1] + q[1]) / 2
    a = np.arctan2(q[1] - p[1], q[0] - p[0]) + np.pi / 2
    c = (mx + np.cos(a) * bend, my + np.sin(a) * bend)
    nx, ny = np.cos(a) * w, np.sin(a) * w
    ic.part(f'M{p[0] + nx} {p[1] + ny} Q{c[0] + nx * 0.5} {c[1] + ny * 0.5} {q[0]} {q[1]} Q{c[0] - nx * 0.5} {c[1] - ny * 0.5} {p[0] - nx} {p[1] - ny} Z', AB['spine'], r=w * 0.6, puff=1.3, ink=0.8, shadow=0.8, spec=0.3, gloss=18, grain=0.06)


def anglerhood():
    """The Angler Hood: a deep fish's head as a hood, a crest of spines with torn webbing, a frosted eye ringed in gold, gill slits, a knobbed brow with fangs, and the rod arched forward with its lure alight."""
    ic = Icon()
    base = [(26, 72), (32, 52), (50, 38), (72, 34), (92, 40)]
    tips = [(4, 52), (8, 22), (28, 4), (58, 6), (80, 20)]
    web = 'M26 72 ' + ' '.join(f'L{t[0]} {t[1]} L{(t[0] + tips[i + 1][0]) / 2 * 0.55 + (b[0] + base[i + 1][0]) / 2 * 0.45:.1f} {(t[1] + tips[i + 1][1]) / 2 * 0.55 + (b[1] + base[i + 1][1]) / 2 * 0.45:.1f}' for i, (t, b) in enumerate(zip(tips[:-1], base[:-1]))) + ' L80 20 L92 40 Z'
    ic.part(web, AB['web'], r=3, puff=0.5, shadow=0.7, h=noise(1.5, 901) * 0.1, sheen=0.2, spec=0.1)
    for b, t in zip(base, tips): bonespine(ic, b, t, 2.2, -2)
    # The rod: bone joints arched forward to the lure.
    ic.part(ribbon('M84 40 Q86 14 104 10 Q124 6 128 26 L128 34', 4.4), AB['spineD'], r=1.6, puff=1.3, shadow=0.8, spec=0.3, gloss=18)
    for x, y in ((86, 24), (104, 10), (122, 12), (128, 28)): ic.part(disc(x, y, 3), AB['spine'], r=1.2, puff=1.3, ink=0.6, shadow=0.7, spec=0.3)
    shell = mask('M14 110 C6 80 16 48 40 38 C66 28 98 34 112 52 C122 64 124 80 122 92 L86 94 C64 94 46 98 40 118 Z')
    ic.part(shell, AB['hide'], r=12, puff=0.9, h=scl(4.6, 0.5) + noise(3, 902) * 0.1, shadow=0.9, **wet)
    ic.wash(mask('M14 110 C6 80 16 48 34 40 L40 118 Z') * 0.35, '#0b1214')
    for i in range(3):
        x = 30 - i * 7
        ic.part(ribbon(f'M{x} 74 Q{x - 5} 88 {x + 1} 102', 2.6), '#5a1a20', r=1, puff=-1, ink=0.8, shadow=0)
    ic.part(disc(56, 62, 9), GOLD, r=3, puff=1.2, ink=0.8, shadow=0.8, spec=0.5, metal=0.5)
    ic.part(disc(56, 62, 6.4), '#c9d3cf', r=3, puff=1.4, ink=0.4, shadow=0.4, spec=0.7, gloss=34)
    ic.part(disc(57, 63, 3), '#5c6e6e', r=1.5, puff=0.8, ink=0, shadow=0)
    brow = mask('M62 86 Q92 76 128 84 L124 98 Q92 92 64 100 Z')
    ic.part(brow, AB['hideD'], r=4, puff=1.1, shadow=1, h=sum(np.exp(-(((xx - x) / 4) ** 2 + ((yy - 86) / 3) ** 2)) * 1.2 for x in (76, 96, 114)), **wet)
    barn(ic, 88, 80, 5)
    for x, ln, t in ((104, 22, -0.08), (114, 30, -0.12), (124, 24, -0.16)): tooth(ic, x, 96, ln, t, 2.6, up=False)
    # The lure.
    ic.part(ribbon('M128 34 L128 42', 1), '#bff8e4', r=0.4, puff=1, ink=0.3, shadow=0)
    ic.part(disc(128, 50, 9, 10), '#2b4a44', r=4, puff=1.3, shadow=0.7, spec=0.6, gloss=30)
    glowdot(ic, 128, 51, 5.6, 1.4)
    for dx in (-6, 0, 6): ic.part(ribbon(f'M128 58 Q{128 + dx * 0.6} 64 {128 + dx} 68', 0.9), GLOW, r=0.4, puff=1, ink=0.3, shadow=0, glow=1.1)
    ic.save(OUT + '/cap9.webp')


def needlemaw():
    """The Needle Maw: a fish's lower jaw worn under the face, jutting, its needle teeth standing up, barbels trailing with cold lights."""
    ic = Icon()
    for p, tip in (('M66 92 Q56 120 40 132', (40, 132)), ('M92 92 Q88 118 78 136', (78, 136))):
        ic.part(ribbon(p, 3.4), AB['hide'], r=1.4, puff=1.3, shadow=0.8, **wet)
        glowdot(ic, *tip, 3.6)
    ic.part(ribbon('M22 48 Q70 60 132 34', 5), AB['gum'], r=2, puff=0.8, ink=0.8, shadow=0.6, spec=0.4, gloss=24)
    for x, ln, t in ((40, 18, -0.08), (56, 28, -0.12), (72, 22, -0.08), (88, 38, -0.16), (106, 28, -0.14), (122, 20, -0.1)):
        tooth(ic, x, 52 - (x - 30) * 0.18, ln, t, 3)
    jaw = mask('M14 46 Q70 62 136 32 L134 58 L120 84 L100 94 L50 100 Q16 96 14 46 Z')
    ic.part(jaw, AB['hide'], r=10, puff=0.9, h=scl(4, 0.45) + noise(3, 911) * 0.1, shadow=1, **wet)
    ic.wash(mask('M14 70 Q70 110 136 60 L120 84 L100 94 L50 100 Q16 96 14 70 Z') * 0.4, AB['bellyD'])
    ic.part(ribbon('M50 96 L100 90 L120 80', 2), AB['spineD'], r=0.8, puff=1.2, ink=0.5, shadow=0.6, spec=0.3)
    ic.save(OUT + '/mask9.webp')


def barnaclehide():
    """The Barnacle Hide: scaled black-green hide, a pale belly in plates, a line of lights down the flank, barnacles on the shoulder, a kelp rope with a bone toggle capped in gold."""
    ic = Icon()
    body = mask('M36 26 L108 26 L112 40 C110 70 112 104 116 138 Q72 144 28 138 C32 104 34 70 32 40 Z')
    ic.part(body, AB['hide'], r=12, puff=0.9, h=scl(4.4, 0.5) + noise(3, 921) * 0.1, shadow=0.8, **wet)
    for i in range(6):
        y = 32 + i * 13
        ic.part(f'M{52 + i} {y} L{92 - i} {y} Q{94 - i} {y + 6} {90 - i} {y + 11} L{54 + i} {y + 11} Q{50 + i} {y + 6} {52 + i} {y} Z', AB['belly'] if i % 2 == 0 else AB['bellyD'], r=4, puff=0.9, shadow=0.8, spec=0.3, gloss=20, sheen=0.15, grain=0.05)
    for i in range(6): glowdot(ic, 40 + i * 0.6, 36 + i * 15, 2.4, 1.1)
    for i in range(6): glowdot(ic, 104 - i * 0.6, 36 + i * 15, 2.4, 1.1)
    # A torn fin skirt below the rope.
    for i in range(7):
        x = 30 + i * 12
        ic.part(f'M{x} 120 L{x + 13} 120 L{x + 10} {138 + (i % 3) * 2} L{x + 6} {132 + (i % 2) * 3} L{x + 1} {139 - (i % 2) * 2} Z', AB['web'] if i % 2 else AB['hideD'], r=2, puff=0.6, shadow=0.8, sheen=0.2)
    for k in (0, 1):
        ic.part(ribbon(f'M28 {112 + k * 5} Q72 {120 + k * 5} 116 {110 + k * 5}', 4.4), AB['kelp'], r=1.8, puff=1.3, shadow=0.9, h=sum(fold(f'M{30 + i * 6} {108 + k * 5} L{33 + i * 6} {120 + k * 5}', 0.6, -0.7) for i in range(15)), spec=0.2, gloss=14, grain=0.08)
    ic.part('M80 106 L88 106 L88 130 L80 130 Z', AB['spine'], r=2.5, puff=1.3, ink=0.8, shadow=0.9, spec=0.3, gloss=18)
    for y in (106, 126): ic.part(f'M79.5 {y} L88.5 {y} L88.5 {y + 4} L79.5 {y + 4} Z', GOLD, r=1, puff=1.2, ink=0.6, shadow=0.6, spec=0.5, metal=0.5)
    for x, y, r in ((26, 30, 7), (40, 24, 5.5), (18, 42, 5), (32, 40, 4), (112, 28, 4.5)): barn(ic, x, y, r)
    glowdot(ic, 30, 33, 2)
    ic.save(OUT + '/top10.webp')


def talonfoot(ic, ox, oy, k, near_):
    """A webbed foot of three talons with a heel spur (wardrobe.js talonFoot), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-7 0 L7 0 L8 7 L-8 7 Z', g), AB['web'], r=1 * k, puff=0.5, shadow=0.7, sheen=0.2)
    ic.part(mask('M-5.6 -12 L5.6 -12 L6.4 3 L-6.4 3 Z', g), AB['hide'] if near_ else AB['hideD'], r=2.2 * k, puff=1, shadow=0.8, h=scl(3, 0.3), **wet)
    for x in (-5, 0, 5):
        ic.part(mask('M{0} {1} Q{2} {3} {4} {5} Q{6} {7} {8} {9} Z'.format(*g(x - 1.4, 3), *g(x - 1.2, 7), *g(x + 0.6, 11), *g(x + 0.6, 7), *g(x + 1.4, 3))), AB['tooth'], r=0.6 * k, puff=1.3, ink=0.6, shadow=0.8, spec=0.45, gloss=26)


def reeftalons():
    """The Reef Talons: scaled hide legs, barnacles at the knee, a fin frill down each calf, webbed feet of three talons."""
    ic = Icon()
    for s, near_ in ((1, False), (-1, True)):
        g = side(s, 62)
        frill = 'M{0} {1} L{2} {3} L{4} {5} L{6} {7} L{8} {9} L{10} {11} L{12} {13} Z'.format(*g(30, 70), *g(42, 74), *g(38, 84), *g(44, 92), *g(39, 100), *g(43, 108), *g(31, 112))
        ic.part(mask(frill), AB['web'], r=2, puff=0.5, shadow=0.8, sheen=0.25)
        for y in (74, 92, 108): ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(31, y - 2), *g(42, y)), 1.2), AB['spineD'], r=0.5, puff=1.2, ink=0.4, shadow=0.5)
        ic.part(mask('M-1 20 L32 18 C33 44 33 84 31 116 Q22 119 11 117 C11 96 8 70 -1 50 Z', g), AB['hide'] if near_ else AB['hideD'], r=12, puff=1.0, h=scl(4.2, 0.45) + noise(3, 931) * 0.08, shadow=0.8, **wet)
        if near_:
            for dx, dy, r in ((22, 60, 5.5), (14, 66, 4), (26, 68, 3.4)): barn(ic, *g(dx, dy), r)
            glowdot(ic, *g(18, 58), 2)
    ic.part(ribbon('M30 20 Q62 26 94 20', 6), AB['kelp'], r=2.2, puff=1.3, shadow=0.8, h=sum(fold(f'M{32 + i * 6} 16 L{35 + i * 6} 24', 0.6, -0.7) for i in range(11)), spec=0.2, gloss=14, grain=0.08)
    talonfoot(ic, 117, 124, 2.1, False)
    talonfoot(ic, 98, 129, 2.25, True)
    ic.save(OUT + '/bot9.webp')


def abyssspine():
    """The Abyss Spine: a ridge of tall bone spines webbed together over bone plates, and three tentacles curling below, lights along them."""
    ic = Icon()
    for path, w, seed in (('M64 96 C40 106 22 118 18 130 C16 138 26 140 30 132', 12, 941), ('M74 100 C70 118 76 132 92 136 C102 138 104 128 96 124', 13, 942), ('M84 94 C104 100 122 112 128 128 C130 136 120 138 118 130', 10, 943)):
        ic.part(ribbon(path, w) & ~ribbon(path[-14:] if False else 'M0 0', 0), AB['hide'], r=5, puff=1.2, h=noise(1.2, seed) * 0.12, shadow=0.9, **wet)
    for x, y in ((40, 112), (28, 124), (76, 120), (88, 132), (106, 110), (120, 122)): glowdot(ic, x, y, 2.4)
    roots = [(46, 92), (58, 80), (72, 72), (88, 74)]
    tips = [(8, 64), (16, 28), (44, 4), (84, 18)]
    web = 'M46 92 ' + ' '.join(f'L{t[0]} {t[1]} L{(t[0] + tips[i + 1][0] + r[0] + roots[i + 1][0]) / 4:.1f} {(t[1] + tips[i + 1][1] + r[1] + roots[i + 1][1]) / 4:.1f}' for i, (t, r) in enumerate(zip(tips[:-1], roots[:-1]))) + ' L84 18 L88 74 Z'
    ic.part(web, AB['web'], r=3, puff=0.5, shadow=0.8, h=noise(1.5, 944) * 0.1, sheen=0.25, spec=0.1)
    for r, t in zip(roots, tips): bonespine(ic, r, t, 3.4, -3)
    for i in range(4): ic.part(disc(56 + i * 10, 96 - i * 3, 7, 5), AB['spine'], r=3, puff=1.2, ink=0.8, shadow=0.9, spec=0.3, gloss=18, grain=0.06)
    glowdot(ic, 74, 84, 2.6)
    ic.save(OUT + '/back10.webp')


TILES.update(cap8=signalhelm, mask8=ventjaw, top9=cuirass, bot8=greaves, back9=grasprig, cap9=anglerhood, mask9=needlemaw, top10=barnaclehide, bot9=reeftalons, back10=abyssspine)



# ---------------------------------------------------------------------------------------------------------- The Wraith
WR = dict(cloth='#3a4556', clothL='#55647a', clothD='#222b38', far='#2a3342', deep='#151b25', void='#05070b', plate='#566175', plateD='#2a3442',
          pale='#c2cad6', paleD='#727c8b', wrap='#8a95a6', wrapD='#5c6676', leather='#3b2c21', leatherL='#6a4e36', steel='#c9d1dc', steelD='#8e99a8', eye='#d7f4ff')
cl8 = dict(sheen=0.12, spec=0.05, gloss=8, grain=0.05)
pl8 = dict(spec=0.35, gloss=20, sheen=0.15, metal=0.25, grain=0.04)
gd8 = dict(spec=0.55, gloss=26, metal=0.5)


def paleeye(ic, x, y, w, h):
    """A pale eye in the dark: an almond lit from inside, its bloom on the void."""
    m = mask(f'M{x - w} {y} Q{x} {y - h} {x + w} {y} Q{x} {y + h * 0.7} {x - w} {y} Z')
    lit(ic, m, WR['eye'], 1.35)
    ic.part(disc(x - w * 0.2, y - h * 0.15, h * 0.32), '#ffffff', r=0.4, puff=0.4, ink=0, shadow=0, glow=1.4)


def knife(ic, x, y, ln, a, w=2.6):
    """A throwing knife: steel leaf blade, wrapped grip, a gold pommel ring."""
    c, s_ = np.cos(a), np.sin(a)
    px, py = -s_, c
    tip = (x + c * ln, y + s_ * ln)
    mid_ = (x + c * ln * 0.45, y + s_ * ln * 0.45)
    ic.part(f'M{mid_[0] + px * w} {mid_[1] + py * w} Q{x + c * ln * 0.8 + px * w * 0.9} {y + s_ * ln * 0.8 + py * w * 0.9} {tip[0]} {tip[1]} Q{x + c * ln * 0.8 - px * w * 0.9} {y + s_ * ln * 0.8 - py * w * 0.9} {mid_[0] - px * w} {mid_[1] - py * w} Z',
            WR['steel'], r=0.8, puff=1.2, ink=0.7, shadow=0.7, metal=0.65, spec=0.75, gloss=32, h=fold(f'M{mid_[0]} {mid_[1]} L{tip[0]} {tip[1]}', 0.6, 0.6))
    ic.part(ribbon(f'M{x} {y} L{mid_[0]} {mid_[1]}', w * 1.1), WR['leather'], r=0.8, puff=1.2, ink=0.7, shadow=0.7,
            h=sum(fold(f'M{x + c * t + px * 3} {y + s_ * t + py * 3} L{x + c * t - px * 3} {y + s_ * t - py * 3}', 0.5, -0.6) for t in np.linspace(1, ln * 0.42, 5)), sheen=0.1)
    ic.part(disc(x - c * 2, y - s_ * 2, 2.3), GOLD, r=0.8, puff=1.2, ink=0.6, shadow=0.6, **gd8)


def vial(ic, x, y, glow_=False):
    ic.part(f'M{x - 3.4} {y} L{x + 3.4} {y} L{x + 3.8} {y + 12} Q{x} {y + 15} {x - 3.8} {y + 12} Z', '#1c2430', r=1.6, puff=1.1, ink=0.8, shadow=0.7, spec=0.8, gloss=36, sheen=0.3)
    if glow_: lit(ic, mask(f'M{x - 2.6} {y + 5} L{x + 2.6} {y + 5} L{x + 2.9} {y + 11.4} Q{x} {y + 13.4} {x - 2.9} {y + 11.4} Z'), WR['eye'], 1.1)
    ic.part(f'M{x - 2.2} {y - 3.4} L{x + 2.2} {y - 3.4} L{x + 2.2} {y + 0.4} L{x - 2.2} {y + 0.4} Z', WR['leather'], r=0.6, puff=1.2, ink=0.6, shadow=0.6)


def hollowhood():
    """The Hollow Hood: Shade's peaked slate hood, a gold seam up its crown, and inside nothing but the dark, two pale eyes and a gold ring round one."""
    ic = Icon()
    nap = noise(3, 1001) * 0.22 + noise(0.6, 1002) * 0.04
    hood = mask('M16 132 C10 106 14 70 30 46 C44 26 62 12 92 4 C88 18 96 28 110 40 C126 56 134 84 132 112 C130 124 126 132 120 136 Z')
    h = nap + fold('M92 6 C80 30 62 52 46 82', 3, 1.2) + fold('M30 52 C28 80 30 106 34 130', 4, -1.2) + fold('M110 42 C114 70 116 100 112 132', 4, -1.0)
    h = h + fold('M50 120 C70 128 96 128 116 120', 5, 0.8)
    ic.part(hood, WR['cloth'], r=14, puff=1.0, h=h, shadow=0.9, **cl8)
    ic.wash(mask('M16 132 C10 106 14 70 30 46 L46 82 L40 134 Z') * 0.35, WR['deep'])
    # The peak, pulled forward over the opening.
    ic.part(mask('M92 4 C98 20 112 32 120 44 C108 40 96 40 86 44 C88 30 90 16 92 4 Z'), WR['clothL'], r=4, puff=1.1, ink=1, shadow=0.9, h=fold('M92 8 L100 36', 1.4, 0.7) + nap * 0.5, **cl8)
    ic.stitch('M90 8 C78 30 60 52 44 84 C38 98 36 116 36 132', GOLD, 0.7, 2.6, None, 0.9)
    # The opening: the dark, ringed with a rolled rim.
    hole = mask('M50 66 C58 48 82 42 104 48 C118 56 122 76 118 96 C112 114 94 122 74 120 C56 116 46 96 50 66 Z')
    ic.part(hole, WR['void'], r=8, puff=-1.4, ink=1.2, shadow=0, h=0, spec=0, sheen=0)
    ic.wash(np.clip(blur(hole.astype(np.float32), 3 * S) - 0.45, 0, 0.5), WR['deep'])
    ic.part(ribbon('M50 66 C58 48 82 42 104 48 C118 56 122 76 118 96 C112 114 94 122 74 120 C56 116 46 96 50 66', 4.4) & ~hole, WR['clothL'], r=2.2, puff=1.3, ink=0.9, shadow=0.8,
            h=sum(fold(f'M{72 + 40 * np.cos(t)} {84 + 36 * np.sin(t)} L{72 + 46 * np.cos(t)} {84 + 42 * np.sin(t)}', 0.8, -0.5) for t in np.linspace(0, 2 * np.pi, 14)), **cl8)
    paleeye(ic, 72, 84, 9, 6)
    paleeye(ic, 100, 82, 8, 5.4)
    ring = disc(100, 82, 12.5) & ~disc(100, 82, 10)
    ic.part(ring, GOLD, r=0.8, puff=1.3, ink=0.6, shadow=0.6, **gd8)
    ic.part(ribbon('M112 84 Q118 90 119 104', 0.9), GOLD, r=0.3, puff=1, ink=0.3, shadow=0.3, **gd8)
    ic.save(OUT + '/cap10.webp')


def paleveil():
    """The Pale Veil: a pale cloth wound three times over the mouth, its turns overlapping, knotted at the back with two short torn tails."""
    ic = Icon()
    for p, w in (('M30 66 C20 80 14 98 18 118 L24 126 L28 114 L32 124 C34 104 34 86 38 72 Z', 0), ('M38 66 C36 86 40 104 48 120 L52 112 L58 118 C52 100 48 84 46 68 Z', 1)):
        ic.part(p, WR['paleD'] if w else WR['wrap'], r=4, puff=0.9, h=fold(p.split(' L')[0].replace('Z', ''), 1.6, 0.6) + noise(2, 1011 + w) * 0.12, shadow=0.8, **cl8)
    ic.part(mask('M24 52 C26 42 42 42 46 52 C48 62 40 70 32 68 C24 66 22 58 24 52 Z'), WR['wrapD'], r=6, puff=1.4, ink=1.1, shadow=0.9,
            h=fold('M26 54 Q34 50 44 56', 1.4, -0.9) + fold('M28 62 Q34 58 42 62', 1.2, -0.7), **cl8)
    for i, (y0, y1, col) in enumerate(((36, 64, WR['pale']), (56, 86, WR['wrap']), (76, 104, WR['pale']))):
        band = mask(f'M40 {y0 + 4} C70 {y0 - 6} 104 {y0 - 4} 130 {y0 + 6} C132 {(y0 + y1) / 2} 128 {y1 - 4} 122 {y1} C96 {y1 + 6} 66 {y1 + 4} 42 {y1 - 2} C38 {(y0 + y1) / 2} 38 {y0 + 10} 40 {y0 + 4} Z')
        h = fold(f'M44 {y0 + 8} C70 {y0 + 2} 104 {y0 + 4} 128 {y0 + 12}', 2.4, 0.9) + fold(f'M46 {y1 - 4} C70 {y1} 100 {y1} 122 {y1 - 4}', 2.4, -0.8)
        h = h + fold(f'M60 {y0 + 4} L68 {y1}', 2, -0.7) + fold(f'M96 {y0 + 2} L102 {y1}', 2, -0.6) + noise(3, 1013 + i) * 0.1
        ic.part(band, col, r=8, puff=1.0, h=h, shadow=0.9, **cl8)
        ic.stitch(f'M46 {y1 - 5} C70 {y1 - 1} 100 {y1 - 1} 122 {y1 - 5}', WR['paleD'], 0.4, 2, None, 0.5)
    ic.save(OUT + '/mask10.webp')


def nightlames():
    """The Night Lames: slate plates over a dark wrap, torn strips at the hip, a strap across the chest holding two knives, a belt of vials with a gold buckle, a gold crescent at the throat, a three-plate pauldron."""
    ic = Icon()
    for i in range(7):
        x = 30 + i * 12
        ic.part(f'M{x} 116 L{x + 13} 116 L{x + 10} {136 + (i % 3) * 2} L{x + 6} {130 + (i % 2) * 3} L{x + 1} {137 - (i % 2) * 2} Z', WR['clothD'] if i % 2 else WR['cloth'], r=2, puff=0.6, shadow=0.8, h=noise(1, 1020 + i) * 0.1, **cl8)
    body = mask('M36 24 L108 24 L112 38 C110 70 112 100 114 122 Q72 128 30 122 C32 100 34 70 32 38 Z')
    ic.part(body, WR['clothD'], r=12, puff=0.9, h=noise(3, 1021) * 0.2 + weave(2.6, 0.05), shadow=0.8, **cl8)
    for i in range(4):
        y = 30 + i * 18
        ic.part(f'M{40 + i} {y} L{104 - i} {y} L{106 - i} {y + 17} Q72 {y + 21} {38 + i} {y + 17} Z', WR['plate'] if i % 2 == 0 else mix(WR['plate'], WR['plateD'], 0.45),
                r=5, puff=0.8, shadow=0.9, h=noise(3, 1030 + i) * 0.05 + fold(f'M42 {y + 3} L102 {y + 3}', 1.2, 0.7), **pl8)
    # The strap across, its two knives.
    strap = ribbon('M38 30 L106 100', 7)
    ic.part(strap & body, WR['leather'], r=2, puff=1, ink=1, shadow=0.9, h=noise(1.5, 1040) * 0.1, sheen=0.12, spec=0.12, grain=0.08)
    ic.stitch('M36 34 L102 104', WR['leatherL'], 0.4, 2, None, 0.6)
    knife(ic, 52, 44, 34, 0.79, 3.4)
    knife(ic, 70, 63, 34, 0.79, 3.4)
    # The belt, its gold buckle, its vials.
    ic.part('M30 102 L114 102 L114 114 L30 114 Z', WR['leather'], r=3, puff=0.9, ink=1, shadow=0.9, h=noise(1.5, 1041) * 0.1, sheen=0.12, spec=0.12)
    ic.part(ribbon('M64 100 L80 100 L80 116 L64 116 Z', 2.2), GOLD, r=0.8, puff=1.2, ink=0.6, shadow=0.7, **gd8)
    for x, g_ in ((90, True), (100, False), (46, False)): vial(ic, x, 104, g_)
    # The gold crescent at the throat.
    ic.part('M60 18 Q72 34 84 18 Q72 26 60 18 Z', GOLD, r=1.4, puff=1.4, ink=0.7, shadow=0.8, **gd8)
    # The pauldron on his near shoulder: three plates riveted in gold.
    for i in (2, 1, 0):
        pm = mask(f'M{8 + i * 2} {26 + i * 10} L{48 - i} {20 + i * 10} L{50 - i * 2} {36 + i * 10} L{10 + i * 2} {42 + i * 10} Z')
        ic.part(pm, WR['plate'] if i == 0 else WR['plateD'], r=4, puff=0.9, shadow=1, h=noise(3, 1050 + i) * 0.05, **pl8)
        for x in (16 + i * 2, 40 - i): ic.part(disc(x, 30 + i * 10, 1.7), GOLD, r=0.6, puff=1.2, ink=0.5, shadow=0.5, **gd8)
    ic.save(OUT + '/top11.webp')


def hushboot(ic, ox, oy, k, near_):
    """A soft boot: wrapped to the ankle, a thin sole, a gold stud (wardrobe.js hushBoot), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-6.8 3 L6.8 3 Q8.6 5.4 7.2 7.6 L-7.2 7.6 Q-8.6 5.4 -6.8 3 Z', g), WR['deep'], r=0.8 * k, puff=0.7, shadow=0.7, sheen=0.1)
    ic.part(mask('M-5 -12 L5 -12 Q6.2 -4 6.8 2 Q6.6 5 4 5 L-4 5 Q-6.6 5 -6.8 2 Q-6.2 -4 -5 -12 Z', g), WR['far'] if not near_ else WR['cloth'], r=2.2 * k, puff=1, shadow=0.8,
            h=sum(fold('M{0} {1} L{2} {3}'.format(*g(-6, -10 + i * 3.4), *g(6, -8.4 + i * 3.4)), 0.35 * k, -0.6) for i in range(4)), **cl8)
    ic.part(disc(*g(3, -2), 1.1 * k), GOLD, r=0.4 * k, puff=1.2, ink=0.5, shadow=0.5, **gd8)


def hushwraps():
    """The Hush Wraps: slate legs, shins bound in grey cross wraps, a knife at the near thigh, soft boots that make no sound."""
    ic = Icon()
    for s, near_ in ((1, False), (-1, True)):
        g = side(s, 62)
        ic.part(mask('M-1 18 L32 16 C33 44 33 84 31 116 Q22 119 11 117 C11 96 8 70 -1 50 Z', g), WR['cloth'] if near_ else WR['far'], r=12, puff=1.0,
                h=noise(3, 1060 + near_) * 0.2 + fold('M{0} {1} L{2} {3}'.format(*g(16, 20), *g(20, 64)), 2, -0.8), shadow=0.8, **cl8)
        wr = mask('M10 70 L32 68 L31 112 L12 114 Z', g)
        h = sum(fold('M{0} {1} L{2} {3}'.format(*g(8, 70 + i * 6), *g(34, 76 + i * 6)), 1.0, 0.7) + fold('M{0} {1} L{2} {3}'.format(*g(8, 76 + i * 6), *g(34, 70 + i * 6)), 1.0, 0.5) for i in range(8))
        ic.part(wr, WR['wrap'] if near_ else WR['wrapD'], r=4, puff=1, shadow=0.9, h=h, **cl8)
        if near_:
            ic.part(mask('M4 30 L30 28 L30 36 L4 38 Z', g), WR['leather'], r=2, puff=1, ink=1, shadow=0.9, sheen=0.12, spec=0.12)
            knife(ic, *g(14, 30), 24, np.pi / 2 + 0.12, 2.4)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', WR['leather'], r=3, puff=0.8, shadow=0.8, ink=1, sheen=0.12, spec=0.15)
    ic.part(ribbon('M56 14 L68 14 L68 27 L56 27 Z', 1.8), GOLD, r=0.6, puff=1.2, ink=0.5, shadow=0.6, **gd8)
    hushboot(ic, 117, 125, 2.1, False)
    hushboot(ic, 98, 130, 2.25, True)
    ic.save(OUT + '/bot10.webp')


def raggedpall():
    """The Ragged Pall: a slate cloak hung from the shoulders, torn to ragged points at the hem, its dark lining showing; a short blade across under it."""
    ic = Icon()
    hem = [(14, 128), (24, 138), (32, 124), (42, 140), (52, 126), (62, 138), (72, 128), (84, 141), (94, 126), (104, 137), (114, 124), (124, 136), (130, 122)]
    path = 'M40 12 C30 40 20 80 14 128 ' + ' '.join(f'L{x} {y}' for x, y in hem[1:]) + ' C124 80 112 40 104 12 Z'
    lining = mask('M14 128 ' + ' '.join(f'L{x} {y}' for x, y in hem[1:]) + ' L128 110 Q72 122 16 112 Z')
    ic.part(lining, WR['deep'], r=3, puff=0.6, shadow=0.6, **cl8)
    pall = mask(path) & ~(lining & mask('M0 116 Q72 128 144 116 L144 144 L0 144 Z'))
    h = noise(3, 1070) * 0.2
    for x0, x1 in ((48, 30), (62, 56), (82, 88), (96, 114)): h = h + fold(f'M{x0} 20 Q{(x0 + x1) / 2} 70 {x1} 120', 3.2, -1.1)
    ic.part(pall, mix(WR['clothL'], WR['clothD'], (yy / 144)[..., None] ** 0.8 if False else np.clip(yy / 150, 0, 1)[..., None]), r=10, puff=1, h=h, shadow=0.9, **cl8)
    # The short blade across the small of the back, its grip wrapped.
    ic.part(ribbon('M24 96 L104 82', 4.6), WR['steel'], r=1, puff=1.2, ink=0.8, shadow=0.8, metal=0.6, spec=0.7, gloss=32, h=fold('M26 95 L104 82', 0.8, 0.6))
    ic.part(ribbon('M104 82 L128 78', 5), WR['leather'], r=1.2, puff=1.2, ink=0.8, shadow=0.8, h=sum(fold(f'M{106 + i * 4} 76 L{107 + i * 4} 86', 0.6, -0.6) for i in range(6)), sheen=0.1)
    ic.part(ribbon('M103 74 L106 90', 2.6), GOLD, r=0.8, puff=1.2, ink=0.6, shadow=0.7, **gd8)
    # The collar at the top.
    ic.part('M34 8 Q72 0 110 8 L106 22 Q72 16 38 22 Z', WR['cloth'], r=4, puff=1.2, ink=1, shadow=0.9, h=fold('M38 14 Q72 8 106 14', 1.6, 0.8), **cl8)
    ic.part('M64 10 Q72 22 80 10 Q72 15 64 10 Z', GOLD, r=1, puff=1.3, ink=0.6, shadow=0.7, **gd8)
    ic.save(OUT + '/back11.webp')


TILES.update(cap10=hollowhood, mask10=paleveil, top11=nightlames, bot10=hushwraps, back11=raggedpall)


# ---------------------------------------------------------------------------------------------------------- The Breacher
BR = dict(steel='#46525c', steelL='#93a1ad', steelD='#252c33', steelF='#323b43', rag='#5f6b58', ragL='#7d8a72', ragD='#3b4436', cord='#a8925e',
          cordD='#6e5d36', leather='#5e4128', leatherL='#8a6440', leatherD='#382617', brass='#b8913e', brassL='#e6c472', brassD='#6e5218',
          rubber='#1e2125', rubberL='#4c535c', can='#4f5a44', canD='#323a2c', smock='#4f564c', smockL='#737b6b', smockD='#2b3029', smockF='#384035',
          trouser='#2e3236', trouserF='#1f2225', putt='#6d6754', puttL='#8c8570', puttD='#48443a', boot='#2a1e15', bootF='#1a130d', nail='#a9b0b6',
          iron='#3a3f44', ironL='#8a939c', ironD='#1c1f22', rope='#b49c66', ropeD='#8a7448', tooth='#f3eedf', toothD='#b8ae94', chalk='#ebe8dc', haft='#6a4a2c')
st9 = dict(spec=0.42, gloss=22, sheen=0.18, metal=0.38, grain=0.05)
rag = dict(spec=0.03, gloss=6, sheen=0.04, grain=0.14)
lth = dict(spec=0.22, gloss=16, sheen=0.12, grain=0.06)
rb = dict(spec=0.35, gloss=22, sheen=0.2, grain=0.03)
bz = dict(spec=0.55, gloss=26, metal=0.5)


def rivet(ic, x, y, r=1.6, col='#9ca6b4'):
    ic.part(disc(x, y, r), col, r=0.6 * r, puff=1.3, ink=0.5, shadow=0.6, **fe8)


def boardinghelm():
    """The Boarding Helm: a steel helmet with a wide flared skirt, a torn green rag cover tied on with cord, chalk tally marks on the band, a
    lug at the back with a shark's tooth hung off it."""
    ic = Icon()
    skirt = mask('M4 92 C20 78 44 72 72 72 C102 72 124 78 140 90 C134 98 124 98 114 94 C96 88 50 88 30 94 C20 98 10 98 4 92 Z')
    ic.part(skirt, BR['steel'], r=6, puff=0.8, shadow=0.9, h=fold('M10 92 C40 80 104 80 134 90', 2, 0.9) + noise(3, 1501) * 0.05, **st9)
    ic.wash(np.clip(ribbon('M12 90 C44 80 100 80 132 88', 1.2).astype(np.float32) * 0.6, 0, 1), '#c2cad4')
    dome = mask('M18 84 C16 48 40 22 74 22 C108 22 128 48 126 84 C100 76 46 76 18 84 Z')
    ic.part(dome, BR['steel'], r=14, puff=1.0, shadow=0.9, h=noise(3, 1502) * 0.05, **st9)
    # The rag cover: torn strips over the dome, darker in the folds.
    cover = mask('M22 80 C20 50 40 28 72 26 C104 26 124 50 122 80 C96 72 48 72 22 80 Z') & ~mask('M80 26 L92 40 L104 30 L112 44 L128 40 L128 20 L80 20 Z')
    h = noise(1.6, 1503) * 0.2 + sum(fold(f'M{30 + i * 14} 30 C{26 + i * 14} 50 {30 + i * 14} 66 {28 + i * 14} 80', 2.2, -0.8) for i in range(6))
    ic.part(cover, BR['rag'], r=10, puff=1.0, shadow=0.9, h=h, **rag)
    ic.wash(mask('M22 80 C20 50 40 28 56 26 C40 40 36 60 40 78 Z') * 0.35, BR['ragD'])
    for x, y, a in ((36, 40, 10), (96, 52, -8), (62, 36, 4)):
        ic.part(ribbon(f'M{x} {y} L{x + a} {y + 26}', 3.2), BR['ragL'], r=1.2, puff=1.1, ink=0.6, shadow=0.7, h=noise(0.8, x) * 0.2, **rag)
    # Torn ends hanging from the back.
    for x, ln in ((20, 26), (26, 34), (33, 22)):
        ic.part(ribbon(f'M{x} 82 Q{x - 6} {82 + ln * 0.5} {x - 3} {82 + ln}', 4), BR['ragD'], r=1.4, puff=1, ink=0.7, shadow=0.7, **rag)
    # The cord band and its knot.
    ic.part(ribbon('M20 74 C48 66 98 66 124 74', 4.4), BR['cord'], r=1.6, puff=1.6, ink=0.8, shadow=0.8, h=sum(fold(f'M{24 + i * 5} 69 L{26 + i * 5} 75', 0.5, -0.8) for i in range(20)), sheen=0.1, grain=0.1)
    ic.part(disc(30, 72, 5, 4), BR['cordD'], r=2, puff=1.5, ink=0.8, shadow=0.8, grain=0.1)
    # Chalk tallies on the band's bare steel front.
    for i in range(4): ic.part(ribbon(f'M{100 + i * 4} 54 L{99 + i * 4} 66', 1.2), BR['chalk'], r=0.4, puff=0.5, ink=0, shadow=0.2, grain=0.2)
    ic.part(ribbon('M96 64 L118 56', 1.2), BR['chalk'], r=0.4, puff=0.5, ink=0, shadow=0.2, grain=0.2)
    # The lug and the tooth.
    ic.part(disc(14, 88, 5), BR['iron'], r=2, puff=1.3, ink=0.8, shadow=0.8, **fe8)
    ic.part(disc(14, 88, 2.2), '#111316', r=1, puff=-0.6, ink=0, shadow=0)
    ic.part(ribbon('M14 92 L14 100', 1.6), BR['cordD'], r=0.6, puff=1, ink=0.5, shadow=0.6)
    ic.part(mask('M9 100 L19 100 L15 122 Q14 124 13 122 Z'), BR['tooth'], r=2, puff=1.4, ink=0.9, shadow=0.8, h=fold('M14 101 L14 120', 0.8, 0.7), spec=0.5, gloss=26, sheen=0.2)
    for x in (12.4, 15.6): ic.part(ribbon(f'M{x - 1} 104 L{x} 106 L{x - 1} 108', 0.5), BR['toothD'], r=0.2, puff=0.4, ink=0, shadow=0)
    for x, y in ((112, 86), (80, 84), (44, 86)): rivet(ic, x, y, 1.6, BR['steelL'])
    ic.save(OUT + '/cap11.webp')


def breachmask():
    """The Breach Mask: black rubber over the face, a brass grille out front, two olive filter cans on the cheeks, the head straps."""
    ic = Icon()
    for y in (30, 52): ic.part(ribbon(f'M8 {y} L44 {y + 6}', 5), BR['rubber'], r=1.6, puff=1, ink=0.8, shadow=0.8, **rb)
    ic.part(mask('M4 26 L14 26 L14 58 L4 58 Z'), BR['brassD'], r=1, puff=1.1, ink=0.6, shadow=0.7, **bz)
    face = mask('M36 24 C70 18 106 22 120 40 C128 56 126 80 116 96 C100 116 70 120 46 112 C34 98 30 70 32 46 Z')
    ic.part(face, BR['rubber'], r=12, puff=1.0, shadow=0.9, h=fold('M56 26 C52 60 54 92 60 112', 2.4, 0.8) + fold('M96 30 C104 60 102 86 96 106', 2, -0.7) + noise(3, 1511) * 0.04, **rb)
    ic.wash(mask('M36 24 C30 60 34 92 46 112 L60 112 C50 90 46 60 50 24 Z') * 0.3, '#000000')
    ic.stitch('M44 30 C74 24 104 28 116 42', BR['rubberL'], 0.6, 2.2, None, 0.6)
    # The filter cans, near and far.
    for x, y, r_, col in ((56, 96, 15, BR['canD']), (64, 92, 17, BR['can'])):
        ic.part(disc(x, y, r_, r_ * 0.92), col, r=5, puff=1.2, ink=1, shadow=0.9, h=sum(fold(f'M{x - r_} {y - 6 + i * 6} L{x + r_} {y - 6 + i * 6}', 0.8, -0.7) for i in range(3)), spec=0.3, gloss=20, sheen=0.15, metal=0.25)
    ic.part(disc(64, 92, 8), BR['canD'], r=2, puff=-0.6, ink=0.7, shadow=0.3)
    for a in range(6): ic.part(disc(64 + 4.4 * np.cos(a), 92 + 4.4 * np.sin(a), 1.2), '#111316', r=0.5, puff=-0.8, ink=0, shadow=0)
    # The grille out front.
    ic.part(disc(116, 70, 16, 17), BR['brass'], r=5, puff=1.4, ink=1, shadow=0.9, **bz)
    ic.part(disc(116, 70, 11, 12), '#15171a', r=3, puff=-0.7, ink=0.7, shadow=0.3)
    for i in range(5): ic.part(ribbon(f'M{108 + i * 4} 60 L{108 + i * 4} 80', 1.6), BR['brassL'], r=0.6, puff=1.2, ink=0.4, shadow=0.5, **bz)
    ic.save(OUT + '/mask11.webp')


def pouch(ic, x, y, w, h, col=BR['leather']):
    ic.part(f'M{x} {y} L{x + w} {y} L{x + w} {y + h} Q{x + w / 2} {y + h + 2} {x} {y + h} Z', col, r=2.4, puff=1.1, ink=0.9, shadow=0.85, h=noise(1.2, int(x * 7)) * 0.08, **lth)
    ic.part(f'M{x - 1} {y - 1} L{x + w + 1} {y - 1} L{x + w + 1} {y + h * 0.42} Q{x + w / 2} {y + h * 0.5} {x - 1} {y + h * 0.42} Z', BR['leatherL'], r=2, puff=1.2, ink=0.8, shadow=0.85, **lth)
    ic.part(disc(x + w / 2, y + h * 0.36, 1.5), BR['brass'], r=0.6, puff=1.3, ink=0.4, shadow=0.5, **bz)


def boardingsmock():
    """The Boarding Smock: an olive quilted smock, a leather rig crossed over the chest with three pouches and a trench knife, a brass buckle,
    a grey sleeve band chalked with tallies."""
    ic = Icon()
    body = mask('M34 20 L110 20 L120 34 C118 70 120 104 124 132 Q72 140 20 132 C24 104 26 70 24 34 Z')
    h = noise(2.6, 1521) * 0.06 + sum(fold(f'M24 {36 + i * 10} C60 {40 + i * 10} 84 {40 + i * 10} 120 {36 + i * 10}', 1.2, -0.9) for i in range(10))
    h = h + sum(fold(f'M{36 + i * 12} 22 L{34 + i * 12} 132', 0.9, -0.6) for i in range(7))
    ic.part(body, BR['smock'], r=12, puff=1.0, shadow=0.85, h=h, sheen=0.08, spec=0.05, gloss=8, grain=0.08)
    ic.wash(mask('M24 34 C26 70 24 104 20 132 L38 134 C40 104 42 70 42 30 Z') * 0.32, BR['smockD'])
    ic.part('M38 16 L106 16 L104 30 Q72 38 40 30 Z', BR['smockD'], r=4, puff=1, ink=0.9, shadow=0.8, h=fold('M42 22 Q72 30 102 22', 1.2, 0.7), sheen=0.08, grain=0.08)
    # The crossed straps.
    for p in ('M34 22 L110 112', 'M110 22 L34 112'):
        ic.part(ribbon(p, 9), BR['leather'], r=2, puff=1.2, ink=0.9, shadow=0.9, h=noise(1.6, len(p)) * 0.06, **lth)
        ic.stitch(p, BR['leatherL'], 0.4, 2, None, 0.6)
    ic.part(disc(72, 66, 8), BR['brass'], r=3, puff=1.4, ink=0.9, shadow=0.9, **bz)
    ic.part(disc(72, 66, 4), BR['brassD'], r=1, puff=-0.5, ink=0.5, shadow=0.3, **bz)
    # The belt and its pouches.
    ic.part('M20 106 L124 106 L124 120 L20 120 Z', BR['leatherD'], r=3, puff=1, ink=1, shadow=0.9, **lth)
    ic.part(ribbon('M64 104 L80 104 L80 122 L64 122 Z', 2.6), BR['brass'], r=1, puff=1.3, ink=0.7, shadow=0.8, **bz)
    for x in (30, 88, 104): pouch(ic, x, 100, 13, 22)
    # The trench knife in its sheath on the left strap.
    ic.part(mask('M42 70 L50 66 L58 98 L52 102 Z'), BR['leatherD'], r=2, puff=1.2, ink=0.9, shadow=0.9, **lth)
    ic.part(ribbon('M40 58 L44 70', 5), BR['iron'], r=1.6, puff=1.3, ink=0.8, shadow=0.8, **fe8)
    for t in range(3): ic.part(disc(41 + t * 1.3, 59 + t * 4, 1.4), BR['ironL'], r=0.6, puff=1.3, ink=0.4, shadow=0.5, **fe8)
    ic.part(ribbon('M36 70 L54 64', 2.4), BR['brass'], r=0.8, puff=1.3, ink=0.6, shadow=0.7, **bz)
    # The sleeve band, chalked.
    ic.part('M118 40 L134 44 L132 60 L116 56 Z', BR['steelF'], r=2, puff=1, ink=0.9, shadow=0.8, **st9)
    for i in range(4): ic.part(ribbon(f'M{120 + i * 3} 45 L{119 + i * 3} 55', 0.9), BR['chalk'], r=0.3, puff=0.5, ink=0, shadow=0.2, grain=0.2)
    ic.save(OUT + '/top12.webp')


def hobboot(ic, ox, oy, k, near_):
    """A hobnailed boot: dark leather, laced, a row of nails round the sole (wardrobe.js hobBoot), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-7.2 3 L7.2 3 Q8.6 5.4 7.4 7.4 L-7.4 7.4 Q-8.6 5.4 -7.2 3 Z', g), '#0e0a07', r=0.8 * k, puff=0.7, shadow=0.7)
    for i in range(6): ic.part(disc(*g(-6 + i * 2.4, 6.2), 0.55 * k), BR['nail'], r=0.3 * k, puff=1.3, ink=0.3, shadow=0.4, **fe8)
    ic.part(mask('M-5.8 -12 L5.8 -12 Q6.8 -4 7 2 Q6.8 4.6 4 4.6 L-4 4.6 Q-6.8 4.6 -7 2 Q-6.8 -4 -5.8 -12 Z', g), BR['boot'] if near_ else BR['bootF'], r=2.4 * k, puff=1.1, shadow=0.85, **lth)
    for i in range(4): ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(-2.4, -10 + i * 3), *g(2.4, -8.6 + i * 3)), 0.5 * k), BR['putt'], r=0.2 * k, puff=1, ink=0.3, shadow=0.4)


def hobnailputtees():
    """The Hobnail Puttees: dark trousers, a leather pad on each knee, the shins wound in khaki puttees, hobnailed boots."""
    ic = Icon()
    for s_, near_ in ((1, False), (-1, True)):
        g = side(s_, 62)
        ic.part(mask('M-1 18 L32 16 C33 44 33 84 31 116 Q22 119 11 117 C11 96 8 70 -1 50 Z', g), BR['trouser'] if near_ else BR['trouserF'], r=12, puff=1.0,
                h=noise(3, 1530 + near_) * 0.06 + fold('M{0} {1} L{2} {3}'.format(*g(18, 22), *g(20, 72)), 1.6, -0.8) + weave(2.2, 0.04), shadow=0.85, sheen=0.06, grain=0.08)
        ic.part(mask('M8 58 L30 56 L30 74 Q20 78 8 74 Z', g), BR['leather'] if near_ else BR['leatherD'], r=4, puff=1.2, ink=1, shadow=0.9, **lth)
        for i in range(5):
            y = 80 + i * 7
            ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(10, y), *g(30, y + 6)), 4.6), BR['putt'] if near_ else BR['puttD'], r=1.6, puff=1.1, ink=0.8, shadow=0.8, h=noise(0.8, i) * 0.1, **rag)
        ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(9, 112), *g(31, 110)), 1.6), BR['puttL'], r=0.5, puff=1, ink=0.5, shadow=0.5, **rag)
    ic.part('M27 16 Q62 11 97 16 L98 27 Q62 30 26 27 Z', BR['leatherD'], r=3, puff=0.9, shadow=0.8, ink=1, **lth)
    hobboot(ic, 117, 125, 2.1, False)
    hobboot(ic, 98, 130, 2.25, True)
    ic.save(OUT + '/bot11.webp')


def grapnel():
    """The Grapnel: a four-pronged iron hook on its shank, a coil of rope tied to the ring, the rope's end knotted."""
    ic = Icon()
    # The coil, behind.
    for i, (rx_, ry_) in enumerate(((30, 22), (26, 19), (22, 16))):
        ring_ = disc(54, 96, rx_, ry_) & ~disc(54, 96, rx_ - 5, ry_ - 5)
        lay = sum(fold(f'M{54 + rx_ * np.cos(t) - 2} {96 + ry_ * np.sin(t) - 2} L{54 + rx_ * np.cos(t) + 2} {96 + ry_ * np.sin(t) + 2}', 0.5, -0.8) for t in np.linspace(0, 2 * np.pi, 28))
        ic.part(ring_, BR['ropeD'] if i == 0 else BR['rope'], r=2.6, puff=1.7, ink=0.9, shadow=0.85, h=lay, sheen=0.1, grain=0.1)
    ic.part(ribbon('M30 106 Q20 122 28 134', 5), BR['rope'], r=2, puff=1.6, ink=0.9, shadow=0.85, sheen=0.1, grain=0.1)
    ic.part(disc(28, 134, 5.4), BR['ropeD'], r=2, puff=1.6, ink=0.9, shadow=0.85, grain=0.12)
    # The rope up to the ring.
    ic.part(ribbon('M72 82 Q86 60 92 50', 5), BR['rope'], r=2, puff=1.6, ink=0.9, shadow=0.85, sheen=0.1, grain=0.1)
    # The shank and its ring.
    ic.part(ribbon('M92 50 L116 18', 8), BR['iron'], r=2.6, puff=1.3, ink=1, shadow=0.9, h=fold('M93 48 L115 20', 1, 0.8), **fe8)
    ic.part(disc(90, 54, 7) & ~disc(90, 54, 3.6), BR['iron'], r=2, puff=1.4, ink=0.9, shadow=0.9, **fe8)
    # Four prongs off the crown, curling back, the far ones darker.
    for (cx, cy), tip, col in (((116, 18), (94, 2), BR['ironD']), ((116, 18), (140, 34), BR['ironD']), ((116, 18), (132, 2), BR['iron']), ((116, 18), (100, 34), BR['iron'])):
        mx, my = (cx + tip[0]) / 2 + (tip[1] - cy) * 0.35, (cy + tip[1]) / 2 - (tip[0] - cx) * 0.35
        ic.part(ribbon(f'M{cx} {cy} Q{mx} {my} {tip[0]} {tip[1]}', 7.4), col, r=2, puff=1.3, ink=1, shadow=0.9, **fe8)
        ic.part(disc(*tip, 3.8), BR['ironL'], r=1, puff=1.3, ink=0.6, shadow=0.7, **fe8)
    ic.part(disc(116, 18, 6.4), BR['iron'], r=2.4, puff=1.4, ink=1, shadow=0.9, **fe8)
    ic.wash(np.clip(ribbon('M95 46 L113 22', 1.2).astype(np.float32) * 0.6, 0, 1), '#d6dee8')
    ic.save(OUT + '/back12.webp')


TILES.update(cap11=boardinghelm, mask11=breachmask, top12=boardingsmock, bot11=hobnailputtees, back12=grapnel)


# ---------------------------------------------------------------------------------------------------------- The Warden
WD = dict(steel='#4a515e', steelL='#9ca6b4', steelH='#c2cad4', steelD='#1d2026', steelF='#2a2e34', coat='#1f1d22', coatL='#3b3840', coatF='#151418',
          bronze='#a87a3a', bronzeL='#d8a95e', bronzeD='#5e4019', red='#7e1c1c', redD='#4a0f10', stone='#958b7a', stoneL='#c0b7a4', stoneD='#544c40',
          crack='#29251f', haft='#4a3424', haftL='#76563a', glow='#96f0be')
pl9 = dict(spec=0.55, gloss=28, sheen=0.25, metal=0.5, grain=0.03)
stone9 = dict(spec=0.08, gloss=8, sheen=0.04, grain=0.14)


def rim(ic, path, w=1.1):
    ic.wash(np.clip(ribbon(path, w).astype(np.float32) * 0.7, 0, 1), WD['steelH'])


def wardensallet():
    """The Warden's Sallet: a dark rounded steel bowl with a keel along the top, a long tail swept down behind, a red lining under it, a riveted
    bronze band, the visor raised on its pivot."""
    ic = Icon()
    ic.part('M8 86 C10 104 16 118 26 128 C32 120 36 108 38 96 Z', WD['red'], r=3, puff=0.9, ink=0.9, shadow=0.8, h=noise(1.2, 1601) * 0.1, sheen=0.12, grain=0.08)
    shell = mask('M4 84 C6 50 32 22 70 20 C108 20 130 44 132 74 L122 80 C96 74 60 74 38 82 C30 98 24 112 22 124 C10 114 4 100 4 84 Z')
    ic.part(shell, WD['steel'], r=14, puff=0.9, shadow=0.95, h=fold('M18 72 C28 40 54 24 80 22', 2.4, 0.9) + noise(3, 1602) * 0.03, **pl9)
    ic.wash(mask('M4 84 C6 50 32 22 50 22 C30 40 24 70 30 96 L22 124 C10 114 4 100 4 84 Z') * 0.42, WD['steelD'])
    rim(ic, 'M20 60 C34 36 58 24 84 22', 1.4)
    ic.part(ribbon('M14 74 C22 40 50 20 84 20 C104 20 120 30 128 46', 4), WD['steelF'], r=1.4, puff=1.6, ink=0.9, shadow=0.85, **pl9)
    rim(ic, 'M16 70 C24 40 50 22 84 22', 0.8)
    # The bronze band with its rivets.
    ic.part(ribbon('M14 88 C40 74 96 70 126 74', 5), WD['bronze'], r=1.6, puff=1.4, ink=0.9, shadow=0.85, **bz)
    for t in np.linspace(0.1, 0.9, 6):
        x = 14 + t * 112
        y = 88 - 18 * np.sin(t * np.pi / 1.3) - t * 4
        ic.part(disc(x, y, 1.8), WD['bronzeL'], r=0.7, puff=1.4, ink=0.4, shadow=0.5, **bz)
    # The visor, raised: a plate up over the brow, its eye slit dark.
    vis = mask('M70 50 C92 40 118 40 140 52 L136 68 C114 62 92 62 74 68 Z')
    ic.part(vis, WD['steel'], r=5, puff=1.1, ink=1, shadow=0.95, h=fold('M74 56 C96 46 118 46 138 56', 1.6, 0.9), **pl9)
    ic.part('M84 58 C100 54 118 54 132 58 L132 61 C118 58 100 58 84 62 Z', '#0b0c0e', r=1, puff=-0.6, ink=0.4, shadow=0)
    rim(ic, 'M74 51 C94 42 118 42 138 52', 1)
    ic.part(disc(72, 62, 4.4), WD['bronze'], r=1.6, puff=1.5, ink=0.8, shadow=0.8, **bz)
    ic.save(OUT + '/cap12.webp')


def wardenbevor():
    """The Warden's Bevor: a steel plate from under the eyes to the throat, a keel down its front, two rows of breath holes, a strap to the
    back and a bronze buckle."""
    ic = Icon()
    ic.part(ribbon('M10 60 L46 64', 6), '#2a2018', r=2, puff=1.1, ink=0.8, shadow=0.8, **lth)
    ic.part(mask('M8 54 L16 54 L16 70 L8 70 Z'), WD['bronze'], r=1, puff=1.2, ink=0.6, shadow=0.7, **bz)
    plate = mask('M38 30 C70 24 108 26 128 36 C134 58 130 84 118 104 C96 120 66 122 42 112 C34 90 32 56 38 30 Z')
    ic.part(plate, WD['steel'], r=12, puff=0.8, shadow=0.95, h=fold('M104 28 C114 60 110 90 100 114', 2.6, 1.0) + noise(3, 1611) * 0.03, **pl9)
    ic.wash(mask('M38 30 C32 56 34 90 42 112 L60 116 C50 90 48 56 54 28 Z') * 0.4, WD['steelD'])
    rim(ic, 'M104 30 C112 60 110 88 100 112', 1.3)
    ic.part(ribbon('M38 32 C70 26 108 28 128 38', 3), WD['steelF'], r=1, puff=1.5, ink=0.8, shadow=0.8, **pl9)
    rim(ic, 'M40 31 C70 25 106 27 126 36', 0.7)
    for row, y0 in enumerate((58, 74)):
        for i in range(5):
            x = 66 + i * 8 + row * 4
            ic.part(disc(x, y0 + i * 0.8, 1.8), '#0b0c0e', r=0.7, puff=-0.8, ink=0.3, shadow=0)
    for x, y in ((48, 40), (48, 100), (116, 44)): rivet(ic, x, y, 1.8, WD['bronzeL'])
    ic.save(OUT + '/mask12.webp')


def flutedplate():
    """The Fluted Plate: blackened steel over a black coat, the breastplate fluted in ridges, a gorget at the throat, three lames of fauld
    over red cloth, a belt with a bronze buckle, the pauldron over the near shoulder."""
    ic = Icon()
    coat = mask('M34 22 L110 22 L118 36 C116 70 118 104 122 132 Q72 140 22 132 C26 104 28 70 26 36 Z')
    ic.part(coat, WD['coat'], r=12, puff=1, shadow=0.85, h=noise(2.4, 1621) * 0.05 + weave(2.2, 0.04), sheen=0.08, spec=0.06, gloss=8, grain=0.08)
    ic.part('M30 112 L114 112 L118 136 Q72 142 26 136 Z', WD['red'], r=4, puff=0.9, ink=0.9, shadow=0.8, h=sum(fold(f'M{36 + i * 12} 114 L{34 + i * 12} 138', 1.2, -0.8) for i in range(7)), sheen=0.12, grain=0.08)
    breast = mask('M38 30 L106 30 C112 54 110 78 100 96 Q72 104 44 96 C34 78 32 54 38 30 Z')
    h = sum(fold(f'M{72 + d} 32 L{72 + d * 0.7} 98', 1.6, 1.0) for d in (-22, -11, 0, 11, 22)) + noise(3, 1622) * 0.02
    ic.part(breast, WD['steel'], r=10, puff=0.8, shadow=0.95, h=h, **pl9)
    ic.wash(mask('M38 30 C32 54 34 78 44 96 L56 98 C46 78 44 54 48 30 Z') * 0.4, WD['steelD'])
    for d in (-11, 0, 11): rim(ic, f'M{72 + d} 34 L{72 + d * 0.7} 94', 0.7)
    for i in range(3):
        y = 96 + i * 7
        ic.part(f'M{40 - i * 2} {y} L{104 + i * 2} {y} L{106 + i * 2} {y + 7} L{38 - i * 2} {y + 7} Z', WD['steel'] if i % 2 == 0 else WD['steelF'], r=2.4, puff=1, ink=0.9, shadow=0.9, **pl9)
        rim(ic, f'M{42 - i * 2} {y + 0.8} L{102 + i * 2} {y + 0.8}', 0.6)
    ic.part('M44 16 L100 16 L104 32 Q72 38 40 32 Z', WD['steelF'], r=4, puff=1, ink=0.9, shadow=0.9, h=fold('M44 26 Q72 32 100 26', 1, 0.8), **pl9)
    rim(ic, 'M46 18 L98 18', 0.8)
    ic.part('M24 92 L120 92 L120 100 L24 100 Z', '#241a12', r=2, puff=1, ink=0.9, shadow=0.85, **lth)
    ic.part(ribbon('M64 90 L80 90 L80 102 L64 102 Z', 2.4), WD['bronze'], r=0.8, puff=1.3, ink=0.6, shadow=0.8, **bz)
    # The pauldron: three lames over the near shoulder.
    for i in (2, 1, 0):
        ic.part(f'M{8 + i * 2} {28 + i * 9} L{48 - i} {24 + i * 9} L{50 - i * 2} {38 + i * 9} L{10 + i * 2} {44 + i * 9} Z', WD['steelF'] if i else WD['steel'], r=4, puff=1, shadow=1, **pl9)
    ic.part('M4 30 L14 10 L48 8 L56 24 L50 34 L8 40 Z', WD['steel'], r=5, puff=0.9, shadow=1, h=fold('M10 26 L52 16', 1.4, 0.9), **pl9)
    rim(ic, 'M12 12 L46 10', 0.9)
    for x, y in ((18, 30), (44, 26)): rivet(ic, x, y, 1.8, WD['bronzeL'])
    ic.save(OUT + '/top13.webp')


def sabaton(ic, ox, oy, k, near_):
    """A sabaton: lames of steel over the foot to a pointed toe (wardrobe.js sabaton), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-7 3 L7 3 Q9 5.6 7.6 7.6 L-7.6 7.6 Q-9 5.6 -7 3 Z', g), '#0b0c0e', r=0.8 * k, puff=0.7, shadow=0.7)
    for i in range(3):
        y = -10 + i * 5
        ic.part(mask(f'M{-6 - i * 0.4} {y} L{6 + i * 0.4} {y} L{6.6 + i * 0.4} {y + 6} L{-6.6 - i * 0.4} {y + 6} Z', g), WD['steel'] if near_ ^ (i % 2 == 1) else WD['steelF'], r=1.6 * k, puff=1.1, ink=0.9, shadow=0.9, **pl9)


def wardengreaves():
    """The Warden's Greaves: black coat legs under steel cuisses, a knee cop with a fan on the side, greaves down the shins, sabatons."""
    ic = Icon()
    for s_, near_ in ((1, False), (-1, True)):
        g = side(s_, 62)
        ic.part(mask('M-1 18 L32 16 C33 44 33 84 31 116 Q22 119 11 117 C11 96 8 70 -1 50 Z', g), WD['coat'] if near_ else WD['coatF'], r=12, puff=1.0, shadow=0.85,
                h=noise(3, 1630 + near_) * 0.05 + weave(2.2, 0.04), sheen=0.06, grain=0.08)
        pl = WD['steel'] if near_ else WD['steelF']
        ic.part(mask('M2 22 L32 20 L31 52 L6 56 Z', g), pl, r=5, puff=0.8, shadow=0.95, h=fold('M{0} {1} L{2} {3}'.format(*g(18, 22), *g(18, 54)), 1.4, 0.9), **pl9)
        if near_: rim(ic, 'M{0} {1} L{2} {3}'.format(*g(18, 24), *g(18, 52)), 0.8)
        ic.part(mask('M2 58 L-6 70 L6 72 Z', g), pl, r=2, puff=1.1, ink=0.9, shadow=0.9, **pl9)
        ic.part(disc(*g(18, 64), 9.5), pl, r=4, puff=1.3, shadow=1, **pl9)
        ic.part(disc(*g(18, 64), 2.4), WD['bronze'], r=1, puff=1.4, ink=0.6, shadow=0.7, **bz)
        ic.part(mask('M10 74 L32 72 L31 112 L12 114 Z', g), pl, r=4, puff=0.8, shadow=0.95, h=fold('M{0} {1} L{2} {3}'.format(*g(21, 74), *g(21, 112)), 1.4, 0.9), **pl9)
        if near_: rim(ic, 'M{0} {1} L{2} {3}'.format(*g(21, 76), *g(21, 110)), 0.8)
    ic.part('M27 16 Q62 11 97 16 L98 27 Q62 30 26 27 Z', '#241a12', r=3, puff=0.9, shadow=0.8, ink=1, **lth)
    sabaton(ic, 117, 125, 2.1, False)
    sabaton(ic, 98, 130, 2.25, True)
    ic.save(OUT + '/bot12.webp')


def stoneflail():
    """The Stone Flail: an iron-shod haft, a short chain, and on the end a broken lump of carved stone ringed with iron spikes, its spiral
    lit faintly green. Bourbon will know it."""
    ic = Icon()
    ic.part(ribbon('M18 136 L70 48', 8), WD['haft'], r=2.4, puff=1.3, ink=1, shadow=0.9, h=sum(fold(f'M{22 + t * 46 - 3} {130 - t * 80} L{22 + t * 46 + 3} {132 - t * 80}', 0.5, -0.6) for t in np.linspace(0, 1, 12)), sheen=0.08, grain=0.14)
    for t in (0.0, 0.62, 1.0):
        x, y = 18 + t * 52, 136 - t * 88
        ic.part(ribbon(f'M{x - 2} {y - 4} L{x + 2} {y + 4}' if t else 'M14 132 L22 140', 10), WD['steelF'], r=1.6, puff=1.3, ink=0.9, shadow=0.85, **pl9)
    for i in range(4):
        x, y = 72 + i * 6, 42 - i * 4
        ic.part(disc(x, y, 3.6, 2.6) & ~disc(x, y, 1.6, 1), WD['steelL'] if i % 2 else WD['steel'], r=1, puff=1.4, ink=0.8, shadow=0.8, **pl9)
    cx, cy, R = 106, 36, 22
    for a in np.linspace(0, 2 * np.pi, 9)[:-1]:
        tip = (cx + (R + 10) * np.cos(a), cy + (R + 10) * np.sin(a))
        b0 = (cx + R * np.cos(a - 0.2), cy + R * np.sin(a - 0.2)); b1 = (cx + R * np.cos(a + 0.2), cy + R * np.sin(a + 0.2))
        ic.part(mask(f'M{b0[0]:.1f} {b0[1]:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{b1[0]:.1f} {b1[1]:.1f} Z'), WD['steel'], r=1.2, puff=1.3, ink=0.9, shadow=0.9, **pl9)
    head = mask(f'M{cx - R} {cy - 4} L{cx - 14} {cy - R + 2} L{cx + 4} {cy - R - 1} L{cx + R - 2} {cy - 8} L{cx + R} {cy + 10} L{cx + 8} {cy + R} L{cx - 10} {cy + R - 2} Z')
    ic.part(head, WD['stone'], r=10, puff=1.0, shadow=0.95, h=noise(2, 1641) * 0.2, **stone9)
    ic.wash(mask(f'M{cx - R} {cy - 4} L{cx - 14} {cy - R + 2} L{cx - 4} {cy} L{cx - 10} {cy + R - 2} Z') * 0.35, WD['stoneD'])
    ic.part(ribbon(f'M{cx - R + 1} {cy + 4} C{cx - 6} {cy + 8} {cx + 6} {cy - 2} {cx + R - 1} {cy + 2}', 4), WD['steelF'], r=1, puff=1.4, ink=0.8, shadow=0.85, **pl9)
    # The carved spiral, lit.
    pts = [(cx + 1 + (1.2 + t * 1.25) * np.cos(t * 1.1 + 0.4), cy - 6 + (1.2 + t * 1.25) * np.sin(t * 1.1 + 0.4)) for t in np.linspace(0, 8, 40)]
    sp = ribbon('M' + ' L'.join(f'{x:.2f} {y:.2f}' for x, y in pts), 1.6)
    ic.part(sp, WD['crack'], r=0.6, puff=-0.8, ink=0, shadow=0)
    lit(ic, sp, WD['glow'], 0.7)
    ic.part(ribbon(f'M{cx + 10} {cy + 18} L{cx + 2} {cy + 8} L{cx + 8} {cy + 2}', 1.1), WD['crack'], r=0.4, puff=-0.8, ink=0, shadow=0)
    ic.save(OUT + '/back13.webp')


TILES.update(cap12=wardensallet, mask12=wardenbevor, top13=flutedplate, bot12=wardengreaves, back13=stoneflail)




# ---------------------------------------------------------------------------------------------------------- The Mourner (the other version's Wraith)
MOWR = dict(lit='#5d6b82', cloth='#3f4a5c', clothD='#283141', deep='#111620', lame='#2a303d', lameD='#1b2029', pale='#cfd5de', paleD='#8b94a3', silver='#e8edf4', silverD='#8f9bad', strap='#38312c', thread='#15171c')
wool = dict(sheen=0.12, spec=0.06, gloss=10, grain=0.05)
plate = dict(spec=0.45, gloss=24, sheen=0.18, metal=0.35, grain=0.03)
SMOKE = '#9aa6b9'


def ringm(x, y, R, w):
    return disc(x, y, R + w / 2) & ~disc(x, y, R - w / 2)


def crescentpart(ic, x, y, r, k=0.0):
    m = disc(x, y, r) & ~disc(x + r * 0.42, y - r * 0.18, r * 0.82)
    ic.part(m, MOWR['silver'], r=r * 0.35, puff=1.3, ink=0.7, shadow=0.8, spec=0.7, gloss=32, metal=0.55, glow=k)


def smoke(ic, path, w, a=0.35):
    ic.wash(np.clip(blur(ribbon(path, w).astype(np.float32), 2.5 * S) * a, 0, a), SMOKE)


def snuffer():
    """The Snuffer Cowl: slate wool drawn up to a stiff point swept back, a silver ring and cap at the tip, the opening rolled and dark inside, a thread of smoke off the point."""
    ic = Icon()
    nap = noise(5, 1001) * 0.3 + twill(0.03)
    smoke(ic, 'M14 18 C8 10 14 4 6 -2', 5, 0.3)
    cowl = mask('M30 132 C18 112 16 84 24 62 C30 42 34 30 22 12 C46 20 72 30 92 46 C112 62 126 86 128 108 C126 120 120 128 112 132 Z')
    h = nap + fold('M30 20 C46 40 52 70 50 104', 3, 1.4) + fold('M44 34 C66 52 76 80 76 110', 3, -1.1) + fold('M28 70 C34 94 40 112 44 130', 2.4, 1)
    ic.part(cowl, MOWR['cloth'], r=14, puff=1.0, h=h, shadow=0.9, **wool)
    ic.wash(mask('M30 132 C18 112 16 84 24 62 C28 50 30 40 26 30 L40 132 Z') * 0.4, MOWR['deep'])
    # The opening: a deep black oval, its rolled rim.
    hole = mask('M62 132 C60 104 74 82 98 78 C116 80 124 100 120 132 Z')
    ic.part(hole, '#07090d', r=6, puff=-0.8, ink=0.6, shadow=0)
    ic.part(ribbon('M62 132 C60 104 74 82 98 78 C116 80 124 100 120 132', 5) & ~hole, MOWR['lit'], r=2.2, puff=1.3, ink=0.8, shadow=0.8, h=sum(fold(f'M{70 + i * 8} 80 L{66 + i * 9} 90', 0.6, -0.5) for i in range(6)), **wool)
    ic.stitch('M28 60 C40 50 44 36 30 16', MOWR['paleD'], 0.45, 2, None, 0.5)
    # The silver ring near the tip, the cap on it.
    ic.part(ribbon('M24 30 Q32 24 40 26', 3.2), MOWR['silver'], r=1.2, puff=1.3, ink=0.7, shadow=0.8, spec=0.7, gloss=30, metal=0.55)
    ic.part(mask('M14 6 L28 14 L22 20 Z'), MOWR['silver'], r=1, puff=1.3, ink=0.7, shadow=0.8, spec=0.7, gloss=30, metal=0.55)
    ic.save(OUT + '/cap13.webp')


def hush():
    """The Sewn Hush: a porcelain half-face from the eyes down, glazed and cracked, ash run from the eyes, the mouth sewn shut with black thread."""
    ic = Icon()
    face = mask('M22 46 C40 38 104 38 122 46 C126 76 118 106 96 124 C84 132 60 132 48 124 C26 106 18 76 22 46 Z')
    ic.part(face, MOWR['pale'], r=16, puff=1.1, h=noise(1.2, 1011) * 0.06 + fold('M72 46 L72 120', 5, 0.5), shadow=0.9, spec=0.55, gloss=30, sheen=0.2, grain=0.01)
    ic.wash(mask('M22 46 C26 80 34 104 48 124 L40 124 Q18 90 22 46 Z') * 0.4, MOWR['paleD'])
    # Ash run from the eye line.
    for x, l in ((44, 30), (50, 18), (94, 26), (100, 14)):
        ic.wash(np.clip(blur(ribbon(f'M{x} 46 Q{x - 1} {46 + l * 0.5} {x + 1} {46 + l}', 2.2).astype(np.float32), 1.2 * S) * 0.75, 0, 0.7), '#2a2d33')
    ic.part(ribbon('M86 50 L82 62 L88 70 L84 84', 0.9), '#5d6470', r=0.4, puff=-0.6, ink=0, shadow=0)
    # The mouth: a seam crossed by five stitches.
    ic.part(ribbon('M48 98 Q72 104 96 98', 1.4), '#1d1f24', r=0.6, puff=-0.8, ink=0.3, shadow=0)
    for i in range(5):
        x = 52 + i * 10
        y = 99 + 2 * np.sin((i + 0.5) / 5 * np.pi)
        ic.part(ribbon(f'M{x - 2} {y - 5} L{x + 2} {y + 5}', 1.5), MOWR['thread'], r=0.6, puff=1.2, ink=0.4, shadow=0.6, spec=0.2)
    # The strap behind each side.
    for s in (-1, 1):
        ic.part(mask(f'M{72 + s * 50} 52 L{72 + s * 62} 50 L{72 + s * 62} 58 L{72 + s * 48} 62 Z'), MOWR['strap'], r=1.2, puff=0.9, ink=0.8, shadow=0.8, spec=0.2, gloss=16)
    ic.save(OUT + '/mask13.webp')


def lames():
    """The Grave Lames: black laminar plates down the chest, silver-riveted; a pale mourner's shroud wound at the throat with a silver crescent clasp; a belt of smoke vials and three silver knives; slate sleeves, bracers wrapped in pale."""
    ic = Icon()
    for s in (-1, 1):
        g = side(s)
        sl = mask('M34 22 C46 24 54 34 56 48 C60 70 62 92 62 110 C56 114 48 114 42 112 C42 92 38 70 32 52 Z', g)
        ic.part(sl, MOWR['cloth'] if s < 0 else MOWR['clothD'], r=10, puff=1.05, h=noise(5, 1021) * 0.25 + fold('M56 60 Q46 66 38 62', 2, 1.2, g), **wool)
        ic.part(mask('M40 84 C48 86 58 86 62 84 L64 112 C56 116 46 116 40 112 Z', g), MOWR['lame'], r=3, puff=1.1, ink=1, shadow=0.8, **plate)
        for i in range(3):
            y = 88 + i * 8
            ic.part(ribbon('M{0} {1} L{2} {3} M{2} {1} L{0} {3}'.format(*g(42, y), *g(60, y + 6)), 1.2), MOWR['pale'] if s < 0 else MOWR['paleD'], r=0.5, puff=1.2, ink=0.4, shadow=0.5)
    body = mask('M36 22 L108 22 L112 34 C110 70 112 104 114 130 Q72 136 30 130 C32 104 34 70 32 34 Z')
    ic.part(body, MOWR['clothD'], r=12, puff=0.9, h=noise(5, 1022) * 0.25, shadow=0.8, **wool)
    for i in range(6):
        y = 40 + i * 12
        lm = mask(f'M40 {y} Q72 {y - 4} 104 {y} L104 {y + 13} Q72 {y + 9} 40 {y + 13} Z')
        ic.part(lm, MOWR['lame'] if i % 2 == 0 else MOWR['lameD'], r=3, puff=1.0, ink=1, shadow=0.9, **plate)
        ic.part(ribbon(f'M42 {y + 0.8} Q72 {y - 3.2} 102 {y + 0.8}', 0.8), MOWR['silverD'], r=0.4, puff=1, ink=0, shadow=0, spec=0.6, metal=0.4)
        for x in (46, 98): ic.ball(x, y + 6, 1.5, MOWR['silver'], spec=0.7, gloss=30, metal=0.6)
    # The belt, the vials, the knives.
    ic.part(mask('M32 104 Q72 112 112 104 L112 114 Q72 122 32 114 Z'), MOWR['strap'], r=3, puff=0.8, ink=1, shadow=0.9, spec=0.25, gloss=16, grain=0.05)
    ic.part(mask('M66 104 L78 104 L78 118 L66 118 Z') & ~mask('M69 107 L75 107 L75 115 L69 115 Z'), MOWR['silver'], r=1.4, puff=1.3, ink=0.8, shadow=0.8, spec=0.7, metal=0.6)
    for i, x in enumerate((40, 48, 56)):
        ic.part(mask(f'M{x - 2.6} 112 L{x + 2.6} 112 L{x + 2.6} 126 Q{x} 129 {x - 2.6} 126 Z'), '#4a5262', r=2.2, puff=1.4, ink=0.7, shadow=0.9, spec=0.8, gloss=36)
        smoke(ic, f'M{x} 110 Q{x - 3} 102 {x + 1} 94', 2.5, 0.3)
    ic.part(ribbon('M86 34 L102 112', 4), MOWR['strap'], r=1.5, puff=1, ink=0.8, shadow=0.8, spec=0.2, gloss=14)
    for i in range(3):
        y = 54 + i * 18
        x = 89 + (y - 34) / 78 * 16
        ic.part(mask(f'M{x - 7} {y - 1.4} L{x + 6} {y - 1.6} L{x + 9} {y} L{x + 6} {y + 1.6} L{x - 7} {y + 1.4} Z'), MOWR['silver'], r=0.8, puff=1.3, ink=0.6, shadow=0.8, spec=0.8, gloss=34, metal=0.65)
        ic.part(mask(f'M{x - 12} {y - 1.6} L{x - 7} {y - 1.6} L{x - 7} {y + 1.6} L{x - 12} {y + 1.6} Z'), '#1c1a1a', r=0.6, puff=1.2, ink=0.6, shadow=0.6)
    # The shroud at the throat, its hanging end, the crescent.
    ic.part('M40 14 C56 6 88 6 104 14 C106 24 96 32 72 32 C48 32 38 24 40 14 Z', MOWR['pale'], r=6, puff=1.2, ink=1, shadow=1, h=sum(fold(f'M{46 + i * 9} 12 Q{50 + i * 9} 22 {48 + i * 9} 30', 1.4, 0.9) for i in range(7)), sheen=0.18, spec=0.12, gloss=14, grain=0.04)
    ic.part('M52 26 C48 44 50 60 44 74 L54 72 C58 58 58 42 60 28 Z', MOWR['paleD'], r=3, puff=1.1, ink=0.9, shadow=0.9, h=fold('M54 30 Q52 50 48 70', 1.2, 0.8), sheen=0.14, grain=0.04)
    crescentpart(ic, 72, 30, 7.5, 0.25)
    ic.save(OUT + '/top14.webp')


def mo_hushboot(ic, ox, oy, k, near_):
    """A soft black boot, pale wraps crossed over the shin, an instep strap with a silver catch (wardrobe.js hushBoot), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-5 -12 L5 -12 L5.4 -2 C8 -1 11 1 12 3.6 L-5.6 3.6 Z', g), '#16181d' if near_ else '#101216', r=2.4 * k, puff=1.0, shadow=0.8, h=fold('M5 -1 Q8 0 11 3', 0.6, 0.6, g), sheen=0.14, spec=0.2, gloss=16, grain=0.04)
    ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(2, -2), *g(7, 2)), 1.2 * k), MOWR['strap'], r=0.4 * k, puff=1, ink=0.4, shadow=0.5)
    ic.ball(*g(4.6, 0), 0.9 * k, MOWR['silver'], spec=0.7, gloss=30, metal=0.6)
    ic.part(mask('M-5.8 3.4 L12.2 3.4 L12 5.2 L-5.6 5.2 Z', g), '#0b0a09', r=0.6 * k, puff=0.8, ink=0.5, shadow=0.5)


def mo_hushwraps():
    """The Hush Wraps: slate trousers, pale cloth wrapped crosswise from knee to ankle, soft black boots."""
    ic = Icon()
    for s, near_ in ((1, False), (-1, True)):
        g = side(s, 62)
        ic.part(mask('M-1 20 L32 18 C33 44 33 84 31 124 Q22 127 11 125 C11 96 8 70 -1 50 Z', g), MOWR['cloth'] if near_ else MOWR['clothD'], r=12, puff=1.0, h=noise(5, 1031) * 0.25 + fold('M24 26 Q20 50 23 66', 1.1, 0.45, g), **wool)
        for i in range(5):
            y = 70 + i * 11
            ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(9, y), *g(31, y + 8)), 3), MOWR['pale'] if near_ else MOWR['paleD'], r=1, puff=1.2, ink=0.6, shadow=0.7, sheen=0.14, grain=0.05)
            ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(31, y), *g(10, y + 8)), 3), MOWR['paleD'] if near_ else '#6d7584', r=1, puff=1.2, ink=0.6, shadow=0.7, sheen=0.1, grain=0.05)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', MOWR['strap'], r=3, puff=0.8, shadow=0.8, ink=1, spec=0.28, gloss=18, sheen=0.12, grain=0.05)
    ic.ball(62, 20.5, 3.4, MOWR['silver'], spec=0.7, gloss=30, metal=0.6)
    mo_hushboot(ic, 116, 124, 2.5, False)
    mo_hushboot(ic, 96, 130, 2.7, True)
    ic.save(OUT + '/bot13.webp')


def tshroud():
    """The Tattered Shroud: slate wool to the boots, torn in tongues at the hem, smoke trailing off it, a short blade across the yoke with a ring pommel."""
    ic = Icon()
    nap = noise(5, 1041) * 0.3 + twill(0.03)
    tongues = 'M20 116 ' + ' '.join(f'L{20 + i * 13 + 6} {128 + (i % 2) * 10 + (i % 3) * 2} L{20 + i * 13 + 13} {118}' for i in range(8)) + ' L124 116 Z'
    ic.part(tongues, MOWR['clothD'], r=3, puff=0.8, shadow=0.8, **wool)
    sh = mask('M40 18 C30 50 24 84 20 120 Q72 128 124 120 C120 84 114 50 104 18 C90 10 54 10 40 18 Z')
    h = nap + sum(fold(f'M{52 + i * 10} 22 C{48 + i * 12} 60 {40 + i * 15} 90 {34 + i * 16} 120', 2.6, (-1) ** i * 1.2) for i in range(5))
    ic.part(sh, MOWR['cloth'], r=14, puff=1.0, h=h, shadow=0.9, **wool)
    for x in (30, 58, 92, 118): smoke(ic, f'M{x} 126 Q{x - 10} 134 {x - 22} 138', 4, 0.3)
    # The yoke and the blade across it.
    ic.part('M42 14 C56 6 88 6 102 14 L100 28 C86 22 58 22 44 28 Z', MOWR['clothD'], r=4, puff=1.1, ink=1, shadow=1, **wool)
    ic.part(mask('M36 64 L100 40 L104 44 L40 70 Z'), MOWR['silver'], r=1, puff=1.3, ink=0.8, shadow=0.9, spec=0.8, gloss=34, metal=0.65)
    ic.part(mask('M100 40 L114 34 L118 40 L104 46 Z'), '#1c1a1a', r=1, puff=1.2, ink=0.8, shadow=0.8)
    ic.part(ringm(122, 36, 4, 1.6), MOWR['silver'], r=0.8, puff=1.3, ink=0.6, shadow=0.8, spec=0.7, metal=0.6)
    crescentpart(ic, 72, 20, 5.5)
    ic.save(OUT + '/back14.webp')



# ---------------------------------------------------------------------------------------------------------- The Barrow King
BK = dict(stoneL='#c4beaf', stone='#99927f', stoneD='#615b4f', stoneDD='#3d3933', crack='#26221c', moss='#8e927c', mossL='#b9bca6', mossD='#5f6453', mossDD='#3c4035', hide='#57493a', hideD='#3b3128', thong='#6a4a30', bronze='#94703a', bronzeD='#4d3a1c', verd='#6e9c7c', tusk='#e2d6b6', tuskD='#9c8d6c', cap='#b2362a', capL='#efe2cc', stalk='#d8cdb5', ember='#ffb44c')
stn = dict(sheen=0.06, spec=0.05, gloss=8, grain=0.12)
mos = dict(sheen=0.1, spec=0.03, gloss=6, grain=0.18)
hid = dict(sheen=0.1, spec=0.12, gloss=12, grain=0.08)
bro = dict(spec=0.55, gloss=26, sheen=0.2, metal=0.5, grain=0.04)


def spiralp(x, y, r, n=2.2, k=40):
    pts = []
    for i in range(k + 1):
        t = i / k
        a = t * n * 2 * np.pi
        pts.append(f'{x + np.cos(a) * r * t:.2f} {y + np.sin(a) * r * t:.2f}')
    return 'M' + ' L'.join(pts)


def lichenspots(ic, x, y, r, seed=0):
    """A crust of pale and ochre lichen."""
    cols = ['#d6d2a4', '#be9646', '#9cb07c']
    for i, (dx, dy, q) in enumerate(((0, 0, 1), (r * 0.9, -r * 0.3, 0.6), (-r * 0.7, r * 0.5, 0.5), (r * 0.3, r * 0.7, 0.4))):
        ic.wash(disc(x + dx, y + dy, r * q, r * q * 0.8) * 0.75, cols[(seed + i) % 3])


def carve(ic, path, w=1.6, ember=False):
    """A cut in stone: a dark groove; with ember, lit from inside like a coal."""
    if ember:
        lit(ic, ribbon(path, w), BK['ember'], 1.25)
    else:
        ic.part(ribbon(path, w), '#2a241b', r=0.5, puff=-0.8, ink=0, shadow=0)


def stonepart(ic, pts, col, seed, sh=0.9):
    path = 'M' + ' L'.join(f'{x} {y}' for x, y in pts) + ' Z'
    m = mask(path)
    ic.part(m, col, r=6, puff=0.9, h=noise(1.4, seed) * 0.35 + noise(0.4, seed + 1) * 0.12, shadow=sh, **stn)
    return m


def strand(x, y, l, b, w):
    """A tapered strand along a curve, wide at its root, as a path."""
    pts = []
    for t in np.linspace(0, 1, 9):
        px = x + b * 2 * t * (1 - t) * 1.2 + b * 0.4 * t * t
        py = y + l * t
        pts.append((px, py, w * (1 - 0.8 * t) / 2))
    left = [(px - hw, py) for px, py, hw in pts]
    right = [(px + hw, py) for px, py, hw in reversed(pts)]
    return 'M' + ' L'.join(f'{a:.2f} {c:.2f}' for a, c in left + right) + ' Z'


def strands(ic, roots, ln, seed, w=3.4, cols=(BK['mossD'], BK['moss'], BK['mossL'], BK['moss'])):
    """Moss hanging in soft tapering clumps, each its own length and curl, lighter strands over darker."""
    rng = np.random.default_rng(seed)
    w = w * 1.7
    for i, (x, y) in enumerate(roots):
        for j in range(3):
            l = ln * (0.5 + 0.5 * rng.random()) * (1 - 0.18 * j)
            b = (rng.random() - 0.5) * 10
            col = BK['mossDD'] if j == 0 else cols[(i + j) % len(cols)]
            ic.part(mask(strand(x + (j - 1) * w * 0.35, y, l, b, w * (0.75 + 0.35 * rng.random()) * (1 - 0.15 * j))), col, r=1.4, puff=1.3, ink=0.35 if j else 0.5, shadow=0.5, h=noise(0.9, seed + i * 7 + j) * 0.4, **mos)


def shroom(ic, x, y, k=1.0):
    for dx, h, r in ((0, 9, 6), (7, 5.5, 4)):
        ic.part(mask(f'M{x + dx * k - 1.2 * k} {y} L{x + dx * k + 1.2 * k} {y} L{x + dx * k + 1 * k} {y - h * k} L{x + dx * k - 1 * k} {y - h * k} Z'), BK['stalk'], r=0.8, puff=1.1, ink=0.6, shadow=0.6)
        ic.part(mask(f'M{x + dx * k - r * k} {y - h * k} Q{x + dx * k} {y - (h + r * 1.4) * k} {x + dx * k + r * k} {y - h * k} Z'), BK['cap'], r=1.6 * k, puff=1.3, ink=0.7, shadow=0.7, spec=0.35, gloss=20)
        for fx, fy in ((-0.4, -0.3), (0.3, -0.5), (0.0, -0.15)):
            ic.ball(x + (dx + fx * r) * k, y - (h - fy * r + 0.2 * r) * k, 0.55 * k, BK['capL'], ink=0.2, spec=0.2)


def hengecrown():
    """The Henge Crown: a stone circlet over a cap of old moss, four standing stones off it with broken tops, the tall one's spiral lit like a coal, lichen, Bourbon's red mushroom, grey strands hanging behind."""
    ic = Icon()
    strands(ic, [(18, 100), (126, 100)], 22, 1201)
    ic.part(mask('M26 98 C26 62 48 48 72 48 C96 48 118 62 118 98 Z'), BK['mossD'], r=12, puff=1.0, h=noise(0.8, 1202) * 0.6 + noise(0.25, 1203) * 0.3, shadow=0.8, **mos)
    stonepart(ic, [(38, 86), (34, 50), (42, 30), (54, 38), (58, 86)], BK['stone'], 1204)
    stonepart(ic, [(86, 86), (88, 40), (100, 28), (108, 44), (106, 86)], BK['stone'], 1205)
    ic.wash(mask('M34 86 L34 50 L42 30 L44 86 Z') * 0.35, '#1d1a14')
    band = mask('M10 88 Q72 70 134 88 L134 110 Q72 128 10 110 Z')
    ic.part(band, BK['stone'], r=6, puff=0.9, h=noise(1.4, 1206) * 0.3 + fold('M10 90 Q72 74 134 90', 2.4, 0.8), shadow=0.9, **stn)
    for x in (30, 58, 88, 116): ic.part(ribbon(f'M{x} {80 + abs(x - 72) * -0.1 + 2} L{x + 1} {118 - abs(x - 72) * 0.15}', 1.2), BK['crack'], r=0.4, puff=-0.6, ink=0, shadow=0)
    carve(ic, 'M14 100 ' + ' '.join(f'L{14 + i * 11.6:.1f} {100 - (i % 2) * 7 + abs(i - 5) * 0.6:.1f}' for i in range(1, 11)), 1.5)
    lichenspots(ic, 40, 102, 4, 0)
    lichenspots(ic, 104, 100, 3.4, 1)
    stonepart(ic, [(16, 96), (12, 56), (22, 40), (34, 50), (36, 96)], BK['stoneL'], 1207)
    stonepart(ic, [(56, 92), (52, 30), (62, 8), (74, 4), (86, 20), (90, 92)], BK['stoneL'], 1208)
    stonepart(ic, [(108, 94), (110, 52), (122, 40), (132, 52), (130, 96)], BK['stoneL'], 1209)
    for pts in (((12, 56), (22, 40), (24, 96), (16, 96)), ((52, 30), (62, 8), (64, 92), (56, 92)), ((110, 52), (114, 46), (116, 94), (108, 94))):
        ic.wash(mask('M' + ' L'.join(f'{x} {y}' for x, y in pts) + ' Z') * 0.32, '#1d1a14')
    ic.part(ribbon('M76 10 L72 30 L76 44', 1.2), BK['crack'], r=0.4, puff=-0.6, ink=0, shadow=0)
    carve(ic, spiralp(71, 56, 11), 2.0, True)
    lichenspots(ic, 82, 76, 3.5, 2)
    lichenspots(ic, 24, 70, 3, 1)
    lichenspots(ic, 124, 66, 2.6, 0)
    ic.part(mask('M62 6 L74 2 L86 18 L84 20 L72 8 L64 10 Z'), BK['moss'], r=1.5, puff=1.2, ink=0.6, shadow=0.6, **mos)
    strands(ic, [(40, 92), (96, 92), (118, 96)], 14, 1210, 3)
    shroom(ic, 96, 92, 1.0)
    ic.save(OUT + '/cap14.webp')


def tuskjawpic():
    """The Tusk Jaw: a stone jaw-guard with a jagged mouth carved across, two yellowed tusks hooked up off its corners, a beard of grey moss below, a hide thong round the back."""
    ic = Icon()
    ic.part(ribbon('M30 62 Q14 54 2 58', 6), BK['thong'], r=2, puff=1.1, shadow=0.8, **hid)
    ic.part(ribbon('M114 62 Q130 54 142 58', 6), BK['thong'], r=2, puff=1.1, shadow=0.8, **hid)
    strands(ic, [(38, 98), (50, 104), (62, 106), (74, 108), (86, 106), (98, 104), (108, 98)], 36, 1211, 4.2, (BK['mossD'], BK['mossL'], BK['moss'], '#d6d8c6'))
    plate = mask('M24 60 L58 50 L86 50 L120 60 L124 86 L110 104 L72 112 L34 104 L20 86 Z')
    ic.part(plate, BK['stone'], r=10, puff=1.0, h=noise(1.4, 1212) * 0.35 + noise(0.4, 1213) * 0.12 + fold('M30 62 Q72 50 114 62', 3, 0.8), shadow=0.9, **stn)
    ic.wash(mask('M20 86 L24 60 L40 56 L44 108 L34 104 Z') * 0.3, '#1d1a14')
    carve(ic, 'M34 82 ' + ' '.join(f'L{34 + i * 9.5:.1f} {82 + (-7 if i % 2 else 5)}' for i in range(1, 9)), 2.2)
    lichenspots(ic, 46, 66, 4, 2)
    lichenspots(ic, 100, 94, 3, 0)
    for s in (-1, 1):
        bx = 72 + s * 40
        tip = (72 + s * 52, 12)
        t = mask(f'M{bx - s * 7} 70 Q{72 + s * 42} 42 {tip[0]} {tip[1]} Q{72 + s * 68} 50 {bx + s * 8} 62 Z')
        ic.part(t, BK['tusk'], r=4, puff=1.3, h=0.3 * np.sin(yy * 1.4), shadow=0.9, spec=0.3, gloss=18, sheen=0.15, grain=0.05)
        ic.wash(mask(f'M{bx - s * 7} 70 Q{72 + s * 44} 56 {72 + s * 46} 48 L{bx + s * 8} 62 Z') * 0.4, '#7a6a48')
    ic.save(OUT + '/mask14.webp')


def cairnmail():
    """The Cairn Mail: a weathered hide jerkin laced with flat stones, a stone pauldron carved with a spiral, bronze cuffs, a hide belt and its bronze disc, a mantle of grey moss over the shoulders."""
    ic = Icon()
    for s in (-1, 1):
        g = side(s)
        ic.part(mask('M34 22 C46 24 54 34 56 48 C60 70 62 92 62 110 C56 114 48 114 42 112 C42 92 38 70 32 52 Z', g), BK['hide'] if s < 0 else BK['hideD'], r=10, puff=1.05, h=noise(2, 1221 + s) * 0.25 + fold('M56 60 Q46 66 38 62', 2, 1.2, g), **hid)
        ic.part(mask('M38 86 C46 88 58 88 62 86 L63 108 C56 112 46 112 40 108 Z', g), BK['bronze'] if s < 0 else BK['bronzeD'], r=3, puff=1.2, ink=1, shadow=0.8, **bro)
        for y in (93, 99): ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(40, y), *g(62, y + 0.5)), 0.9), '#3a2a12', r=0.3, puff=-0.6, ink=0, shadow=0)
    body = mask('M36 22 L108 22 L112 34 C110 70 112 104 114 132 L96 126 L84 136 L72 128 L58 136 L46 126 L30 132 C32 104 34 70 32 34 Z')
    ic.part(body, BK['hide'], r=12, puff=0.9, h=noise(2, 1223) * 0.25 + noise(0.5, 1224) * 0.08, shadow=0.8, **hid)
    for i, pts in enumerate((((44, 50), (74, 46), (78, 70), (46, 74)), ((78, 48), (102, 52), (100, 76), (80, 72)), ((46, 78), (72, 76), (74, 100), (48, 102)), ((76, 78), (100, 80), (98, 102), (76, 102)))):
        m = stonepart(ic, pts, BK['stone'] if i % 3 else BK['stoneL'], 1225 + i, 0.8)
        cx = sum(p[0] for p in pts) / 4
        cy = sum(p[1] for p in pts) / 4
        lichenspots(ic, cx + 4, cy + 4, 2.4, i)
        for dx in (-6, 6): ic.part(ribbon(f'M{cx + dx} {pts[0][1] - 3} L{cx + dx + 1} {pts[0][1] + 4}', 1.6), BK['thong'], r=0.5, puff=1.2, ink=0.6, shadow=0.6)
    ic.part(mask('M32 106 Q72 114 112 106 L112 118 Q72 126 32 118 Z'), BK['hideD'], r=3, puff=0.8, ink=1, shadow=0.9, **hid)
    ic.part(disc(72, 114, 9), BK['bronze'], r=3, puff=1.3, ink=1, shadow=0.9, **bro)
    carve(ic, spiralp(72, 114, 6, 1.8), 1.2, True)
    # The moss mantle.
    strands(ic, [(28 + i * 8.8, 34 + abs(i - 5) * 1.2) for i in range(11)], 20, 1229)
    ic.part(mask('M22 30 C34 8 110 8 122 30 C116 40 104 42 96 40 C82 34 62 34 48 40 C38 42 26 40 22 30 Z'), BK['moss'], r=8, puff=1.0, h=noise(0.8, 1230) * 0.6 + noise(0.25, 1231) * 0.3, shadow=0.9, **mos)
    ic.part(disc(72, 22, 20, 9), '#2a2620', r=4, puff=-0.8, ink=1, shadow=0)
    # The pauldron on the near shoulder.
    stonepart(ic, [(4, 34), (14, 16), (40, 12), (52, 26), (46, 46), (12, 50)], BK['stoneL'], 1232)
    stonepart(ic, [(8, 48), (44, 44), (48, 60), (12, 64)], BK['stone'], 1233)
    carve(ic, spiralp(28, 30, 8), 1.6, True)
    lichenspots(ic, 42, 36, 3, 1)
    ic.save(OUT + '/top15.webp')


def barrowboot(ic, ox, oy, k, near_):
    """A barrow boot (wardrobe.js barrowBoot): hide wrapped and tied with thongs, a slab of stone under the foot and over the toe."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-5.6 -10 L5 -10 C6 -4 9 -3 12 -2 L13 3 L-6 3 Z', g), BK['hide'] if near_ else BK['hideD'], r=2.4 * k, puff=1.0, shadow=0.8, **hid)
    for y in (-7.5, -4): ic.part(mask(f'M-5.6 {y} L5.4 {y + 0.8} L5.4 {y + 2} L-5.6 {y + 1.2} Z', g), BK['thong'], r=0.4 * k, puff=1.1, ink=0.5, shadow=0.6)
    stone = BK['stone'] if near_ else BK['stoneD']
    ic.part(mask('M5.4 -3.4 L10 -3.2 L13.8 2.8 L5.4 3 Z', g), stone, r=1.2 * k, puff=1.0, h=noise(1, 1239) * 0.3, ink=0.8, shadow=0.8, **stn)
    ic.part(mask('M-6.6 2.6 L14.2 2.4 L14 6.8 L-6.4 7 Z', g), stone, r=1.2 * k, puff=1.0, h=noise(1, 1240) * 0.3, ink=0.8, shadow=0.8, **stn)
    lichenspots(ic, *g(1, 4.8), 1.1 * k, int(near_))


def barrowgreaves():
    """The Barrow Greaves: hide leggings, a stone plate down each shin bound on with roots, moss at the knee, stone-shod boots."""
    ic = Icon()
    for s, near_ in ((1, False), (-1, True)):
        g = side(s, 62)
        ic.part(mask('M-1 20 L32 18 C33 44 33 84 31 118 Q22 121 11 119 C11 96 8 70 -1 50 Z', g), BK['hide'] if near_ else BK['hideD'], r=12, puff=1.0, h=noise(2, 1241 + s) * 0.25, **hid)
        sh = [g(12, 64), g(32, 62), g(31, 112), g(14, 114)]
        stonepart(ic, sh, BK['stoneL'] if near_ else BK['stone'], 1243 + s)
        for y in (74, 98):
            ic.part(ribbon('M{0} {1} Q{2} {3} {4} {5}'.format(*g(8, y), *g(22, y + 5), *g(36, y - 2)), 2.2), '#4a3a26', r=0.8, puff=1.3, ink=0.7, shadow=0.7, grain=0.15)
        lichenspots(ic, *g(24, 104), 2.6, int(near_))
        strands(ic, [g(16, 56), g(24, 58), g(31, 55)], 12, 1245 + s, 3)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', BK['hideD'], r=3, puff=0.8, shadow=0.8, ink=1, **hid)
    ic.part(disc(62, 20, 6), BK['bronze'], r=2, puff=1.3, ink=0.9, shadow=0.8, **bro)
    barrowboot(ic, 112, 124, 2.3, False)
    barrowboot(ic, 92, 128, 2.5, True)
    ic.save(OUT + '/bot14.webp')


def standingstonepic():
    """The Standing Stone: a menhir broken across the top, a spiral and a cup-and-ring carved on it and lit like coals, lichen, moss on its crown and strands off its bronze band, two hide straps, Bourbon's red mushroom at its foot."""
    ic = Icon()
    for y in (52, 112): ic.part(ribbon(f'M18 {y - 8} Q72 {y + 8} 126 {y - 8}', 5), BK['thong'], r=1.6, puff=1, ink=0.8, shadow=0.8, **hid)
    pts = [(48, 136), (40, 80), (42, 26), (60, 4), (92, 18), (100, 80), (96, 138)]
    stonepart(ic, pts, BK['stoneL'], 1251)
    ic.wash(mask('M48 136 L40 80 L42 26 L54 20 L58 136 Z') * 0.35, '#1d1a14')
    ic.part(ribbon('M86 22 L80 46 L86 70 L80 96', 1.4), BK['crack'], r=0.4, puff=-0.6, ink=0, shadow=0)
    carve(ic, spiralp(68, 46, 13), 2.2, True)
    carve(ic, 'M72 100 Q82 100 82 108 Q82 116 72 116 Q62 116 62 108 Q62 100 72 100 Z', 1.8, True)
    ic.part(disc(72, 108, 2.4), '#2a241b', r=1, puff=-0.8, ink=0, shadow=0)
    lichenspots(ic, 86, 122, 4, 0)
    lichenspots(ic, 50, 64, 3.4, 2)
    lichenspots(ic, 88, 32, 2.6, 1)
    ic.part(mask('M50 14 L62 2 L92 16 L88 22 L64 12 L54 22 Z'), BK['moss'], r=2, puff=1.2, ink=0.7, shadow=0.7, **mos)
    band = mask('M36 76 Q72 84 104 76 L104 88 Q72 96 36 88 Z')
    ic.part(band, BK['bronze'], r=3, puff=1.2, ink=1, shadow=0.9, **bro)
    ic.wash(np.clip(blur(disc(48, 84, 6).astype(np.float32), 1.5 * S) * 0.5, 0, 0.5), BK['verd'])
    strands(ic, [(42, 90), (52, 92), (62, 94), (82, 94), (92, 92), (100, 90)], 30, 1252)
    shroom(ic, 100, 136, 1.1)
    ic.save(OUT + '/back15.webp')



TILES.update(cap13=snuffer, mask13=hush, top14=lames, bot13=mo_hushwraps, back14=tshroud, cap14=hengecrown, mask14=tuskjawpic, top15=cairnmail, bot14=barrowgreaves, back15=standingstonepic)


# ---------------------------------------------------------------------------------------------------------- The Deep Diver
DV = dict(brass='#9a7634', brassL='#d8b86e', brassD='#4f3a18', verd='#5f967a', canvas='#575141', canvasD='#3b372d', rubber='#1d1e21', lead='#555a62', leadD='#363a40', strap='#4a3322', strapD='#2e2016', glow='#8dff9a', steel='#8d939c', steelD='#4d525a', wood='#5a3e26')
br = dict(spec=0.6, gloss=28, sheen=0.2, metal=0.55, grain=0.03)
rub = dict(spec=0.4, gloss=26, sheen=0.25, grain=0.02)
can = dict(sheen=0.08, spec=0.05, gloss=8, grain=0.06)


def bloom(ic, m, a=0.5):
    """Green lake bloom on brass."""
    ic.wash(np.clip(blur(m.astype(np.float32), 1.5 * S) * a, 0, a) * (noise(1.2, int(a * 100)) > 0.1), DV['verd'])


def bolt(ic, x, y, r=2.2):
    ic.ball(x, y, r, DV['brass'], spec=0.7, gloss=30, metal=0.6)


def drownhelm():
    """The Drowned Helm: a brass helmet gone green in the lake, bolted to its neck ring, the front glass cracked across and two green eyes lit behind it, a barred side light, the air pipe at the back."""
    ic = Icon()
    ic.part(ribbon('M24 70 Q8 66 8 88', 7), DV['brass'], r=2.5, puff=1.3, shadow=0.8, **br)
    dome = mask('M18 96 C10 56 34 18 74 16 C112 16 134 48 130 86 C128 100 122 110 114 116 L30 116 C24 110 20 104 18 96 Z')
    ic.part(dome, DV['brass'], r=18, puff=1.0, h=noise(4, 1101) * 0.05 + fold('M38 104 C26 70 40 34 70 20', 2.6, 1.2), shadow=0.9, **br)
    bloom(ic, dome & (noise(0.5, 1102) > 0.3), 0.55)
    ic.wash(mask('M18 96 C10 56 34 18 60 18 L40 116 L30 116 C24 110 20 104 18 96 Z') * 0.35, '#1b1208')
    for i in range(6):
        t = 0.1 + i * 0.16
        bolt(ic, 38 - 12 * np.sin(t * np.pi) + t * 30, 104 - t * 86, 1.5)
    # The side light, barred.
    ic.part(disc(34, 70, 11), '#0f1714', r=3, puff=-0.5, ink=1, shadow=0)
    lit(ic, disc(34, 70, 7), DV['glow'], 0.4)
    ic.part(ringm(34, 70, 12, 3), DV['brass'], r=1.2, puff=1.3, ink=0.8, shadow=0.8, **br)
    for dy in (-5, 0, 5): ic.part(ribbon(f'M23 {70 + dy} L45 {70 + dy}', 1.6), DV['brassD'], r=0.6, puff=1.2, ink=0.5, shadow=0.6, **br)
    # The front glass: black water, two eyes, the crack.
    ic.part(disc(84, 70, 27), '#061410', r=8, puff=-0.6, ink=1, shadow=0, spec=0.8, gloss=40)
    for x in (74, 96):
        lit(ic, mask(f'M{x - 6} 72 Q{x} 66 {x + 6} 72 Q{x} 75 {x - 6} 72 Z'), DV['glow'], 1.3)
    for p in ('M110 64 L98 80 L88 88 L64 92', 'M98 80 L108 92', 'M96 46 L90 58 L78 60 L64 56', 'M90 58 L100 64'):
        lit(ic, ribbon(p, 2), DV['glow'], 1.3)
    ic.part(ribbon('M66 56 Q72 48 82 46', 1.6), '#dff5ea', r=0.5, puff=1, ink=0, shadow=0, spec=0.8)
    ic.part(ringm(84, 70, 29, 6), DV['brass'], r=2.5, puff=1.3, ink=1, shadow=0.9, **br)
    for i in range(6):
        a = i / 6 * 2 * np.pi + 0.3
        bolt(ic, 84 + 29 * np.cos(a), 70 + 29 * np.sin(a), 2.4)
    # The neck ring.
    ic.part('M22 112 L124 112 L126 126 L20 126 Z', DV['brassD'], r=3, puff=1.1, ink=1, shadow=0.9, **br)
    for i in range(6): bolt(ic, 30 + i * 17, 119, 2.2)
    ic.part('M70 8 L78 8 L78 16 L70 16 Z', DV['brassD'], r=1, puff=1.1, ink=0.6, shadow=0.7, **br)
    ic.part(disc(74, 7, 8, 3), DV['brass'], r=1.2, puff=1.2, ink=0.6, shadow=0.7, **br)
    ic.save(OUT + '/cap15.webp')


def breatherpic():
    """The Breather: a black rubber muzzle over mouth and nose, a brass valve drum on the cheek, the exhale can at the front, a ribbed hose and the head strap."""
    ic = Icon()
    hose = 'M48 96 Q40 124 14 120'
    ic.part(ribbon(hose, 12), DV['rubber'], r=4, puff=1.2, shadow=0.9, h=0.4 * np.sin((xx + yy) * 0.6), **rub)
    ic.part(ribbon('M60 66 Q30 50 4 52', 7), DV['rubber'], r=2.5, puff=1.1, shadow=0.8, **rub)
    muz = mask('M40 62 C70 48 108 52 128 62 C136 80 130 102 118 110 C96 120 62 120 42 108 C34 92 34 76 40 62 Z')
    ic.part(muz, DV['rubber'], r=16, puff=1.1, h=fold('M50 70 Q84 60 120 70', 3, 0.8) + fold('M52 104 Q84 112 116 102', 3, -0.8), shadow=0.9, **rub)
    ic.part('M120 76 L138 76 L138 98 L120 98 Z', DV['brass'], r=2, puff=1.3, ink=1, shadow=0.9, **br)
    for y in (82, 90): ic.part(ribbon(f'M123 {y} L135 {y}', 1.4), DV['brassD'], r=0.4, puff=-0.6, ink=0.3, shadow=0)
    ic.part(disc(56, 88, 15), DV['brass'], r=4, puff=1.3, ink=1, shadow=0.9, **br)
    ic.part(ringm(56, 88, 9, 1.6), DV['brassD'], r=0.6, puff=-0.6, ink=0.3, shadow=0)
    bloom(ic, disc(56, 88, 15) & disc(50, 96, 8), 0.5)
    ic.save(OUT + '/mask15.webp')


def divingdress():
    """The Diving Dress: tan canvas, a brass corselet bolted over the shoulders with wing nuts, a lead weight hung on the chest, a belt with a coil of line, rubber cuffs, a depth gauge on the wrist lit green."""
    ic = Icon()
    weave = noise(5, 1121) * 0.2 + twill(0.06)
    for s in (-1, 1):
        g = side(s)
        sl = mask('M34 22 C46 24 54 34 56 48 C60 70 62 92 62 110 C56 114 48 114 42 112 C42 92 38 70 32 52 Z', g)
        ic.part(sl, DV['canvas'] if s < 0 else DV['canvasD'], r=10, puff=1.05, h=weave + fold('M56 60 Q46 66 38 62', 2, 1.2, g), **can)
        ic.part(mask('M40 100 C48 102 58 102 62 100 L64 116 C56 120 46 120 40 116 Z', g), DV['rubber'], r=3, puff=1.1, ink=1, shadow=0.8, **rub)
    ic.part(disc(*side(-1)(50, 86), 7), DV['brass'], r=2.4, puff=1.3, ink=0.9, shadow=0.9, **br)
    ic.part(disc(*side(-1)(50, 86), 5), '#d9dccf', r=2, puff=1.1, ink=0.4, shadow=0.3, spec=0.6, gloss=34)
    lit(ic, ribbon('M{0} {1} L{2} {3}'.format(*side(-1)(50, 86), *side(-1)(46, 89)), 0.9), DV['glow'], 1.2)
    body = mask('M36 22 L108 22 L112 34 C110 70 112 104 114 134 Q72 140 30 134 C32 104 34 70 32 34 Z')
    ic.part(body, DV['canvas'], r=12, puff=0.9, h=weave + fold('M56 60 C54 90 52 110 50 134', 2.6, 1) + fold('M90 60 C92 90 94 110 96 134', 2.6, -1), shadow=0.8, **can)
    ic.part('M80 96 L94 96 L94 108 L80 108 Z', DV['canvasD'], r=2, puff=0.9, ink=0.8, shadow=0.7, **can)
    ic.stitch('M81.5 97.5 L92.5 97.5 L92.5 106.5 L81.5 106.5 Z', '#8a8266', 0.4, 1.4, None, 0.6)
    ic.part(mask('M32 110 Q72 118 112 110 L112 122 Q72 130 32 122 Z'), DV['strap'], r=3, puff=0.8, ink=1, shadow=0.9, spec=0.25, gloss=16, grain=0.05)
    ic.part(mask('M64 110 L78 110 L78 126 L64 126 Z') & ~mask('M67 113 L75 113 L75 123 L67 123 Z'), DV['brass'], r=1.4, puff=1.3, ink=0.8, shadow=0.8, **br)
    ic.part(ringm(44, 128, 7.5, 2.4), '#8a7a56', r=0.8, puff=1.3, ink=0.6, shadow=0.7, grain=0.1)
    # The corselet and its bolts.
    cors = mask('M24 26 C36 6 108 6 120 26 C124 40 116 52 104 54 C88 48 56 48 40 54 C28 52 20 40 24 26 Z')
    ic.part(cors, DV['brass'], r=10, puff=1.0, h=fold('M30 40 Q72 26 114 40', 3, 0.8), shadow=0.9, **br)
    bloom(ic, cors & (noise(0.6, 1122) > 0.25), 0.5)
    ic.part(disc(72, 26, 22, 10), '#2a2620', r=4, puff=-0.8, ink=1, shadow=0)
    for i in range(8):
        t = i / 7
        bolt(ic, 30 + t * 84, 46 + 6 * np.sin(t * np.pi), 2.2)
    for x in (58, 86):
        ic.part(mask(f'M{x - 7} 50 Q{x - 4} 46 {x} 50 Q{x + 4} 46 {x + 7} 50 Q{x + 4} 54 {x} 51 Q{x - 4} 54 {x - 7} 50 Z'), DV['brass'], r=1, puff=1.3, ink=0.6, shadow=0.8, **br)
    # The lead weight on the chest.
    for x in (60, 84): ic.part(ribbon(f'M{x} 54 L{x - 2} 64', 2), DV['strapD'], r=0.6, puff=1, ink=0.6, shadow=0.6)
    lw = mask('M52 64 L92 64 L88 92 Q72 98 56 92 Z')
    ic.part(lw, DV['lead'], r=6, puff=1.0, h=noise(1, 1123) * 0.15, shadow=0.9, spec=0.3, gloss=16, sheen=0.15, metal=0.3, grain=0.08)
    for x in (60, 84): ic.ball(x, 70, 2, DV['leadD'], spec=0.3, gloss=16)
    ic.save(OUT + '/top16.webp')


def leadboot(ic, ox, oy, k, near_):
    """A diver's boot (wardrobe.js leadBoot), front-on: leather upper strapped twice, a brass toe cap, a thick lead sole bolted."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-5.6 -10 L5 -10 C6 -4 9 -3 12 -2 L13 3 L-6 3 Z', g), DV['strap'] if near_ else DV['strapD'], r=2.4 * k, puff=1.0, shadow=0.8, spec=0.28, gloss=18, sheen=0.12, grain=0.05)
    for y in (-6, -2):
        ic.part(mask(f'M-5.6 {y} L6 {y} L6 {y + 1.6} L-5.6 {y + 1.6} Z', g), DV['strapD'], r=0.4 * k, puff=1, ink=0.5, shadow=0.6)
        ic.part(mask(f'M0 {y - 0.3} L2 {y - 0.3} L2 {y + 1.9} L0 {y + 1.9} Z', g), DV['brass'], r=0.3 * k, puff=1.2, ink=0.4, shadow=0.6, **br)
    ic.part(mask('M6 -3 Q12 -3 13.4 3 L6 3 Z', g), DV['brass'], r=1 * k, puff=1.3, ink=0.7, shadow=0.8, **br)
    ic.part(mask('M-6.4 3 L13.8 3 L13.6 7.4 L-6.2 7.4 Z', g), DV['lead'] if near_ else DV['leadD'], r=1 * k, puff=1.0, ink=0.8, shadow=0.8, spec=0.3, gloss=16, metal=0.3, grain=0.08)
    for x in (-3, 3.4, 9.8): ic.ball(*g(x, 5.2), 0.7 * k, DV['leadD'], spec=0.3, gloss=16)


def leadboots():
    """The Lead Boots: canvas legs, leather knee pads strapped on, leather uppers with brass toe caps, lead soles a hand thick."""
    ic = Icon()
    weave = noise(5, 1131) * 0.2 + twill(0.06)
    for s, near_ in ((1, False), (-1, True)):
        g = side(s, 62)
        ic.part(mask('M-1 20 L32 18 C33 44 33 84 31 118 Q22 121 11 119 C11 96 8 70 -1 50 Z', g), DV['canvas'] if near_ else DV['canvasD'], r=12, puff=1.0, h=weave + fold('M12 104 Q22 109 31 104', 2, 1, g), **can)
        ic.part(mask('M10 58 C14 48 30 48 33 58 C34 68 30 76 22 76 C14 76 10 68 10 58 Z', g), DV['strap'] if near_ else DV['strapD'], r=5, puff=1.2, ink=1, shadow=0.9, spec=0.28, gloss=18, sheen=0.12, grain=0.05)
        for y in (54, 72): ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(8, y), *g(34, y)), 1.8), DV['strapD'], r=0.6, puff=1, ink=0.6, shadow=0.6)
    ic.part('M29 15 Q62 11 95 15 L95.5 26 Q62 30 28.5 26 Z', DV['strap'], r=3, puff=0.8, shadow=0.8, ink=1, spec=0.28, gloss=18, sheen=0.12, grain=0.05)
    ic.part('M56 13 L68 13 L68 28 L56 28 Z', DV['brass'], r=1.8, puff=1.2, ink=0.9, shadow=0.8, **br)
    leadboot(ic, 112, 124, 2.3, False)
    leadboot(ic, 92, 128, 2.5, True)
    ic.save(OUT + '/bot15.webp')


def airtank():
    """The Air Tank: riveted steel gone to rust and lake green, a brass valve, the hose up to the helm, the harness, and the gutting hook on its cord."""
    ic = Icon()
    ic.part(ribbon('M72 14 C40 0 26 20 22 40', 8), DV['rubber'], r=3, puff=1.2, shadow=0.9, h=0.4 * np.sin((xx + yy) * 0.6), **rub)
    tank = mask('M48 30 C48 18 96 18 96 30 L96 118 C96 132 48 132 48 118 Z')
    ic.part(tank, '#62686f', r=18, puff=1.0, h=noise(3, 1141) * 0.05, shadow=0.9, spec=0.35, gloss=22, sheen=0.15, metal=0.4, grain=0.05)
    ic.wash(mask('M48 30 L60 22 L60 126 L48 118 Z') * 0.4, '#1d2024')
    ic.wash(np.clip(blur(ribbon('M58 70 L60 110', 5).astype(np.float32), 2 * S) * 0.5, 0, 0.5), '#8c4a22')
    ic.wash(np.clip(blur(disc(86, 104, 8).astype(np.float32), 2 * S) * 0.5, 0, 0.5), DV['verd'])
    for y in (44, 98):
        ic.part(mask(f'M47 {y} L97 {y} L97 {y + 5} L47 {y + 5} Z'), DV['steelD'], r=1, puff=1.1, ink=0.6, shadow=0.7, spec=0.4, metal=0.4)
        for x in range(52, 96, 7): ic.ball(x, y + 2.5, 1.2, '#c3c8cf', spec=0.7, gloss=30, metal=0.6)
    ic.part('M66 10 L78 10 L78 22 L66 22 Z', DV['brass'], r=1.8, puff=1.2, ink=0.9, shadow=0.8, **br)
    ic.part(disc(72, 9, 9, 3.4), DV['brass'], r=1.4, puff=1.2, ink=0.7, shadow=0.8, **br)
    for y in (40, 104): ic.part(ribbon(f'M30 {y - 6} Q72 {y + 6} 114 {y - 6}', 4), DV['strap'], r=1.5, puff=1, ink=0.8, shadow=0.8, spec=0.2, gloss=14)
    # The gutting hook: a cord, a wooden grip, the steel hook.
    ic.part(ribbon('M110 98 Q114 108 112 116', 1.4), '#8a7a56', r=0.5, puff=1.2, ink=0.4, shadow=0.5)
    ic.part(ribbon('M112 116 L112 128', 5), DV['wood'], r=1.6, puff=1.2, ink=0.8, shadow=0.8, spec=0.2, grain=0.08)
    ic.part(ribbon('M112 128 L112 138 Q112 144 120 142 Q126 138 122 132', 2.6), DV['steel'], r=0.8, puff=1.3, ink=0.7, shadow=0.8, spec=0.8, gloss=34, metal=0.65)
    ic.save(OUT + '/back16.webp')
TILES.update(cap15=drownhelm, mask15=breatherpic, top16=divingdress, bot15=leadboots, back16=airtank)
# ---------------------------------------------------------------------------------------------------------- The Handler
HD = dict(shell='#2e3238', shellL='#7a828d', shellD='#131519', rail='#1a1c20', olive='#3f4434', oliveL='#646a52', oliveD='#262a1f', coat='#33372b',
          coatL='#5c634b', coatD='#181a14', jute='#a8895a', juteL='#d0b27c', juteD='#6c5533', band='#4e3820', leather='#4a3424', leatherL='#7a573a',
          leatherD='#281b11', steel='#5f6670', steelL='#b4bcc6', steelD='#2c3036', brass='#b8913e', brassL='#e8c878', brassD='#6e5218', cargo='#2b2e33',
          cargoL='#4d525a', pad='#17181c', boot='#18181b', bootL='#3d3f45', web='#1d1f23', radio='#353a31', radioL='#5f6656', radioD='#1d201a',
          chain='#8b939c', chainD='#3e444b', remote='#22262a', cap='#1c1d21', capD='#0e0f12', k9='#ece4d2', patch='#b89a66',
          mask='#26292d', lead='#7a4a26', leadL='#a8703e')
shl = dict(spec=0.32, gloss=22, sheen=0.22, metal=0.2, grain=0.04)
cloth = dict(spec=0.05, gloss=8, sheen=0.08, grain=0.07)


def redlight(ic, x, y, r=2.6):
    lit(ic, disc(x, y, r), RED, 1.35)
    ic.part(disc(x - r * 0.3, y - r * 0.3, r * 0.38), '#ffd2c8', r=0.4, puff=0.5, ink=0, shadow=0, glow=1.4)


def chainlinks(ic, pts, rx=2.6, ry=1.5):
    """Links along a list of points, every other one turned edge-on."""
    for i in range(1, len(pts)):
        (x0, y0), (x1, y1) = pts[i - 1], pts[i]
        mx, my, a = (x0 + x1) / 2, (y0 + y1) / 2, np.arctan2(y1 - y0, x1 - x0)
        u, v = (xx - mx) * np.cos(a) + (yy - my) * np.sin(a), -(xx - mx) * np.sin(a) + (yy - my) * np.cos(a)
        ryi = ry if i % 2 else ry * 0.45
        ring_ = ((u / rx) ** 2 + (v / ryi) ** 2 < 1) & ~((u / (rx - 1.1)) ** 2 + (v / max(ryi - 1.1, 0.2)) ** 2 < 1) if i % 2 else (u / rx) ** 2 + (v / ryi) ** 2 < 1
        ic.part(ring_, HD['chain'] if i % 2 else HD['chainD'], r=0.6, puff=1.4, ink=0.6, shadow=0.7, **fe8)


def bitecoat():
    """The Bite Coat: dark olive, padded in channels, a stand collar; a webbing strap across it with a brass whistle on a cord and William's
    remote clipped on, its red light on; a belt with a steel buckle, a carabiner and a coiled black lead; the near sleeve in jute, scored
    with teeth."""
    ic = Icon()
    # The far sleeve, then the body.
    ic.part('M112 30 L126 34 C134 60 136 88 134 112 L120 114 C120 90 118 62 112 44 Z', HD['coatD'], r=8, puff=1.0, shadow=0.85,
            h=sum(fold(f'M114 {44 + i * 12} L134 {46 + i * 12}', 1, -0.7) for i in range(6)), **cloth)
    body = mask('M30 22 L114 22 L120 34 C118 70 118 104 120 130 Q72 138 24 130 C26 104 26 70 24 34 Z')
    h = noise(2.4, 1721) * 0.05 + sum(fold(f'M24 {40 + i * 11} C56 {44 + i * 11} 88 {44 + i * 11} 120 {40 + i * 11}', 1.4, -1.1) for i in range(9))
    ic.part(body, HD['coat'], r=13, puff=1.05, shadow=0.85, h=h, **cloth)
    ic.wash(mask('M24 34 C26 70 26 104 24 130 L40 132 C42 104 42 70 40 30 Z') * 0.35, '#000000')
    # The stand collar.
    ic.part('M40 12 L104 12 L106 28 Q72 36 38 28 Z', HD['coatD'], r=4, puff=1.1, ink=1, shadow=0.85, h=fold('M42 20 Q72 26 102 20', 1.2, 0.8), **cloth)
    ic.part(ribbon('M72 14 L72 132', 2), HD['steelD'], r=0.6, puff=1.2, ink=0.5, shadow=0.5, **fe8)
    # The webbing strap, near shoulder to far hip.
    strap = 'M34 24 L112 112'
    ic.part(ribbon(strap, 10), HD['web'], r=2, puff=1.1, ink=0.9, shadow=0.9, h=weave(3.2, 0.06), **cloth)
    ic.stitch('M37 21 L115 109', '#6a7280', 0.4, 2, None, 0.5)
    ic.stitch('M31 27 L109 115', '#6a7280', 0.4, 2, None, 0.5)
    # William's remote, clipped to the strap.
    ic.part('M54 50 L68 46 L74 72 L60 76 Z', HD['remote'], r=2.4, puff=1.2, ink=1, shadow=0.9, spec=0.3, gloss=20, sheen=0.15)
    ic.part(ribbon('M66 46 L70 30', 2.2), HD['steelD'], r=0.8, puff=1.3, ink=0.7, shadow=0.7, **fe8)
    for x, y in ((62, 58), (65, 66)): ic.part(disc(x, y, 2.4, 1.8), '#3a3f46', r=0.8, puff=1.2, ink=0.5, shadow=0.5, spec=0.3)
    redlight(ic, 60, 51, 2.2)
    # The whistle on its cord.
    ic.part(ribbon('M40 26 C44 40 46 54 48 64', 1.2), '#111214', r=0.4, puff=1.2, ink=0.4, shadow=0.6)
    ic.part('M44 64 L52 62 L56 76 L48 78 Z', HD['brass'], r=2, puff=1.3, ink=0.9, shadow=0.85, **bz)
    ic.part(disc(50, 66, 1.4), HD['brassD'], r=0.4, puff=-0.6, ink=0, shadow=0)
    # The belt: steel buckle, carabiner, the coiled lead.
    ic.part('M24 112 L120 112 L120 124 L24 124 Z', HD['web'], r=2.6, puff=1.1, ink=1, shadow=0.9, h=weave(3.2, 0.05), **cloth)
    ic.part(ribbon('M64 110 L80 110 L80 126 L64 126 Z', 2.6), HD['steel'], r=1, puff=1.3, ink=0.7, shadow=0.8, **fe8)
    ic.part(disc(98, 128, 4, 6) & ~disc(98, 128, 2.2, 4), HD['steelL'], r=1, puff=1.4, ink=0.7, shadow=0.8, **fe8)
    for i, (rx_, ry_) in enumerate(((12, 9), (10.4, 7.6), (9, 6.4))):
        ic.part(disc(96 + i * 2, 126 + i * 1.4, ry_, rx_ * 1.05) & ~disc(96 + i * 2, 126 + i * 1.4, ry_ - 2.8, rx_ * 1.05 - 2.8), HD['lead'] if i % 2 else HD['leadL'], r=1.1, puff=1.5, ink=0.8, shadow=0.8, **lth)
    # The treat pouch on the front hip, a paw on it.
    ic.part('M44 108 L64 108 Q66 108 66 112 L66 132 Q66 136 62 136 L46 136 Q42 136 42 132 L42 112 Q42 108 44 108 Z', HD['jute'], r=4, puff=1.2, ink=1, shadow=0.85, h=weave(2.4, 0.06), **cloth)
    ic.part('M42 108 L66 108 L66 114 L42 114 Z', HD['juteD'], r=1, puff=1, ink=0.8, shadow=0.6, **cloth)
    pawprint(ic, 54, 124, 12, '#3a2614')
    # The near sleeve in its jute bite sleeve.
    ic.part('M18 34 L32 30 C36 40 36 50 34 56 L14 58 C12 48 14 40 18 34 Z', HD['coat'], r=6, puff=1, shadow=0.85, **cloth)
    ic.part(disc(24, 44, 8, 9), HD['patch'], r=2.4, puff=1.1, ink=0.9, shadow=0.8, h=weave(2.6, 0.06), **cloth)
    pawprint(ic, 24, 44, 11, '#1a1714')
    sleeve = mask('M8 56 L40 54 C42 76 42 100 40 120 L8 122 C6 100 6 76 8 56 Z')
    ic.part(sleeve, HD['jute'], r=10, puff=1.2, ink=1, shadow=0.95, h=weave(2.0, 0.09) + noise(1.2, 1722) * 0.05, sheen=0.08, spec=0.04, gloss=8, grain=0.16)
    ic.wash(mask('M8 56 L18 56 C16 80 16 100 18 122 L8 122 C6 100 6 76 8 56 Z') * 0.3, HD['juteD'])
    for y in (56, 86, 116): ic.part(f'M6 {y} L42 {y - 1} L42 {y + 6} L6 {y + 7} Z', HD['band'], r=1.2, puff=1.2, ink=0.8, shadow=0.85, **lth)
    for cx, cy in ((24, 74), (26, 102)):
        for t in np.linspace(-0.9, 0.9, 5):
            ic.part(disc(cx + 8 * np.sin(t), cy - 4 * np.cos(t) + 4, 1.1, 0.8), '#3a2614', r=0.4, puff=-0.8, ink=0, shadow=0)
    ic.save(OUT + '/top17.webp')


def kennelboot(ic, ox, oy, k, near_):
    """A laced black boot on a lug sole (wardrobe.js kennelBoot), front-on."""
    g = lambda x, y: (ox + x * k, oy + y * k)
    ic.part(mask('M-7.6 3 L7.6 3 Q9 5.6 7.8 7.8 L-7.8 7.8 Q-9 5.6 -7.6 3 Z', g), '#0b0b0c', r=0.8 * k, puff=0.7, shadow=0.7)
    for i in range(6): ic.part(mask('M{0} {1} L{2} {3} L{4} {5} L{6} {7} Z'.format(*g(-6.4 + i * 2.4, 6.4), *g(-5.2 + i * 2.4, 6.4), *g(-5.4 + i * 2.4, 8.6), *g(-6.2 + i * 2.4, 8.6))), '#202124', r=0.3 * k, puff=1, ink=0.3, shadow=0.4)
    ic.part(mask('M-5.8 -13 L5.8 -13 Q6.8 -4 7.2 2 Q7 4.8 4 4.8 L-4 4.8 Q-7 4.8 -7.2 2 Q-6.8 -4 -5.8 -13 Z', g), HD['boot'] if near_ else '#111113', r=2.4 * k, puff=1.1, shadow=0.85, **lth)
    for i in range(5): ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(-2.6, -11 + i * 2.8), *g(2.6, -9.6 + i * 2.8)), 0.45 * k), HD['bootL'], r=0.2 * k, puff=1, ink=0.3, shadow=0.4)


def kennelcargos():
    """The Kennel Cargos: black, a cargo pocket on the thigh and an olive pouch strapped below it, hard knee caps, laced boots."""
    ic = Icon()
    for s_, near_ in ((1, False), (-1, True)):
        g = side(s_, 62)
        ic.part(mask('M-1 18 L32 16 C33 44 33 84 31 116 Q22 119 11 117 C11 96 8 70 -1 50 Z', g), HD['cargo'] if near_ else '#1d1f23', r=12, puff=1.0,
                h=noise(3, 1730 + near_) * 0.06 + fold('M{0} {1} L{2} {3}'.format(*g(18, 22), *g(20, 72)), 1.6, -0.8) + twill(0.03), shadow=0.85, sheen=0.06, grain=0.08)
        ic.part(mask('M6 34 L28 32 L28 52 Q17 55 6 52 Z', g), '#33373c' if near_ else '#24272b', r=3, puff=1.1, ink=1, shadow=0.85, **cloth)
        ic.part(mask('M5 32 L29 30 L29 38 L5 40 Z', g), '#2c3035' if near_ else '#202327', r=2, puff=1.2, ink=0.9, shadow=0.8, **cloth)
        if near_:
            ic.part(mask('M8 56 L26 55 L26 68 Q17 70 8 68 Z', g), HD['olive'], r=3, puff=1.2, ink=1, shadow=0.85, **cloth)
            ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(6, 60), *g(28, 59)), 1.8), '#15161a', r=0.5, puff=1.1, ink=0.5, shadow=0.6)
        ic.part(disc(*g(19, 82), 11, 10), '#3a3d44' if near_ else '#24262a', r=5, puff=1.5, ink=1, shadow=0.9, spec=0.35, gloss=22, sheen=0.25)
        ic.part(ribbon('M{0} {1} L{2} {3}'.format(*g(8, 88), *g(30, 88)), 2.2), '#141518', r=0.6, puff=1.1, ink=0.6, shadow=0.6)
    ic.part('M27 16 Q62 11 97 16 L98 27 Q62 30 26 27 Z', HD['web'], r=3, puff=0.9, shadow=0.8, ink=1, h=weave(3.2, 0.05), **cloth)
    ic.part('M54 14 L70 14 L70 29 L54 29 Z', HD['steel'], r=1, puff=1.3, ink=0.8, shadow=0.8, **fe8)
    kennelboot(ic, 117, 124, 2.1, False)
    kennelboot(ic, 98, 129, 2.25, True)
    ic.save(OUT + '/bot16.webp')


def pawprint(ic, x, y, r, col):
    """A paw: the pad and four toes, r across."""
    m = disc(x, y + r * 0.28, r * 0.5, r * 0.4)
    for dx, dy, k in ((-0.62, -0.16, 0.2), (-0.24, -0.56, 0.22), (0.24, -0.56, 0.22), (0.62, -0.16, 0.2)):
        m = m | disc(x + dx * r, y + dy * r, k * r, k * r * 1.25)
    ic.part(m, col, r=0.6, puff=0.6, ink=0, shadow=0.2)


def k9(x, y, h):
    """K9 in strokes, h tall, its left foot at x, centred on y: a path for ribbon."""
    return (f'M{x} {y - h / 2} L{x} {y + h / 2} M{x + h * 0.52} {y - h / 2} L{x + h * 0.06} {y} L{x + h * 0.54} {y + h / 2} '
            f'M{x + h * 1.18} {y - h * 0.2} Q{x + h * 1.18} {y - h / 2} {x + h * 0.94} {y - h / 2} Q{x + h * 0.7} {y - h / 2} {x + h * 0.7} {y - h * 0.2} '
            f'Q{x + h * 0.7} {y + h * 0.04} {x + h * 0.94} {y + h * 0.04} Q{x + h * 1.18} {y + h * 0.04} {x + h * 1.18} {y - h * 0.2} '
            f'Q{x + h * 1.2} {y + h * 0.36} {x + h * 0.78} {y + h / 2}')


def k9cap():
    """The K9 Cap: a black six-panel cap, the stiff brim low, K9 on the crown and a paw patch on the front; a headset cup over the ear on a
    band over the crown, its red light on, the cable down."""
    ic = Icon()
    crown = mask('M14 92 C10 46 40 18 74 18 C108 18 132 44 128 88 Q72 80 14 92 Z')
    ic.part(crown, HD['cap'], r=14, puff=1.0, shadow=0.9, h=noise(3, 1751) * 0.04 + twill(0.03), **cloth)
    ic.wash(mask('M14 92 C10 46 40 18 58 20 C38 40 30 66 32 90 Z') * 0.4, '#000000')
    for p in ('M74 20 C60 40 50 62 46 86', 'M74 20 C88 40 98 60 102 84'):
        ic.part(ribbon(p, 1.4), '#09090b', r=0.4, puff=-0.8, ink=0, shadow=0.2)
        ic.stitch(p, '#5a5e66', 0.35, 2.2, None, 0.5)
    ic.wash(np.clip(ribbon('M48 34 C62 26 80 24 96 30', 2.6).astype(np.float32) * 0.5, 0, 1), '#c8d0da')
    ic.part(disc(74, 19, 4, 3), HD['cap'], r=1.4, puff=1.4, ink=0.7, shadow=0.7, **cloth)
    # K9, big on the front panels.
    ic.part(ribbon(k9(52, 52, 24), 5.6), HD['k9'], r=1.2, puff=1.2, ink=0.9, shadow=0.7, spec=0.1, gloss=10, sheen=0.1, grain=0.06)
    # The brim: stiff, curved down over the front, stitched in rows.
    brim = mask('M6 84 Q72 70 138 84 Q146 106 132 122 Q72 106 12 122 Q-2 106 6 84 Z')
    ic.part(brim, HD['capD'], r=8, puff=1.1, ink=1, shadow=0.9, spec=0.2, gloss=16, sheen=0.15, grain=0.05)
    ic.wash(np.clip(ribbon('M18 90 Q72 78 126 88', 1.6).astype(np.float32) * 0.5, 0, 1), '#c8d0da')
    for k in (0, 1, 2): ic.stitch(f'M18 {96 + k * 6} Q72 {84 + k * 6} 126 {96 + k * 6}', '#6a7078', 0.4, 2.2, None, 0.55)
    # The paw patch on the side, tan, a black paw.
    ic.part(disc(106, 50, 11, 12), HD['patch'], r=3, puff=1.1, ink=1, shadow=0.8, h=weave(2.6, 0.06), **cloth)
    ic.stitch('M96 50 C96 42 102 38 106 38 C112 38 117 44 117 50 C117 58 112 62 106 62 C100 62 96 58 96 50', '#6a5230', 0.4, 1.8, None, 0.5)
    pawprint(ic, 106, 50, 14, '#1a1714')
    # The headset: its band over the crown, the cup over the near ear, the red light on its face, the cable down.
    ic.part(ribbon('M22 108 C20 70 28 42 46 26', 5), HD['rail'], r=1.4, puff=1.3, ink=0.9, shadow=0.85, **shl)
    ic.part(disc(22, 114, 13, 16), '#3c4048', r=5, puff=1.2, ink=1, shadow=0.9, **shl)
    ic.part(disc(22, 114, 8.6, 11), HD['olive'], r=3, puff=1.1, ink=0.8, shadow=0.7, **cloth)
    redlight(ic, 24, 120, 2.8)
    ic.part(ribbon('M18 128 C14 136 18 140 26 142', 2.4), HD['rail'], r=0.8, puff=1.3, ink=0.7, shadow=0.8, **shl)
    ic.save(OUT + '/cap16.webp')


def handlermask():
    """The Handler's Mask: a plain fitted black half mask over the nose and mouth, shaped over the nose, a seam down the middle, a round
    vent at the mouth and a strap at each side."""
    ic = Icon()
    for y in (58, 82):
        ic.part(ribbon(f'M6 {y} L30 {y + 2}', 6), HD['web'], r=2, puff=1.1, ink=0.9, shadow=0.85, **cloth)
        ic.part(ribbon(f'M114 {y + 2} L138 {y}', 6), HD['web'], r=2, puff=1.1, ink=0.9, shadow=0.85, **cloth)
    face = mask('M24 52 Q48 40 72 30 Q96 40 120 52 C126 80 120 104 104 118 Q88 132 72 134 Q56 132 40 118 C24 104 18 80 24 52 Z')
    ic.part(face, HD['mask'], r=16, puff=1.05, shadow=0.9, h=fold('M72 32 L72 132', 3, 1.2) + noise(2, 1781) * 0.04, spec=0.18, gloss=16, sheen=0.14, grain=0.05)
    ic.wash(mask('M24 52 C18 80 24 104 40 118 L48 116 C36 100 32 78 36 48 Z') * 0.4, '#000000')
    ic.wash(np.clip(ribbon('M34 50 Q54 40 72 34 Q90 40 110 50', 2.4).astype(np.float32) * 0.55, 0, 1), '#c8d0da')
    ic.stitch('M72 34 L72 92', '#6a7078', 0.4, 2.2, None, 0.55)
    ic.stitch('M72 114 L72 130', '#6a7078', 0.4, 2.2, None, 0.55)
    # The vent.
    ic.part(disc(72, 103, 13), '#141518', r=4, puff=1.3, ink=1, shadow=0.85, spec=0.3, gloss=20)
    for dx, dy in ((-5, -5), (5, -5), (-5, 5), (5, 5), (0, 0)):
        ic.part(disc(72 + dx, 103 + dy, 2), '#4a4e55', r=0.6, puff=-0.8, ink=0, shadow=0.2)
    ic.save(OUT + '/mask16.webp')


def tugpack():
    """The Tug Pack: an olive pack on a shoulder strap, a black K9 patch on its flap, a leather long line coiled and strapped on top, a choke
    chain over its side and the jute bite tug hung off its foot."""
    ic = Icon()
    ic.part(ribbon('M14 36 C28 24 38 34 42 56', 6), HD['web'], r=1.6, puff=1.1, ink=0.9, shadow=0.85, h=weave(3.2, 0.05), **cloth)
    # The long line, coiled on top.
    for i in range(3):
        ic.part(ribbon(f'M{34 + i * 2} {36 - i * 3} Q76 {18 - i * 3} {118 - i * 2} {36 - i * 3} Q76 {50 - i * 3} {34 + i * 2} {36 - i * 3}', 4.2),
                HD['lead'] if i % 2 else HD['leadL'], r=1.4, puff=1.4, ink=0.8, shadow=0.85, **lth)
    case = mask('M38 40 L114 40 Q120 40 120 46 L120 106 Q120 112 114 112 L38 112 Q32 112 32 106 L32 46 Q32 40 38 40 Z')
    ic.part(case, HD['olive'], r=6, puff=1.0, shadow=0.9, h=noise(2, 1771) * 0.06 + weave(2.6, 0.04), **cloth)
    ic.wash(mask('M32 46 L32 106 L44 112 L44 40 Z') * 0.35, HD['oliveD'])
    for x in (46, 104): ic.part(f'M{x} 28 L{x + 7} 28 L{x + 7} 48 L{x} 48 Z', HD['web'], r=1, puff=1.2, ink=0.8, shadow=0.8, **cloth)
    # The flap, the K9 patch on it.
    ic.part('M32 46 L120 46 L120 66 Q76 72 32 66 Z', HD['oliveD'], r=3, puff=1.1, ink=1, shadow=0.8, **cloth)
    ic.part('M50 70 L102 70 L102 96 L50 96 Z', '#141416', r=3, puff=1.1, ink=1, shadow=0.85, **cloth)
    ic.stitch('M53 73 L99 73 L99 93 L53 93 Z', '#55585e', 0.4, 2, None, 0.5)
    ic.part(ribbon(k9(58, 83, 18), 4.4), HD['k9'], r=1, puff=1.1, ink=0.6, shadow=0.6, grain=0.06)
    # The chain over the side.
    pts = [(30 + 5 * i, 98 + 10 * np.sin(i / 9 * np.pi)) for i in range(10)]
    chainlinks(ic, pts)
    # The bite tug: a strap down off the foot, the jute roll, its handles.
    ic.part(ribbon('M96 112 L100 124', 3), HD['leather'], r=0.8, puff=1.2, ink=0.7, shadow=0.8, **lth)
    for x in (66, 134):
        ic.part(disc(x, 132, 7, 6) & ~disc(x, 132, 4, 3), HD['leather'], r=1, puff=1.4, ink=0.8, shadow=0.85, **lth)
    roll = mask('M74 122 L126 122 Q132 122 132 132 Q132 142 126 142 L74 142 Q68 142 68 132 Q68 122 74 122 Z')
    ic.part(roll, HD['jute'], r=8, puff=1.3, ink=1, shadow=0.9, h=weave(2.0, 0.09), sheen=0.08, spec=0.04, gloss=8, grain=0.16)
    for x in (84, 114): ic.part(f'M{x} 121 L{x + 5} 121 L{x + 5} 143 L{x} 143 Z', HD['leather'], r=1, puff=1.2, ink=0.7, shadow=0.8, **lth)
    for x, y in ((96, 128), (102, 134), (98, 138)): ic.part(disc(x, y, 1.2, 0.9), '#3a2614', r=0.4, puff=-0.8, ink=0, shadow=0)
    ic.save(OUT + '/back17.webp')


TILES.update(cap16=k9cap, mask16=handlermask, top17=bitecoat, bot16=kennelcargos, back17=tugpack)


for n in sys.argv[2:] or TILES: TILES[n]()
