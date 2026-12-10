"""THE GRAVEDIGGER, THE BOSS (9 Dec 2026, "You're Next"; his boss rules: 8-direction Nano Banana art with real animation frames, not a stack).
One sheet a pose in mafia2-art/next/boss/<pose>.png: 4 x 2 figures on flat #0000FF in the PixelLab order S, SE, E, NE / N, NW, W, SW
(idle.png first, every other pose an edit of it). Each figure is keyed from green, shrunk to the game's pixels (K source px a game px, the
commonest colour of each block), snapped to ONE palette taken from the idle sheet, given one navy line, and stood on a common foot point.
  python -I tools/make_digboss.py [folder name]   (boss digboss = half undead | boss2 digboss2 = fully undead, 10 Dec)   -> assets/next/digboss.png + digboss.json (columns = directions, rows = poses) + check sheet mafia2-art/next/_digboss.png
idle2 (the breath) is made here from idle: the top of him one pixel lower."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
SRC = '../mafia2-art/next/' + (sys.argv[1] if len(sys.argv) > 1 else 'boss') + '/'; NAME = sys.argv[2] if len(sys.argv) > 2 else 'digboss'; K = 7.875;   # the art's own pixel is 10.5 px on its sheet: 3/4 of that makes him ~40 px tall, a bit bigger than a player (his note: not a giant)
RING = False   # the art brings its own dark line
NAVY = (1, 3, 46, 255)
POSES = ['idle', 'walkA', 'walkB', 'raise', 'slam', 'back', 'sweep', 'hurt', 'lamp', 'down', 'grab', 'drink']
def green(a): r, g, b = [a[..., i].astype(int) for i in range(3)]; return (b > 150) & (b - r > 90) & (b - g > 90)   # the key: flat BLUE (half of him is ghost green)
def figures(path):
    a = np.asarray(Image.open(path).convert('RGB')); H, W = a.shape[:2]; m = ~green(a)
    m = ndi.binary_opening(m, np.ones((3, 3))); lab, n = ndi.label(ndi.binary_dilation(m, np.ones((9, 9)))); out = [None] * 8
    for i in range(1, n + 1):
        ys, xs = np.nonzero((lab == i) & m)
        if len(ys) < 400: continue
        c = min(3, int(xs.mean() * 4 / W)) + 4 * min(1, int(ys.mean() * 2 / H))
        out[c] = (lab == i) & m if out[c] is None else out[c] | ((lab == i) & m)
    return a, out
def shrink(a, m):
    ys, xs = np.nonzero(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    w, h = int(round((x1 - x0) / K)), int(round((y1 - y0) / K)); o = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            ya, yb = y0 + int(j * K), min(y1, y0 + int((j + 1) * K)); xa, xb = x0 + int(i * K), min(x1, x0 + int((i + 1) * K))
            mm = m[ya:yb, xa:xb]
            if mm.mean() < .5: continue
            px = a[ya:yb, xa:xb][mm]; q = (px // 12).astype(int); key = q[:, 0] * 10000 + q[:, 1] * 100 + q[:, 2]; v, c = np.unique(key, return_counts=True)
            o[j, i, :3] = px[key == v[c.argmax()]].mean(0); o[j, i, 3] = 255
    return o
def snap(o, pal):
    al = o[..., 3] > 0; p = o[al][:, :3].astype(int); d = ((p[:, None, :] - pal[None]) ** 2).sum(-1); o[al, :3] = pal[d.argmin(1)]; return o
def ring(o):
    o = np.pad(o, ((1, 1), (1, 1), (0, 0))); al = o[..., 3] > 0; e = np.zeros_like(al)
    e[1:] |= al[:-1]; e[:-1] |= al[1:]; e[:, 1:] |= al[:, :-1]; e[:, :-1] |= al[:, 1:]; e &= ~al; o[e] = NAVY; return o
def footx(o):
    al = o[..., 3] > 0; h = al.shape[0]; xs = np.nonzero(al[int(h * .55):int(h * .9)].any(0))[0]; return int(round((xs.min() + xs.max()) / 2))
raw = {}
for p in POSES:
    f = SRC + p + '.png'
    if not os.path.exists(f): print('missing', p); continue
    a, F = figures(f)
    if any(x is None for x in F): print('!!', p, 'cells found:', [x is not None for x in F]); continue
    raw[p] = [shrink(a, m) for m in F]
allpx = np.concatenate([o[o[..., 3] > 0][:, :3] for o in raw['idle']]); pim = Image.fromarray(allpx[None]).quantize(40, method=Image.Quantize.MEDIANCUT, kmeans=3)
pal = np.array(pim.getpalette()[:40 * 3]).reshape(-1, 3).astype(int)
extra = np.array([[150, 255, 140], [70, 200, 90], [230, 255, 200], [40, 40, 50]])   # the lantern's green and the dark of a dead one: kept whatever the sheet
pal = np.concatenate([pal, extra])
out = {p: [(ring if RING else (lambda z: np.pad(z, ((1, 1), (1, 1), (0, 0)))))(snap(o, pal)) for o in L] for p, L in raw.items()}
if 'idle' in out:
    L = []
    for o in out['idle']:
        b = o.copy(); cut = int(o.shape[0] * .62); b[1:cut] = o[:cut - 1]; b[0] = 0; L.append(b)
    out['idle2'] = L
ORDER = ['idle', 'idle2', 'walkA', 'walkB', 'raise', 'slam', 'back', 'sweep', 'hurt', 'lamp', 'down', 'grab', 'drink']; rows = [p for p in ORDER if p in out]
L = max(max(footx(o), o.shape[1] - footx(o)) for p in rows for o in out[p]); T = max(o.shape[0] for p in rows for o in out[p])
cw, ch, fx, fy = 2 * L + 2, T + 4, L + 1, T + 1
sheet = Image.new('RGBA', (cw * 8, ch * len(rows)))
for r, p in enumerate(rows):
    for d, o in enumerate(out[p]): sheet.alpha_composite(Image.fromarray(o), (d * cw + fx - footx(o), r * ch + fy - o.shape[0]))
sheet.save('assets/next/' + NAME + '.png'); json.dump({'cw': cw, 'ch': ch, 'foot': [fx, fy], 'poses': rows}, open('assets/next/' + NAME + '.json', 'w'))
chk = Image.new('RGBA', sheet.size, (70, 78, 84, 255)); chk.alpha_composite(sheet); chk.resize((chk.width * 2, chk.height * 2), Image.NEAREST).save('../mafia2-art/next/_' + NAME + '.png')
print('cell', cw, ch, 'foot', fx, fy, 'rows', rows)
