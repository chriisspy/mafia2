"""THE CREEPY MAN'S RUN (9 Dec 2026, his ask: "make him running frames in pixellab").

  src   ../mafia2-art/creep/run/raw-left-0..8.png   PixelLab animate_image, 8 frames, from his own left view on a 64 x 64 clear canvas
                                                    (in-left.png: feet on row 55, middle of the canvas). Frame 0 is the input, 1..8 the run.
        raw-right-*: REJECTED (his hat flies off, sparkles). The right run is the left one mirrored.
  out   assets/creep/run_left_0..7.png, run_right_0..7.png, run.json (ax = the x of his feet's middle in each picture)

Each frame: the biggest solid piece only, every colour snapped to the nearest colour of his standing picture (so no new shades), all eight cut to
one shared box whose bottom row is the ground.      Run from the mafia2 folder:  python -I tools/make_creep_run.py
"""
import json
import numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC, OUT = '../mafia2-art/creep/run/', 'assets/creep/'
st = np.asarray(Image.open(OUT + 'left.png').convert('RGBA'))
pal = np.unique(st[st[..., 3] > 0][:, :3], axis=0).astype(int)
fr = []
for i in range(1, 9):
    a = np.asarray(Image.open(f'{SRC}raw-left-{i}.png').convert('RGBA')).copy()
    m = a[..., 3] > 128; lab, n = nd.label(m)
    if n > 1: m = lab == 1 + int(np.argmax(nd.sum(m, lab, range(1, n + 1))))
    rgb = a[..., :3].astype(int); d = ((rgb[:, :, None, :] - pal[None, None]) ** 2).sum(-1); a[..., :3] = pal[d.argmin(-1)]
    a[..., 3] = np.where(m, 255, 0); a[~m] = 0; fr.append(a)
al = np.any([f[..., 3] > 0 for f in fr], axis=0); ys, xs = np.nonzero(al)
x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), max(ys.max(), 55)
ax = 32 - x0; w = x1 - x0 + 1
for i, f in enumerate(fr):
    c = Image.fromarray(f[y0:y1 + 1, x0:x1 + 1]); c.save(f'{OUT}run_left_{i}.png'); c.transpose(Image.FLIP_LEFT_RIGHT).save(f'{OUT}run_right_{i}.png')
json.dump({'left': {'ax': float(ax)}, 'right': {'ax': float(w - 1 - ax)}}, open(OUT + 'run.json', 'w'))
sh = Image.new('RGBA', (w * 8 + 9, (y1 - y0 + 1) * 2 + 3), (110, 110, 125, 255))
for i in range(8):
    for r, d in enumerate(('left', 'right')):
        im = Image.open(f'{OUT}run_{d}_{i}.png'); sh.paste(im, (1 + i * (w + 1), 1 + r * (y1 - y0 + 2)), im)
sh.resize((sh.width * 5, sh.height * 5), Image.NEAREST).save(SRC + '_check.png')
print('box', w, 'x', y1 - y0 + 1, 'ax', ax, 'ground row', y1, 'lowest solid', ys.max())
