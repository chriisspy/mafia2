"""THE PIRATE QUEST (1 Dec 2026, World Update 3, batch 2): everything pirate.js draws.

  people  assets/pirate/people.png   CAPTAIN BLIGHT (front, right, back, left) and the THREE SURVIVORS (front). Nano Banana 2.1 (Higgsfield) with the cast sheet
                                     (chrispy games/character sprites/ALL-cast-4x.png) as the image reference, the way Fisherman Joe and the Blacksmith were made
                                     (tools/make_joe.py, make_smith.py): every painted block is read on the AI's OWN grid (one block = one game pixel), magenta
                                     keyed out, a small flat palette, the cast's navy for every dark line, the cast's 2 x 3 eyes. His rule (1 Dec): every person is
                                     in the cast's chibi style; `check` lays them beside the real cast at game size (mafia2-art/pirate/_check-people.png).
                                       src/blight-b.png, src/surv-a.png (rejects/blight-a.png: more detail in the face than the cast has)
                                       (rejects/people-a.png, people-b.png: made on a true-size anchor, came out three times the cast's height)
  isles   assets/pirate/cove.png     DEAD CALM COVE and AMETHYST CAY: ground from above, made as an EDIT of the sea's ground anchor (mafia2-art/sea/src/_anchor-ground.png:
          amethyst.png, props.png    his town at 8 screen px to the game px), read on that grid like make_sea.py's islands. Their props (front-on, like the town's
                                     trees) come from two sheets made on the sea's prop anchor. src/cove-a.png, amethyst-b.png (rejects/amethyst-a.png ran into the strip
                                     and had stair-stepped water: rejected), coveprops-a.png, amprops-a.png
  ship    assets/pirate/ship.png     CAPTAIN BLIGHT'S SHIP, a sprite stack modelled here in voxels like your boat (make_sea.py boat_model): bigger, a mast with
                                     patched sails, a plain flag (no skull). Row 0 = all of her, row 1 = her bulwark (drawn over the feet of whoever sails her).
                                     Her four patches are part of the model; while a hole is still open pirate.js draws the hole over its patch.
  json    assets/pirate/pirate.json  the islands (make_sea.py's own shape: walk + solid masks as run lengths, props, landings), the prop and people rects, the ship

v2 (1 Dec, his notes): PEOPLE remade with Joe as the reference (Nano Banana Pro edits of a Joe anchor, src2/: see people()); THE SHIP remade GRAND
  (176 px slices, 4 rows: hull, bulwark, rig, wheel; see ship_model) with you at her wheel. Checks: _check-people2.png, _check-ship2.png.

Run from the mafia2 folder:  python -I tools/make_pirate.py [check]
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import make_pets as mp
from make_pets import Model, hexc
import make_projects as mpj
Image.MAX_IMAGE_PIXELS = None
OUT, ART = 'assets/pirate/', '../mafia2-art/pirate/'
SRC, KEEP = ART + 'src/', ART + 'out/'
ARGS = sys.argv[1:]
NAVY = (26, 20, 48, 255)      # #1a1430, the game's dark line (props); the cast's own navy is (1, 3, 46)
CAST_NAVY = (1, 3, 46)
os.makedirs(OUT, exist_ok=True); os.makedirs(KEEP, exist_ok=True)


def is_bg(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    mag = (r > g + 50) & (b > g + 50) & (np.abs(r - b) < 120)
    lilac = (b > g + 40) & (r > g - 6) & (b > r + 20) & (b > 170) & (g > 120)
    return mag | lilac


def is_bg_tight(a):
    """only the true magenta: on Amethyst Cay's pictures the crystals are purple, and must not be keyed out with the background"""
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (r > 170) & (b > 170) & (g < 105) & (np.abs(r - b) < 80)


def defringe(im, purple=False):
    """(1 Dec, his note: "stop using magenta for the cut out colour") the old sheets were cut off a magenta ground, which leaves pink/purple specks along
    the edges. Any magenta-ish pixel touching the outside is dropped (twice, for two-deep fringes); one inside is given its neighbours' colour. purple=True
    (the crystals, which are purple) only touches hot pink (the key itself: red and blue high, green low, red ~ blue)."""
    a = np.asarray(im.convert('RGBA')).copy(); r, g, b, al = [a[..., i].astype(int) for i in range(4)]
    hot = (r > 150) & (b > 150) & (g < 90) & (np.abs(r - b) < 70)
    bad = (al > 0) & (hot | (~np.bool_(purple) & (r > g + 28) & (b > g + 28) & (b > r - 60)))
    for _ in range(2):
        out = ~nd.binary_erosion(a[..., 3] > 0, structure=np.ones((3, 3)), border_value=0)
        edge = bad & out; a[edge] = 0; bad &= ~edge
    ys, xs = np.nonzero(bad); H, W = bad.shape
    for y, x in zip(ys, xs):
        nb = [a[j, i, :3] for j in range(max(0, y - 1), min(H, y + 2)) for i in range(max(0, x - 1), min(W, x + 2)) if a[j, i, 3] > 0 and not bad[j, i]]
        if nb: a[y, x, :3] = np.median(nb, axis=0)
        else: a[y, x] = 0
    return Image.fromarray(a)


def flat(rgb, mask, n):
    """snap a cut picture to n flat colours (no dither): what makes AI pixel art look soft is its in-between tones"""
    im = Image.fromarray(np.ascontiguousarray(rgb)); P = im.quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA'); P.putalpha(Image.fromarray(np.where(mask, 255, 0).astype(np.uint8))); return P


def outline(im, col=NAVY):
    a = np.asarray(im).copy(); s = a[..., 3] > 0; e = np.zeros_like(s)
    e[1:] |= s[:-1]; e[:-1] |= s[1:]; e[:, 1:] |= s[:, :-1]; e[:, :-1] |= s[:, 1:]
    e &= ~s; a[e] = col; return Image.fromarray(a)


def rle(mask):
    f = (np.asarray(mask) > 0).ravel(); edges = np.flatnonzero(np.diff(f.astype(np.int8))) + 1
    runs = np.diff(np.concatenate([[0], edges, [f.size]])).tolist()
    return runs if not f[0] else [0] + runs


def atlas(ims):
    W = sum(i.width + 1 for _, i in ims); H = max(i.height for _, i in ims)
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = 0; rects = {}
    for k, im in ims: sheet.alpha_composite(im, (x, 0)); rects[k] = [x, 0, im.width, im.height]; x += im.width + 1
    return sheet, rects


# ------------------------------------------------------------------ the people
def own_grid(a, fg, lo, hi):
    """how big is one painted pixel? the size whose grid lines catch the most colour changes (make_joe.py); then where the grid starts"""
    ys, xs = np.nonzero(fg); X0, X1, Y0, Y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; a = a.astype(int)
    ex = (np.abs(np.diff(a[Y0:Y1], axis=1)).sum(-1) > 60).sum(0).astype(float); ey = (np.abs(np.diff(a[:, X0:X1], axis=0)).sum(-1) > 60).sum(1).astype(float)
    def best(e):
        out = []
        for c100 in range(int(lo * 100), int(hi * 100), 5):
            c = c100 / 100; sc = max(e[np.round(np.arange(o, len(e), c)).astype(int).clip(0, len(e) - 1)].mean() for o in np.arange(0, c, .5))
            out.append((sc / max(e.mean(), 1e-6), c))
        return max(out)
    (sx, cx), (sy, cy) = best(ex), best(ey); cell = cx if sx > sy else cy
    off = lambda e: max((e[np.round(np.arange(o, len(e), cell)).astype(int).clip(0, len(e) - 1)].mean(), o) for o in np.arange(0, cell, .5))[1] + 1
    return cell, off(ex) % cell, off(ey) % cell


def read_people(src, names, lo, hi, cols=24, drop=(), legs=0):
    a = np.asarray(Image.open(SRC + src).convert('RGB')); H0, W0 = a.shape[:2]; fg = ~is_bg(a)
    cell, ox, oy = own_grid(a, fg, lo, hi); W, H = int((W0 - ox) // cell), int((H0 - oy) // cell); m = max(1, int(cell * .28))
    small = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        y0, y1 = int(round(oy + y * cell)) + m, int(round(oy + (y + 1) * cell)) - m
        for x in range(W):
            x0, x1 = int(round(ox + x * cell)) + m, int(round(ox + (x + 1) * cell)) - m
            small[y, x, :3] = np.median(a[y0:y1, x0:x1].reshape(-1, 3), axis=0); small[y, x, 3] = 255 if fg[y0:y1, x0:x1].mean() > .5 else 0
    lab, n = nd.label(small[..., 3] > 0); comps = [(sl, i + 1) for i, sl in enumerate(nd.find_objects(lab)) if (lab[sl] == i + 1).sum() > 150]; comps.sort(key=lambda c: c[0][1].start)
    assert len(comps) == len(names), (src, len(comps)); out = {}
    for name, (sl, i) in zip(names, comps):
        f = small[sl].copy(); f[lab[sl] != i] = 0
        q = np.asarray(Image.fromarray(f[..., :3]).quantize(cols, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
        f = np.dstack([q, f[..., 3]]).copy(); dk = (f[..., :3].astype(int).sum(-1) < 150) & (f[..., 3] > 0); f[dk, :3] = CAST_NAVY; f[f[..., 3] == 0] = 0
        if drop: f = np.delete(f, list(drop), axis=0)                             # rows taken out by hand (see people())
        if legs: f = np.insert(f, [f.shape[0] - 2] * legs, f[f.shape[0] - 2], axis=0)   # legs the cast's length: the row above the feet again (make_smith.py does the same)
        dk = (f[..., :3].astype(int).sum(-1) < 150) & (f[..., 3] > 0); el, en = nd.label(dk); eyes = []                                          # the cast's eyes: 2 x 3 navy, the one softer pixel top left
        for k in range(1, en + 1):
            ys, xs = np.nonzero(el == k)
            if len(xs) in (3, 6) and xs.max() - xs.min() == len(xs) // 3 - 1 and ys.max() - ys.min() == 2 and f.shape[0] * .2 < ys.min() < f.shape[0] * .4 and 2 < xs.min() < f.shape[1] - 4:
                if len(xs) == 6: f[ys.min(), xs.min(), :3] = (53, 34, 51)
                eyes.append([int(xs.min()), int(ys.min()), len(xs) // 3, 3])
        out[name] = (Image.fromarray(f), sorted(eyes))
    print(src, 'cell', round(cell, 2), {k: (v[0].size, v[1]) for k, v in out.items()})
    return out


def read_people2(src, names, lo=15, hi=36, cols=16, cut=()):
    """v2 (1 Dec, his note: "the characters look awful. use fisherman joe as a reference"): each picture is FISHERMAN JOE (true size, left) beside the new
    character(s), made by Nano Banana Pro as an edit of that anchor. Every figure is read on ITS OWN grid (the AI keeps Joe's block size for the new ones,
    but not always to the pixel), then finished the way make_joe.py finished Joe: ~16 flat colours, the cast's navy for every dark, the 2 x 3 eyes with
    the one softer pixel top left. A '_' name is skipped (Joe himself)."""
    a = np.asarray(Image.open(ART + 'src2/' + src).convert('RGB')); fg = ~is_bg(a)
    for x in cut: fg[:, x] = False                                               # (where two figures touch: a column cut between them)
    lab, n = nd.label(nd.binary_dilation(fg, iterations=1)); comps = sorted([(sl, i + 1) for i, sl in enumerate(nd.find_objects(lab)) if (lab[sl] == i + 1).sum() > 20000], key=lambda c: c[0][1].start)
    assert len(comps) == len(names), (src, len(comps)); out = {}
    for name, (sl, i) in zip(names, comps):
        if name[0] == '_': continue
        y0, y1, x0, x1 = max(0, sl[0].start - 12), sl[0].stop + 12, max(0, sl[1].start - 12), sl[1].stop + 12
        m = ((lab == i) & fg)[y0:y1, x0:x1]; sub = a[y0:y1, x0:x1].copy(); sub[~m] = (208, 29, 154)
        cell, ox, oy = own_grid(sub, m, lo, hi); H0, W0 = m.shape; W, H = int((W0 - ox) // cell), int((H0 - oy) // cell); g = max(1, int(cell * .28))
        small = np.zeros((H, W, 4), np.uint8)
        for y in range(H):
            ya, yb = int(round(oy + y * cell)) + g, int(round(oy + (y + 1) * cell)) - g
            for x in range(W):
                xa, xb = int(round(ox + x * cell)) + g, int(round(ox + (x + 1) * cell)) - g
                small[y, x, :3] = np.median(sub[ya:yb, xa:xb].reshape(-1, 3), axis=0); small[y, x, 3] = 255 if m[ya:yb, xa:xb].mean() > .5 else 0
        l2, n2 = nd.label(small[..., 3] > 0); keep = l2 == (1 + int(np.argmax(nd.sum(small[..., 3] > 0, l2, range(1, n2 + 1))))); small[~keep] = 0
        ys, xs = np.nonzero(small[..., 3]); f = small[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        q = np.asarray(Image.fromarray(f[..., :3]).quantize(cols, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
        f = np.dstack([q, f[..., 3]]).copy(); dk = (f[..., :3].astype(int).sum(-1) < 150) & (f[..., 3] > 0); f[dk, :3] = CAST_NAVY; f[f[..., 3] == 0] = 0
        el, en = nd.label(dk); eyes = []
        for k in range(1, en + 1):
            ys, xs = np.nonzero(el == k)
            ew = xs.max() - xs.min() + 1                                             # (a 2 x 3 eye may come with its softer top-left pixel already: 5 navy)
            if (len(xs) == 3 * ew or (ew == 2 and len(xs) == 5)) and ew <= 2 and ys.max() - ys.min() == 2 and f.shape[0] * .15 < ys.min() < f.shape[0] * .45:
                if ew == 2: f[ys.min(), xs.min(), :3] = (53, 34, 51); f[ys.min(), xs.min(), 3] = 255
                eyes.append([int(xs.min()), int(ys.min()), int(ew), 3])
        out[name] = (Image.fromarray(f), sorted(eyes))
        print(src, name, 'cell', round(cell, 2), f.shape[1], 'x', f.shape[0], 'colours', len(np.unique(f[f[..., 3] > 0][:, :3], axis=0)), 'eyes', sorted(eyes))
    return out


def is_green(a):
    """v3 key (his note: "stop using magenta for the cut out colour"): the anchors and the AI's pictures are on pure #00FF00, which none of the people wear"""
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (g > 150) & (g > r + 70) & (g > b + 70)


def read_people3(src, names, lo=13, hi=22, cols=20):
    """v3: each figure read on its own grid; the background is the green flooded in from the picture's edges only (so nothing inside a figure is ever
    keyed out); cells that are more than half green are empty, the rest take the median of their middle. Then the cast's finish: a small flat palette,
    the cast's navy for every dark, and the cast's 2 x 3 eyes (the softer pixel top left)."""
    a = np.asarray(Image.open(ART + 'src3/' + src).convert('RGB')); bg = flood_bg(a, is_green); fg = ~bg
    lab, n = nd.label(nd.binary_dilation(fg, iterations=2)); comps = sorted([(sl, i + 1) for i, sl in enumerate(nd.find_objects(lab)) if (lab[sl] == i + 1).sum() > 20000], key=lambda c: c[0][1].start)
    assert len(comps) == len(names), (src, len(comps)); out = {}
    for name, (sl, i) in zip(names, comps):
        y0, y1, x0, x1 = max(0, sl[0].start - 20), sl[0].stop + 20, max(0, sl[1].start - 20), sl[1].stop + 20
        m = ((lab == i) & fg)[y0:y1, x0:x1]; sub = a[y0:y1, x0:x1].copy(); sub[~m] = (0, 255, 0)
        cell, ox, oy = own_grid(sub, m, lo, hi); H0, W0 = m.shape; W, H = int((W0 - ox) // cell), int((H0 - oy) // cell); g = max(1, int(cell * .3))
        small = np.zeros((H, W, 4), np.uint8)
        for y in range(H):
            ya, yb = int(round(oy + y * cell)) + g, int(round(oy + (y + 1) * cell)) - g
            for x in range(W):
                xa, xb = int(round(ox + x * cell)) + g, int(round(ox + (x + 1) * cell)) - g
                blk = sub[ya:yb, xa:xb].reshape(-1, 3); keep = ~is_green(blk[None])[0]
                if m[ya:yb, xa:xb].mean() > .5 and keep.sum(): small[y, x, :3] = np.median(blk[keep], axis=0); small[y, x, 3] = 255
        l2, n2 = nd.label(small[..., 3] > 0); small[l2 != (1 + int(np.argmax(nd.sum(small[..., 3] > 0, l2, range(1, n2 + 1)))))] = 0
        ys, xs = np.nonzero(small[..., 3]); f = small[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        q = np.asarray(Image.fromarray(f[..., :3]).quantize(cols, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
        f = np.dstack([q, f[..., 3]]).copy(); dk = (f[..., :3].astype(int).sum(-1) < 100) & (f[..., 3] > 0); f[dk, :3] = CAST_NAVY; f[f[..., 3] == 0] = 0   # (< 100: only the line; Blight's dark teal coat, ~130, keeps its shading)
        el, en = nd.label(dk); eyes = []
        for k in range(1, en + 1):
            ys, xs = np.nonzero(el == k); ew = xs.max() - xs.min() + 1
            if (len(xs) == 3 * ew or (ew == 2 and len(xs) == 5)) and ew <= 2 and ys.max() - ys.min() == 2 and f.shape[0] * .2 < ys.min() < f.shape[0] * .55:
                if ew == 2: f[ys.min(), xs.min(), :3] = (53, 34, 51); f[ys.min(), xs.min(), 3] = 255
                eyes.append([int(xs.min()), int(ys.min()), int(ew), 3])
        out[name] = (Image.fromarray(f), sorted(eyes))
        print(src, name, 'cell', round(cell, 2), f.shape[1], 'x', f.shape[0], 'colours', len(np.unique(f[f[..., 3] > 0][:, :3], axis=0)), 'eyes', sorted(eyes))
    return out


CAST_REF = ('raincoat', 'beanie', 'fisher', 'farmer')   # the cast members they were made from / are checked against


def people():
    """v3 (1 Dec, his note: "characters are still too tall. redo the survivors and blight. reference our original character styles"). The v2 people were
    ~40 rows (Joe's height); the cast is 31 to 34. Made now as Nano Banana EDITS OF THE CAST ITSELF: an anchor with real cast members at true size
    (12 screen px a game px, on pure green: src3/_anchor3-blight.png = the Raincoat's four views, _anchor3-surv.png = Ponytail, Redcap, Beanie fronts),
    each repainted as the new person on the same grid, so the head, the body, the feet and the height are the cast's own. Blight has four real views
    (the cast's left is drawn, not flipped).
      src3/blight-a.png  Blight (front, right, back, left)     (blight-b: side views' feet broken, hood bulkier)
      src3/surv-c.png    the three survivors, 32 rows each (surv-a: 37-38 rows, hair and bodies grown; surv-b, -d, -e: zoomed in, 45-51 rows)"""
    P = read_people3('blight-a.png', ['blight/front', 'blight/right', 'blight/back', 'blight/left'])
    P.update(read_people3('surv-c.png', ['surv1/front', 'surv2/front', 'surv3/front']))
    P = {k: P[k] for k in ('blight/front', 'blight/right', 'blight/back', 'blight/left', 'surv1/front', 'surv2/front', 'surv3/front')}
    sheet, rects = atlas([(k, v[0]) for k, v in P.items()]); sheet.save(OUT + 'people.png', optimize=True)
    for k, v in P.items(): v[0].save(KEEP + 'p3-' + k.replace('/', '-') + '.png')
    if 'check' in ARGS:                                                             # his rule: side by side with the real cast at game size (1x on top, 6x below)
        cast = lambda n, v='front': Image.open(f'assets/final/{n}/{v}.png').convert('RGBA')
        row = [cast('beanie'), cast('raincoat')] + [P['blight/' + v][0] for v in ('front', 'right', 'back', 'left')] + [cast('raincoat', v) for v in ('right', 'back', 'left')] + \
              [cast('fisher'), P['surv1/front'][0], P['surv2/front'][0], P['surv3/front'][0], cast('farmer'), cast('godfather')]
        W = sum(i.width + 4 for i in row) + 8; c = Image.new('RGBA', (W, 44), (60, 110, 80, 255)); x = 6
        for im in row: c.alpha_composite(im, (x, 40 - im.height)); x += im.width + 4
        big = c.resize((c.width * 6, c.height * 6), Image.NEAREST); out = Image.new('RGBA', (big.width, big.height + 52), (40, 70, 55, 255))
        out.alpha_composite(c, (0, 0)); out.alpha_composite(big, (0, 52)); out.save(ART + '_check-people3.png')
        print('heights', {k: v[0].height for k, v in P.items()}, 'cast', {n: cast(n).height for n in CAST_REF})
    return {'rects': rects, 'eyes': {k: v[1] for k, v in P.items()}}


def people_v2():
    """v2 (1 Dec, his note: "the characters look awful. use fisherman joe as a reference for the look of the characters and use nano banana pro on higgsfield to
    make these characters look better"). Made like Joe: Nano Banana Pro edits of an anchor with JOE AT TRUE SIZE on the left and empty magenta beside him
    (src2/_anchor-surv.png: Joe at 26 screen px a game px), asked for the new ones in exactly his style and size. Read on their own grid (26 px; Joe's own),
    ~16 flat colours, the cast's navy, Joe's eyes. Joe is front-only; Blight turns to face you, so he has front, right and back, and his left is his right
    turned over (as the cast's mostly are). The survivors are front only, like Joe.
      src2/blight-h.png  Blight: front + right from blight-e.png, its back view redone as an edit of it (blight-e's own back was a front with the hood down)
      src2/surv-c.png    the three survivors
      rejects (rejects/v2-*): blight-a, -b, -d, -f (taller than Joe: 49 to 56 rows), blight-c (half Joe's pixel size), blight-noref-* (sent without the anchor),
                       blight-e, -g (back view wrong), surv-a, -b (heads too small: the body longer than Joe's), surv-d (two of them run together)"""
    P = read_people2('blight-h.png', ['_joe', 'blight/front', 'blight/right', 'blight/back'], 20, 32, cols=24, cut=tuple(range(812, 830)))
    im, ey = P['blight/right']; P['blight/left'] = (im.transpose(Image.FLIP_LEFT_RIGHT), [[im.width - e[0] - e[2], e[1], e[2], e[3]] for e in ey])
    P.update(read_people2('surv-c.png', ['_joe', 'surv1/front', 'surv2/front', 'surv3/front'], 20, 32, cols=24))
    im = np.asarray(P['surv2/front'][0]).copy(); ey = [[11, 11, 2, 3], [18, 11, 2, 3]]   # his eyes touch his brows (navy on navy): found by hand, softened like the rest
    for e in ey: im[e[1], e[0], :3] = (53, 34, 51)
    P['surv2/front'] = (Image.fromarray(im), ey)
    P = {k: P[k] for k in ('blight/front', 'blight/right', 'blight/back', 'blight/left', 'surv1/front', 'surv2/front', 'surv3/front')}
    sheet, rects = atlas([(k, v[0]) for k, v in P.items()]); sheet.save(OUT + 'people.png', optimize=True)
    for k, v in P.items(): v[0].save(KEEP + 'p-' + k.replace('/', '-') + '.png')
    if 'check' in ARGS:                                                             # his rule: side by side with Joe and the real cast, at game size (shown at 6x)
        joe = Image.open('assets/fishing/joe.png').convert('RGBA'); cast = [Image.open(f'assets/final/{n}/front.png').convert('RGBA') for n in ('raincoat', 'fisher', 'beanie')]
        row = [joe, cast[0]] + [P[k][0] for k in ('blight/front', 'blight/right', 'blight/back', 'blight/left')] + [joe, cast[1]] + [P[k][0] for k in ('surv1/front', 'surv2/front', 'surv3/front')] + [cast[2]]
        c = Image.new('RGBA', (sum(i.width + 5 for i in row) + 8, 50), (60, 110, 80, 255)); x = 6
        for im in row: c.alpha_composite(im, (x, 46 - im.height)); x += im.width + 5
        c.resize((c.width * 6, c.height * 6), Image.NEAREST).save(ART + '_check-people2.png')
    return {'rects': rects, 'eyes': {k: v[1] for k, v in P.items()}}


def people_v1():
    # THE SIZE (his rule, 1 Dec: "all human looking characters in the chibi style of our mafia characters"; side by side the first cut was wrong both ways):
    #   Blight came out 23 x 41, the cast is 32 to 34 tall (asking the AI again for 33 gave the same 41): seven rows are taken out here, by hand, where a
    #   row only repeats its neighbour: two of the hood (6, 17), three of the coat (26, 28, 32), two of the legs (37, 38) -> 23 x 34, the Raincoat's size.
    #   The survivors came out 18 x 29: their legs were one row long; two more rows of leg, the way the Blacksmith's were finished -> 18 x 31.
    P = read_people('blight-b.png', ['blight/front', 'blight/right', 'blight/back', 'blight/left'], 12, 40, drop=(6, 17, 26, 28, 32, 37, 38))
    P.update(read_people('surv-a.png', ['surv1/front', 'surv2/front', 'surv3/front'], 34, 60, legs=2))
    sheet, rects = atlas([(k, v[0]) for k, v in P.items()]); sheet.save(OUT + 'people.png', optimize=True)
    for k, v in P.items(): v[0].save(KEEP + 'p-' + k.replace('/', '-') + '.png')
    if 'check' in ARGS:                                                             # his rule: side by side with the real cast, at game size (shown at 6x)
        cast = [Image.open(f'assets/final/{n}/front.png').convert('RGBA') for n in ('raincoat', 'fisher', 'farmer', 'detective', 'mafia', 'beanie')]
        row = cast[:3] + [P[k][0] for k in ('blight/front', 'blight/right', 'blight/back', 'blight/left')] + cast[3:] + [P[k][0] for k in ('surv1/front', 'surv2/front', 'surv3/front')]
        c = Image.new('RGBA', (len(row) * 32 + 8, 52), (60, 110, 80, 255))
        for i, im in enumerate(row): c.alpha_composite(im, (8 + i * 32 + (26 - im.width) // 2, 46 - im.height))
        c.resize((c.width * 6, c.height * 6), Image.NEAREST).save(ART + '_check-people.png')
    return {'rects': rects, 'eyes': {k: v[1] for k, v in P.items()}}


# ------------------------------------------------------------------ the islands
CELL = 8
# (1 Dec, his note: "make the riddle allude to it being up north") the cove moved from WEST of the big ship (400, 1330) to NORTH of her (the ship's middle is
# ~1050, 1300): 880 px north, a little east, clear of Amethyst Cay (its right edge is x 658: 430 px of sea between) and Coconut Cay (from x 2127)
# (2 Dec, bigger sea: 5200 x 4000) every place on the map moved out: new centre = old centre x 1.5 + 200 (sea.js SEA_W)
ISLES = {'cove': {'name': 'Dead Calm Cove', 'src': 'cove-a.png', 'at': [2195, 830], 'sheet': 'coveprops-a.png'},
         'amethyst': {'name': 'Amethyst Cay', 'src': 'amethyst-b.png', 'at': [905, 905], 'sheet': 'amprops-a.png'}}


def small_from(path, cell=CELL):
    a = np.asarray(Image.open(path).convert('RGB')); H, W = a.shape[0] // cell, a.shape[1] // cell; m = 2
    b = a[:H * cell, :W * cell].reshape(H, cell, W, cell, 3)[:, m:cell - m, :, m:cell - m]
    return np.median(b.transpose(0, 2, 1, 3, 4).reshape(H, W, -1, 3), axis=2).astype(np.uint8)


def flood_bg(a, key=is_bg):
    lab, n = nd.label(key(a)); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
    return np.isin(lab, list(edge))


COVE_PAD = 14                                                              # rows of shallows added above and below the cove's picture (see cove_pad)


def cove_pad(rgb, bg, wet, white, shallow, ext=12):
    """(2 Dec, QA: "make sure theres no harsh cut outs anywhere") the AI ran the cove's beach into his strip, so its picture stopped in a ruler-straight
    line along the top (a pale foam line on it, Blight's ship moored right against it), and the bay's mouth ran off the bottom edge flat too. The shallows
    are carried on past both edges and rounded off (a shallow curve, ext rows deep) into the rest of the outline, so open water meets shallows
    everywhere and nothing ends on a line. The new water is the shallows' own teal; the stray foam on the old edge goes."""
    P = COVE_PAD; h, w = bg.shape
    R = np.zeros((h + 2 * P, w, 3), np.uint8); R[P:P + h] = rgb; B = np.ones((h + 2 * P, w), bool); B[P:P + h] = bg
    Wt = np.zeros_like(B); Wt[P:P + h] = wet; Wh = np.zeros_like(B); Wh[P:P + h] = white
    for top in (True, False):
        e0 = P if top else P + h - 1; xs = np.nonzero(~B[e0])[0]
        if not len(xs): continue
        a, b = xs.min(), xs.max(); cx = (a + b) / 2; dx0 = (b - a) / 2 + (20 if top else 4); kk = ext / dx0 ** 2
        # a shallow parabola, ext rows out at the middle. The top: back to the old edge 20 px past it, then on under the old outline, crossing it at about
        # its own slope. The bottom (the bay's mouth, between the two arms): it stops where it meets the old edge, the arms curve away above it
        for x in range(w):
            if not top and abs(x - cx) > dx0: continue
            col = np.nonzero(~B[:, x])[0]
            if not len(col): continue
            edge = col.min() if top else col.max(); want = ext - kk * (x - cx) ** 2
            reach = int(round(e0 - want)) if top else int(round(e0 + want))
            if (reach >= edge) if top else (reach <= edge): continue
            inner = [edge + d if top else edge - d for d in range(0, 4)]
            for y in inner[:2]:                                                # the old edge's pale foam becomes teal
                if Wh[y, x]: R[y, x] = shallow; Wh[y, x] = False; Wt[y, x] = True
            for y in (range(reach, edge) if top else range(edge + 1, reach + 1)): R[y, x] = shallow; B[y, x] = False; Wt[y, x] = True
    return R, B, Wt, Wh


def isle_ground(k):
    I = ISLES[k]; sm = small_from(SRC + I['src'])[116:]                       # under his strip
    bg = flood_bg(sm, is_bg if k == 'cove' else is_bg_tight); ys, xs = np.nonzero(~bg); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    sm, bg = sm[y0:y1, x0:x1], bg[y0:y1, x0:x1]
    rgb = np.asarray(Image.fromarray(sm).quantize(200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')).copy()
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    if k == 'cove':
        wet = (g > r + 30) & (b > r + 20) & (g > 140); white = (r > 215) & (g > 225) & (b > 215)
        # the square bite the AI left in the mouth of the bay: any magenta with shallows on both sides of it in its row is shallows too
        shallow = np.median(rgb[wet], axis=0).astype(np.uint8)
        for y in range(bg.shape[0]):
            xs_ = np.nonzero(~bg[y])[0]
            if len(xs_): hole = bg[y].copy(); hole[:xs_.min()] = False; hole[xs_.max():] = False; rgb[y, hole] = shallow; bg[y, hole] = False; wet[y, hole] = True
    else:
        wet = (b > r + 25) & (g > r + 20) & (b > 70); white = (r > 190) & (g > 200) & (b > 200)   # dark teal shallows and their foam line
    if k == 'cove':
        lost = (g > r + 20) & ~bg; lost[:268] = False; lost[:, :185] = False; lost[:, 345:] = False; rgb[lost] = shallow; wet |= lost; white &= ~lost   # what is left of the bite's foam line
        for y in range(12):                                                    # the picture cut the shallows off flat along the top: its two corners are taken off
            cut = (12 - y) * 3; xs_ = np.nonzero(~bg[y])[0]
            if len(xs_): bg[y, :xs_.min() + cut] = True; bg[y, xs_.max() - cut + 1:] = True
        stray = (white | (wet & (rgb[..., 0].astype(int) > int(shallow[0]) + 25))) & ~nd.binary_dilation(~bg & ~wet & ~white, iterations=3); rgb[stray] = shallow; wet |= stray; white &= ~stray   # (QA) foam left floating in the bay, off any shore (the old bite's edge)
        rgb, bg, wet, white = cove_pad(rgb, bg, wet, white, shallow)
    else:
        o = sm.astype(int); hot = (o[..., 0] > 190) & (o[..., 0] > o[..., 1] + 70) & (o[..., 1] > o[..., 2] + 25) & ~bg; rgb[hot] = (255, 122, 32)   # the lava cracks: the palette had greyed them
    dry = ~bg & ~wet & ~white
    lab, n = nd.label(dry); sizes = nd.sum(dry, lab, range(1, n + 1)); big = 1 + int(np.argmax(sizes))
    land = nd.binary_fill_holes(lab == big); solid = land.copy()
    for i, s in enumerate(sizes, 1):
        if i != big and s >= 14: solid |= lab == i
    walk = nd.binary_erosion(land, iterations=3)
    img = np.asarray(defringe(Image.fromarray(np.dstack([rgb, np.where(bg, 0, 255).astype(np.uint8)])), purple=k == 'amethyst'))
    print(k, 'ground', img.shape[1], 'x', img.shape[0], 'land', int(land.sum()))
    return img, walk, solid, (COVE_PAD if k == 'cove' else 0)


# the sheets, left to right (a '_' name is his own art on the anchor: only there for the scale). amprops has two rows.
SHEETS = {'coveprops-a.png': [(9999, ['_pine', '_pine2', '_bush', '_man', 'wreck', 'lamp', 'shack', 'driftwood', 'barrel', 'net', 'grass'])],
          'amprops-a.png': [(2500, ['volcano', 'crystal', 'tent', 'boulder', 'sign', 'crates']), (9999, ['_pine', '_pine2', '_bush', '_man', 'crystal2', 'firepit', 'crates2'])]}


def isle_props(sheet):
    a = np.asarray(Image.open(SRC + sheet).convert('RGB')); cell = a.shape[1] / 512; sm = mpj.sample(a, cell)
    tight = sheet.startswith('am'); bg = (is_bg_tight if tight else is_bg)(sm); lab, n = nd.label(nd.binary_dilation(~bg, iterations=2)); out = {}
    comps = [(sl, i + 1) for i, sl in enumerate(nd.find_objects(lab)) if (lab[sl] == i + 1).sum() > 120]; y0 = 0
    for ymax, names in SHEETS[sheet]:
        ym = ymax / cell; row = sorted([c for c in comps if y0 <= c[0][0].stop < ym], key=lambda c: c[0][1].start); y0 = ym
        assert len(row) == len(names), (sheet, names, len(row), [c[0] for c in row])
        for name, (sl, i) in zip(names, row):
            if name[0] == '_': continue
            m = (lab[sl] == i) & ~bg[sl]; rgb = sm[sl]; q = rgb.astype(int)
            if not tight: m &= ~((q[..., 0] > q[..., 1] + 60) & (q[..., 2] > q[..., 1] + 60) & (q[..., 0] > 150))        # the magenta ground shadow the AI put under things
            else: m &= ~((q[..., 0] > q[..., 1] + 90) & (q[..., 2] > q[..., 1] + 90) & (np.abs(q[..., 0] - q[..., 2]) < 40))
            l2, n2 = nd.label(m); m = l2 == (1 + int(np.argmax(nd.sum(m, l2, range(1, n2 + 1))))) if name not in ('driftwood', 'crates', 'crates2', 'firepit') else m
            P = defringe(flat(rgb, m, 40), purple=name.startswith('crystal')); P = P.crop(P.getbbox()); P.save(KEEP + 'p-' + name + '.png'); out[name] = P; print('prop', name, P.size)
    return out


# where things stand (x, y = the FOOT of a prop in the island's own pixels; found by eye on the check picture)
# land: 'big' = only Captain Blight's ship ties up there (a = the way she points, radians); the others are for your own boat
LAYOUT = {
    'cove': {'props': [('shack', 322, 84), ('lamp', 284, 88), ('barrel', 360, 92), ('wreck', 92, 158), ('driftwood', 150, 100), ('net', 392, 132), ('grass', 58, 215), ('grass', 425, 240, 1), ('grass', 438, 160), ('driftwood', 410, 300, 1)],
             'land': [{'boat': [282, 150], 'foot': [246, 150, 'right']},
                      {'boat': [246, -30], 'foot': [246, 22, 'back'], 'big': 1, 'a': 0}],                 # Blight's ship lies along the north shore, bow to the east, her side to the beach
             'spots': {'blight': [262, 96]}},
    'amethyst': {'props': [('volcano', 190, 84), ('crystal', 62, 158), ('crystal', 322, 176, 1), ('crystal2', 116, 270), ('crystal2', 296, 118), ('crystal2', 96, 96, 1), ('tent', 84, 212), ('firepit', 132, 232), ('crates2', 52, 250),
                           ('crates', 150, 196), ('sign', 236, 276), ('boulder', 300, 240), ('boulder', 36, 186, 1)],
                 'land': [{'boat': [196, 414], 'foot': [192, 368, 'front'], 'big': 1, 'a': 0}],          # only her: the jetty is too broken for your little boat. (v2: she is 154 long now: she lies across the jetty's end, south of it)
                 'spots': {'trap': [190, 128], 'rocks': [196, 168], 'after': [190, 122], 'hide': [[74, 204], [92, 205], [60, 206]], 'camp': [[112, 226], [134, 246], [156, 228]]}},
}
NOCHECK = ('hide',)
WIDE_FOOT = {'wreck': (28, 8), 'shack': (27, 14), 'volcano': (74, 30), 'tent': (30, 8), 'boulder': (15, 7), 'crystal': (17, 7), 'crystal2': (9, 4), 'barrel': (18, 6), 'net': (20, 3), 'crates': (15, 5), 'crates2': (26, 6), 'sign': (4, 3), 'lamp': (3, 3),
             'firepit': (0, 0), 'driftwood': (0, 0), 'grass': (0, 0)}


def isles():
    meta = {}; allp = {}
    for k, I in ISLES.items():
        for name, P in isle_props(I['sheet']).items(): allp[name] = P
    sheet, rects = atlas(sorted(allp.items())); sheet.save(OUT + 'props.png', optimize=True)
    for k, I in ISLES.items():
        img, walk, solid, oy = isle_ground(k); h, w = img.shape[:2]; pl = []
        L = json.loads(json.dumps(LAYOUT[k]))                                   # (QA) the picture grew oy rows on top: every place on it moves down with it
        if oy:
            L['props'] = [(n_, x_, y_ + oy, *f_) for n_, x_, y_, *f_ in L['props']]
            for q in L['land']:
                for kk in ('boat', 'foot'):
                    if kk in q: q[kk][1] += oy
            for n_, v in L['spots'].items():
                for p_ in ([v] if isinstance(v[0], int) else v): p_[1] += oy
            L['open'] = [[x0_, y0_ + oy, x1_, y1_ + oy] for x0_, y0_, x1_, y1_ in L.get('open', [])]
        Image.fromarray(img).save(OUT + k + '.png', optimize=True)
        for name, fx, fy, *flip in L['props']:
            P = allp[name]; hw, rows = WIDE_FOOT.get(name, (max(3, min(10, round(P.width * .14))), 4))
            if rows: walk[max(0, fy - rows):fy + 2, max(0, fx - hw):fx + hw + 1] = False
            pl.append({'k': name, 'x': fx - P.width // 2, 'y': fy - P.height + 1, 'base': fy, 'flip': bool(flip and flip[0])})
        for free in L.get('open', []): x0_, y0_, x1_, y1_ = free; walk[y0_:y1_, x0_:x1_] = nd.binary_erosion(solid, iterations=3)[y0_:y1_, x0_:x1_]   # a way kept clear through a big prop's foot (the cave mouth)
        for q in L['land'] + [{'foot': p_} for n_, v in L['spots'].items() if n_ not in NOCHECK for p_ in ([v] if isinstance(v[0], int) else v)]:
            fx, fy = q['foot'][:2]
            if not walk[fy, fx]: print('  !! not floor:', k, q)
            if 'boat' in q and 0 <= q['boat'][1] < h and solid[q['boat'][1], q['boat'][0]]: print('  !! boat on land:', k, q)
        Image.fromarray(walk.astype(np.uint8) * 255).save(KEEP + k + '-walk.png')
        meta[k] = {'name': I['name'], 'x': I['at'][0] - w // 2, 'y': I['at'][1] - (h - 2 * oy) // 2 - oy, 'w': w, 'h': h, 'props': pl, 'land': L['land'], 'spots': L['spots'], 'walk': rle(walk), 'solid': rle(solid)}   # (y: the old picture stays where it was)
        if 'check' in ARGS:
            c = Image.new('RGBA', (w + 40, h + 160), (18, 46, 118, 255)); c.alpha_composite(Image.fromarray(img), (20, 140))
            wm = Image.new('RGBA', (w, h), (255, 60, 60, 70)); wm.putalpha(Image.fromarray((~walk & solid).astype(np.uint8) * 60)); c.alpha_composite(wm, (20, 140))
            for q in sorted(pl, key=lambda q: q['base']):
                P = allp[q['k']]; P = P.transpose(Image.FLIP_LEFT_RIGHT) if q['flip'] else P; c.alpha_composite(P, (20 + q['x'], 140 + q['y']))
            ch = Image.open('assets/final/beanie/front.png').convert('RGBA')
            for q in L['land']: c.alpha_composite(ch, (20 + q['foot'][0] - 11, 140 + q['foot'][1] - 30))
            from PIL import ImageDraw
            d = ImageDraw.Draw(c)
            for gx in range(0, w, 50): d.line([(20 + gx, 132), (20 + gx, 139)], fill=(255, 255, 0, 255)); d.text((20 + gx + 1, 120), str(gx), fill=(255, 255, 0, 255))
            for gy in range(0, h, 50): d.line([(12, 140 + gy), (19, 140 + gy)], fill=(255, 255, 0, 255)); d.text((0, 140 + gy - 10), str(gy), fill=(255, 255, 0, 255))
            for q in L['land']:
                if 'boat' in q: d.rectangle([20 + q['boat'][0] - 2, 140 + q['boat'][1] - 2, 20 + q['boat'][0] + 2, 140 + q['boat'][1] + 2], fill=(255, 0, 0, 255))
            for n_, v in L['spots'].items():
                for p in (v if not isinstance(v[0], int) else [v]): d.rectangle([20 + p[0] - 1, 140 + p[1] - 1, 20 + p[0] + 1, 140 + p[1] + 1], fill=(0, 255, 255, 255))
            c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(ART + f'_check-{k}.png')
    return meta, rects


# ------------------------------------------------------------------ Captain Blight's ship (a sprite stack; nose DOWN (+y) in every slice, like your boat)
# v2 (1 Dec, his note: "for the pirate ship, i want the ship to be a lot bigger and grand, i want the character to be at the wheel of the ship steering"):
# a GRAND ship now: 154 long (172 with the bowsprit), 64 across, a raised stern castle with the wheel on it, two masts with two patched square sails each,
# shrouds and stays, a crow's nest, a bowsprit, gun ports with cannons, two lanterns at the stern, a plain red flag. (v1, 83 px slices, rejects/ship-v1.png)
# ROWS: 0 = all of her but the rig and the wheel | 1 = her bulwarks (drawn over the feet of whoever sails her) | 2 = masts, sails, rigging, flag
#       3 = THE WHEEL alone (sea.js draws it in front of the one steering, or behind them, by which way she points)
# v4 (2 Dec, his note: "i love the look of the pirate ship we have let's just make it a lot bigger so it feels grand and gives enough space to walk around
# on it"): the same ship, modelled again 1.6 times the size (SHIP_K): every length, width and height x 1.6, MORE voxels at the same pixel size (never an
# upscaled picture). What is one voxel stays one voxel (ropes, seams, trims, the grating), and what repeats keeps its spacing (deck seams every 7, the stern
# windows every 6), so she has the same detail density: just more of her. 246 long (275 with the bowsprit), 102 across, masts 141 high.
# THE STRIP is wrapped: 288 px slices x 144 would be 41k px wide (phones: under 16k), so each row's slices run in bands of WRAP_COLS (pirate.js stkWrap reads it).
SHIP_K = 1.6
SHIP_S = 288                                               # the slice size
SC = SHIP_S // 2                                           # her middle
K_ = lambda v: int(round(v * SHIP_K))
AL = lambda y_old: SC + K_(y_old - 88)                     # a place along her in the old model (y, middle 88) -> along her now
Y0, Y1 = AL(8), AL(162)                                    # stern, stem
QD_Y, QD_Z, MD_Z, FC_Y, FC_Z = AL(44), K_(24), K_(14), AL(136), K_(19)   # the stern castle (up to QD_Y, deck QD_Z) | the main deck | the forecastle (from FC_Y)
RAIL = K_(3)                                               # how high her bulwarks stand over each deck
HOLES_Y, HOLE_Z = (AL(43), AL(73), AL(103), AL(133)), K_(5)   # where along her the four patches are | how high up her side
WHEEL_Y, WHEEL_Z, STAND_Y = AL(34), QD_Z + K_(9), AL(27)   # the wheel (its aft face, its hub) | where the one steering stands
MASTS = ((AL(80), K_(88)), (AL(120), K_(80)))              # (along her, top) for the main and the fore
STAIRS = (K_(18), K_(25))                                  # how far out from her middle the stairs up to the castle run (both sides)
BARRELS = ((-K_(24), AL(52)), (-K_(24), AL(57) + 1), (K_(22), AL(54)))
CRATE = (K_(18), K_(24), AL(104), AL(110))                 # x0, x1 (out from her middle), y0, y1
ROPE = (-K_(23), -K_(18), AL(118), AL(123))
LANTERN_X, LANTERN_Y = K_(22), AL(10)
WRAP_COLS = 55


def _hw0(y):                                               # her old half width (a fraction: rounded once, at the new size)
    if y < 8 or y > 162: return -1
    if y <= 30: return 27 + 5 * ((y - 8) / 22) ** .6
    if y <= 100: return 32
    return 32 * (1 - ((y - 100) / 63) ** 1.8)


def ship_hw(y):                                            # half her width along her length: a broad flat transom, full amidships, a long curved bow
    if y < Y0 or y > Y1: return -1
    return int(round(_hw0(88 + (y - SC) / SHIP_K) * SHIP_K))


def deck_z(y): return QD_Z if y <= QD_Y else FC_Z if y >= FC_Y else MD_Z


def line3(m, a, b, col, thick=1):
    n = int(max(abs(b[i] - a[i]) for i in range(3))) + 1
    for k in range(n + 1):
        t = k / n; x, y, z = (round(a[i] + (b[i] - a[i]) * t) for i in range(3))
        for dx in range(thick): m.put(x + dx, y, z, col)


BRACE = math.radians(28)                                   # the yards are braced round (as a ship's are, sailing): so her sails show from the side too, not only edge on


def bput(m, u, b, my, z, col):                             # a point of a sail: u across her, b forward of the mast, turned by BRACE round the mast
    c, s_ = math.cos(BRACE), math.sin(BRACE); m.put(SC + round(u * c - b * s_), round(my + u * s_ + b * c), z, col)


def ship_model(part):
    """part: 'hull' | 'rim' | 'rig' | 'wheel' (see ROWS above)"""
    mp.S = SHIP_S; mp.C = C = SC; m = Model()
    WOOD = hexc('#38200f', '#5c331c', '#86502a'); DARK = hexc('#23140e', '#3e2418', '#5a341f'); DECK = hexc('#8a5a2e', '#b98a4a', '#d9a868'); RIM = hexc('#5a3220', '#8a5230', '#c08048')
    GOLD = hexc('#8a5a14', '#d9a03a', '#ffe08a'); RED = hexc('#5a1a1e', '#8e2c2c', '#c24a3e'); NEW = hexc('#c9964a', '#e8c078', '#fff0b8'); MET = hexc('#1c1a2e', '#3a3a52', '#6a6a86')
    SAIL = hexc('#b8ad94', '#ddd3b8', '#f4eedc'); PATCH = hexc('#8a7d66', '#a89a7e', '#c4b89c'); PATCH2 = hexc('#6a7f8a', '#8fa3ad', '#b8c8d0'); ROPEC = hexc('#3a2a1e', '#5a4330', '#7a5c40')
    GLOW = hexc('#c87a1a', '#ffc24a', '#fff3b0'); FLAG = hexc('#7a1f1f', '#c0392b', '#e8624a'); GLASS = hexc('#1a3a5a', '#3a7ab0', '#8ad0ff')
    if part in ('hull', 'rim'):
        for y in range(Y0, Y1 + 1):
            w = ship_hw(y); dz = deck_z(y); top = dz + RAIL
            for x in range(C - w, C + w + 1):
                ax = abs(x - C); edge = ax >= w - 1 or ship_hw(y + 1) < ax + 1 or ship_hw(y - 1) < ax + 1 or y == Y0
                for z in range(0, top + 1):
                    zo = z / SHIP_K; wz = w - K_(4 if zo < 1 else 2 if zo < 2 else 1 if zo < 3 else 0)
                    if ax > wz: continue
                    side = edge or ax >= wz - 1
                    if not (side or z <= dz): continue
                    if part == 'rim' and not (side and z > dz): continue
                    col = (GOLD if dz == QD_Z else RIM) if (side and z == top) else RED if (side and dz - K_(3) <= z <= dz - K_(2) + 1 and dz == MD_Z) else WOOD if side and z > K_(2) else DARK if side else DECK if z == dz else DARK
                    m.put(x, y, z, col)
    if part == 'hull':
        # the castle's front wall and the forecastle's back wall (the hull's only: see v3)
        for x in range(C - ship_hw(QD_Y) + 1, C + ship_hw(QD_Y)):
            for z in range(MD_Z, QD_Z + 1): m.put(x, QD_Y, z, WOOD)
        for x in range(C - ship_hw(FC_Y) + 1, C + ship_hw(FC_Y)):
            for z in range(MD_Z, FC_Z + 1): m.put(x, FC_Y, z, WOOD)
        for hy in HOLES_Y:                                                   # THE FOUR PATCHES, both sides: new pale boards nailed over (pirate.js draws a hole over one while it is open)
            for sx in (-1, 1):
                for y in range(hy - K_(3), hy + K_(3) + 1):
                    for z in range(HOLE_Z - K_(2), HOLE_Z + K_(2) + 1):
                        for d in (0, 1): m.put(C + sx * (ship_hw(y) - d), y, z, NEW)
        for gy in (AL(60), AL(92), AL(112), AL(128)):                        # GUN PORTS with their cannons, both sides
            for sx in (-1, 1):
                w = ship_hw(gy); pz = K_(10)
                for y in range(gy - K_(2), gy + K_(2) + 1):
                    for z in range(pz - K_(1), pz + K_(1) + 1): m.put(C + sx * w, y, z, DARK); m.put(C + sx * (w - 1), y, z, DARK)
                for d in range(0, K_(3)):
                    for y in range(gy - 1, gy + 2):
                        for z in (pz - 1, pz, pz + 1) if d < K_(2) else (pz,): m.put(C + sx * (w + d), y, z, MET)
                m.put(C + sx * w, gy, pz + 2, MET)
        for y in range(AL(50), AL(134), 7):                                  # deck seams (every 7, as before: more of them)
            w = ship_hw(y) - 2
            for x in range(C - w, C + w + 1): m.put(x, y, MD_Z, WOOD)
        for y in range(AL(12), QD_Y, 7):
            w = ship_hw(y) - 2
            for x in range(C - w, C + w + 1): m.put(x, y, QD_Z, WOOD)
        rise = QD_Z - MD_Z                                                   # the stairs up to the castle, both sides: one voxel a step
        for sx in (-1, 1):
            for k in range(rise):
                for x in range(C + sx * STAIRS[0], C + sx * (STAIRS[1] + 1), sx):
                    m.put(x, QD_Y + rise - 1 - k, MD_Z + 1 + k, RIM)
                    for z in range(MD_Z + 1, MD_Z + 1 + k): m.put(x, QD_Y + rise - 1 - k, z, WOOD if abs(x - C) in STAIRS else DARK)
        m.box(C - K_(3), C + K_(3), QD_Y, QD_Y, MD_Z + 1, MD_Z + K_(6), DARK)   # the cabin door under the castle
        m.box(C - 1, C + 1, QD_Y, QD_Y, MD_Z + K_(4), MD_Z + K_(4), GOLD)
        hx, h0, h1 = K_(7), AL(94), AL(102)                                  # the hatch (a grating: every other one lighter)
        m.box(C - hx, C + hx, h0, h1, MD_Z + 1, MD_Z + 1, DARK)
        for x in range(C - hx + 1, C + hx, 2):
            for y in range(h0 + 1, h1, 2): m.put(x, y, MD_Z + 1, RIM)
        br = K_(2)
        for bx, by in BARRELS:                                               # barrels
            m.box(C + bx - br, C + bx + br, by - br, by + br, MD_Z + 1, MD_Z + K_(6), RIM, rnd=True); m.box(C + bx - br, C + bx + br, by - br, by + br, MD_Z + K_(3), MD_Z + K_(3), DARK, rnd=True)
        m.box(C + CRATE[0], C + CRATE[1], CRATE[2], CRATE[3], MD_Z + 1, MD_Z + K_(4), WOOD)   # a crate
        m.box(C + ROPE[0], C + ROPE[1], ROPE[2], ROPE[3], MD_Z + 1, MD_Z + K_(2), ROPEC, rnd=True)   # a coil of rope
        for y in range(Y0, Y0 + K_(2)):                                      # THE STERN: windows across the transom, gold trim
            for x in range(C - ship_hw(y) + 2, C + ship_hw(y) - 1):
                m.put(x, y, MD_Z + 1, GOLD)
                if (x - C) % 6 in (1, 2, 3) and abs(x - C) < K_(22):
                    for z in range(MD_Z + K_(3), MD_Z + K_(5) + 1): m.put(x, y, z, GLASS)
        for sx in (-1, 1):                                                   # TWO LANTERNS on posts at the stern corners
            lx_ = C + sx * LANTERN_X; ly = LANTERN_Y; m.box(lx_, lx_, ly, ly, QD_Z + 1, QD_Z + K_(7), DARK)
            m.box(lx_ - 1, lx_ + 1, ly - 1, ly + 1, QD_Z + K_(7) + 1, QD_Z + K_(10), GLOW); m.box(lx_ - 1, lx_ + 1, ly - 1, ly + 1, QD_Z + K_(10) + 1, QD_Z + K_(10) + 1, MET)
        m.box(C - K_(2), C + K_(2), Y0 - K_(3), Y0 - 1, 1, MD_Z, DARK)        # the rudder
        m.box(C - 1, C + 1, WHEEL_Y + 1, WHEEL_Y + K_(2), QD_Z + 1, QD_Z + K_(5), DARK)   # the wheel's pedestal (the wheel itself is row 3)
        for my, top in MASTS: m.box(C - K_(2), C + K_(2), my - K_(2), my + K_(2), MD_Z + 1, MD_Z + K_(2), DARK)   # the feet of the masts
        m.box(C - K_(3), C + K_(3), Y1 - K_(6), Y1 - K_(2), FC_Z + 1, FC_Z + K_(2), RIM)   # the bow cap
        line3(m, (C - 2, Y1 - K_(4), FC_Z + K_(2)), (C - 2, AL(173), FC_Z + K_(8)), WOOD, K_(3))   # THE BOWSPRIT
    if part == 'rig':
        for i, (my, top) in enumerate(MASTS):
            mr = K_(1)
            m.box(C - mr, C + mr, my - mr, my + mr, MD_Z + K_(3), top, DARK)  # THE MASTS
            m.box(C - mr, C + mr, my - mr, my + mr, top + 1, top + 1, GOLD)   # a gold truck on top
            big = i == 0
            for (z0, z1, hw0, hw1) in (((30, 54, 30, 27), (58, 76, 24, 19)) if big else ((28, 48, 27, 24), (52, 70, 21, 17))):   # course and topsail (old sizes, made 1.6x here)
                oz0, oz1 = z0, z1; z0, z1, hw0, hw1 = K_(z0), K_(z1), hw0 * SHIP_K, hw1 * SHIP_K
                for z in range(z0, z1 + 1):
                    k = (z - z0) / (z1 - z0); hw = round(hw0 + (hw1 - hw0) * k); belly = 0 if z in (z0, z1) else 1 if k < .2 or k > .8 else 2 if k < .35 or k > .65 else 3
                    for u2 in range(-2 * hw, 2 * hw + 1):                  # (in half steps: turned, a sail must not open gaps)
                        u = u2 / 2; x = C + round(u)
                        bl = belly if abs(u) < hw - K_(3) else max(0, belly - 2)
                        col = DARK if z in (z0, z1) else SAIL
                        if z not in (z0, z1):                                # THE PATCHES (each sail its own, where they were)
                            uu, v = round(u / SHIP_K), (z - z0) / SHIP_K
                            if big and oz0 == 30 and (-22 <= uu <= -13 and 6 <= v <= 13 or 9 <= uu <= 17 and 16 <= v <= 21): col = PATCH if uu < 0 else PATCH2
                            if big and oz0 == 58 and 6 <= uu <= 13 and 4 <= v <= 9: col = PATCH
                            if not big and oz0 == 28 and -18 <= uu <= -10 and 12 <= v <= 18: col = PATCH2
                            if not big and oz0 == 52 and -9 <= uu <= -3 and 3 <= v <= 8: col = PATCH
                        for t in (0, .5, 1, 1.5): bput(m, u, K_(2) + round(bl * SHIP_K) + t, my, z, col)
                for u2 in range(-2 * (round(hw0) + K_(2)), 2 * (round(hw0) + K_(2)) + 1): bput(m, u2 / 2, K_(1), my, z0, DARK)   # the yards stick out past the sail
            for sx in (-1, 1):                                                # THE SHROUDS: from high on the mast, aft, down to her rails, both sides
                ry = my - K_(20)
                line3(m, (C + sx, my - 1, top - K_(12)), (C + sx * (ship_hw(ry) - 1), ry, deck_z(ry) + RAIL), ROPEC)
        mt, ft = MASTS[0][1], MASTS[1][1]
        m.box(C - K_(4), C + K_(4), MASTS[0][0] - K_(4), MASTS[0][0] + K_(4), K_(79), K_(80), RIM, rnd=True)   # the crow's nest
        line3(m, (C, MASTS[0][0], mt - K_(2)), (C, MASTS[1][0], ft - K_(2)), ROPEC)                             # the stays
        line3(m, (C, MASTS[1][0], ft - K_(2)), (C, AL(172), FC_Z + K_(8)), ROPEC)
        line3(m, (C, MASTS[0][0], mt - K_(2)), (C, AL(14), QD_Z + RAIL), ROPEC)
        for z in range(mt - K_(5), mt + 1):                                   # A PLAIN RED FLAG (no skull), flying aft from the main truck
            for y in range(MASTS[0][0] - K_(12), MASTS[0][0] - 1):
                if not (y < MASTS[0][0] - K_(9) and z in (mt - K_(5), mt)): m.put(C, y, z, FLAG)
    if part == 'wheel':                                                       # THE WHEEL: a ring of eight handles, upright, facing aft
        R0, R1, RH, RS = 3.6 * SHIP_K, 4.8 * SHIP_K, 1.5 * SHIP_K, 6.2 * SHIP_K
        for z in range(WHEEL_Z - K_(5), WHEEL_Z + K_(6)):
            for x in range(C - K_(5), C + K_(6)):
                r = ((x - C) ** 2 + (z - WHEEL_Z) ** 2) ** .5
                if R0 <= r <= R1: m.put(x, WHEEL_Y, z, RIM); m.put(x, WHEEL_Y - 1, z, RIM)
                elif r < RH: m.put(x, WHEEL_Y, z, GOLD); m.put(x, WHEEL_Y - 1, z, GOLD); m.put(x, WHEEL_Y + 1, z, DARK)
                elif (x == C or z == WHEEL_Z or abs(abs(x - C) - abs(z - WHEEL_Z)) < .5) and r < RS: m.put(x, WHEEL_Y, z, WOOD if r < R0 else DARK)
        m.put(C, WHEEL_Y, QD_Z + 1, MET)                                     # (a pixel at its foot, so every slice below is laid out the same)
    return m


def wrap_strip(rows, S, cols=WRAP_COLS):
    """rows of slices -> one picture, each row's slices in bands of `cols` (a band under the last): {'cols', 'b0': first band of each row, 'len': slices in each}"""
    lens = []
    for sl in rows:
        n = len(sl)
        while n and sl[n - 1].getbbox() is None: n -= 1
        lens.append(n)
    bands = [max(1, -(-n // cols)) for n in lens]; b0 = [sum(bands[:i]) for i in range(len(rows))]
    im = Image.new('RGBA', (S * min(cols, max(lens)), S * sum(bands)), (0, 0, 0, 0))
    for r, sl in enumerate(rows):
        for z in range(lens[r]): im.paste(sl[z], ((z % cols) * S, (b0[r] + z // cols) * S))
    return im, {'cols': cols, 'b0': b0, 'len': lens}


def ship():
    import time; t0 = time.time()
    rows = [ship_model(k).slices() for k in ('hull', 'rim', 'rig', 'wheel')]; S = SHIP_S; n = max(len(r) for r in rows)
    blank = Image.new('RGBA', (S, S), (0, 0, 0, 0)); rows = [r + [blank] * (n - len(r)) for r in rows]
    strip, wrap = wrap_strip(rows, S)
    strip.save(OUT + 'ship.png', optimize=True); C = SC
    # (2 Dec) her deck, for walking on it (naval.js): every place along her from Y0 to Y1 (along = y - her middle): her half width there (hwt), and where
    # each deck and thing on it is, all in the same "across, along" numbers
    meta = {'s': S, 'n': n, 'squash': mp.SQUASH, 'rows': len(rows), 'deck': MD_Z, 'qdeck': QD_Z, 'fdeck': FC_Z, 'rail': RAIL, 'wheel': STAND_Y - C, 'helm': 3,
            'bow': Y1 - C, 'stern': C - Y0, 'hw': ship_hw(C), 'k': SHIP_K,
            'holes': [{'x': ship_hw(y), 'y': y - C, 'z': HOLE_Z} for y in HOLES_Y],                          # each patch: half her width there, how far along her from her middle, how high
            'walk': {'y0': Y0 - C, 'hwt': [ship_hw(y) for y in range(Y0, Y1 + 1)], 'qd': QD_Y - C, 'fc': FC_Y - C, 'stairs': [STAIRS[0], STAIRS[1], QD_Y - C, QD_Y + QD_Z - MD_Z - C],
                     'masts': [my - C for my, _ in MASTS], 'mr': K_(2), 'wheel': [WHEEL_Y - C, WHEEL_Y + K_(2) - C], 'barrels': [[bx, by - C] for bx, by in BARRELS], 'br': K_(2) + 1,
                     'crate': [CRATE[0], CRATE[1], CRATE[2] - C, CRATE[3] - C], 'rope': [ROPE[0], ROPE[1], ROPE[2] - C, ROPE[3] - C], 'lantern': [LANTERN_X, LANTERN_Y - C],
                     'hatch': [K_(7), AL(94) - C, AL(102) - C]}}
    meta.update(wrap)
    if 'check' in ARGS:                                                       # THE TURNTABLE: 8 angles, her rig and wheel on; her OLD self, your boat and a cast member beside her for scale
        full = [Image.alpha_composite(Image.alpha_composite(a, b), w) for a, b, w in zip(rows[0], rows[2], rows[3])]; fw = S + 4; fh = round(S * mp.SQUASH) + n + 4
        c = Image.new('RGBA', (4 * (fw + 6) + 6, 2 * (fh + 6) + 6 + 220), (30, 80, 150, 255))
        for i in range(8):
            mp.S = S; fr = mp.render(full, i * 45); x0, y0 = 6 + (i % 4) * (fw + 6), 6 + (i // 4) * (fh + 6); c.alpha_composite(fr, (x0, y0))
        ch = Image.open('assets/final/beanie/front.png').convert('RGBA')
        side = mp.render(full, 90); X0, Y0_ = 6, 2 * (fh + 6) + 6
        c.alpha_composite(side, (X0, Y0_ + 200 - side.height))
        ftop = Y0_ + 200 - 2 - round(S * mp.SQUASH / 2) - MD_Z                # a cast member standing amidships on her main deck, and one beside her on the water line
        c.alpha_composite(ch, (X0 + fw // 2 - 11, ftop - ch.height + 2))
        c.alpha_composite(ch, (X0 + fw + 10, Y0_ + 200 - ch.height - 4))
        if os.path.exists(ART + '_ship-old-side.png'): old = Image.open(ART + '_ship-old-side.png').convert('RGBA'); c.alpha_composite(old, (X0 + fw + 40, Y0_ + 200 - old.height))
        c.resize((c.width * 2, c.height * 2), Image.NEAREST).save(ART + '_check-ship4.png')
    print('ship', {k: v for k, v in meta.items() if k not in ('holes', 'walk')}, 'strip', strip.size, round(time.time() - t0, 1), 's'); return meta

# ------------------------------------------------------------------ the bottle button (1 Dec, his note: the same button as the chat and the trophy)
# his own button art (assets/buttons/leaderboard-2.png: 16 x 32, normal over pressed) with the trophy taken out and a bottle drawn in to his icon recipe
# (index.html HIS: dark outline #181425, flat colour, a lighter band on top, darker underneath), in the same 10 x 10 box his icons use
BOTTLE_ICON = ['.......KKK', '......KccK', '.....KKCCK', '....KlgKK.', '...KlWggK.', '..KlWwggGK', '.KlWwwgGK.', 'KlgwwgGGK.', 'KggGGGGK..', '.KKKKKK...']
BOTTLE_PAL = {'K': '#181425', 'c': '#e5ae58', 'C': '#b86f3d', 'l': '#b4ec9c', 'g': '#63c74d', 'G': '#3e8948', 'W': '#ffffff', 'w': '#ead4aa'}


def bottle_btn():
    im = Image.open('assets/buttons/leaderboard-2.png').convert('RGBA'); o = im.load(); bg = o[2, 11]
    for top in (0, 17):
        for y in range(top + 2, top + 12):
            for x in range(3, 13): o[x, y] = bg
        for y, row in enumerate(BOTTLE_ICON):
            for x, ch in enumerate(row):
                if ch in BOTTLE_PAL: o[3 + x, top + 2 + y] = tuple(int(BOTTLE_PAL[ch][i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    im.save(OUT + 'bottle-btn.png')


if __name__ == '__main__':
    if 'bottle' in ARGS: bottle_btn(); sys.exit()
    only = [a for a in ARGS if a != 'check']
    J = json.load(open(OUT + 'pirate.json')) if os.path.exists(OUT + 'pirate.json') else {}
    if not only or 'people' in only: J['people'] = people()
    if not only or 'isles' in only: J['isles'], J['props'] = isles()
    if (not only or 'ship' in only) and 'ship' in globals(): J['ship'] = ship()
    json.dump(J, open(OUT + 'pirate.json', 'w'), separators=(',', ':'))
    print('packed:', {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))})
