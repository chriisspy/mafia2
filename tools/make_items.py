"""Barrel, broken barrel, WOOD, STONE, IRON item art (4 Dec 2026, his ask: "make the barrel art way better and the wood/stone/iron art much better
as well ... make a broken barrel art as well ... 16px should do").

   python -I tools/make_items.py

Nano Banana Pro edits of mafia2-art/items/src/_anchor-8x.png (the cast's beanie, Coconut Cay's logs and rocks and the old icons, 8 image px a
game px, on white). Each pick is read on the AI's own 8 px grid (the median of each block's middle 4x4), the white is keyed from the edges inward
(flood fill, so light pixels inside the outline stay), near colours are merged to a small flat palette, and the dark outline is set to the cast's
navy. Out: assets/items/<name>.png at 1x."""
import os, numpy as np
from collections import Counter, deque
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '..', 'mafia2-art', 'items', 'src')
OUT = os.path.join(ROOT, 'assets', 'items')
NAVY = (1, 3, 46)
# name: (AI picture, block columns x0..x1, rows y0..y1, how many colours)
PICK = {'barrel': ('gen1b.png', 6, 24, 70, 96, 9), 'barrel-broken': ('gen1b.png', 25, 53, 70, 96, 9),
        'wood': ('gen3b.png', 54, 78, 70, 96, 7), 'stone': ('gen1b.png', 79, 99, 70, 96, 7), 'iron': ('gen1a.png', 100, 124, 70, 96, 6)}

def blocks(f):
    a = np.asarray(Image.open(os.path.join(SRC, f)).convert('RGB')).astype(int); H, W = a.shape[0] // 8, a.shape[1] // 8
    return np.array([[np.median(a[y*8+2:y*8+6, x*8+2:x*8+6].reshape(-1, 3), axis=0) for x in range(W)] for y in range(H)])

def key(b):   # white from the region's edges inward: stops at the outline
    H, W, _ = b.shape; white = b.min(2) > 225; out = np.zeros((H, W), bool); q = deque()
    for y in range(H):
        for x in range(W):
            if (y in (0, H - 1) or x in (0, W - 1)) and white[y, x]: out[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            v, u = y + dy, x + dx
            if 0 <= v < H and 0 <= u < W and white[v, u] and not out[v, u]: out[v, u] = True; q.append((v, u))
    return ~out

def snap(cols, n):   # merge near colours (most used first) until n are left
    C = Counter(map(tuple, cols)); pal = [np.array(c, float) for c, _ in C.most_common()]
    w = [k for _, k in C.most_common()]
    while len(pal) > n:
        best = None
        for i in range(len(pal)):
            for j in range(i + 1, len(pal)):
                d = np.abs(pal[i] - pal[j]).sum()
                if best is None or d < best[0]: best = (d, i, j)
        _, i, j = best; t = w[i] + w[j]; pal[i] = (pal[i] * w[i] + pal[j] * w[j]) / t; w[i] = t; del pal[j]; del w[j]
    return [tuple(int(round(v)) for v in p) for p in pal]

def make(name, f, x0, x1, y0, y1, n, cache={}):
    if f not in cache: cache[f] = blocks(f)
    b = cache[f][y0:y1, x0:x1]; m = key(b)
    ys, xs = np.nonzero(m); b, m = b[ys.min():ys.max() + 1, xs.min():xs.max() + 1], m[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # drop specks: opaque pixels with no opaque neighbour
    H, W = m.shape
    for y in range(H):
        for x in range(W):
            if m[y, x] and not any(0 <= y + dy < H and 0 <= x + dx < W and m[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))): m[y, x] = False
    lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
    dark = np.array([[m[y, x] and lum(b[y, x]) < 58 for x in range(W)] for y in range(H)])
    pal = snap([b[y, x].round() for y in range(H) for x in range(W) if m[y, x] and not dark[y, x]], n)
    o = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            if not m[y, x]: continue
            c = NAVY if dark[y, x] else min(pal, key=lambda p: np.abs(np.array(p) - b[y, x]).sum())
            o[y, x] = (*c, 255)
    Image.fromarray(o).save(os.path.join(OUT, name + '.png')); print(name, W, H, len(pal) + 1, 'colours')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for k, v in PICK.items(): make(k, *v)
