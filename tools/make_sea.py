"""THE SEA (1 Dec 2026, World Update 3, batch 1): everything sea.js draws that is not a person.

  water   assets/sea/water.png      the deep ocean's tile: 4 frames of 96 x 96, drawn here (small wavelets on a flat deep blue; repeats with no seam)
  boat    assets/sea/boat.png       YOUR BOAT, a sprite stack (his rule: special things are 3D). Modelled here in voxels with make_pets' Model, the same
                                    three-tone shading, drawn by the game's own stackFrame at the cast's pixel size (px: 1). Nose DOWN (+y) in every slice.
                                    Row 0 = the whole boat. Row 1 = only its upper sides (the gunwale): sea.js draws the near half of that over your legs,
                                    so you sit IN the boat, not on it.
  ship    assets/sea/ship.png       THE BIG SHIP, modelled in voxels too (bow pointing UP the screen), then drawn straight-on into flat layers the way the
                                    town is seen (the ground from above, anything tall standing up the screen, one screen row per voxel of height):
                                    hull + deck under the people; the mast, the cabin, the wheel, the stern rail and the deck things as pictures of their
                                    own, sorted with the people by their foot row. Also the deck's walk mask and the hull's solid mask (for boats).
  isles   assets/sea/<isle>.png ... THE ISLANDS. Ground and props are Nano Banana 2.1 (Higgsfield), made as an EDIT of an anchor that already holds his
          props.png, sea.json       town at 8 screen px to the game px (mafia2-art/sea/src/_anchor-*.png), so every 8 x 8 cell is one game pixel and
                                    nothing is ever resized (tools/make_projects.py's trick). Cut here: magenta away, walk + solid masks, props apart.

Run from the mafia2 folder:  python -I tools/make_sea.py [check]      (always makes all of it, then packs it: see pack())
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import make_pets as mp
from make_pets import Model, hexc
Image.MAX_IMAGE_PIXELS = None
OUT, ART = 'assets/sea/', '../mafia2-art/sea/'
ARGS = [a for a in sys.argv[1:]]
want = lambda k: True
NAVY = (26, 20, 48, 255)          # #1a1430, the game's dark line (the pictures); the stack gets the engine's own navy line
os.makedirs(OUT, exist_ok=True)


def outline(im, col=NAVY):
    """one dark line round the solid pixels (outside them)"""
    a = np.asarray(im).copy(); s = a[..., 3] > 0; e = np.zeros_like(s)
    e[1:] |= s[:-1]; e[:-1] |= s[1:]; e[:, 1:] |= s[:, :-1]; e[:, :-1] |= s[:, 1:]
    e &= ~s; a[e] = col; return Image.fromarray(a)


# ------------------------------------------------------------------ water
def small_from(path, cell=8):
    """an AI picture made on an anchor (8 screen px to the game px): the middle colour of every cell = one game pixel. Nothing is resized."""
    a = np.asarray(Image.open(path).convert('RGB')); H, W = a.shape[0] // cell, a.shape[1] // cell; m = 2
    b = a[:H * cell, :W * cell].reshape(H, cell, W, cell, 3)[:, m:cell - m, :, m:cell - m]
    return np.median(b.transpose(0, 2, 1, 3, 4).reshape(H, W, -1, 3), axis=2).astype(np.uint8)


def water():
    """THE DEEP OCEAN (v2, his ask: Nano Banana Pro from the lake's own water). src/water-b.png: the lake's water on the left of the anchor, the AI's deep
    ocean beside it on the same pixel grid, with the lake's woven ripple. A clear 128 x 80 patch of it (no dark shoal blobs) becomes the tile: its edges are
    stitched to its far side pixel by pixel (a hard dithered choice, never a blend), so it repeats with no seam. THE RIPPLE LOOP: 8 frames, each the tile
    with its rows and columns slid a pixel along a travelling wave (the wave lengths divide the tile, so every frame still tiles). sea.js melts frame
    into frame the way fishing.js does the lake's."""
    import random
    w = small_from(ART + 'src/water-b.png'); TW, TH, M, x0, y0 = 128, 80, 16, 262, 4; src = w[y0:y0 + TH + M, x0:x0 + TW + M].copy(); rnd = random.Random(3)
    t = src[:TH, :TW].copy()
    for y in range(TH):
        for x in range(M):
            if rnd.random() > (x + .5) / M: t[y, x] = src[y, x + TW]
    for y in range(M):
        for x in range(TW):
            if rnd.random() > (y + .5) / M: t[y, x] = src[y + TH, x] if x >= M or rnd.random() < .5 else src[y + TH, x + TW]
    t = np.asarray(Image.fromarray(t).quantize(10, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
    t = deepen(t)
    NF = 8; strip = Image.new('RGB', (TW * NF, TH)); ys, xs = np.mgrid[0:TH, 0:TW]
    for f in range(NF):
        dx = np.round(1.3 * np.sin(2 * np.pi * (f / NF + ys / 20))).astype(int); dy = np.round(1.0 * np.sin(2 * np.pi * (f / NF + xs / 32 + .3))).astype(int)
        strip.paste(Image.fromarray(t[(ys + dy) % TH, (xs + dx) % TW]), (f * TW, 0))
    strip.save(OUT + 'water.png', optimize=True); print('water', strip.size)
    return {'w': TW, 'h': TH, 'n': NF}


# (1 Dec, his note: "make the water colour look better in general") the AI's 10 blues all sat within 25 levels of each other: a flat, grey-ish sheet.
# They are put, darkest to lightest, on this ramp: deeper and bluer (the lake's hue, assets/fishing/lake.png, a step darker), with a little more lift
# on the top two so the weave catches the light. sea.js lays the depth patches and the shallows' teal over it (seaDepth).
WATER_RAMP = [(13, 46, 108), (14, 50, 114), (15, 54, 119), (16, 57, 123), (17, 60, 127), (18, 63, 130), (19, 66, 133), (21, 70, 137), (24, 75, 142), (32, 86, 152)]


def deepen(t):
    cols = sorted({tuple(int(v) for v in c) for c in t.reshape(-1, 3)}, key=lambda c: (sum(c), c)); o = t.copy()
    for i, c in enumerate(cols): o[(t == c).all(-1)] = WATER_RAMP[min(len(WATER_RAMP) - 1, round(i * (len(WATER_RAMP) - 1) / max(1, len(cols) - 1)))]
    return o


# (1 Dec, his rule: "stop using magenta for the cut out colour") the AI sheets were made on magenta and cut by colour, which left a purple tinge in the
# dark outline pixels where a prop met the magenta (83 of them on props.png, seen at 6x). From now on: cut by an EDGE FLOOD (flood_bg: only background
# joined to the picture's edge goes, so nothing purple inside a picture is ever keyed), and any outline pixel still tinged purple becomes the navy line.
# New source pictures are made on #00FF00, a colour none of this art uses.
def defringe(a):
    a = np.asarray(a).copy(); q = a.astype(int); r, g, b = q[..., 0], q[..., 1], q[..., 2]
    tinge = (a[..., 3] > 0) & (((r > g + 22) & (b > g + 22) & (r + g + b < 330)) | ((r > g + 12) & (b > g + 12) & (r + g + b < 170)))   # (and the near-black plum the outline went)
    a[tinge, :3] = NAVY[:3]; return a, int(tinge.sum())


def fx():
    """SPRAY, WAKE FOAM AND SPLASHES (his note: "the water splash animation looks really fake"). Nano Banana, with the lake's own PixelLab splash sheet on
    the anchor as the style. Solid foam pixels only: the blue each frame sits on is keyed out, nothing is see-through.
      src/fx-b.png  (the anchor's 8 px grid) wakeB = wake foam breaking up, 6 frames; sprayB = the big bow curls, 4 frames (two one-sided frames are left
                    out); ring = a small splash and its ring, 6 frames. The big ship and splashes use these.
      src/fx-c.png  (v3) the SMALL boat's own frames, drawn small: wake (6) and spray (4). The AI drew them in 18 px blocks, so they are read on that
                    grid (one block = one game pixel). (v2 made these by dropping every second pixel of the big ones: gone.)"""
    from scipy import ndimage as nd
    import make_projects as mpj
    def cells_of(a, rows, per, minsz):
        m = ~is_bg(a); lab, n = nd.label(m); c = [sl for sl in nd.find_objects(lab) if (sl[0].stop - sl[0].start) > minsz and (sl[1].stop - sl[1].start) > minsz]
        c.sort(key=lambda sl: (round(sl[0].start / minsz / 1.2), sl[1].start)); out = []; i = 0
        for n_ in per: out.append(c[i:i + n_]); i += n_
        return out, m
    def frames(a, m, row, pick):
        fr = []
        for i in pick:
            sl = row[i]; c = a[sl]; blue = np.median(c.reshape(-1, 3), axis=0); al = (np.abs(c.astype(int) - blue).sum(-1) > 70) & m[sl]; al = nd.binary_erosion(np.ones_like(al), iterations=2) & al
            ys, xs = np.nonzero(al); im = np.dstack([c, np.where(al, 255, 0).astype(np.uint8)]); fr.append(im)
        h = max(f.shape[0] for f in fr); w = max(f.shape[1] for f in fr); st = np.zeros((h, w * len(fr), 4), np.uint8)
        for i, f in enumerate(fr): oy, ox = (h - f.shape[0]) // 2, (w - f.shape[1]) // 2; st[oy:oy + f.shape[0], i * w + ox:i * w + ox + f.shape[1]] = f
        return st
    A = small_from(ART + 'src/fx-b.png')[262:]; rowsA, mA = cells_of(A, 3, (6, 6, 6), 50)
    Cc = mpj.sample(np.asarray(Image.open(ART + 'src/fx-c.png').convert('RGB'))[2100:], 18); rowsC, mC = cells_of(Cc, 2, (6, 4), 20)
    strips = {'wakeB': (frames(A, mA, rowsA[0], range(6)), 6), 'sprayB': (frames(A, mA, rowsA[1], (0, 1, 4, 5)), 4), 'ring': (frames(A, mA, rowsA[2], range(6)), 6),
              'wake': (frames(Cc, mC, rowsC[0], range(6)), 6), 'spray': (frames(Cc, mC, rowsC[1], range(4)), 4)}
    W = max(v.shape[1] for v, _ in strips.values()); H = sum(v.shape[0] for v, _ in strips.values()); sheet = np.zeros((H, W, 4), np.uint8); y = 0; out = {}
    for k, (v, n) in strips.items(): sheet[y:y + v.shape[0], :v.shape[1]] = v; out[k] = {'y': y, 'w': v.shape[1] // n, 'h': v.shape[0], 'n': n}; y += v.shape[0]
    P = flat(sheet[..., :3], sheet[..., 3] > 0, 16); P.save(OUT + 'fx.png', optimize=True); print('fx', P.size, out); return out


# ------------------------------------------------------------------ your boat (a sprite stack)
def boat_model(rim_only=False):
    mp.S = 51; mp.C = 25; C = 25; m = Model()
    WOOD = hexc('#6b3a22', '#a8602c', '#d98c4a'); RIM = hexc('#b98a4a', '#e5c07a', '#fff0b8'); IN = hexc('#4f2c1c', '#7a4a2c', '#9a6238')
    SEAT = hexc('#8a5a2e', '#c98a4a', '#f0b870'); RED = hexc('#8a1f2b', '#d93a44', '#ff7a7a'); MET = hexc('#3a4467', '#8b9bb4', '#dfe6f2'); K = hexc('#181425', '#2a2346', '#4a4470')
    def hw(y):                                            # half its width along its length: a flat stern at the back (y small), a pointed bow at the front (y big)
        if y < 3 or y > 48: return -1
        if y <= 30: return round(8 + 4 * min(1, (y - 3) / 7))
        return round(12 * (1 - ((y - 30) / 18.5) ** 1.7))
    for y in range(3, 49):
        w = hw(y)
        if w < 0: continue
        for x in range(C - w, C + w + 1):
            edge = abs(x - C) >= w - 1 or hw(y + 1) < abs(x - C) + 1 or hw(y - 1) < abs(x - C) + 1 or y == 3
            for z in range(0, 7):
                wz = w - (2 if z == 0 else 1 if z == 1 else 0)                    # the hull tucks in under the water line
                if abs(x - C) > wz: continue
                shell = edge or abs(x - C) >= wz - 1 or z < 2
                if not shell: continue
                col = RIM if z == 6 else RED if z == 4 and edge else WOOD if (edge or z < 1) else IN
                if rim_only and not (z >= 4 and edge): continue
                m.put(x, y, z, col)
    if not rim_only:
        for y0 in (14, 28):                                # two thwarts to sit on
            w = hw(y0) - 2; m.box(C - w, C + w, y0, y0 + 3, 4, 4, SEAT)
        m.box(C - 2, C + 2, 44, 46, 5, 6, RIM)             # the bow cap
        m.box(C - 1, C + 1, 46, 48, 6, 7, K)               # a mooring cleat on the nose
        m.box(C - 3, C + 3, 0, 3, 3, 8, MET, rnd=True)     # THE OUTBOARD: a little motor hung off the stern
        m.box(C - 2, C + 2, 1, 2, 9, 9, RED); m.box(C - 1, C + 1, 0, 1, 0, 2, K)   # its red cap, its leg in the water
        m.box(C - 1, C + 1, 4, 9, 8, 8, K)                 # the tiller, reaching forward to where you sit
    return m


def boat():
    rows = [boat_model(False).slices(), boat_model(True).slices()]; S = mp.S; n = max(len(r) for r in rows)
    blank = Image.new('RGBA', (S, S), (0, 0, 0, 0)); rows = [r + [blank] * (n - len(r)) for r in rows]
    strip = Image.new('RGBA', (S * n, S * len(rows)), (0, 0, 0, 0))
    for r, sl in enumerate(rows):
        for z, im in enumerate(sl): strip.paste(im, (z * S, r * S))
    strip.save(OUT + 'boat.png', optimize=True)
    meta = {'s': S, 'n': n, 'squash': mp.SQUASH, 'rows': len(rows), 'floor': 2}
    json.dump(meta, open(OUT + 'boat.json', 'w'), indent=1); print('boat', meta)
    return rows


# ------------------------------------------------------------------ the big ship (v3: smaller and crisp; a painted base, every prop its own picture)
# (1 Dec, his notes: "use nano banana pro and reference our existing art already to make a better boat base, then add the props on separately"; then
#  "make the ship smaller it looks a bit blurry, and make the barrel smaller too. remove the ladder".)
# src/ship-c.png: the BASE (hull, gunwale, bare deck, the gangway gap on the right), bow up, straight from above. The AI drew it in big blocks of 18 screen
# px (not the anchor's 8), so it is read on ITS OWN grid: one block = one game pixel, 122 x 218, every pixel one flat colour, then snapped to 16 colours.
# src/shipprops-c.png: the props, each drawn into a box of the size it should be on the 8 px anchor (mast, mast with the sail SET for the ride out,
# lantern, cabin, wheel, barrel, crate, crate stack, net, fish crate, rope, winch, anchor), front-on; each is cut apart, snapped to 14 flat colours (no
# half-tone fringe) and stood on the deck by its foot (SHIP_PROPS). In the game they are sorted with the people by that foot row.
# The walk mask is the hull's shape drawn in from the gunwale, less each prop's solid foot. No ladder: the gangway is a plain gap you step through.
SHIP_ROWS = [(330, ['mast', 'sail', 'lantern']), (405, ['cabin', 'wheel', 'barrel', 'crate', 'stack']), (999, ['net', 'fishbox', 'rope', 'winch', 'anchor'])]   # the sheet, row by row, left to right
# name, foot x, foot y (in the base picture), solid foot (half width, rows) or None
SHIP_PROPS = [('winch', 61, 40, (13, 6)), ('anchor', 32, 68, (8, 5)), ('rope', 88, 60, (8, 5)), ('stack', 94, 92, (15, 9)), ('barrel', 22, 94, (5, 4)), ('mast', 61, 100, (4, 4)),
              ('cabin', 61, 170, (29, 22)), ('wheel', 61, 189, (3, 3)), ('fishbox', 94, 201, (12, 7)), ('lantern', 20, 200, (2, 2))]   # (the net and the single crate of the sheet are not used: the deck is small)


def BARREL():
    """a small barrel, waist high on a character (13 x 14): staves in the lake boat's browns, two iron hoops, the game's navy line"""
    R = ['...KKKKKKK...', '..KLLLLLLLK..', '.KLMMDDDMMLK.', '.KKLLLLLLLKK.', 'KMMLMMDMMLMMK', 'KSSsSSSSSsSSK', 'KMMLMMDMMLMMK', 'KMMLMMDMMLMMK', 'KMMLMMDMMLMMK', 'KSSsSSSSSsSSK', 'KMMLMMDMMLMMK', '.KDDMMDMMDDK.', '..KDDDDDDDK..', '...KKKKKKK...']
    C = {'K': (26, 20, 48), 'L': (192, 122, 62), 'M': (154, 90, 44), 'D': (107, 58, 34), 'S': (90, 105, 136), 's': (139, 155, 180)}
    im = Image.new('RGBA', (13, 14), (0, 0, 0, 0)); px = im.load()
    for y, row in enumerate(R):
        for x, ch in enumerate(row):
            if ch in C: px[x, y] = C[ch] + (255,)
    return im


GANG = (97, 131)        # the gangway gap in the right gunwale (rows)


def flat(rgb, mask, n):
    """snap a cut picture to n flat colours (no dither): what makes AI pixel art look soft is its in-between tones, and this takes them out"""
    im = Image.fromarray(np.ascontiguousarray(rgb)); P = im.quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA'); P.putalpha(Image.fromarray(np.where(mask, 255, 0).astype(np.uint8))); return P


def ship():
    from scipy import ndimage as nd
    import make_projects as mpj
    a = mpj.sample(np.asarray(Image.open(ART + 'src/ship-c.png').convert('RGB'))[1560:], 18)            # its own 18 px grid, below the anchor's references
    bg = is_bg(a); lab, n = nd.label(~bg); sizes = nd.sum(~bg, lab, range(1, n + 1)); i = int(np.argmax(sizes)); sl = nd.find_objects(lab)[i]; S = nd.binary_fill_holes(lab[sl] == i + 1)
    base = flat(a[sl], S, 16); H, W = S.shape; cx = W // 2
    pr = small_from(ART + 'src/shipprops-c.png'); q = pr.astype(int); pbg = (q[..., 0] > q[..., 1] + 22) & (q[..., 2] > q[..., 1] + 10)   # magenta, the darker guide boxes, AND the purplish fringe where a prop met them
    pbg[:196] = True; pbg[:, :158] = True
    plab, pn = nd.label(nd.binary_dilation(~pbg, iterations=2)); boxes = [b for j, b in enumerate(nd.find_objects(plab)) if (plab[b] == j + 1).sum() > 150]; props = {}; y0 = 0
    for ymax, names in SHIP_ROWS:
        row = sorted([b for b in boxes if y0 <= (b[0].start + b[0].stop) / 2 < ymax], key=lambda b: b[1].start); y0 = ymax
        assert len(row) == len(names), (names, len(row))
        for name, b in zip(names, row):
            m = ~pbg[b]; P = flat(pr[b], m, 14); A = np.asarray(P).copy(); q2 = A.astype(int); pur = (q2[..., 0] > q2[..., 1] + 14) & (q2[..., 2] > q2[..., 1] + 4) & (A[..., 3] > 0); A[pur] = NAVY   # what is left of the purple fringe becomes the dark line
            P = outline(Image.fromarray(np.pad(A, ((1, 1), (1, 1), (0, 0))))); props[name] = P.crop(P.getbbox())                                                     # and the game's navy line goes right round it
    props['barrel'] = BARREL()   # (his note: "make the barrel smaller too": the AI's would not come out under 27 px tall, so this one is drawn here, pixel by pixel)
    walk = nd.binary_erosion(S, iterations=11); top = np.argmax(S, axis=0)
    for x in range(W): walk[:top[x] + 18, x] = False
    walk[205:] = False; walk[GANG[0]:GANG[1], cx:W - 3] |= S[GANG[0]:GANG[1], cx:W - 3]
    layers = [('base', base, 0, 0, -1e9, False)]
    for name, fx_, fy, foot in SHIP_PROPS:
        P = props[name]
        if foot: walk[max(0, fy - foot[1]):fy + 2, max(0, fx_ - foot[0]):fx_ + foot[0] + 1] = False
        layers.append((name, P, fx_ - P.width // 2, fy - P.height + 1, fy, name == 'cabin'))
    mast = next(l for l in layers if l[0] == 'mast'); Ps = props['sail']; pole = lambda P: int(np.mean(np.nonzero(np.asarray(P)[-3, :, 3])[0]))   # the two masts stand on the same spot: their poles line up
    sail = ('sail', Ps, mast[2] + pole(mast[1]) - pole(Ps), mast[4] - Ps.height + 1, mast[4], False)
    keep = ART + 'out/'; os.makedirs(keep, exist_ok=True); files = []
    for f in os.listdir(keep):
        if f.startswith('ship-'): os.remove(keep + f)
    for k, P, *_ in layers + [sail]: P.save(keep + f'ship-{k}.png'); files.append((k, keep + f'ship-{k}.png'))
    sheet, rects = atlas(files); sheet.save(OUT + 'ship.png', optimize=True)
    gy = (GANG[0] + GANG[1]) // 2
    meta = {'w': W, 'h': H, 'cx': cx, 'layers': [{'k': k, 'x': x, 'y': y, 'base': b, 'prof': pf, 'r': rects[k]} for k, P, x, y, b, pf in layers],
            'sail': {'x': sail[2], 'y': sail[3], 'base': sail[4], 'r': rects['sail']},
            'spawn': [38, 198], 'wheel': [cx, 197], 'gang': [W - 15, gy], 'moor': [W + 15, gy + 2], 'bow': [cx, 30], 'walk': rle(walk), 'solid': rle(S)}
    for k in ('spawn', 'wheel', 'gang'):
        if not walk[meta[k][1], meta[k][0]]: print('  !! not deck:', k, meta[k])
    Image.fromarray(walk.astype(np.uint8) * 255).save(keep + 'ship-walk.png'); print('ship', W, 'x', H, {k: P.size for k, P in props.items()})
    return meta


# ------------------------------------------------------------------ the islands
CELL = 8          # the ground anchors: 8 screen px to the game px, the top 112 game rows are his town (the scale), the island is under it
ISLES = {
    'cay': {'name': 'Coconut Cay', 'src': 'cay-b.png', 'at': [3725, 1160]},
    'rock': {'name': 'Gull Rock', 'src': 'rock-b.png', 'at': [3920, 3140]},
}


def is_bg(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    mag = (r > g + 50) & (b > g + 50) & (np.abs(r - b) < 120)
    lilac = (b > g + 40) & (r > g - 6) & (b > r + 20) & (b > 170)      # the pale purple halo the AI left where water met magenta
    return mag | lilac


def flood_bg(a):
    """background = magenta-ish pixels joined to the picture's edge (a purple flower inside the island is not background)"""
    from scipy import ndimage as nd
    lab, n = nd.label(is_bg(a)); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
    return np.isin(lab, list(edge))


def isle_ground(k):
    from scipy import ndimage as nd
    I = ISLES[k]; sm = small_from(ART + 'src/' + I['src'], CELL)[114:]                  # under his strip
    bg = flood_bg(sm); ys, xs = np.nonzero(~bg); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    sm, bg = sm[y0:y1, x0:x1], bg[y0:y1, x0:x1]
    rgb = np.asarray(Image.fromarray(sm).quantize(200, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    wet = (g > r + 30) & (b > r + 20) & (g > 140)                                       # the pale turquoise shallows
    white = (r > 215) & (g > 225) & (b > 215)                                           # their foam
    dry = ~bg & ~wet & ~white
    lab, n = nd.label(dry); sizes = nd.sum(dry, lab, range(1, n + 1)); big = 1 + int(np.argmax(sizes))
    land = nd.binary_fill_holes(lab == big)                                              # the island itself (and its jetty)
    brown = dry & ~land                                                                   # a jetty the AI stood OFF the shore (Gull Rock's, in the cove: the biggest dry thing that is not the island):
    jl, jn = nd.label(brown)                                                             # it is MOVED up the picture until it meets the sand (v3: no wading gap),
    if jn:                                                                               # and the water it leaves behind is filled in from the shallows beside it
        js = nd.sum(brown, jl, range(1, jn + 1)); j = 1 + int(np.argmax(js))
        if js[j - 1] > 400:
            sj = nd.find_objects(jl)[j - 1]; y0j, y1j, x0j, x1j = sj[0].start - 3, min(bg.shape[0], sj[0].stop + 5), max(0, sj[1].start - 3), min(bg.shape[1], sj[1].stop + 3)
            box = ~bg[y0j:y1j, x0j:x1j] & ~wet[y0j:y1j, x0j:x1j] & ~white[y0j:y1j, x0j:x1j]; lb, ln = nd.label(box); box = lb == (1 + int(np.argmax(nd.sum(box, lb, range(1, ln + 1)))))   # the jetty, posts and all
            # (2 Dec, his note: "move those 2 indents in the water ... directly under the legs of the jetty") the little foam rings round the feet of its posts
            # are foam (white / shallows), not jetty: they were left behind where the posts had stood. Anything not the sea in the rows under the planks' last
            # row goes up with it now
            yb = int(np.nonzero(box.any(1))[0].max()); low = np.zeros_like(box); low[max(0, yb - 4):, :] = True
            box = box | (low & ~bg[y0j:y1j, x0j:x1j] & nd.binary_dilation(box, iterations=4))
            gap = min(y0j + np.nonzero(box[:, x - x0j])[0].min() - np.nonzero(land[:y0j + 3, x])[0].max() for x in range(x0j + 8, x1j - 8) if box[:, x - x0j].any() and land[:y0j + 3, x].any()) + 3
            piece = rgb[y0j:y1j, x0j:x1j].copy(); rgb = rgb.copy(); bg = bg.copy(); shallow = np.median(rgb[wet], axis=0).astype(np.uint8)
            for yy in range(y0j, y1j):
                for xx in range(x0j, x1j):
                    if box[yy - y0j, xx - x0j]:
                        side = bg[yy, max(0, x0j - 3)] and bg[yy, min(bg.shape[1] - 1, x1j + 3)]
                        if side: bg[yy, xx] = True
                        else: rgb[yy, xx] = shallow
            for yy in range(y0j, y1j):
                for xx in range(x0j, x1j):
                    if box[yy - y0j, xx - x0j]: rgb[yy - gap, xx] = piece[yy - y0j, xx - x0j]; bg[yy - gap, xx] = False; land[yy - gap, xx] = True
            land = nd.binary_fill_holes(land); print('  jetty moved up to the sand:', k, 'by', gap, 'rows; now rows', y0j - gap + 3, 'to', y1j - gap - 5, 'x', x0j + 3, x1j - 3)
    solid = land.copy()
    for i, s in enumerate(sizes, 1):
        if i != big and s >= 14: solid |= lab == i                                       # rocks standing in the shallows stop a boat too
    walk = nd.binary_erosion(land, iterations=3)
    img = np.dstack([rgb, np.where(bg, 0, 255).astype(np.uint8)])
    Image.fromarray(img).save(OUT + k + '.png', optimize=True)
    Image.fromarray(walk.astype(np.uint8) * 255).save(OUT + k + '-walk.png', optimize=True)
    Image.fromarray(solid.astype(np.uint8) * 255).save(OUT + k + '-solid.png', optimize=True)
    print(k, 'ground', img.shape[1], 'x', img.shape[0], 'land', int(land.sum()))
    return img, walk, solid


PROP_NAMES = ['_pine', '_pine2', '_bush', 'palm', 'palm2', 'fern', 'boulder', 'rocks', 'hut', 'tower', 'sign', 'logs']


def isle_props():
    """the prop sheet: every thing cut apart, magenta (and the AI's magenta ground shadows) away. The AI made this sheet at 10.75 px to the game px."""
    from scipy import ndimage as nd
    import make_projects as mpj
    a = np.asarray(Image.open(ART + 'src/props-a.png').convert('RGB')); sm = mpj.sample(a, a.shape[1] / 512)
    bg = flood_bg(sm); q = sm.astype(int); bg |= (q[..., 0] > q[..., 1] + 120) & (q[..., 2] > q[..., 1] + 120)   # (+ pockets of the source's pure background shut inside a prop: no art is that colour)
    lab, n = nd.label(~bg); out = {}
    comps = [(sl, i + 1) for i, sl in enumerate(nd.find_objects(lab)) if (lab[sl] == i + 1).sum() > 120]
    comps.sort(key=lambda c: c[0][1].start)
    for name, (sl, i) in zip(PROP_NAMES, comps):
        if name[0] == '_': continue                                                       # his own trees: only there for the scale
        m = lab[sl] == i; rgb = sm[sl]
        im = np.dstack([rgb, np.where(m, 255, 0).astype(np.uint8)])
        if name == 'palm':                                                                # the AI stood the tall palm BEHIND the little person: it is cut off just above his head and stands on that
            wide = m.sum(1); crown_end = next(y for y in range(10, len(wide)) if wide[y] <= 12)
            cut = next(y for y in range(crown_end + 8, len(wide)) if wide[y] > 14) - 2
            xs = np.nonzero(im[cut - 1][:, 3])[0]; base = np.zeros_like(im[0]); base[xs.min():xs.max() + 1] = (24, 20, 37, 255)
            im = np.vstack([im[:cut], base[None]])                                         # (a shorter palm than the AI drew: what was behind him is not made up)
            keep = np.zeros(im.shape[1], bool); cols = np.nonzero(im[:cut, :, 3].any(0))[0]; keep[cols.min():cols.max() + 1] = True; im = im[:, keep]
        P = Image.fromarray(np.ascontiguousarray(im[..., :3])).quantize(64, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA'); P.putalpha(Image.fromarray(im[..., 3]))
        P = Image.fromarray(defringe(P)[0])
        P = P.crop(P.getbbox()); P.save(OUT + 'p-' + name + '.png', optimize=True); out[name] = P; print('prop', name, P.size)
    return out


# where things stand on each island (x, y = the FOOT of a prop, in the island's own pixels; found by eye on the cut ground, tools/make_sea.py check)
LAYOUT = {
    # props: (name, foot x, foot y[, flipped]); land: where a boat moors and where you step ashore ({'boat': [x, y], 'foot': [x, y, facing]}); chest: where it is buried
    'cay': {'props': [('palm', 100, 112), ('palm', 348, 106, 1), ('palm2', 76, 216), ('palm2', 372, 214, 1), ('palm', 150, 222), ('fern', 140, 96), ('fern', 312, 192, 1), ('hut', 223, 150), ('logs', 282, 162),
                      ('sign', 268, 244), ('rocks', 42, 152), ('boulder', 400, 62)],
            'land': [{'boat': [272, 360], 'foot': [240, 360, 'right']}, {'boat': [230, 18], 'foot': [230, 58, 'back']}], 'chest': [405, 166]},
    'rock': {'props': [('tower', 285, 102), ('boulder', 46, 192), ('boulder', 342, 216, 1), ('rocks', 120, 46), ('fern', 96, 182), ('fern', 252, 206, 1), ('sign', 158, 262), ('logs', 236, 258)],
             'land': [{'boat': [236, 312], 'foot': [204, 312, 'right']}], 'chest': [197, 78]},
}
WIDE_FOOT = {'hut': (22, 12), 'tower': (22, 12), 'boulder': (16, 8), 'rocks': (11, 5)}      # half width, rows: how much of a big thing's foot is solid


def isles():
    props = isle_props(); meta = {}
    for k, I in ISLES.items():
        img, walk, solid = isle_ground(k); L = LAYOUT[k]; h, w = img.shape[:2]; pl = []
        for name, fx, fy, *flip in L['props']:
            P = props[name]; hw, rows = WIDE_FOOT.get(name, (max(3, min(10, round(P.width * .14))), 4))
            walk[max(0, fy - rows):fy + 2, max(0, fx - hw):fx + hw + 1] = False                    # only its foot is solid, like the town's trees
            pl.append({'k': name, 'x': fx - P.width // 2, 'y': fy - P.height + 1, 'base': fy, 'flip': bool(flip and flip[0])})
        for q in L['land'] + [{'foot': L['chest']}]:
            fx, fy = q['foot'][:2]
            if not walk[fy, fx]: print('  !! not floor:', k, q)
            if 'boat' in q and solid[q['boat'][1], q['boat'][0]]: print('  !! boat on land:', k, q)
        Image.fromarray(walk.astype(np.uint8) * 255).save(OUT + k + '-walk.png', optimize=True)
        meta[k] = {'name': I['name'], 'x': I['at'][0] - w // 2, 'y': I['at'][1] - h // 2, 'w': w, 'h': h, 'props': pl, 'land': L['land'], 'chest': L['chest']}
        if 'check' in ARGS:
            c = Image.new('RGBA', (w + 40, h + 60), (18, 46, 118, 255)); c.alpha_composite(Image.fromarray(img), (20, 40))
            for q in sorted(pl, key=lambda q: q['base']):
                P = props[q['k']]; P = P.transpose(Image.FLIP_LEFT_RIGHT) if q['flip'] else P; c.alpha_composite(P, (20 + q['x'], 40 + q['y']))
            ch = Image.open('assets/final/beanie/front.png').convert('RGBA')
            for q in L['land']: c.alpha_composite(ch, (20 + q['foot'][0] - 11, 40 + q['foot'][1] - 30))
            c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(ART + f'_check-{k}.png')
    json.dump(meta, open(OUT + 'isles.json', 'w'), indent=1); print('isles', {k: (m['x'], m['y'], m['w'], m['h']) for k, m in meta.items()})
    return meta


def rle(mask):
    """a mask as run lengths (row after row, starting with a run of 'off'): small enough to ride in the json, so no extra picture is fetched for it"""
    f = (np.asarray(mask) > 0).ravel(); edges = np.flatnonzero(np.diff(f.astype(np.int8))) + 1
    runs = np.diff(np.concatenate([[0], edges, [f.size]])).tolist()
    return runs if not f[0] else [0] + runs


def atlas(files):
    ims = [(k, Image.open(f).convert('RGBA')) for k, f in files]; W = sum(i.width + 1 for _, i in ims); H = max(i.height for _, i in ims)
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = 0; rects = {}
    for k, im in ims: sheet.alpha_composite(im, (x, 0)); rects[k] = [x, 0, im.width, im.height]; x += im.width + 1
    return sheet, rects


def pack(W, F, M, I):
    """ONE small json (assets/sea/sea.json: fetched when the game starts) and the pictures that are only fetched out at sea: ship.png (the base and every
    prop of the ship), boat.png, water.png, fx.png, props.png (the island props), and each island's ground. Loose cut pictures are kept in mafia2-art/sea/out."""
    import shutil
    keep = ART + 'out/'; os.makedirs(keep, exist_ok=True); B = json.load(open(OUT + 'boat.json'))
    names = sorted({q['k'] for m in I.values() for q in m['props']}); pr, prects = atlas([(k, OUT + f'p-{k}.png') for k in names]); pr.save(OUT + 'props.png', optimize=True)
    for k, m in I.items(): m['walk'] = rle(Image.open(OUT + k + '-walk.png')); m['solid'] = rle(Image.open(OUT + k + '-solid.png'))
    json.dump({'boat': B, 'ship': M, 'isles': I, 'props': prects, 'water': W, 'fx': F}, open(OUT + 'sea.json', 'w'), separators=(',', ':'))
    for f in os.listdir(OUT):
        if f in ('sea.json', 'ship.png', 'props.png', 'boat.png', 'water.png', 'fx.png') or f in [k + '.png' for k in I]: continue
        shutil.move(OUT + f, keep + f)
    print('packed:', {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))})


def check(M):
    """one sheet to look at, at 6x so every game pixel can be seen: the ship bare, with everything on it, with the sail set, and its walk mask; the boat
    turned 8 ways; the foam frames"""
    sheet = Image.new('RGBA', (600, 330), (20, 50, 110, 255)); wt = Image.open(OUT + 'water.png').convert('RGBA').crop((0, 0, 128, 80))
    for y in range(0, 330, 80):
        for x in range(0, 600, 128): sheet.alpha_composite(wt, (x, y))
    at = Image.open(OUT + 'ship.png').convert('RGBA'); cut = lambda r: at.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])); ch = Image.open('assets/final/beanie/front.png').convert('RGBA')
    sheet.alpha_composite(cut(M['layers'][0]['r']), (8, 100))
    for X0, set_ in ((140, False), (275, True)):
        for L in sorted(M['layers'], key=lambda l: l['base']):
            if set_ and L['k'] == 'mast': sheet.alpha_composite(cut(M['sail']['r']), (X0 + M['sail']['x'], 100 + M['sail']['y'])); continue
            sheet.alpha_composite(cut(L['r']), (X0 + L['x'], 100 + L['y']))
        for k in ('spawn', 'wheel', 'gang'): sheet.alpha_composite(ch, (X0 + M[k][0] - 11, 100 + M[k][1] - 30))
    w = Image.open(ART + 'out/ship-walk.png').convert('L'); sheet.paste(Image.new('RGBA', w.size, (255, 60, 60, 255)), (410, 100), w)
    B = json.load(open(OUT + 'boat.json')); strip = Image.open(OUT + 'boat.png').convert('RGBA'); mp.S = B['s']; mp.C = B['s'] // 2
    sl = [strip.crop((z * B['s'], 0, (z + 1) * B['s'], B['s'])) for z in range(B['n'])]
    for a in range(4): sheet.alpha_composite(mp.render(sl, a * 45), (540, 100 + a * 46))
    fxim = Image.open(OUT + 'fx.png').convert('RGBA'); sheet.alpha_composite(fxim.crop((0, 0, min(fxim.width, 440), 80)), (8, 4))
    F = json.load(open(ART + 'out/_fx.json')); sheet.alpha_composite(fxim.crop((0, F['wake']['y'], min(fxim.width, 300), F['wake']['y'] + F['wake']['h'] + F['spray']['h'])), (300, 250))
    sheet.resize((3600, 1980), Image.NEAREST).save(ART + '_check.png'); print('check ->', ART + '_check.png')


def parts():
    """python -I tools/make_sea.py water props : remake only those pictures, in place, and leave everything else (and sea.json's masks) alone.
    water = the tile on the new ramp; props = the island prop sheet cut again by edge flood and de-fringed (same rects, same sizes)."""
    J = json.load(open(OUT + 'sea.json'))
    if 'water' in ARGS: J['water'] = water()
    if 'props' in ARGS:
        pr = isle_props(); names = sorted(J['props']); sheet, rects = atlas([(k, OUT + f'p-{k}.png') for k in names])
        assert rects == J['props'], (rects, J['props']); sheet.save(OUT + 'props.png', optimize=True)
        for k in names: os.replace(OUT + f'p-{k}.png', ART + f'out/p-{k}.png')
        print('props.png', sheet.size)
    json.dump(J, open(OUT + 'sea.json', 'w'), separators=(',', ':'))


if __name__ == '__main__' and 'ground' in ARGS:   # python -I tools/make_sea.py ground [cay rock]: only the islands' ground pictures again, in place (masks untouched)
    for k in [a for a in ARGS if a in ISLES] or list(ISLES):
        isle_ground(k)
        for f in (k + '-walk.png', k + '-solid.png'): os.remove(OUT + f)   # (the masks in sea.json are what count: the foam is not floor or land)
elif __name__ == '__main__' and ({'water', 'props'} & set(ARGS)):
    parts()
elif __name__ == '__main__':
    Wt = water(); F = fx(); os.makedirs(ART + 'out/', exist_ok=True); json.dump(F, open(ART + 'out/_fx.json', 'w')); boat(); M = ship(); I = isles()
    if 'check' in ARGS: check(M)
    pack(Wt, F, M, I)
