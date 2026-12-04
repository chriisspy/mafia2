"""BRINEKIN DEEP (2 Dec 2026, World Update 3, batch 5): the Prince's trial, the Sunken Hall, the Brinekin Lantern.

  layout   the Sunken Hall's rooms (ROOMS), drawn here as a flat blockout on the game's own grid (anchor), which Nano Banana repaints as the temple
           (../mafia2-art/deep/src/), read back on the anchor's grid. The WALK MASK is ours, from ROOMS, never read off the AI's picture.
  hall     assets/deep/hall.png (the ground), assets/deep/hall-walk.png (red = floor)
  isle     assets/deep/deep.png + props.png: the ring of pillars at sea, from above (sea.js seaAddIsle's shape, in deep.json)
  lantern  assets/deep/lantern.png: THE BRINEKIN LANTERN, a sprite stack (STACK.dp_lantern): stone frame, moss, a purple flame
  json     assets/deep/deep.json

  pillars  (2 Dec) the ring's pillars: Nano Banana Pro repaint of the stack bakes (pillar_anchor -> src/pillars-a.png -> read_pillars), dithered water foot
  puzzle   (2 Dec) the mirror room's light-stones and stump (node_stack, stub_stack: hall-props 'node', 'stub'); the lattice itself is deep.js DPZ

Run from the mafia2 folder:  python -I tools/make_deep.py anchor | pillar_anchor | build | all
"""
import json, math, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

OUT, ART = 'assets/deep/', '../mafia2-art/deep/'
SRC = ART + 'src/'
for d in (OUT, ART, SRC): os.makedirs(d, exist_ok=True)

# ---------------------------------------------------------------- THE SUNKEN HALL
HW, HH = 576, 720          # game px
FH = 30                    # a back wall's face, front-facing (the town's interiors), px tall
K = 5                      # anchor: screen px a game px
# floor rects [x0, y0, x1, y1] (y1, x1 exclusive). Passages are rooms too.
ROOMS = {
    'E':  [196, 560, 380, 676],   # the entry: you come down the shaft of light; the pearl; brazier 1
    'C1': [266, 500, 310, 560],   # entry -> great hall
    'G':  [150, 330, 426, 500],   # the great hall: the sanctum door in its back wall
    'WP': [120, 404, 150, 452],   # -> the west gallery
    'W':  [34, 120, 120, 488],    # the west gallery: dark, crawlers, three lamps; brazier 2 at its end
    'EP': [426, 404, 456, 452],   # -> the mirror room
    'M':  [456, 300, 548, 500],   # the mirror room: the sunbeam, the prism, two mirrors; brazier 3
    'NP': [484, 240, 522, 300],   # mirror room -> the north room (the rot nest grows across it)
    'N':  [444, 118, 548, 240],   # the north room: dark, crawlers, two lamps; brazier 4
    'S':  [222, 128, 354, 270],   # the sanctum: the lantern on its altar
    'SD': [270, 270, 306, 330],   # the sanctum door's way through (shut until all four burn)
}
SPOTS = {
    'arrive': [288, 652], 'exit': [288, 670], 'pearl': [288, 606],
    'b1': [348, 584], 'b2': [77, 146], 'b3': [470, 486], 'b4': [496, 144],   # (b3: the light puzzle's end, its lattice cell (0, 6): deep.js DPZ)
    'door': [288, 330], 'altar': [288, 176],
    'lamps': [[80, 420], [58, 318], [96, 224], [462, 214], [532, 170]],
    'shafts': [[288, 648, 30], [206, 392, 24], [372, 446, 24]],   # pools of light from above (x, y, r)
    'prism': [470, 330], 'nest': [503, 268],          # (the mirror room's lattice of mirrors, stones and stumps lives in deep.js DPZ: game logic, not art)
    'crawl': [[78, 360, 'W'], [64, 270, 'W'], [92, 196, 'W'], [60, 160, 'W'], [470, 150, 'N'], [520, 200, 'N']],   # (none in the mirror room: a thinking puzzle, 2 Dec)
}

def walk_mask():
    m = np.zeros((HH, HW), bool)
    for k, (x0, y0, x1, y1) in ROOMS.items(): m[y0:y1, x0:x1] = True
    return m

def wall_faces(m):
    """the front-facing back walls: solid pixels with floor at most FH below them, in the same column"""
    f = np.zeros_like(m); H = m.shape[0]
    for y in range(H):
        below = m[y + 1:y + 1 + FH].any(axis=0) if y + 1 < H else np.zeros(m.shape[1], bool)
        f[y] = ~m[y] & below
    return f

PAL = dict(void=(9, 18, 30), top=(27, 42, 54), topL=(38, 58, 70), moss=(70, 128, 62), mossD=(46, 92, 52),
           face=(132, 152, 166), faceD=(100, 118, 134), mortar=(64, 80, 96), floor=(58, 104, 108), floorD=(46, 88, 94), grout=(32, 62, 70),
           crys=(170, 96, 230), crysL=(226, 186, 255), arch=(12, 20, 34))

def blockout():
    """the layout on the game grid, in flat colours: floor tiles, front-facing stone walls with moss along the top, dark wall tops, the sanctum's arch"""
    m = walk_mask(); f = wall_faces(m); rng = np.random.default_rng(3)
    img = np.zeros((HH, HW, 3), np.uint8); img[:] = PAL['void']
    near = np.zeros_like(m)
    from scipy import ndimage as nd
    near = nd.binary_dilation(m | f, iterations=10) & ~m & ~f
    img[near] = PAL['top']
    yy, xx = np.mgrid[0:HH, 0:HW]
    tl = near & (((xx // 7 + yy // 7) % 2) == 0); img[tl] = PAL['topL']
    # floor: 12 px tiles, 1 px grout, a few darker tiles
    tile = ((xx % 12) == 0) | ((yy % 12) == 0)
    dk = (rng.random((HH // 12 + 1, HW // 12 + 1)) < .3)[yy // 12, xx // 12]
    img[m] = PAL['floor']; img[m & dk] = PAL['floorD']; img[m & tile] = PAL['grout']
    # wall faces: stone blocks 10 x 6, staggered, darker toward the floor, moss along the top
    for y in range(HH):
        for x in range(HW):
            if not f[y, x]: continue
            d = 0
            while y + d + 1 < HH and not m[y + d + 1, x] and d < FH: d += 1     # rows above the floor
            r = (FH - d)                                                           # 0 at the top of the face
            row = r // 6; bx = (x + (row % 2) * 5) % 10
            c = PAL['mortar'] if (r % 6 == 0 or bx == 0) else (PAL['face'] if d > 8 else PAL['faceD'])
            if r < 3 or (r < 6 and (x * 7 + y * 3) % 5 == 0): c = PAL['moss'] if r < 2 else PAL['mossD']
            img[y, x] = c
    # the sanctum's arch: a dark doorway in the great hall's back wall, a purple crystal frame round it
    x0, x1 = ROOMS['SD'][0], ROOMS['SD'][2]; yb = ROOMS['G'][1]; yt = yb - FH + 2
    for y in range(yt - 4, yb):
        for x in range(x0 - 5, x1 + 5):
            cx = (x0 + x1) / 2; top = yt + max(0, (abs(x - cx) - (x1 - x0) / 2 + 6)) * .9
            inside = x0 <= x < x1 and y >= yt + max(0, abs(x - cx) - (x1 - x0) / 2 + 8) * .9
            if inside: img[y, x] = PAL['arch']
            elif x0 - 5 <= x < x1 + 5 and y >= yt - 4 and (x < x0 or x >= x1 or y < yt + 2): img[y, x] = PAL['crys'] if (x + y) % 3 else PAL['crysL']
    return img, m, f

def anchor():
    img, m, f = blockout()
    Image.fromarray(img).save(ART + '_blockout-1x.png')
    big = Image.fromarray(img).resize((HW * K, HH * K), Image.NEAREST); big.save(SRC + '_anchor-hall.png')
    # the style reference: the mine's own interior and the throne hall beside it, at the same K
    a = Image.open('assets/interiors/mine.png').convert('RGB'); b = Image.open('assets/interiors/throne.png').convert('RGB')
    W = a.width + b.width + 8; ref = Image.new('RGB', (W, max(a.height, b.height)), (0, 255, 0)); ref.paste(a, (0, 0)); ref.paste(b, (a.width + 8, 0))
    ref.resize((W * 4, ref.height * 4), Image.NEAREST).save(SRC + '_ref-style.png')
    print('anchor', big.size)


# ---------------------------------------------------------------- THE RING AT SEA
IW, IH = 340, 300            # the island's box on the sea
AT = (4300, 2100)            # its middle on the sea (5200 x 4000): clear water, far east, inside the nudge (520 px from the edge)
LAG = (170, 156, 74)         # the lagoon: middle x, y and radius in the box
RING = (74, 120)             # the rock ring from / to (the outer edge wobbles)
GAP = (math.pi, .52)         # the way in: angle (west) and half width (rad)
KI = 8                       # anchor: screen px a game px

def ring_masks():
    yy, xx = np.mgrid[0:IH, 0:IW]; cx, cy, r0 = LAG
    dx, dy = xx - cx, yy - cy; r = np.hypot(dx, dy); a = np.arctan2(dy, dx)
    wob = 8 * np.sin(a * 5 + 1.3) + 5 * np.sin(a * 11 + .4) + 3 * np.sin(a * 17 + 2.1)
    da = np.abs((a - GAP[0] + np.pi) % (2 * np.pi) - np.pi)
    gapk = np.clip((da - GAP[1]) / .25, 0, 1)                      # 0 in the way in, 1 away from it
    outer = RING[1] + wob - (1 - gapk) * 60
    inner = RING[0] + 2 * np.sin(a * 7)
    rock = (r > inner) & (r < outer) & (gapk > .02)
    rock &= ~((da < GAP[1] + .05))
    lagoon = r <= inner + 1
    shal = (r < outer + 14) & ~rock
    return rock, lagoon, shal, r, a

def isle_blockout():
    rock, lagoon, shal, r, a = ring_masks()
    img = np.zeros((IH, IW, 3), np.uint8); img[:] = (0, 255, 0)
    from scipy import ndimage as nd
    img[shal] = (134, 213, 190)
    edge = shal & ~nd.binary_erosion(shal, iterations=2) & ~nd.binary_dilation(rock, iterations=2); img[edge] = (230, 252, 248)
    img[lagoon & shal] = (110, 190, 214)
    img[lagoon & (r < LAG[2] - 14)] = (126, 170, 226)
    img[lagoon & (r < LAG[2] - 34)] = (156, 150, 236)
    rng = np.random.default_rng(5); yy, xx = np.mgrid[0:IH, 0:IW]
    blk = rng.random((IH // 9 + 1, IW // 9 + 1))[yy // 9, xx // 9]
    img[rock] = (112, 128, 146); img[rock & (blk < .35)] = (90, 104, 122); img[rock & (blk > .8)] = (140, 156, 172)
    top = rock & ~nd.binary_dilation(~rock, iterations=5)
    img[top & (blk > .62)] = (74, 132, 64)
    return img, rock, lagoon, shal

# ---------------------------------------------------------------- THE STACKS (his rule: special things are 3D): the ring's pillars, the lantern
import make_kraken as KR

def _cyl(n, S, rfun):
    zz, yy, xx = np.mgrid[0:n, 0:S, 0:S]; c = (S - 1) / 2; r = np.hypot(xx - c, yy - c); return zz, yy, xx, r, c

def pillar(seed, n=58, S=26, broken=False):
    """a great Brinekin pillar: stone drums with mortar lines, a flared foot, a carved capital, moss over the top and running down one side,
    barnacles, purple coral round its foot. Its foot is the water line."""
    KR.MATS.clear(); st = KR.mat(KR.KSTONE); stD = KR.mat(KR.hexc('#4e5c6e', '#6a7a8c', '#9eb0c2')); mo = KR.mat(KR.KMOSS); ba = KR.mat(KR.BARN)
    co = KR.mat(KR.hexc('#5a2a8a', '#8a4cc8', '#c48cf0')); cr = KR.mat(KR.KCRYS)
    rng = np.random.default_rng(seed); zz, yy, xx, r, c = _cyl(n, S, None); a = np.arctan2(yy - c, xx - c)
    top = n - 1 - (rng.integers(6, 16) if broken else 0)
    R = np.full(n, 8.6); R[:6] = 11 - np.arange(6) * .45; R[top - 5:top + 1] = 10.6; R[top - 7:top - 5] = 9.4
    wob = .45 * np.sin(a * 3 + seed) + .3 * np.sin(a * 7 + seed * 2)
    M = np.zeros((n, S, S), np.uint8); body = (r <= R[zz] + wob) & (zz <= top)
    if broken: body &= ~((zz > top - 10) & (zz > top - 10 + 9 * (np.cos(a - seed) * .5 + .5)))
    M[body] = st
    mort = body & (((zz - 6) % 9 == 0) & (zz > 6) & (zz < top - 6)); M[mort] = stD
    M[body & (zz == top - 6)] = stD
    # moss: the top, and down the side facing the sea's light (noise driven)
    nz = KR.noise3(xx / S, yy / S, zz / n, 6, seed)
    shell = body & (r > R[zz] + wob - 1.6)
    M[body & (zz >= top - 2)] = mo
    M[shell & (np.cos(a - 1.2 - seed * .7) > .2) & (nz > .05 - (zz - top + 14) * .06)] = mo
    # barnacles: little bumps on the lower half
    for _ in range(13):
        z0 = rng.integers(4, max(6, top // 2)); a0 = rng.uniform(-np.pi, np.pi); rr = R[z0] + .6
        x0, y0 = c + np.cos(a0) * rr, c + np.sin(a0) * rr; sel = (np.hypot(xx - x0, yy - y0) <= 1.3) & (np.abs(zz - z0) <= 1); M[sel] = ba
    # coral at its foot
    for _ in range(7):
        a0 = rng.uniform(-np.pi, np.pi); rr = R[2] + 1.2; x0, y0 = c + np.cos(a0) * rr, c + np.sin(a0) * rr; h = rng.integers(5, 11)
        for z in range(h):
            sel = (np.hypot(xx[z] - x0 - np.sin(z * .7 + a0) * .8, yy[z] - y0) <= 1.6 - z * .08); M[z][sel & (M[z] == 0)] = co
    if rng.random() < .7:
        a0 = rng.uniform(-np.pi, np.pi); x0, y0 = c + np.cos(a0) * 9.5, c + np.sin(a0) * 9.5; z0 = rng.integers(14, max(16, top - 10))
        for z in range(z0, z0 + 5): M[z][(np.hypot(xx[z] - x0, yy[z] - y0) <= 1.5 - (z - z0) * .25)] = cr
    return KR.shade(M, by_normal=True)

def water_foot(im, rows=7):
    """its foot fades into the sea in dithered steps (the game's 4 x 4 order), never a hard line"""
    a = np.asarray(im).copy(); H = a.shape[0]; B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
    ys = np.nonzero(a[..., 3].any(axis=1))[0]; yb = ys.max()
    for i in range(rows):
        y = yb - i; keep = 16 * (i + 1) / (rows + 1)
        for x in range(a.shape[1]):
            if B4[(y % 4) * 4 + (x % 4)] >= keep: a[y, x, 3] = 0
        # deeper blue toward the water
        sel = a[y, :, 3] > 0; a[y, sel, :3] = (a[y, sel, :3] * (.6 + .05 * i) + np.array([20, 60, 110]) * (.4 - .05 * i)).astype(np.uint8)
    return Image.fromarray(a)

PILLARS = [(1, False, 0), (2, True, 30), (3, False, 75), (4, False, 120), (5, True, 160), (6, False, 205), (8, True, 300)]
PANG = [-150, -108, -66, -28, 22, 62, 132]   # round the lagoon (deg, 0 = east): none straight south of it, so the camera sees into it

def pillars():
    frames = []
    for seed, br, deg in PILLARS:
        sl = pillar(seed, broken=br); f = KR.bake(sl, 26, deg); bb = f.getbbox(); frames.append(f.crop(bb))
    return frames

def lantern():
    """THE BRINEKIN LANTERN: a stone foot, four mossy stone posts, a stone roof with a ring on top, a purple flame inside (its colours fixed, never shaded)"""
    KR.MATS.clear(); S, n = 22, 34
    st = KR.mat(KR.KSTONE); stD = KR.mat(KR.hexc('#4e5c6e', '#6a7a8c', '#9eb0c2')); mo = KR.mat(KR.KMOSS); ba = KR.mat(KR.BARN)
    f0 = KR.mat((255, 236, 255)); f1 = KR.mat((222, 150, 255)); f2 = KR.mat((168, 84, 240)); f3 = KR.mat((112, 44, 196)); gem = KR.mat(KR.KCRYS)
    zz, yy, xx, r, c = _cyl(n, S, None); ax, ay = np.abs(xx - c), np.abs(yy - c); M = np.zeros((n, S, S), np.uint8)
    M[(zz < 3) & (np.maximum(ax, ay) <= 8.5)] = stD
    M[(zz >= 3) & (zz < 6) & (np.maximum(ax, ay) <= 7.5)] = st
    post = (np.abs(ax - 5.5) <= 1.0) & (np.abs(ay - 5.5) <= 1.0); M[(zz >= 6) & (zz < 24) & post] = st
    M[(zz >= 24) & (zz < 27) & (np.maximum(ax, ay) <= 8.5)] = stD
    for k, z in enumerate(range(27, 31)): M[(zz == z) & (np.maximum(ax, ay) <= 7.5 - k * 1.8)] = st
    ring = (zz >= 31) & (zz < 34) & (np.abs(np.hypot(xx - c, (zz - 31.5) * 1.1) - 2.2) < .9) & (ay < .9); M[ring] = st
    # moss on the roof and the foot's edge, barnacles on the posts
    nz = KR.noise3(xx / S, yy / S, zz / n, 7, 3)
    M[((zz >= 26) & (zz < 30)) & (M > 0) & (nz > -.15)] = mo
    M[(zz == 5) & (np.maximum(ax, ay) > 6) & (M > 0) & (nz > .1)] = mo
    M[(zz >= 6) & (zz < 12) & post & (nz > .62)] = ba
    # the flame: a tall teardrop, white in its heart
    fr = np.hypot(xx - c, yy - c); fz = (zz - 7) / 15.0; prof = np.where((fz >= 0) & (fz <= 1), 3.6 * np.sin(np.clip(fz, 0, 1) * np.pi) ** .8 * (1 - .35 * fz), -1)
    fl = fr <= prof; M[fl & (fr > prof - .8)] = f2; M[fl & (fr <= prof - .8)] = f1; M[fl & (fr <= prof - 1.8)] = f0
    M[(zz == 25) & (fr <= 1.2)] = gem
    sl = KR.shade(M, by_normal=False)
    strip = Image.new('RGBA', (S * n, S), (0, 0, 0, 0))
    for z, s in enumerate(sl): strip.paste(s, (z * S, 0))
    return strip, S, n

# ---------------------------------------------------------------- THE HALL'S PROPS (Nano Banana EDIT of src/_anchor-props.png: the game's own props at 8 px a game px)
# The AI drew the new ones at 13.33 px a pixel (the Beanie came back 22 x 31, his own size), but twice the size asked: each is read on its own grid
# (props_1x) and then halved (half2: the commonest colour of each 2 x 2, its silhouette kept, one navy line put back round it).
NAVY = (26, 20, 48)
PROP_BOX = {'brazier': (6, 84, 62, 66), 'brazier2': (9, 160, 59, 67), 'lamp': (80, 108, 22, 42), 'lamp2': (84, 189, 19, 38), 'lamp3': (119, 193, 25, 34),
            'pedestal': (117, 83, 35, 67), 'altar': (164, 88, 83, 62), 'disc': (260, 110, 50, 40), 'door': (323, 83, 79, 67), 'rot': (295, 174, 111, 53)}

def props_1x():
    a = np.asarray(Image.open(SRC + 'props-a.png').convert('RGB')).astype(int); G = 13.33; ox, oy = 76 % G, 447 % G
    H, W = a.shape[:2]; nx, ny = int((W - ox) / G), int((H - oy) / G); out = np.zeros((ny, nx, 3), np.uint8)
    for j in range(ny):
        for i in range(nx):
            cx, cy = int(ox + (i + .5) * G), int(oy + (j + .5) * G); out[j, i] = np.median(a[cy - 2:cy + 3, cx - 2:cx + 3].reshape(-1, 3), axis=0)
    return out

def is_key(q):
    r, g, b = [q[..., i].astype(int) for i in range(3)]; return (g > 140) & (g > r + 50) & (g > b + 50)

def half2(rgb, key):
    H, W = rgb.shape[0] // 2, rgb.shape[1] // 2; out = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            blk = rgb[2 * y:2 * y + 2, 2 * x:2 * x + 2].reshape(-1, 3); kk = key[2 * y:2 * y + 2, 2 * x:2 * x + 2].reshape(-1)
            if kk.sum() >= 3: continue
            cs = [tuple(c) for c, k in zip(blk, kk) if not k]
            best = max(set(cs), key=lambda c: (cs.count(c), -sum(int(v) for v in c)))
            # four different colours: the one nearest their mean (no speckle)
            if len(set(cs)) == len(cs) and len(cs) > 2: mu = np.mean(cs, axis=0); best = min(cs, key=lambda c: np.sum((np.array(c) - mu) ** 2))
            out[y, x] = best + (255,)
    return out

def outline(a):
    al = a[..., 3] > 0; e = np.zeros_like(al)
    e[1:] |= al[:-1]; e[:-1] |= al[1:]; e[:, 1:] |= al[:, :-1]; e[:, :-1] |= al[:, 1:]
    rim = al & ~nd_erode(al)                     # the outermost ring of the thing itself turns navy (the AI's own line was halved away)
    b = a.copy(); b[rim] = NAVY + (255,); return b

def nd_erode(m):
    from scipy import ndimage as nd
    return nd.binary_erosion(m, structure=np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))

def hall_props():
    s1 = props_1x(); key = is_key(s1); P = {}
    for k, (x, y, w, h) in PROP_BOX.items():
        sub = s1[y:y + h, x:x + w]; kk = key[y:y + h, x:x + w].copy()
        if k in ('altar', 'door'):            # (the AI left a faint grey ghost of the anchor's lamp over these two: lift its tint)
            q = sub.astype(int); ghost = (np.abs(q[..., 0] - q[..., 2]) < 40) & (q[..., 1] > q[..., 0] + 25) & (q[..., 1] > 150); kk |= ghost
        from scipy import ndimage as nd
        lab, n = nd.label(~kk)
        if n > 1:                             # only the biggest piece (no loose specks)
            sz = nd.sum(np.ones_like(lab), lab, range(1, n + 1)); big = 1 + int(np.argmax(sz)); kk |= lab != big
        im = outline(half2(sub, kk)); bb = Image.fromarray(im).getbbox(); P[k] = Image.fromarray(im).crop(bb)
    # the pedestal without its pearl (the pearl is carried away): the white pixels in the shell turn its pink
    a = np.asarray(P['pedestal']).copy(); q = a[..., :3].astype(int); w = (q.sum(axis=2) > 600) & (a[..., 3] > 0)
    a[w, :3] = (196, 150, 170); P['pedestal0'] = Image.fromarray(a)
    return P

# ---------------------------------------------------------------- THE BUILD
def read_isle():
    """the AI's island (src/isle-a.png) read on its own grid: it came back a little wider than asked (15.1 x 12.8 px a game px), mapped from its
    island's box (460-4194, 120-3703) onto the anchor's (70-316, 17-296)"""
    a = np.asarray(Image.open(SRC + 'isle-a.png').convert('RGB')).astype(int)
    ax0, ax1, ay0, ay1 = 460, 4194, 120, 3703; mx0, mx1, my0, my1 = 70, 316, 17, 296
    sx, sy = (ax1 - ax0) / (mx1 - mx0 + 1), (ay1 - ay0) / (my1 - my0 + 1); out = np.zeros((IH, IW, 3), np.uint8)
    for y in range(IH):
        cy = int(ay0 + (y - my0 + .5) * sy)
        for x in range(IW):
            cx = int(ax0 + (x - mx0 + .5) * sx)
            out[y, x] = np.median(a[cy - 2:cy + 3, cx - 2:cx + 3].reshape(-1, 3), axis=0) if 2 <= cx < a.shape[1] - 2 and 2 <= cy < a.shape[0] - 2 else (0, 255, 0)
    return out

LAGC = (192, 155)       # the lagoon's middle in the island's box (where the AI put it)
LAGR = 68               # inside this, open water (the lagoon); Koral rises at its middle

def isle():
    from scipy import ndimage as nd
    import make_pirate as P
    q = read_isle().astype(int); r, g, b = q[..., 0], q[..., 1], q[..., 2]; L = (r + g + b) / 3
    wat = ((g >= b - 12) & (g > r + 30)) | (L > 225); lab, n = nd.label(wat); out = lab == lab[0, 0]
    yy, xx = np.mgrid[0:IH, 0:IW]; rr = np.hypot(xx - LAGC[0], yy - LAGC[1])
    lagl = L > 125; lab2, _ = nd.label(lagl); lag = (lab2 == lab2[LAGC[1], LAGC[0]])
    solid = ~out & (rr > LAGR)
    chan = (yy > 124) & (yy < 172) & (xx < LAGC[0] - 50); solid[chan] = (~out & ~lag)[chan]
    solid = nd.binary_closing(nd.binary_opening(solid, iterations=1), iterations=2) & ~out
    lab3, n3 = nd.label(solid); sz = nd.sum(solid, lab3, range(1, n3 + 1)); solid = np.isin(lab3, 1 + np.nonzero(sz > 60)[0])
    # the picture: the AI's rock and lagoon; its shallows halo (blended with the key) made flat teal like every other island's, its foam kept white
    pic = np.zeros((IH, IW, 4), np.uint8); pic[..., :3] = q; pic[..., 3] = 255
    key = (g > r + 45) & (g > b + 45) & (g > 150)
    land = ~out
    foot = nd.binary_closing(land | (nd.binary_dilation(land, iterations=16) & ~key), iterations=4)
    foot = nd.binary_fill_holes(nd.binary_opening(foot, iterations=2)) | land
    halo = out & foot; foam = halo & (L > 215) & nd.binary_dilation(land, iterations=3)
    pic[halo] = (134, 213, 190, 255); pic[foam] = (232, 252, 248, 255)
    pic[~foot] = 0
    rim = halo & ~nd.binary_erosion(foot, iterations=1); pic[rim] = (232, 252, 248, 255)   # the white line round the shallows, as every island has
    # the shallows' outer edge: a dithered step out into the sea (never a hard line)
    edge = foot & ~nd.binary_erosion(foot, iterations=1)
    B4 = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4); dth = B4[yy % 4, xx % 4]
    pic[edge & ~rim & (dth >= 8), 3] = 0
    # the lagoon: flat tones (the AI's soft glow quantized to five)
    # the lagoon: drawn here from its middle out (the AI's was a soft blur): violet in the deep middle, blue, then teal at its rim, dithered between
    lg = (lag & ~solid & (rr < LAGR + 14)) | ((rr <= LAGR + 2) & ~solid)
    tones = [(196, 150, 244), (170, 160, 240), (142, 176, 234), (118, 192, 216), (134, 213, 190)]; steps = [26, 40, 52, 62]
    k = np.zeros(rr.shape);
    for i, R in enumerate(steps): k += np.clip((rr - R) / 6 + .5, 0, 1)
    lo = np.floor(k).astype(int).clip(0, 4); fr = k - lo; hi = (lo + 1).clip(0, 4); use = np.where(fr * 16 > dth, hi, lo)
    T = np.array(tones, np.uint8); pic[lg, :3] = T[use[lg]]
    Image.fromarray(pic).save(OUT + 'deep.png', optimize=True)
    # the pillars round the lagoon, on the rock: each stands where its foot is solid ground
    fr = read_pillars(pillars()); props = []; ims = []     # (2 Dec, his note: the stack bakes are only the anchor now; the Nano Banana repaint is what stands)
    for i, ((seed, br, deg), f) in enumerate(zip(PILLARS, fr)):
        ang = math.radians(PANG[i])
        best = None
        for da in (0, .12, -.12, .24, -.24):
            for R in range(LAGR + 10, LAGR + 40):
                fx, fy = int(LAGC[0] + math.cos(ang + da) * R), int(LAGC[1] + math.sin(ang + da) * R * .9)
                if solid[max(0, fy - 4):fy + 3, fx - 8:fx + 9].all(): best = (fx, fy); break
            if best: break
        fx, fy = best
        k = 'pillar%d' % i; ims.append((k, f)); props.append({'k': k, 'x': fx - f.info.get('w0', f.width) // 2 + f.info.get('ox', 0), 'y': fy - f.height + 1, 'base': fy, 'flip': False})
    sheet, rects = P.atlas(ims); sheet.save(OUT + 'props.png', optimize=True)
    walk = np.zeros((IH, IW), bool)
    I = {'name': 'Brinekin Deep', 'x': AT[0] - IW // 2, 'y': AT[1] - IH // 2, 'w': IW, 'h': IH, 'props': props, 'land': [], 'walk': P.rle(walk), 'solid': P.rle(solid),
         'lagoon': [LAGC[0], LAGC[1], LAGR]}
    chk = Image.fromarray(pic).copy(); bg = Image.new('RGBA', chk.size, (26, 74, 140, 255)); bg.alpha_composite(chk)
    for pr, (k, f) in zip(props, ims): bg.alpha_composite(f, (pr['x'], pr['y']))
    bg.resize((IW * 3, IH * 3), Image.NEAREST).save(ART + '_check-isle-3x.png')
    m = np.zeros((IH, IW, 3), np.uint8); m[solid] = (200, 80, 80); Image.fromarray(m).resize((IW * 2, IH * 2), Image.NEAREST).save(ART + '_check-isle-solid.png')
    return I, rects

def door_slab():
    """the sanctum door: one slab of the light blue-grey stone (its own blocks, moss along its top lip), a carved crab, four round sockets that light
    one by one (the game draws their glow)"""
    W, H = 34, 30; a = np.zeros((H, W, 4), np.uint8)
    S0, S1, S2, S3 = (78, 92, 110), (110, 128, 146), (150, 168, 184), (186, 202, 214); MO, MOD = (82, 140, 64), (52, 98, 56)
    a[:, :] = S1 + (255,)
    for y in range(H):
        for x in range(W):
            row = (y - 2) // 7; bx = (x + (row % 2) * 6) % 12
            if y > 2 and ((y - 2) % 7 == 0 or bx == 0): a[y, x, :3] = S0
            elif y > 2 and ((y - 2) % 7 == 1 or bx == 1): a[y, x, :3] = S2
    a[0:2, :, :3] = S2; a[0, :, :3] = MO
    for x in range(W):
        if (x * 7) % 5 < 2: a[1, x, :3] = MOD
        if (x * 3) % 7 == 0: a[2, x, :3] = MO
    crab = ['..XX......XX..', '.X..X....X..X.', '.X.XX....XX.X.', '..X..XXXX..X..', '....XXXXXX....', '...X.XXXX.X...', '..X..X..X..X..', '.X...X..X...X.']
    ox, oy = 10, 16
    for j, row in enumerate(crab):
        for i, ch in enumerate(row):
            if ch == 'X':
                a[oy + j, ox + i, :3] = S0
                if j + 1 < len(crab) and crab[j + 1][i] != 'X' and oy + j + 1 < H: a[oy + j + 1, ox + i, :3] = S3
    sock = []
    for i in range(4):
        cx = 6 + i * 7; cy = 8
        for y in range(cy - 2, cy + 3):
            for x in range(cx - 2, cx + 3):
                d = (x - cx) ** 2 + (y - cy) ** 2
                if d <= 5: a[y, x, :3] = (26, 20, 48) if d >= 4 else (40, 30, 64)
        sock.append([cx, cy])
    a = outline(a); return Image.fromarray(a), sock

def altar_stack():
    """THE ALTAR the lantern stands on: a stepped stone plinth (a stack baked from the front, the lantern's own stone), moss on its steps, a carved band"""
    KR.MATS.clear(); S, n = 44, 20; st = KR.mat(KR.KSTONE); stD = KR.mat(KR.hexc('#4e5c6e', '#6a7a8c', '#9eb0c2')); mo = KR.mat(KR.KMOSS); cr = KR.mat(KR.KCRYS)
    zz, yy, xx, r, c = _cyl(n, S, None); ax, ay = np.abs(xx - c), np.abs(yy - c); M = np.zeros((n, S, S), np.uint8)
    M[(zz < 4) & (ax <= 20) & (ay <= 13)] = stD
    M[(zz >= 4) & (zz < 8) & (ax <= 17) & (ay <= 11)] = st
    M[(zz >= 8) & (zz < 16) & (ax <= 14) & (ay <= 9)] = st
    M[(zz >= 11) & (zz < 13) & (ax <= 14.5) & (ay <= 9.5)] = stD
    M[(zz >= 16) & (zz < 19) & (ax <= 16) & (ay <= 10.5)] = st
    nz = KR.noise3(xx / S, yy / S, zz / n, 8, 5)
    edge_ = (np.maximum(ax / 20, ay / 13) > .78) | (np.maximum(ax / 17, ay / 11) > .8) & (zz >= 4)
    M[(M > 0) & ((zz == 3) | (zz == 7) | (zz == 18)) & (nz > .3) & edge_] = mo
    M[(zz >= 8) & (zz < 11) & (ay > 8.2) & (ay <= 9) & ((xx % 6) == 2)] = cr
    sl = KR.shade(M, by_normal=False); f = KR.bake(sl, S, 0); return f.crop(f.getbbox())

def node_stack():
    """THE LIGHT-STONES of the mirror room (2 Dec, his note: a harder light puzzle): a round stone plinth with a crystal cluster on it. The beam
    passes through one and it lights (the game draws the glow over it: hall-props 'node')"""
    KR.MATS.clear(); S, n = 16, 21; st = KR.mat(KR.KSTONE); stD = KR.mat(KR.hexc('#4e5c6e', '#6a7a8c', '#9eb0c2')); mo = KR.mat(KR.KMOSS); cr = KR.mat(KR.KCRYS)
    zz, yy, xx, r, c = _cyl(n, S, None); M = np.zeros((n, S, S), np.uint8); a = np.arctan2(yy - c, xx - c)
    M[(zz < 2) & (r <= 6.6)] = stD; M[(zz >= 2) & (zz < 5) & (r <= 5.4)] = st; M[(zz == 4) & (r <= 5.4) & (r > 4.2) & (np.cos(a * 3) > .2)] = mo
    crL = KR.mat(KR.hexc('#9a5ae0', '#d496ff', '#f8e6ff'))        # (the lit face: each crystal light on its left, dark on its right)
    for (ox, oy, rr, h) in ((0, 0, 1.9, 15), (3.4, 1.0, 1.15, 9), (-3.3, .8, 1.1, 8), (.4, -2.6, 1.0, 6)):
        d = np.hypot(xx - c - ox, yy - c - oy)
        for z in range(5, 5 + h):
            k = (z - 5) / h; rad = rr if k < .7 else rr * (1 - (k - .7) / .3) + .3
            sel = (d[z] <= rad) & (M[z] == 0); M[z][sel & (xx[z] < c + ox)] = crL; M[z][sel & (xx[z] >= c + ox)] = cr
    sl = KR.shade(M, by_normal=False); f = KR.bake(sl, S, 0); return f.crop(f.getbbox())

def stub_stack():
    """a fallen pillar's stump in the mirror room: it stops the beam (and you). The ring's own stone, mortar rings, moss on its broken top, barnacles"""
    KR.MATS.clear(); S, n = 18, 25; st = KR.mat(KR.KSTONE); stD = KR.mat(KR.hexc('#4e5c6e', '#6a7a8c', '#9eb0c2')); mo = KR.mat(KR.KMOSS); ba = KR.mat(KR.BARN)
    co = KR.mat(KR.hexc('#5a2a8a', '#8a4cc8', '#c48cf0'))
    zz, yy, xx, r, c = _cyl(n, S, None); a = np.arctan2(yy - c, xx - c); M = np.zeros((n, S, S), np.uint8)
    top = 19 + 4 * np.cos(a - .8) + 1.2 * np.sin(a * 5)
    M[(zz < 3) & (r <= 7.8)] = stD; body = (zz >= 3) & (r <= 6.3 + .3 * np.sin(a * 4)) & (zz <= top); M[body] = st
    M[body & (zz % 6 == 2)] = stD
    M[body & (zz >= top - 1.5)] = mo
    nz = KR.noise3(xx / S, yy / S, zz / n, 6, 4); M[body & (r > 5.2) & (nz > .35) & (zz > top - 7)] = mo
    rng = np.random.default_rng(9)
    for _ in range(6):
        z0 = rng.integers(4, 12); a0 = rng.uniform(-np.pi, np.pi); x0, y0 = c + np.cos(a0) * 6.6, c + np.sin(a0) * 6.6
        M[(np.hypot(xx - x0, yy - y0) <= 1.1) & (np.abs(zz - z0) <= 1)] = ba
    for _ in range(4):
        a0 = rng.uniform(-np.pi, np.pi); x0, y0 = c + np.cos(a0) * 7.6, c + np.sin(a0) * 7.6; h = rng.integers(4, 8)
        for z in range(h): M[z][(np.hypot(xx[z] - x0, yy[z] - y0) <= 1.3 - z * .1) & (M[z] == 0)] = co
    sl = KR.shade(M, by_normal=True); f = KR.bake(sl, S, 0); return f.crop(f.getbbox())

def hall():
    a = np.asarray(Image.open(SRC + 'hall-a.png').convert('RGB')).astype(int); H, W = a.shape[:2]; sx, sy = W / HW, H / HH
    out = np.zeros((HH, HW, 3), np.uint8)
    for y in range(HH):
        cy = int((y + .5) * sy)
        for x in range(HW):
            cx = int((x + .5) * sx); out[y, x] = np.median(a[cy - 1:cy + 2, cx - 1:cx + 2].reshape(-1, 3), axis=0)
    Image.fromarray(out).save(OUT + 'hall.png', optimize=True)
    m = walk_mask(); w = np.zeros((HH, HW, 3), np.uint8); w[m] = 255; Image.fromarray(w).save(OUT + 'hall-walk.png', optimize=True)

def build():
    import make_pirate as P
    hall(); I, irects = isle()
    HP = hall_props(); HP['door'], sock = door_slab(); HP['altar'] = altar_stack(); HP['node'] = node_stack(); HP['stub'] = stub_stack()
    sheet, rects = P.atlas(list(HP.items())); sheet.save(OUT + 'hall-props.png', optimize=True)
    st, S, n = lantern(); st.save(OUT + 'lantern.png', optimize=True)
    J = {'isle': dict(I, rects=irects), 'hall': {'w': HW, 'h': HH, 'rooms': ROOMS, 'spots': SPOTS, 'rects': rects, 'sock': sock},
         'lantern': {'s': S, 'n': n}}
    json.dump(J, open(OUT + 'deep.json', 'w'), separators=(',', ':'))
    print('isle', I['x'], I['y'], 'props', len(I['props']), 'hall props', list(rects))

# ---------------------------------------------------------------- THE RING'S PILLARS, REPAINTED (2 Dec, his note: "they have 0 detail. redo them in nano banana pro")
# The stack-baked pillars (pillars(), above) are the anchor: each at its true game size, 8 screen px a game px, on #00FF00, in a 1:1 sheet. Nano Banana Pro
# repaints them as grand carved Brinekin stone (src/pillars-a.png, koral-c.png as its colour reference); read back on the anchor's own grid, snapped to
# a flat palette, keyed out from the edges (never magenta), outlined, and their foot faded into the water in dithered steps.
PA_K, PA_W = 8, 168
PA_ROWS = [[0, 2, 3, 5], [1, 4, 6]]

def pillar_slots(frames):
    """where each pillar sits in the 1x anchor sheet: bottoms on a common line per row, centred in equal columns"""
    slots = {}; y = 8
    for row in PA_ROWS:
        h = max(frames[i].height for i in row); cw = PA_W // len(row)
        for j, i in enumerate(row):
            f = frames[i]; x = j * cw + (cw - f.width) // 2; slots[i] = (x, y + h - f.height, f.width, f.height)
        y += h + 14
    return slots

def pillar_anchor():
    fr = pillars(); sl = pillar_slots(fr)
    a = Image.new('RGBA', (PA_W, PA_W), (0, 255, 0, 255))
    for i, f in enumerate(fr): a.alpha_composite(f, sl[i][:2])
    a.convert('RGB').save(ART + '_pillars-anchor-1x.png')
    a.convert('RGB').resize((PA_W * PA_K, PA_W * PA_K), Image.NEAREST).save(SRC + '_anchor-pillars.png')
    r = Image.open('../mafia2-art/kraken/koral-concepts/koral-c.png').convert('RGB'); r.thumbnail((1376, 1376)); r.save(SRC + '_ref-koral.png')
    print('pillar anchor', PA_W * PA_K, sl)

PA_SRC = SRC + 'pillars-a.png'     # Nano Banana Pro (came back nano_banana_2), 2048 x 2048: 12.19 px a game px, its grid on the anchor's (checked: edges at k x 12.19)
PA_PAD = 5                         # read a little round each slot: its coral spills past the old silhouette

def read_pillars(base):
    """the AI's pillars on the anchor's own grid: each game px = the median of the middle of its cell; the green keyed out by a flood from the box's
    edges (never magenta), only the biggest piece kept, snapped to one flat palette for all seven, a navy line round each, the foot faded into the water"""
    from scipy import ndimage as nd
    a = np.asarray(Image.open(PA_SRC).convert('RGB')).astype(int); G = a.shape[1] / PA_W
    sl = pillar_slots(base); out = []
    cells = {}
    for i in range(len(base)):
        x0, y0, w, h = sl[i]; X0, Y0, W, H = x0 - PA_PAD, y0 - PA_PAD, w + 2 * PA_PAD, h + PA_PAD + 2
        q = np.zeros((H, W, 3), np.uint8)
        for j in range(H):
            for k in range(W):
                cx, cy = int((X0 + k + .5) * G), int((Y0 + j + .5) * G); q[j, k] = np.median(a[cy - 2:cy + 3, cx - 2:cx + 3].reshape(-1, 3), axis=0)
        cells[i] = q
    # one palette for all of them (the AI's colours, flat): median-cut over every pillar pixel
    qi = lambda q: (q[..., 1].astype(int) > 200) & (q[..., 0].astype(int) < 100) & (q[..., 2].astype(int) < 100)   # (the key is #00FF00: the light moss is 138,208,96 and must stay)
    px = np.concatenate([cells[i][~qi(cells[i])] for i in cells]).reshape(-1, 1, 3).astype(np.uint8)
    P0 = [c for _, c in Image.fromarray(px).quantize(48, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').getcolors(4096)]
    p2 = px.reshape(-1, 3).astype(int); pink = p2[(p2[:, 0] > p2[:, 1] + 50) & (p2[:, 0] > p2[:, 2] - 10)]   # (the red-pink coral: too few pixels for the big cut, kept apart)
    if len(pink) > 8: P0 += [c for _, c in Image.fromarray(pink.reshape(-1, 1, 3).astype(np.uint8)).quantize(3, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').getcolors(4096)]
    PAL_ = np.array(P0, int)
    snapf = lambda q: PAL_[np.argmin(((q[..., None, :].astype(int) - PAL_[None, None]) ** 2).sum(-1), axis=-1)].astype(np.uint8)
    for i in range(len(base)):
        q = cells[i]; key = qi(q)
        lab, n = nd.label(key); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
        bg = np.isin(lab, list(edge)); body = ~bg
        lab2, n2 = nd.label(body)
        if n2 > 1: sz = nd.sum(body, lab2, range(1, n2 + 1)); body = lab2 == 1 + int(np.argmax(sz))
        body = nd.binary_fill_holes(body)
        snap = snapf(q)
        im = np.zeros(q.shape[:2] + (4,), np.uint8); im[body, :3] = snap[body]; im[body, 3] = 255
        f = Image.fromarray(im); bb = f.getbbox(); f = f.crop(bb)          # (its own navy line, read 1:1: an extra ring would eat the coral's tips)
        f = water_foot(f, rows=6); f.info['ox'] = bb[0] - PA_PAD; f.info['w0'] = w   # (where its left edge is against the old pillar's: the column stays where it stood)
        out.append(f)
    return out

def isle_anchor():
    img, *_ = isle_blockout(); Image.fromarray(img).save(ART + '_isle-blockout-1x.png')
    Image.fromarray(img).resize((IW * KI, IH * KI), Image.NEAREST).save(SRC + '_anchor-isle.png')
    a = Image.open('assets/sea/rock.png').convert('RGBA'); o = Image.new('RGBA', a.size, (0, 255, 0, 255)); o.alpha_composite(a)
    o.convert('RGB').resize((a.width * KI // 2, a.height * KI // 2), Image.NEAREST).save(SRC + '_ref-rock.png')

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if what in ('anchor',): anchor()
    if what in ('all', 'build'): build()
    if what in ('isle_anchor',): isle_anchor()
    if what in ('pillar_anchor',): pillar_anchor()
    if what in ('hprops',):
        P = hall_props(); W = sum(p.width + 3 for p in P.values()); H = max(p.height for p in P.values()); c = Image.new('RGBA', (W, H), (60, 104, 108, 255)); x = 0
        for p in P.values(): c.alpha_composite(p, (x, H - p.height)); x += p.width + 3
        c.resize((W * 4, H * 4), Image.NEAREST).save(ART + '_hprops-4x.png')
    if what in ('stacks', 'all'):
        fr = pillars(); W = sum(f.width + 2 for f in fr); H = max(f.height for f in fr); sh = Image.new('RGBA', (W, H)); x = 0
        for f in fr: sh.alpha_composite(f, (x, H - f.height)); x += f.width + 2
        sh.save(ART + '_pillars.png'); sh.resize((W * 4, H * 4), Image.NEAREST).save(ART + '_pillars-4x.png')
        st, S, n = lantern(); st.save(OUT + 'lantern.png', optimize=True)
        tt = Image.new('RGBA', ((S + 6) * 8, S + n + 8)); 
        for i in range(8): f = KR.bake([st.crop((z * S, 0, z * S + S, S)) for z in range(n)], S, i * 45); tt.alpha_composite(f, (i * (S + 6), 0))
        tt.resize((tt.width * 5, tt.height * 5), Image.NEAREST).save(ART + '_lantern-turn-5x.png')
