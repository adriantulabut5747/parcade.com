# A small relief renderer for the clothes icons (bake.py): every part is a 2D shape with a height map (inflated edge, folds, weave, stitches), lit
# from the top left, laid over the parts below with a soft shadow. Units: a 144 box (the tile), S pixels each. Needs numpy, scipy, Pillow.
import re
from functools import lru_cache
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as blur

S = 7
N = 144 * S
INK = np.array([11, 10, 10]) / 255
RIM = np.array([74, 66, 54]) / 255
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32) / S
L = np.array([-0.52, -0.62, 0.59])
L /= np.linalg.norm(L)
H = L + [0, 0, 1]
H /= np.linalg.norm(H)
hexc = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255


def flat(path, m=None):
    """An SVG path (M L Q C Z, absolute) as point lists; m maps a point."""
    out, cur, p = [], [], None
    for c, a in re.findall(r'([MLQCZ])([^MLQCZ]*)', path):
        v = [float(n) for n in re.findall(r'-?\d*\.?\d+', a)]
        q = [np.array(v[i:i + 2]) for i in range(0, len(v), 2)]
        if c == 'M':
            if cur: out.append(cur)
            cur = [q[0]]; q = q[1:]; c = 'L'
        if c == 'L': cur += q
        n = {'Q': 2, 'C': 3}.get(c)
        for i in range(0, len(q) if n else 0, n or 1):
            b = [cur[-1]] + q[i:i + n]
            for t in np.linspace(0, 1, 40)[1:]:
                r = b
                while len(r) > 1: r = [r[k] * (1 - t) + r[k + 1] * t for k in range(len(r) - 1)]
                cur.append(r[0])
    out.append(cur)
    return [[tuple(m(*p) if m else p) for p in s] for s in out]


def mask(path, m=None):
    im = Image.new('L', (N, N))
    d = ImageDraw.Draw(im)
    for s in flat(path, m): d.polygon([(x * S, y * S) for x, y in s], fill=255)
    return np.asarray(im) > 127


def near(path, m=None):
    """Distance in units to a drawn line."""
    im = Image.new('L', (N, N))
    d = ImageDraw.Draw(im)
    for s in flat(path, m): d.line([(x * S, y * S) for x, y in s], fill=255, width=2)
    return edt(np.asarray(im) == 0).astype(np.float32) / S


@lru_cache(64)
def noise(scale, seed=0, sx=1):
    r = np.random.default_rng(seed).standard_normal((N, N)).astype(np.float32)
    r = blur(r, (scale * S, scale * S * sx))
    return r / r.std()


def ribbon(path, w, m=None):
    return near(path, m) < w / 2


fold = lambda p, w, h, m=None: h * np.exp(-(near(p, m) / w) ** 2)
weave = lambda f=2.6, a=0.05: a * np.sin(xx * f * np.pi) * np.sin(yy * f * np.pi)
twill = lambda a=0.045: a * np.sin((xx + yy * 1.15) * 2.1 * np.pi)
disc = lambda x, y, rx, ry=None: ((xx - x) / rx) ** 2 + ((yy - y) / (ry or rx)) ** 2 < 1


# What bright metal sees, from straight away from the light to straight at it: dark ground, a horizon, the sky, the lamp.
ENV = ([-1, -0.55, -0.2, -0.02, 0.1, 0.32, 0.55, 0.75, 1], [0.3, 0.62, 0.28, 0.42, 0.95, 1.05, 1.75, 1.25, 0.8])


class Icon:
    def __init__(self):
        self.rgb = np.zeros((N, N, 3), np.float32)
        self.a = np.zeros((N, N), bool)

    def part(self, m, color, r=8, puff=1, h=0, ink=1.5, spec=0.06, gloss=14, sheen=0.0, shadow=0.6, light=1.0, grain=0.03, metal=0.0, glow=0.0):
        """m: the shape; color: the game's own (or a picture); r: how far in the edge rounds off; puff: how much (1.8 is a true round);
        h: relief in units (folds, weave); metal: how much it mirrors; glow: lit from inside."""
        if isinstance(m, str): m = mask(m)
        if not m.any(): return self
        ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
        pad = 9 * S
        w = np.s_[max(0, ys[0] - pad):ys[-1] + pad, max(0, xs[0] - pad):xs[-1] + pad]
        cut = lambda v: v[w] if isinstance(v, np.ndarray) and v.shape[:2] == (N, N) else v
        m, h, spec = m[w], cut(h), cut(spec)
        d = edt(np.pad(m, 1))[1:-1, 1:-1].astype(np.float32) / S
        k = np.clip(d / r, 0, 1)
        z = np.sqrt(np.maximum(0, 1 - (1 - k) ** 2)) * r * 0.55 * puff
        z = blur(z, 0.35 * S) + h
        gy, gx = np.gradient(z, 1 / S)
        n = np.dstack([-gx, -gy, np.ones_like(z)])
        n /= np.linalg.norm(n, axis=2, keepdims=True)
        dif = np.clip(n @ L, 0, 1)
        sp = np.clip(n @ H, 0, 1) ** gloss
        edge = (1 - n[..., 2]) * np.clip(-(n[..., 0] + n[..., 1]) + 0.2, 0, 1)
        base = cut(np.broadcast_to(hexc(color) if isinstance(color, str) else color, (N, N, 3)))
        lit = 0.2 + 1.2 * dif * light
        if metal: lit = lit * (1 - metal) + metal * np.interp(-n[..., 1] * 0.75 - n[..., 0] * 0.45 + 0.1, *ENV)
        c = base * np.maximum(lit, glow)[..., None] + (sp * spec * 0.7 + edge * sheen * 0.6)[..., None] * np.array([1.0, 0.97, 0.9])
        # A cool bounce from below right keeps the dark side from going dead.
        c += (np.clip(n @ np.array([0.7, 0.6, 0.35]), 0, 1) ** 2 * 0.022)[..., None] * np.array([0.8, 0.9, 1.2])
        c *= 1 + grain * noise(0.12, 3)[w][..., None]
        if ink:
            e = np.clip((d - ink) / 0.35, 0, 1)[..., None]
            c = c * e + INK * (1 - e)
        sh = blur(np.roll(m, (int(1.8 * S), int(1.2 * S)), (0, 1)).astype(np.float32), 1.6 * S) * shadow
        self.rgb[w] *= (1 - sh * self.a[w])[..., None]
        self.rgb[w][m] = c[m]
        self.a[w] |= m
        return self

    def wash(self, k, color):
        """Paint over what's there: k is how much, spot by spot."""
        k = (k * self.a)[..., None]
        self.rgb[:] = self.rgb * (1 - k) + (hexc(color) if isinstance(color, str) else color) * k
        return self

    def ball(self, x, y, rad, color, **kw):
        return self.part(disc(x, y, rad), color, **{'r': rad, 'puff': 1.75, 'ink': 0.9, 'spec': 0.5, 'gloss': 26, **kw})

    def stitch(self, path, color='#6a6d75', w=0.55, dash=2.2, m=None, op=0.75):
        """A line of thread: short raised dashes, each with its own small shade."""
        for s in flat(path, m):
            p = np.array(s); seg = np.linalg.norm(np.diff(p, axis=0), axis=1); t = np.r_[0, np.cumsum(seg)]
            for a in np.arange(0.4, t[-1] - dash * 0.6, dash):
                q = [(np.interp(b, t, p[:, 0]), np.interp(b, t, p[:, 1])) for b in (a, a + dash * 0.58)]
                for off, col, o in ((0.35, INK, 0.7), (0, hexc(color), op)):
                    im = Image.new('L', (N, N)); ImageDraw.Draw(im).line([((x + off) * S, (y + off) * S) for x, y in q], fill=255, width=max(1, round(w * S)))
                    k = (np.asarray(im) > 0) & self.a
                    self.rgb[k] = self.rgb[k] * (1 - o) + col * o
        return self

    def save(self, f, size=384, ink=2.6, rim=0.9):
        d = edt(~self.a).astype(np.float32) / S
        aa = lambda e: np.clip((e - d) * S * 0.5 + 0.5, 0, 1)
        out = np.where(self.a[..., None], self.rgb, INK)
        k = aa(ink)[..., None]
        out = out * k + RIM * (1 - k)
        im = np.dstack([np.clip(out, 0, 1), aa(ink + rim)])
        # Premultiplied while it shrinks, so the edge doesn't pick up a fringe.
        im[..., :3] *= im[..., 3:]
        small = np.dstack([np.asarray(Image.fromarray(im[..., i].astype(np.float32)).resize((size, size), Image.LANCZOS)) for i in range(4)])
        small = np.clip(small, 0, 1)
        small[..., :3] /= np.maximum(small[..., 3:], 1e-4)
        Image.fromarray((np.clip(small, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA').save(f, quality=88, method=6)
