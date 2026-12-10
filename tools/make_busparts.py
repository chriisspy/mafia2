"""(9 Dec 2026, his ask) The midnight bus, in pieces: "make the base of the bus plain, then place over the seats and the lights
separately so the player can walk behind and in front of them".
FULL = the room with its seats and lamps (mafia2-art/next/busfull-game.png), BASE = the same room, plain (assets/interiors/busin.png).
Cuts ten benches and two lamps out of FULL -> assets/next/busparts.png (one sheet) + busparts.json (where each one stands).
Run: python -I tools/make_busparts.py"""
import json, os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
full = np.asarray(Image.open(os.path.join(ROOT, '../mafia2-art/next/busfull-game.png')).convert('RGB')).astype(int)
base = np.asarray(Image.open(os.path.join(ROOT, 'assets/interiors/busin.png')).convert('RGB')).astype(int)
H, W = full.shape[:2]
diff = np.abs(full - base).sum(-1)
r, g, b = full[..., 0], full[..., 1], full[..., 2]
ROWY = [79, 112, 145, 177, 210]
parts = []
def cut(mask, name, base_y):
    ys, xs = np.nonzero(mask)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    im = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    im[..., :3] = full[y0:y1, x0:x1]; im[..., 3] = mask[y0:y1, x0:x1] * 255
    parts.append((name, int(x0), int(y0), int(base_y), im))
for ci, (xa, xb) in enumerate([(6, 58), (114, 166)]):
    col = np.zeros((H, W), bool); col[47:224, xa:xb] = True
    green = (g > r + 8) & (g > b + 4)
    m = (green | (diff > 45)) & col
    m = ndi.binary_closing(m, np.ones((5, 5)))
    m = ndi.binary_fill_holes(m)
    m = ndi.binary_opening(m, np.ones((7, 7)))
    lab, n = ndi.label(m); sizes = ndi.sum(m, lab, range(1, n + 1)); m = lab == (1 + int(np.argmax(sizes)))
    # the dark line round it: one pixel out, where the art is dark
    ring = ndi.binary_dilation(m) & ~m & ((r + g + b) < 150) & col; m |= ring
    for i, ry in enumerate(ROWY):
        band = np.zeros((H, W), bool); band[(ROWY[i - 1] + 5 if i else 0):(ry + 5 if i < 4 else ry + 12)] = True
        cut(m & band, 'seat%d_%d' % (ci, i), ry - 2)
# THE LAMPS (9 Dec, his note: "redo the lights"): the first ones were the room's own tiny lanterns cut out, on a thin line. These are their own picture
# (mafia2-art/next/lamps-a.png: Nano Banana, two brass lanterns on chains, on black), read at the room's pixel size, with the game's navy line put round them.
la = np.asarray(Image.open(os.path.join(ROOT, '../mafia2-art/next/lamps-a.png')).convert('RGB')).astype(int)
lit = la.sum(-1) > 70; lab, n = ndi.label(ndi.binary_dilation(lit, iterations=4)); sl = sorted(ndi.find_objects(lab), key=lambda q: -(q[0].stop - q[0].start))[0]
C = 6.2; y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop; cxp = (x0 + x1) / 2
Wc, Hc = int(round((x1 - x0) / C)) + 2, int(round((y1 - y0) / C)) + 2; lamp = np.zeros((Hc + 2, Wc + 2, 4), np.uint8)
for yy in range(Hc):
    for xx in range(Wc):
        ax, ay = cxp + (xx - Wc / 2) * C, y0 + (yy - 1) * C
        blk = la[int(max(0, ay + 1)):int(ay + C - .5) + 1, int(max(0, ax + 1)):int(ax + C - .5) + 1].reshape(-1, 3)
        if len(blk) and (blk.sum(-1) > 70).mean() > .5: lamp[yy + 1, xx + 1, :3] = np.median(blk[blk.sum(-1) > 70], axis=0); lamp[yy + 1, xx + 1, 3] = 255
m = lamp[..., 3] > 0; ring = ndi.binary_dilation(m) & ~m; lamp[ring] = (26, 20, 48, 255)
ys, xs = np.nonzero(lamp[..., 3]); lamp = lamp[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
for i, bottom in enumerate([90, 172]):
    parts.append(('lamp%d' % i, 86 - lamp.shape[1] // 2, bottom - lamp.shape[0], bottom + 12, lamp))
Wd = sum(p[4].shape[1] + 1 for p in parts); Hd = max(p[4].shape[0] for p in parts)
sheet = Image.new('RGBA', (Wd, Hd)); meta = {}; x = 0
for name, x0, y0, by, im in parts:
    sheet.alpha_composite(Image.fromarray(im), (x, 0)); meta[name] = {'sx': x, 'w': im.shape[1], 'h': im.shape[0], 'x': x0, 'y': y0, 'base': by}; x += im.shape[1] + 1
sheet.save(os.path.join(ROOT, 'assets/next/busparts.png'))
json.dump(meta, open(os.path.join(ROOT, 'assets/next/busparts.json'), 'w'))
chk = Image.new('RGBA', (Wd, Hd), (255, 0, 255, 255)); chk.alpha_composite(sheet)
chk.resize((Wd * 3, Hd * 3), Image.NEAREST).save(os.path.join(ROOT, '../mafia2-art/next/_busparts.png'))
print(len(parts), 'parts', sheet.size)
# (the ghosts have their own tool now: tools/make_ghosts.py)
