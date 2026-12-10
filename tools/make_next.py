"""YOU'RE NEXT (9 Dec 2026): the art for the quest the creepy man's note starts. All Nano Banana 3, sources in
Dropbox/Documents/claude chrispy/mafia2-art/next/. Same method as tools/make_south.py (its grid sampler is used here):
every source is turned into real game pixels on one grid. Sprites come with their own transparency (no colour key).
  python -I tools/make_next.py [names...]      (from the game folder; no names = all)"""
import os, sys
import numpy as np
from PIL import Image
SRC = '../mafia2-art/next/'
ns = {}
exec(open('tools/make_south.py', encoding='utf-8').read().split('def run(name):')[0], ns)
sample, phase = ns['sample'], ns['phase']
# name: (source, out, cell in source px, kind, colours)
JOBS = {
    'ground': ('ground-a.png', 'assets/next/stop.png', 1.5, 'ground', 0),          # the bus stop's ground: the South's cobble size
    'shack': ('shack-a.png', 'assets/next/shack.png', 8.0, 'sprite', 48),
    'shelter': ('shelter-a.png', 'assets/next/shelter.png', 8.0, 'sprite', 40),
    'bus': ('bus-b.png', 'assets/next/bus.png', 8.4, 'sprite', 48),   # (9 Dec, his note: "a bit more ghostly and no snow on it") v2: a pale phantom bus, mist off the roof; v1 = bus-a.png
    'room': ('room-a.png', 'assets/interiors/shack.png', 3.7, 'room', 110),
    'busin': ('busbase-b.png', 'assets/interiors/busin.png', 3.7, 'room', 110),   # (9 Dec, his ask) the PLAIN floor: seats and lamps are separate pieces, cut by tools/make_busparts.py
    'crypt': ('grave/crypt-b.png', 'assets/interiors/crypt.png', 3.7, 'room', 110),   # (9 Dec, his pick: "Build the crypt") under the graveyard. crypt-a had one coffin lid at an angle: the left coffin, mirrored, replaces it
    'ossuary': ('grave/ossuary-a.png', 'assets/interiors/ossuary.png', 3.2, 'room', 110),   # (10 Dec, his ask: he throws you through the floor into "an underground crypt that's really undead looking")
    'busfull': ('busin-d.png', '../mafia2-art/next/busfull-game.png', 3.7, 'room', 110),   # (9 Dec) inside the midnight bus: flat walls (the first two had slanted side walls: thrown out)
}
def run(name):
    src, out, cell, kind, cols = JOBS[name]
    im = Image.open(SRC + src).convert('RGBA'); A = np.asarray(im); a = np.ascontiguousarray(A[..., :3])
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if kind == 'ground':
        w = int(round(im.width / cell)); img = np.asarray(im.convert('RGB').resize((w, w), Image.BOX)); Image.fromarray(img).save(out, optimize=True)
    elif kind == 'sprite':
        al3 = np.dstack([A[..., 3]] * 3)
        flat = np.where(al3 > 128, a, 255).astype(np.uint8)                        # clear parts read as white while the grid is found
        ox, oy = phase(flat, cell)
        ns['phase'] = lambda *_: (ox, oy)                                           # colour and alpha are read on the very same grid
        small = sample(a, cell); alpha = sample(al3, cell)[..., 0] > 128
        ns['phase'] = phase
        rgb = np.asarray(Image.fromarray(small).quantize(cols, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
        from scipy import ndimage as nd
        lab, n = nd.label(alpha, structure=np.ones((3, 3)))                         # stray specks away
        if n > 1:
            sz = nd.sum(alpha, lab, range(1, n + 1)); alpha = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 6])
        img = np.dstack([rgb, np.where(alpha, 255, 0).astype(np.uint8)]); ys, xs = np.nonzero(alpha); img = img[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        if name == 'bus':   # the cast's navy line round the body (not round the mist), one pixel outside it: the shrink had eaten the AI's own
            from scipy import ndimage as nd2
            img = np.pad(img, ((1, 1), (1, 1), (0, 0))); so = img[..., 3] > 0; c = img[..., :3].astype(int)
            body = nd2.binary_dilation(nd2.binary_opening(so, structure=np.ones((7, 7))), structure=np.ones((3, 3)), iterations=2) & so   # the thin wisps of mist do not survive the opening
            core = nd2.binary_opening(so, structure=np.ones((25, 25))); mist = (c[..., 1] - c[..., 0] > 34) & (c.sum(-1) > 560) & ~core   # what is left of the wisps where they met the bus: pale mint, outside the big block
            body &= ~mist; body = nd2.binary_opening(body, structure=np.ones((3, 3))); lab, n = nd2.label(body); body = lab == (1 + np.argmax(nd2.sum(body, lab, range(1, n + 1))))
            img[~body] = 0; edge = nd2.binary_dilation(body, structure=np.ones((3, 3))) & ~body; img[edge] = (26, 20, 48, 255)
            # (9 Dec, his ask: "animate the smoke ... whispy haunted glowing smoke coming out of the bus") the painted mist comes OFF: next.js draws moving smoke
            keep = body | edge; img[~keep] = 0; ys, xs = np.nonzero(keep); print('bus body at', xs.min() - 1, ys.min() - 1, 'in the misty cut'); img = img[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        Image.fromarray(img).save(out, optimize=True)
    else:   # room: black outside
        small = sample(a, cell); dark = small.astype(int).sum(-1) < 40; ys, xs = np.nonzero(~dark)
        small = small[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        px = np.asarray(Image.fromarray(small).quantize(cols, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')).copy()
        px[small.astype(int).sum(-1) < 40] = 0; img = px; Image.fromarray(img).save(out, optimize=True)
    print(name, '->', img.shape[1], 'x', img.shape[0])
for n in (sys.argv[1:] or JOBS):
    if n in JOBS: run(n)
