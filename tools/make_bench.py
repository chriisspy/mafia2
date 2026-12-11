# The town's bench (11 Dec 2026, his ask: "make the bench look better. make it in nano banana").
# (his note: "it needs to be the top down view not front on": b-front.png was front on, d.png is seen from above)
# mafia2-art/bench/d.png = Nano Banana 3's repaint of our own bench, on a 64 x 36 grid of game pixels (anchor: _anchor.png).
# Reads it back one colour per game pixel -> assets/npc/bench.png.   python -I tools/make_bench.py
import os, numpy as np
from PIL import Image
ART = os.path.join('..', 'mafia2-art', 'bench'); GW, GH = 64, 36
im = np.asarray(Image.open(os.path.join(ART, 'd.png')).convert('RGB')).astype(int); H, W = im.shape[:2]
out = np.zeros((GH, GW, 4), np.uint8)
for gy in range(GH):
    for gx in range(GW):
        x0, x1, y0, y1 = gx * W / GW, (gx + 1) * W / GW, gy * H / GH, (gy + 1) * H / GH
        c = im[int(y0 + (y1 - y0) * .3):int(y0 + (y1 - y0) * .7), int(x0 + (x1 - x0) * .3):int(x0 + (x1 - x0) * .7)].reshape(-1, 3)
        m = np.median(c, 0)
        if m.min() < 236: out[gy, gx] = (*m.astype(int), 255)      # white = nothing there (the bench has no white)
ys, xs = np.nonzero(out[..., 3]); out = out[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
a = Image.fromarray(out); q = a.convert('RGB').quantize(14, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
o = np.asarray(q).copy(); al = out[..., 3]
dark = (o.sum(2) < 150) & (al > 0); o[dark] = (26, 20, 48)           # the outline in the game's own ink
res = np.dstack([o, al]).astype(np.uint8)
Image.fromarray(res).save('assets/npc/bench.png'); print('bench', res.shape[1], 'x', res.shape[0])
bg = Image.new('RGBA', (res.shape[1] + 8, res.shape[0] + 8), (86, 150, 70, 255)); bg.alpha_composite(Image.fromarray(res), (4, 4))
bg.resize((bg.width * 10, bg.height * 10), Image.NEAREST).save(os.path.join(ART, '_check.png'))
