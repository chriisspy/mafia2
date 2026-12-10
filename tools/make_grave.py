"""THE GRAVEYARD (9 Dec 2026, "You're Next"): where the midnight bus takes you. All Nano Banana 3, sources in mafia2-art/next/grave/.
The ground is one picture; everything that stands on it is its own piece (so you walk behind and in front), cut here onto the game's pixels.
  python -I tools/make_grave.py        -> assets/next/grave.png (ground), assets/next/graveparts.png + .json, check sheet mafia2-art/next/_grave.png
Thrown out by me: hut-a.png (a stack of coffins drawn at an angle: never angled art) -> hut-b.png; the gate's swung doors (angled) are cut away here."""
import os, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = '../mafia2-art/next/grave/'
ns = {}
exec(open('tools/make_south.py', encoding='utf-8').read().split('def run(name):')[0], ns)
sample, phase = ns['sample'], ns['phase']
NAVY = (26, 20, 48, 255)
def cut(src, cell, cols=40):
    A = np.asarray(Image.open(SRC + src).convert('RGBA')); a = np.ascontiguousarray(A[..., :3]); al3 = np.dstack([A[..., 3]] * 3)
    flat = np.where(al3 > 128, a, 255).astype(np.uint8); ox, oy = phase(flat, cell); ns['phase'] = lambda *_: (ox, oy)
    small = sample(a, cell); alpha = sample(al3, cell)[..., 0] > 128; ns['phase'] = phase
    rgb = np.asarray(Image.fromarray(small).quantize(cols, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
    return np.dstack([rgb, np.where(alpha, 255, 0).astype(np.uint8)])
def pieces(img, names, ring=True, join=1):
    so = img[..., 3] > 0; lab, n = nd.label(nd.binary_dilation(so, iterations=join)); sl = nd.find_objects(lab)
    big = sorted([(s, i + 1) for i, s in enumerate(sl) if (so & (lab == i + 1)).sum() > 40], key=lambda q: q[0][1].start); assert len(big) == len(names), (len(big), names)
    out = {}
    for (s, i), nm in zip(big, names):
        m = so & (lab == i); ys, xs = np.nonzero(m); p = img[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(); p[~m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]] = 0
        if ring: p = np.pad(p, ((1, 1), (1, 1), (0, 0))); mm = p[..., 3] > 0; p[nd.binary_dilation(mm) & ~mm] = NAVY
        out[nm] = p
    return out
P = {}
P.update(pieces(cut('stones-a.png', 7.0), ['round', 'cross', 'tall', 'broken', 'slab', 'angel', 'wood', 'urn'], join=1))
g = pieces(cut('gate-a.png', 7.85, 48), ['gate', 'tree1', 'tree2'])
# the gate: its two doors were drawn swung open at an angle. They go: what is left is two pillars and the iron arch (straight on).
gt = g['gate']; so = gt[..., 3] > 0; H, W = so.shape; stone = so & (np.abs(gt[..., 0].astype(int) - gt[..., 2].astype(int)) < 26) & (gt[..., :3].sum(-1) > 200)   # grey stone, not rust
col = stone[H // 2:].sum(0); xs = np.nonzero(col > (H // 2) * .5)[0]; L = xs[xs < W // 2].max(); R = xs[xs > W // 2].min(); rows = np.nonzero(stone[:, :L].sum(1) > 3)[0]; top = rows.min()
gt[top + 1:, L + 1:R] = 0; gt[..., :][(gt[..., 3] > 0) & False] = 0
m = gt[..., 3] > 0; lab, n = nd.label(m); sz = nd.sum(m, lab, range(1, n + 1)); gt[~np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 30])] = 0
mm = (gt[..., 3] > 0) & ~(np.all(gt == NAVY, -1)); gt[(gt[..., 3] > 0) & ~nd.binary_dilation(mm)] = 0; mm = gt[..., 3] > 0; gt[nd.binary_dilation(mm) & ~mm] = NAVY
P['gate'] = gt; P['tree1'] = g['tree1']; P['tree2'] = g['tree2']; print('gate gap', L + 1, R, 'of', W, 'arch top row', top)
d = pieces(cut('dig-a.png', 10.5, 40), ['pit', 'mound', 'fence'], ring=False)
for k in ('mound', 'fence'): p = np.pad(d[k], ((1, 1), (1, 1), (0, 0))); mm = p[..., 3] > 0; p[nd.binary_dilation(mm) & ~mm] = NAVY; d[k] = p
P.update(d)
P.update(pieces(cut('hut-b.png', 8.0, 56), ['hut'], ring=False, join=6))
names = list(P); Wd = sum(P[k].shape[1] + 1 for k in names); Hh = max(P[k].shape[0] for k in names); sheet = np.zeros((Hh, Wd, 4), np.uint8); meta = {}; x = 0
for k in names: p = P[k]; sheet[:p.shape[0], x:x + p.shape[1]] = p; meta[k] = {'sx': x, 'w': p.shape[1], 'h': p.shape[0]}; x += p.shape[1] + 1
Image.fromarray(sheet).save('assets/next/graveparts.png', optimize=True); json.dump(meta, open('assets/next/graveparts.json', 'w'))
# the ground: 683 px like the bus stop's; the AI's grass came out sandy, so it is pulled to a dead grey-green (the path and the road keep their own colour)
im = Image.open(SRC + 'ground-a.png').convert('RGB'); G = np.asarray(im.resize((683, 683), Image.BOX)).astype(float)
r, gg, b = G[..., 0], G[..., 1], G[..., 2]; pal = np.asarray(Image.fromarray(G.astype(np.uint8)).quantize(40, dither=Image.Dither.NONE).convert('RGB')).astype(float)
earth = nd.binary_closing(nd.binary_opening(r - gg > 20, structure=np.ones((3, 3))), structure=np.ones((3, 3))); stone = nd.binary_closing((np.abs(r - b) < 14) & (r + gg + b > 300), structure=np.ones((5, 5)))
rr = np.nonzero(((np.abs(r - b) < 14) & (r + gg + b > 300)).mean(1) > .7)[0]; stone[:] = False; stone[rr.min() - 1:rr.max() + 2] = True; earth &= ~stone; grass = ~earth & ~stone; pal[grass] = pal[grass] * np.array([.52, .60, .52]) + np.array([8, 12, 14]); pal[earth] = pal[earth] * .78; pal[stone] = pal[stone] * .8
Image.fromarray(pal.clip(0, 255).astype(np.uint8)).save('assets/next/grave.png', optimize=True)
# where things are on the ground, read off the picture itself: the grave plots (dark turned earth), the road (grey cobbles)
dk = (r - b > 30) & (r + gg + b < 400) & (r > gg + 18); dk = nd.binary_opening(dk, structure=np.ones((5, 5))); lab, n = nd.label(dk); plots = []
for sl in nd.find_objects(lab):
    h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
    if 44 < w < 60 and 10 < h < 30: plots.append([int(sl[1].start), int(sl[0].start), int(w), int(h)])
grey = (np.abs(r - b) < 14) & (r + gg + b > 300); rows = np.nonzero(grey.mean(1) > .7)[0]; meta['_plots'] = sorted(plots, key=lambda q: (q[1], q[0])); meta['_road'] = [int(rows.min()), int(rows.max())]
json.dump(meta, open('assets/next/graveparts.json', 'w')); print('plots', len(plots), meta['_plots'], 'road', meta['_road'])
chk = Image.new('RGBA', (Wd + 8, Hh + 8), (70, 80, 60, 255)); chk.alpha_composite(Image.fromarray(sheet), (4, 4)); chk.resize((chk.width * 3, chk.height * 3), Image.NEAREST).save('../mafia2-art/next/_grave.png')
Image.open('assets/next/grave.png').save('../mafia2-art/next/_graveground.png')
