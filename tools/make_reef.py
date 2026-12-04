"""WRECK REEF AND ITS GHOST CREW (2 Dec 2026, World Update 3, batch 5): the ship graveyard where Blight's bottles lured every crew to their deaths.

  ghosts  assets/reef/ghosts.png    THE FOUR GHOSTS (the captain, the deckhand, the navigator, the bosun). His rule: every human in the cast's chibi style at
                                    the cast's height. A Nano Banana Pro EDIT (Higgsfield; it came back nano_banana_2) of ../mafia2-art/reef/_anchor-ghosts.png:
                                    four real cast fronts (Raincoat, Redcap, Beanie, Farmer) at 12 screen px a game px on pure #00FF00, each repainted as a
                                    drowned 1700s sailor on the same grid; read on the AI's own grid (make_pirate.read_people3). src/ghosts-a.png.
                                    Then turned into ghosts HERE, never translucent: every pixel solid, its shade mapped onto a pale blue-green ramp (the line a deep
                                    sea teal, the eyes dark), the cast's 2 x 3 eyes put back the same on all four, and the legs thinned out in dithered steps
                                    (Bayer) toward the feet. Two frames each (b: a few more pixels thinned at the edges and a shade lighter) for the flicker.
  isle    assets/reef/reef.png      WRECK REEF from above: a Nano Banana Pro 4k EDIT of ../mafia2-art/reef/_anchor-ground.png, whose top strip is REAL game
                                    ground (Coconut Cay, Gull Rock, Dead Calm Cove at 8 screen px a game px: key2's anchor) with MY LAYOUT under it (sand bars,
                                    reef rocks, the two wrecks, plank walkways, the crow's nest: _guide-1x.png, made by the scratch guide.py, drawn at 8x).
                                    Read on that 8 px grid (one block = one game pixel), keyed on green flooded in from the edges (never magenta).
          assets/reef/props.png     what stands on it: the broken masts (AI, cut here), and the game's OWN barrels, crates and debris (assets/sea/props.png,
                                    assets/kraken/debris.png) wherever they fit.
  json    assets/reef/reef.json     the island (sea.js seaAddIsle's own shape), its props, the ghosts' rects, the four lost things' spots

Run from the mafia2 folder:  python -I tools/make_reef.py [check]
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import make_pirate as P
import make_projects as mpj

OUT, ART = 'assets/reef/', '../mafia2-art/reef/'
SRC = ART + 'src/'
os.makedirs(OUT, exist_ok=True)
CHECK = 'check' in sys.argv
AT = (2300, 3150)          # the middle of the island on the sea's map: south of the big ship, clear of the ride out's open strip (x 2440 - 3500 is only its
                           # depth column, ~x 2840 - 3100 on screen) and well apart from Castaway Key (830, 3177) and Gull Rock (3920, 3140)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])

# ------------------------------------------------------------------ THE GHOSTS
GH_NAMES = ['capt', 'deck', 'nav', 'bosun']
GH_LINE = (22, 62, 78)                                    # their outline: a deep sea teal (the cast's navy, drowned)
GH_RAMP = [(52, 110, 128), (78, 146, 156), (112, 184, 184), (152, 216, 206), (196, 240, 228), (232, 255, 248)]
GH_EYE, GH_EYE2 = (16, 40, 56), (40, 76, 92)


def ghostify(im, eyes, fr):
    a = np.asarray(im.convert('RGBA')).astype(int).copy(); H, W = a.shape[:2]; op = a[..., 3] > 0
    lum = (a[..., 0] * .3 + a[..., 1] * .55 + a[..., 2] * .15)
    navy = op & (np.abs(a[..., 0] - 1) < 12) & (np.abs(a[..., 1] - 3) < 12) & (np.abs(a[..., 2] - 46) < 14)
    out = np.zeros((H, W, 4), np.uint8)
    lo, hi = np.percentile(lum[op & ~navy], 4), np.percentile(lum[op & ~navy], 98)
    k = np.clip((lum - lo) / max(1, hi - lo), 0, 1); idx = np.clip((k * (len(GH_RAMP) - 1) + .5 + (1 if fr else 0) * .35).astype(int), 0, len(GH_RAMP) - 1)
    for i, c in enumerate(GH_RAMP): out[op & ~navy & (idx == i)] = c + (255,)
    out[navy] = GH_LINE + (255,)
    for (ex, ey, ew, eh) in eyes:                         # the cast's eyes: 2 x 3, the softer pixel top left
        for y in range(ey, ey + eh):
            for x in range(ex, ex + ew): out[y, x] = GH_EYE + (255,)
        if ew == 2: out[ey, ex] = GH_EYE2 + (255,)
    # the legs thin out toward the feet in dithered steps (solid pixels only), the edges flicker on the second frame
    ys = np.nonzero(op.any(1))[0]; top, bot = ys.min(), ys.max(); L0 = bot - 7
    for y in range(L0, bot + 1):
        d = (y - L0 + 1) / 8.0
        for x in range(W):
            if out[y, x, 3] and BAYER[y % 4, (x + fr * 2) % 4] < 16 * d * .9: out[y, x] = 0
    if fr:
        e = out[..., 3] > 0; edge = e & ~nd.binary_erosion(e)
        for y, x in zip(*np.nonzero(edge)):
            if BAYER[(y + 1) % 4, (x + 3) % 4] < 4 and y > top + 6: out[y, x] = 0
    return Image.fromarray(out)


def ghosts():
    Pp = P.read_people3('../../reef/src/ghosts-a.png', ['g_capt', 'g_deck', 'g_nav', 'g_bosun'])
    out = {}
    for n in GH_NAMES:
        im, eyes = Pp['g_' + n]
        a = np.asarray(im).copy(); dk = (a[..., 3] > 0) & (a[..., :3].astype(int).sum(-1) < 100)
        # their eyes: the AI drew some as dots or squints. Found as the two dark marks in the face band; put back as the cast's 2 x 3 below
        inner = nd.binary_erosion(a[..., 3] > 0, iterations=2)
        H, W = a.shape[:2]; band = slice(int(H * .3), int(H * .55)); el, en = nd.label(dk[band]); cand = []
        for k in range(1, en + 1):
            yy, xx = np.nonzero(el == k)
            if len(xx) <= 8 and xx.max() - xx.min() <= 2 and W * .2 < xx.min() < W * .8 and inner[band][yy, xx].all(): cand.append((int(xx.min()), int(yy.min()) + band.start, len(xx)))
        cand = sorted(cand, key=lambda c: -c[2])[:2]
        eyes = [[c[0], c[1], 2, 3] for c in sorted(cand)] if len(cand) == 2 and abs(cand[0][0] - cand[1][0]) >= 4 else []
        out[n] = (ghostify(im, eyes, 0), ghostify(im, eyes, 1), eyes)
    return out


# ------------------------------------------------------------------ THE GROUND
GUIDE = (16, 112)            # where the layout guide sat in the 512 x 512 grid the AI picture is read on (its top-left: under the 112-row strip, 16 in)
GW, GH = 480, 400
# the plank walkways (the guide's own lines): their middles are kept walkable however thin the AI drew them
WALKS = [(154, 280, 192, 306), (338, 316, 358, 316), (262, 182, 304, 108), (104, 300, 114, 342), (196, 118, 214, 172), (124, 152, 144, 118), (240, 224, 250, 292)]
HATCH = (352, 76, 368, 92)   # the big wreck's open hold (not floor)


def is_key(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (g > 150) & (g > r + 70) & (g > b + 70)


def ground():
    a = np.asarray(Image.open(SRC + 'reef-a.png').convert('RGB')); sm = mpj.sample(a, 8.0)
    x0, y0 = GUIDE; sm = sm[y0:y0 + GH, x0:x0 + GW].copy()
    bg = P.flood_bg(sm, is_key)
    rgb = np.asarray(Image.fromarray(sm).quantize(128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')).copy(); rgb[bg] = 0
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    wet = (g > r + 30) & (b > r + 15) & (g > 140) & ~bg                                # the pale mint shallows
    white = (r > 200) & (g > 225) & (b > 210) & ~bg                                     # their foam
    land = ~bg & ~wet & ~white
    land = nd.binary_opening(land, iterations=1) | (land & nd.binary_erosion(land, iterations=1))
    lab, n = nd.label(land); sizes = nd.sum(land, lab, range(1, n + 1))
    keep = np.zeros_like(land)
    for i, sz in enumerate(sizes, 1):
        if sz >= 60: keep |= lab == i
    hl, hn = nd.label(~keep); hs = nd.sum(~keep, hl, range(1, hn + 1)); land = keep.copy()        # (shells, bones: small holes filled; the water a walkway rings stays water)
    for i, sz in enumerate(hs, 1):
        if sz < 80: land |= hl == i
    rock = land & (b > r + 20) & (b > 100)                                               # the blue reef rocks and the tide pool: never floor
    rock = nd.binary_fill_holes(nd.binary_closing(rock, iterations=2)) & land
    solid = land.copy()
    walk = nd.binary_erosion(land, iterations=3) & ~nd.binary_dilation(rock, iterations=2)
    hx0, hy0, hx1, hy1 = HATCH; walk[hy0 - 1:hy1 + 2, hx0 - 1:hx1 + 2] = False
    hole = land & (r + g + b < 150); hole = nd.binary_opening(hole, iterations=2); walk &= ~nd.binary_dilation(hole, iterations=1)   # (the dark holes in the wrecks' decks)
    yy, xx = np.mgrid[0:GH, 0:GW]
    for (ax, ay, bx, by) in WALKS:                                                       # each walkway's middle line, 3 px wide, where it is wood
        L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L
        t = (xx - ax) * ux + (yy - ay) * uy; d = np.abs(-(xx - ax) * uy + (yy - ay) * ux)
        walk |= (t >= -2) & (t <= L + 2) & (d <= 1.6) & land
    img = np.dstack([rgb, np.where(bg, 0, 255).astype(np.uint8)])
    print('ground', GW, 'x', GH, 'land', int(land.sum()), 'rock', int(rock.sum()), 'walk', int(walk.sum()))
    return img, walk, solid, rock


# ------------------------------------------------------------------ THE PROPS
# new ones: a Nano Banana Pro 4k EDIT of _anchor-props.png (his pirate props at 8 px a game px on the top row: barrel, lamp, net, shack, crates); it drew the new
# ones on an 11.45 px grid (the whole picture came back 1.344x): read on that, their own grid. src/props-a.png. Rejected from it: the mermaid figurehead
# (soft, not his style). The rest are the game's own: barrels, crates and driftwood (assets/pirate/props.png), the lantern post, the net.
NEW_PROPS = {'mast': (8, 131), 'stump': (148, 195), 'ribs': (222, 325)}


def is_key2(q):
    r, g, b = [q[..., i].astype(int) for i in range(3)]
    return (g > 110) & (g > r + 40) & (g > b + 40)


def new_props():
    a = np.asarray(Image.open(SRC + 'props-a.png').convert('RGB'))[1040:]; sm = mpj.sample(a, 11.45)
    bg = P.flood_bg(sm, is_key2); lab, n = nd.label(nd.binary_dilation(~bg, iterations=1)); out = {}
    for i, sl in enumerate(nd.find_objects(lab)):
        name = next((k for k, (x0, x1) in NEW_PROPS.items() if abs(sl[1].start - x0) <= 2 and abs(sl[1].stop - x1) <= 2), None)
        if not name: continue
        q = sm[sl]; m = (lab[sl] == i + 1) & ~bg[sl]; qi = q.astype(int)
        keyish = (qi[..., 1] > qi[..., 0] + 25) & (qi[..., 1] > qi[..., 2] + 25)
        for _ in range(8):                                                     # the AI's green fringe, peeled from the outside in
            edge = m & ~nd.binary_erosion(m, border_value=0) & keyish
            if not edge.any(): break
            m &= ~edge
        m &= ~keyish
        cl, cn = nd.label(m, structure=np.ones((3, 3)))
        for j, sz in enumerate(nd.sum(m, cl, range(1, cn + 1)), 1):
            if sz <= 4: m &= cl != j
        Pm = P.flat(q, m, 18); a2 = np.asarray(Pm).copy()
        dk = (a2[..., 3] > 0) & (a2[..., :3].astype(int).sum(-1) < 150); a2[dk, :3] = (25, 24, 51)   # the cast's navy for every dark line
        Pm = Image.fromarray(a2); out[name] = Pm.crop(Pm.getbbox())
        print('prop', name, out[name].size)
    return out


def own_props():
    J = json.load(open('assets/pirate/pirate.json'))['props']; sh = Image.open('assets/pirate/props.png').convert('RGBA'); out = {}
    for k in ('barrel', 'crates', 'crates2', 'driftwood', 'lamp', 'net'):
        x, y, w, h = J[k]; out[k] = sh.crop((x, y, x + w, y + h))
    return out


# ------------------------------------------------------------------ WHERE THINGS STAND (the island's own pixels; found on _check-reef.png)
# (name, foot x, foot y, flip, in the water: the row of its picture where the water line runs, as a fraction of its height)
LAYOUT = [('mast', 318, 90, 0, None), ('stump', 380, 262, 0, None), ('ribs', 120, 66, 0, .86), ('lamp', 194, 212, 1, None),
          ('barrel', 58, 196, 0, None), ('crates2', 112, 284, 0, None), ('crates', 186, 98, 1, None), ('driftwood', 300, 334, 0, None), ('net', 66, 254, 0, None)]
TALL = {'mast', 'stump', 'lamp'}                 # sea.js draws these (they fade while you are behind them); reef.js draws the rest, never faded
FOOT = {'mast': (5, 4), 'stump': (12, 6), 'lamp': (3, 3), 'barrel': (20, 8), 'crates2': (26, 8), 'crates': (17, 8), 'driftwood': (0, 0), 'net': (20, 4)}
# the landings: your boat on the west beach; a big berth south of the reef (The Reckoning: the ghosts walk out to her over the water)
LAND = [{'boat': [10, 228], 'foot': [40, 228, 'right']}, {'boat': [256, 446], 'foot': [258, 338, 'back'], 'big': 1, 'a': 0}]
# the ghosts' camp on the middle sand bar, and the four lost things (wanted spots: snapped to the nearest floor)
GHOST_AT = {'capt': (240, 200), 'deck': (214, 192), 'nav': (266, 196), 'bosun': (246, 224)}
ITEM_AT = {'capt': (360, 98), 'deck': (288, 214), 'nav': (377, 324), 'bosun': (118, 350)}
ITEM_LOOK = {'capt': (360, 84), 'deck': (304, 214), 'nav': (377, 340), 'bosun': (118, 352)}   # where its glint shows (the hold, the pool, the heap, the nest)


def wet_bake(im, wy):
    """the rows from wy down are under the water: tinted toward the shallows' mint and thinned out in dithered steps (gone by six rows)"""
    a = np.asarray(im).copy().astype(float); H, W = a.shape[:2]; MINT = np.array((135, 213, 190))
    for y in range(H):
        d = y - wy
        if d < -2: continue
        for x in range(W):
            if a[y, x, 3] == 0: continue
            if d < 0: a[y, x, :3] *= .8; continue
            k = min(1, .35 + d * .13); a[y, x, :3] = a[y, x, :3] * (1 - k) + MINT * k * .92
            if BAYER[y % 4, x % 4] >= 16 * (1 - d / 6): a[y, x, 3] = 0
    return Image.fromarray(a.astype(np.uint8))


def snap(walk, p):
    x, y = p
    if walk[y, x]: return [int(x), int(y)]
    ys, xs = np.nonzero(walk); i = int(np.argmin((xs - x) ** 2 + (ys - y) ** 2)); return [int(xs[i]), int(ys[i])]


def isle(img, walk, solid, allp):
    h, w = img.shape[:2]; pl = []; low = []
    Image.fromarray(img).save(OUT + 'reef.png', optimize=True)
    for name, fx, fy, flip, wf in LAYOUT:
        Pm = allp[name]
        if wf is not None: Pm = allp[name] = wet_bake(Pm, int(round(Pm.height * wf)))
        hw, rows = FOOT.get(name, (6, 4))
        if wf is None and rows: walk[max(0, fy - rows):fy + 2, max(0, fx - hw):fx + hw + 1] = False
        q = {'k': name, 'x': fx - Pm.width // 2, 'y': fy - Pm.height + 1, 'base': fy, 'flip': bool(flip)}
        (pl if name in TALL else low).append(q)
    spots = {'ghost': {k: snap(walk, v) for k, v in GHOST_AT.items()}, 'item': {k: snap(walk, v) for k, v in ITEM_AT.items()}, 'look': {k: list(v) for k, v in ITEM_LOOK.items()}}
    for k, v in GHOST_AT.items():
        if spots['ghost'][k] != list(v): print('  ghost moved', k, v, '->', spots['ghost'][k])
    for k, v in ITEM_AT.items():
        if spots['item'][k] != list(v): print('  item spot moved', k, v, '->', spots['item'][k])
    for q in LAND:
        fx, fy = q['foot'][:2]
        if not walk[fy, fx]: print('  !! landing foot not floor:', q); q['foot'][:2] = snap(walk, (fx, fy))
        bx, by = q['boat']
        if 0 <= by < h and 0 <= bx < w and solid[by, bx]: print('  !! boat on land:', q)
    meta = {'name': 'Wreck Reef', 'x': AT[0] - w // 2, 'y': AT[1] - h // 2, 'w': w, 'h': h, 'props': pl, 'land': LAND, 'spots': spots, 'walk': P.rle(walk), 'solid': P.rle(solid)}
    return meta, low


def check_reef(img, meta, low, allp, G):
    c = Image.new('RGBA', (GW + 40, GH + 220), (18, 46, 118, 255)); c.alpha_composite(Image.fromarray(img), (20, 200)); obs = []
    for q in meta['props'] + low: im = allp[q['k']]; obs.append((q['base'], im.transpose(Image.FLIP_LEFT_RIGHT) if q['flip'] else im, q['x'], q['y']))
    for k, v in meta['spots']['ghost'].items(): obs.append((v[1], G[k][0], v[0] - G[k][0].width // 2, v[1] - G[k][0].height + 1))
    for _, im, x, y in sorted(obs, key=lambda o: o[0]): c.alpha_composite(im, (20 + x, 200 + y))
    d = ImageDraw.Draw(c)
    for k, v in meta['spots']['item'].items(): d.rectangle([20 + v[0] - 1, 200 + v[1] - 1, 20 + v[0] + 1, 200 + v[1] + 1], fill=(255, 220, 0, 255))
    for q in LAND:
        d.rectangle([20 + q['boat'][0] - 2, 200 + q['boat'][1] - 2, 20 + q['boat'][0] + 2, 200 + q['boat'][1] + 2], fill=(255, 0, 0, 255))
        d.rectangle([20 + q['foot'][0] - 1, 200 + q['foot'][1] - 1, 20 + q['foot'][0] + 1, 200 + q['foot'][1] + 1], fill=(255, 0, 255, 255))
    for gx in range(0, GW, 50): d.text((20 + gx + 1, 186), str(gx), fill=(255, 255, 0, 255))
    for gy in range(0, GH, 50): d.text((0, 200 + gy - 6), str(gy), fill=(255, 255, 0, 255))
    c.resize((c.width * 2, c.height * 2), Image.NEAREST).save(ART + '_check-reef.png')


def main():
    G = ghosts()
    img, walk, solid, rock = ground()
    allp = dict(own_props(), **new_props())
    meta, low = isle(img, walk, solid, allp)
    used = {q[0] for q in LAYOUT}; sheet, rects = P.atlas(sorted((k, v) for k, v in allp.items() if k in used)); sheet.save(OUT + 'props.png', optimize=True)
    gl = []
    for n in GH_NAMES: gl += [(n + '0', G[n][0]), (n + '1', G[n][1])]
    gs, grect = P.atlas(gl); gs.save(OUT + 'ghosts.png', optimize=True)
    J = {'isle': meta, 'low': low, 'props': rects, 'ghosts': grect}
    json.dump(J, open(OUT + 'reef.json', 'w'), separators=(',', ':'))
    print('packed', {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))}, 'isle', meta['x'], meta['y'], meta['w'], meta['h'])
    if CHECK: check_reef(img, meta, low, allp, G)
    if CHECK:
        W = sum(v.width + 4 for v in allp.values()) + 40; c = Image.new('RGBA', (W, 180), (120, 200, 180, 255)); x = 4
        for k, v in allp.items(): c.alpha_composite(v, (x, 176 - v.height)); x += v.width + 4
        c.alpha_composite(G['capt'][0], (x, 176 - 36)); c.resize((W * 3, 540), Image.NEAREST).save(ART + '_check-props.png')
    if CHECK:
        c = Image.fromarray(img.copy()); m = Image.new('RGBA', c.size, (0, 0, 0, 0)); ma = np.zeros((GH, GW, 4), np.uint8)
        ma[walk] = (255, 255, 0, 90); ma[solid & ~walk] = (255, 40, 40, 110); c.alpha_composite(Image.fromarray(ma))
        c.resize((GW * 2, GH * 2), Image.NEAREST).save(ART + '_check-masks.png'); Image.fromarray(img).resize((GW * 2, GH * 2), Image.NEAREST).save(ART + '_check-ground2x.png')
        cast = lambda n: Image.open(f'assets/final/{n}/front.png').convert('RGBA')
        row = [cast('raincoat'), cast('redcap')] + [G[n][0] for n in GH_NAMES] + [G[n][1] for n in GH_NAMES] + [cast('beanie'), cast('farmer')]
        Wd = sum(i.width + 4 for i in row) + 8; c = Image.new('RGBA', (Wd, 44), (96, 120, 120, 255)); x = 6
        for q in row: c.alpha_composite(q, (x, 40 - q.height)); x += q.width + 4
        big = c.resize((c.width * 6, c.height * 6), Image.NEAREST); o = Image.new('RGBA', (big.width, big.height + 52), (40, 70, 70, 255))
        o.alpha_composite(c, (0, 0)); o.alpha_composite(big, (0, 52)); o.save(ART + '_check-ghosts.png')
        for n in GH_NAMES: print(n, G[n][0].size, G[n][2])


if __name__ == '__main__':
    main()
