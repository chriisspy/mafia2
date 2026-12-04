"""THE THREE DEEP OCEAN RODS (World Update 3, 1 Dec 2026): Titanium, Diamond, Iridescent.
Every outfit's rod pictures were made by tools/make_fishing_art.py, which draws one clean rod per tier over PixelLab's cast (a 1 px core in
the tier's colours inside a navy outline). The Steel and Golden sheets of an outfit are the same picture but for that core, so the pixels
where they differ ARE the rod. Here each new tier is the Golden sheet with those pixels painted in its own colours, from the hand to the tip:
  assets/fishing/rods/<outfit>-<tier>.png and -side.png   (9 cells of 64, like the others)
  assets/fishing/rods.json                                the new tiers get the Golden rod's tips (the same rod, the same length)
  assets/fishing/rod-<tier>.png                           Joe's shop picture: the Golden Rod's, its metal re-shaded
Nothing else is touched (make_fishing_art.py is NOT re-run: it would redo the lake's own pictures).
Run from the mafia2 folder:  python -I tools/make_deep_rods.py [check.png]
"""
import json, sys
import numpy as np
from PIL import Image

OUT = 'assets/fishing/'
PEARL = [(255, 150, 205), (255, 214, 140), (160, 245, 190), (130, 205, 255), (200, 165, 255)]


def ramp(cols, t):
    t = min(max(t, 0), 1) * (len(cols) - 1); i = min(int(t), len(cols) - 2); f = t - i
    return tuple(int(round(cols[i][c] * (1 - f) + cols[i + 1][c] * f)) for c in range(3))


# core / hi = the two shades down its length (hi on every third pixel); bands = [where, colour]; tip = the last pixels. A function takes 0..1 along the rod.
TIERS = {
    'titanium': {'core': lambda t: (126, 146, 168), 'hi': lambda t: (204, 218, 232), 'bands': [(.0, (52, 62, 82)), (.08, (52, 62, 82)), (.5, (110, 226, 240))], 'tip': [(255, 150, 70), (255, 206, 130)]},
    'diamond': {'core': lambda t: (140, 222, 246), 'hi': lambda t: (236, 252, 255), 'bands': [(.3, (255, 255, 255)), (.62, (255, 255, 255))], 'tip': [(255, 255, 255), (196, 244, 255)]},
    'iridescent': {'core': lambda t: ramp(PEARL, t), 'hi': lambda t: tuple((c + 255 * 2) // 3 for c in ramp(PEARL, t)), 'bands': [], 'tip': [(255, 255, 255), (255, 255, 255)]}}


def paint(gold, steel, tips, T):
    out = gold.copy()
    for i in range(9):
        g = gold[:, i * 64:(i + 1) * 64]; s = steel[:, i * 64:(i + 1) * 64]; o = out[:, i * 64:(i + 1) * 64]
        ys, xs = np.nonzero(np.abs(g.astype(int) - s.astype(int)).sum(-1) > 0)
        if not len(xs): continue
        tx, ty = tips[i][0] + 32, tips[i][1] + 56
        order = np.argsort(-((xs - tx) ** 2 + (ys - ty) ** 2), kind='stable'); n = len(order)   # from the hand to the tip
        for k, j in enumerate(order):
            t = k / max(1, n - 1); col = T['hi'](t) if k % 3 == 1 else T['core'](t)
            for at, bc in T['bands']:
                if abs(k - at * (n - 1)) < .75: col = bc
            if k >= n - len(T['tip']): col = T['tip'][k - (n - len(T['tip']))]
            o[ys[j], xs[j], :3] = col
    return out


def icon(tier):
    """Joe's picture: the Golden Rod, every pixel of its gold re-shaded by its brightness (the dark line and the line + float stay)"""
    a = np.asarray(Image.open(OUT + 'rod-gold.png').convert('RGBA')).copy(); rgb = a[..., :3].astype(int); m = a[..., 3] > 0
    goldish = m & (rgb[..., 0] > rgb[..., 2] + 40) & (rgb[..., 0] >= rgb[..., 1])
    lum = rgb.mean(-1); lo, hi = lum[goldish].min(), lum[goldish].max(); ys, xs = np.nonzero(goldish)
    for y, x in zip(ys, xs):
        v = (lum[y, x] - lo) / max(1, hi - lo)
        if tier == 'titanium': c = ramp([(40, 50, 70), (92, 110, 134), (150, 170, 192), (214, 226, 238)], v)
        elif tier == 'diamond': c = ramp([(36, 92, 140), (88, 178, 222), (170, 234, 250), (255, 255, 255)], v)
        else:
            p = ramp(PEARL, ((x - y) % 40) / 39.0)          # the colour runs along the rod (it lies on the diagonal), brightness keeps the shading
            c = tuple(int(round(p[k] * (.42 + .58 * v) + 255 * max(0, v - .8) * 1.2)) for k in range(3)); c = tuple(min(255, k) for k in c)
        a[y, x, :3] = c
    if tier == 'diamond':                                   # a few hard white glints
        top = int(np.argmin(ys)); cx, cy = int(xs.mean()), int(ys.mean())
        for (x, y) in ((int(xs[top]) - 6, int(ys[top]) + 3), (cx + 9, cy + 6), (cx - 12, cy - 9)):
            for dx, dy, c in ((0, 0, (255, 255, 255)), (1, 0, (190, 240, 255)), (-1, 0, (190, 240, 255)), (0, 1, (190, 240, 255)), (0, -1, (190, 240, 255))):
                if 0 <= x + dx < 64 and 0 <= y + dy < 64 and a[y + dy, x + dx, 3] == 0: a[y + dy, x + dx] = (*c, 255)
    Image.fromarray(a).save(f'{OUT}rod-{tier}.png', optimize=True); return a


def main():
    rods = json.load(open(OUT + 'rods.json')); made = 0
    for name in sorted(rods):
        for suf in ('', '-side'):
            if 'gold' + suf not in rods[name]: continue
            gold = np.asarray(Image.open(f'{OUT}rods/{name}-gold{suf}.png').convert('RGBA')); steel = np.asarray(Image.open(f'{OUT}rods/{name}-steel{suf}.png').convert('RGBA'))
            for t, T in TIERS.items():
                Image.fromarray(paint(gold, steel, rods[name]['gold' + suf], T)).save(f'{OUT}rods/{name}-{t}{suf}.png', optimize=True)
                rods[name][t + suf] = rods[name]['gold' + suf]; made += 1
    json.dump(rods, open(OUT + 'rods.json', 'w'))
    icons = [icon(t) for t in TIERS]
    if len(sys.argv) > 1:
        K = 4; names = ['beanie', 'mafia', 'doctor']; tiers = ['gold'] + list(TIERS)
        sh = Image.new('RGBA', (9 * 64 * K, (len(names) * len(tiers) * 2 + 1) * 64 * K), (43, 79, 156, 255)); y = 0
        for n in names:
            for suf in ('', '-side'):
                for t in tiers:
                    im = Image.open(f'{OUT}rods/{n}-{t}{suf}.png').convert('RGBA'); sh.alpha_composite(im.resize((im.width * K, 64 * K), Image.NEAREST), (0, y)); y += 64 * K
        for i, t in enumerate(tiers): sh.alpha_composite(Image.open(f'{OUT}rod-{t}.png').convert('RGBA').resize((64 * K, 64 * K), Image.NEAREST), (i * 64 * K, y))
        sh.save(sys.argv[1])
    print('rod sheets', made, '| outfits', len(rods))


if __name__ == '__main__': main()
