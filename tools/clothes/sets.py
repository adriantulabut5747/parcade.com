# Lights the four sets' pieces (wardrobe.js, Dec 15) for their wardrobe tiles: python tools/clothes/sets.py pieceDir [outDir]
# pieceDir holds <slot><index>.png, each piece drawn alone by the game's own code into a 1008 px square with nothing of him showing
# (wardrobe.js `drawPiece` on sniper.js `restRig`; any canvas that runs the game's ES modules will do, e.g. node with @napi-rs/canvas).
# Here each picture is only given relief: its own shading as height, its edge rounded, lit like the hand-made tiles (bake.py), never
# lighter than on him. Not modelled by hand like bake.py's: a quicker way for twenty pieces (Dec 15, mine), replaceable one by one.
import os
import sys
from relief import *

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '../../site/clothes')
NAMES = [f'{s}{i}' for s, ii in (('cap', '1234'), ('mask', '1234'), ('top', '2345'), ('bot', '1234'), ('back', '2345')) for i in ii]

for n in NAMES:
    p = np.asarray(Image.open(os.path.join(SRC, n + '.png')).convert('RGBA')).astype(np.float32) / 255
    m = p[..., 3] > 0.5
    rgb = p[..., :3] / np.maximum(p[..., 3:], 1e-3)
    lum = rgb @ np.array([0.3, 0.55, 0.15], np.float32)
    # Light parts stand up off dark ones (the drawing's own folds, studs and stitches), at two sizes.
    h = (lum - blur(lum, 2.5 * S)) * 2.2 + (lum - blur(lum, 0.6 * S)) * 1.2
    ic = Icon()
    ic.part(m, np.clip(rgb, 0, 1), r=5, puff=0.8, h=h, ink=0, spec=0.08, gloss=10, sheen=0.12, shadow=0)
    ic.save(os.path.join(OUT, n + '.webp'))
    print(n)
