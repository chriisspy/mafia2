"""AMETHYST CAY, the whole island (1 Dec 2026, World Update 3, his ask: "a whole island you can explore, that you can go up a mountain ... depth ...
trees covering the mountain and the volcano being 3D too"). Everything amethyst.js draws.

  THE GROUND  assets/amethyst/ground.png   900 x 1100, one picture: the island in TERRACES (four heights) seen top-down with FRONT-FACING cliff walls,
                                           the classic style of the town (never isometric). Built here from pieces Nano Banana Pro painted on his own
                                           town art (the 8-px anchor, mafia2-art/sea/src/_anchor-ground.png), each read on the AI's OWN grid (16 screen px
                                           = one game px) and snapped to flat colours:
                                             src/ground-a.png  four swatches: black sand, jungle floor, cracked volcanic rock (the ash path is this rock
                                                               lightened). The fourth (flagstones) came out off-scale (slabs 15-25 px): not used.
                                             src/cliff-a.png   two front-facing cliff strips (brown: turned to the island's dark violet basalt here, the
                                                               moss lip kept green), two stone stairs, one ash cliff strip with crystals (the summit's)
                                           The terraces, their faces, the stairs, the haze on the lower levels (darker, bluer the lower you are), the
                                           shadow under every cliff, the shallows and foam round the coast and the path are all laid out here.
  THE MASK    assets/amethyst/walk.png     R = where feet may go (the faces are never floor: you change level only on the stairs; a 3 px rail along
                                           every level's edge), G = the height: 0 sea, 60 + 50 x level on land (amethyst.js reads it once),
                                           B = the ground's stuff x 60 (1 black sand, 2 jungle dirt, 3 the ash path, 0 rock/stairs/faces/jetty: footprints).
  PROPS       assets/amethyst/hall-props.png  trees (palms, jungle trees, dark pines, ferns, banana), crystals, boulders, spires, the cave: Nano Banana
                                           Pro on the sea's prop anchor (his own town trees and the boy for the size), read on the AI's grid
                                             src/trees-a.png, src/rocks-a.png (the rope bridge and the lava pool were made too and are not used)
  THE VOLCANO assets/amethyst/volcano.png  a SPRITE STACK modelled here (his rule: special things are 3D): basalt in three tones, lava runnels from a
                                           glowing crater, purple crystals on its flanks. The game bakes it once (index.html stackFrame, the navy line).
  AT SEA      assets/amethyst/amethyst.png + props.png   the same island from above, small, for the sea map (made the same way at 0.42 x, its
                                           own little stack volcano and trees read at half size)
  JSON        assets/amethyst/amethyst.json  where everything stands, the stairs, the spots, the sea island's masks.

Run from the mafia2 folder:  python -I tools/make_amethyst.py [check]      (check sheets go to mafia2-art/amethyst/_check-*.png)
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import make_projects as mpj
import make_pirate as mpi
import make_pets as mp

OUT, ART = 'assets/amethyst/', '../mafia2-art/amethyst/'
SRC = ART + 'src/'
ARGS = sys.argv[1:]
NAVY = (26, 20, 48)
os.makedirs(OUT, exist_ok=True); os.makedirs(ART + 'out', exist_ok=True)
W, H = 900, 1100
FH = 40                       # how tall one level's cliff face is (game px)


# ------------------------------------------------------------------ reading the AI's pictures
def sheet(name, cell, top=0):
    a = np.asarray(Image.open(SRC + name).convert('RGB'))[top:]
    return mpj.sample(a, cell)


def bands(fg, axis):
    """runs of rows (axis 0) / columns (axis 1) with something in them"""
    on = fg.any(axis=1 - axis); out = []; i = 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            out.append((i, j)); i = j
        else: i += 1
    return out


def flat(rgb, n):
    return np.asarray(Image.fromarray(np.ascontiguousarray(rgb)).quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))


def swatches():
    sm = sheet('ground-a.png', 16, 896); fg = ~mpi.is_bg_tight(sm); out = []
    for y0, y1 in bands(fg, 0):
        for x0, x1 in bands(fg[y0:y1], 1):
            if (y1 - y0) * (x1 - x0) > 2000: out.append(flat(sm[y0 + 1:y1 - 1, x0 + 1:x1 - 1], 18))
    sand, jung, rock, flag = out
    Image.fromarray(flag).save(ART + 'rejects/flagstones-offscale.png')
    return sand, jung, rock


def cliffs():
    sm = sheet('cliff-a.png', 16, 896); fg = ~mpi.is_bg_tight(sm); pieces = []
    for y0, y1 in bands(fg, 0):
        for x0, x1 in bands(fg[y0:y1], 1):
            if (x1 - x0) > 12 and (y1 - y0) > 12: pieces.append((y0, x0, sm[y0:y1, x0:x1].copy(), fg[y0:y1, x0:x1].copy()))
    print('cliff pieces', [(p[0], p[1], p[2].shape[:2]) for p in pieces])
    return pieces


def basalt(rgb, keep_green=True, light=1.0):
    """the AI's brown cliff turned to the island's dark violet basalt; the moss stays green"""
    f = rgb.astype(float) / 255; mx, mn = f.max(-1), f.min(-1); v = mx
    g = (f[..., 1] > f[..., 0] + .04) & (f[..., 1] > f[..., 2] + .02)
    lum = (f[..., 0] * .3 + f[..., 1] * .55 + f[..., 2] * .15)
    ramp = np.array([[14, 12, 24], [26, 22, 40], [40, 34, 60], [58, 50, 84], [82, 72, 112], [112, 100, 146]], float)
    t = np.clip(lum * 1.9 * light, 0, .999) * (len(ramp) - 1); i = t.astype(int); k = (t - i)[..., None]
    out = ramp[i] * (1 - k) + ramp[np.minimum(i + 1, len(ramp) - 1)] * k
    if keep_green: out[g] = rgb[g] * .85
    return np.clip(out, 0, 255).astype(np.uint8)


# ------------------------------------------------------------------ props
TREES = {'palm': (0, 50), 'palm2': (42, 79), 'jtree': (76, 131), 'palm3': (124, 151), 'pine': (151, 181), 'pine2': (179, 210), 'pine3': (210, 238)}   # row 1 (x ranges on the 22.95 grid)
TREES2 = {'fern': (109, 166), 'fern2': (167, 194), 'banana': (194, 238)}                                                                             # row 2
ROCKS = {'crystal': (2, 3, 44, 46), 'crystal2': (55, 5, 34, 36), 'crystal3': (106, 12, 24, 24), 'cave': (138, 0, 100, 70), 'boulder': (0, 48, 46, 40), 'rock': (54, 56, 26, 22),
         'rocks': (88, 42, 47, 38), 'spire': (142, 70, 38, 62)}


N4 = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], bool)


def magish(q, sat=60, eq=30):
    """magenta at any brightness: red and blue alike, green well under both (the crystals' purple has blue well over red)"""
    r, g, b = q[..., 0], q[..., 1], q[..., 2]
    return (np.abs(r - b) < eq) & (np.minimum(r, b) - g > sat)


def outside(rgb, soft=False, peel=2):
    """(1 Dec 2026, his note: "stop using magenta for the cut out colour ... still magenta on some of the edges of the rocks ... also its removed
    some magenta on the crystal") The AI's sheets are painted on magenta, so the background is found by FLOOD FILL FROM THE BORDER only: the
    magenta (and the big crystal's haze) joined to the outside goes, nothing inside a prop is ever tested. Then the fringe the AI blended into
    the magenta along that edge is peeled off (two passes): on rock and leaves anything pink-tinted; on a crystal (soft) only the dark blends
    and the near-black-green ones, so its own pinks and lilacs stay. Returns the mask of what is kept."""
    q = rgb.astype(int); cand = magish(q) & (q[..., 1] < 115)
    seed = np.zeros(cand.shape, bool); seed[0] = seed[-1] = True; seed[:, 0] = seed[:, -1] = True; seed &= cand
    if not soft: seed |= magish(q, 150, 40) & (q[..., 1] < 60)      # (leaves and rock: the sheet's own pure magenta showing through a gap between leaves is a hole too)
    bg = nd.binary_propagation(seed, structure=N4, mask=cand)
    if soft: tint = (magish(q, 30, 45) & (np.maximum(q[..., 0], q[..., 2]) < 200)) | ((q[..., 1] < 25) & (q[..., 0] > 70))
    else: tint = np.minimum(q[..., 0], q[..., 2]) - q[..., 1] > 25
    for _ in range(peel):
        edge = nd.binary_dilation(bg, structure=N4) & ~bg & tint
        if not edge.any(): break
        bg |= edge
    return ~bg


def cutout(sm, box, bgf=None, key_glow=False):
    """one prop off an AI sheet (bgf is no longer used: see outside()). Specks under 6 px go, and so do bits of the NEXT prop on the sheet that
    stray into this box (a piece touching the box's side that is not the biggest piece)"""
    x, y, w, h = box; rgb = sm[y:y + h, x:x + w]; m = outside(rgb, soft=key_glow)
    lab, n = nd.label(m); sizes = nd.sum(m, lab, range(1, n + 1)); keep = np.zeros_like(m); big = int(np.argmax(sizes)) + 1 if n else 0
    for i, s in enumerate(sizes, 1):
        if s < 6: continue
        if i != big and s < sizes[big - 1] * .35:
            xs = np.nonzero((lab == i).any(0))[0]
            if xs.min() == 0 or xs.max() == w - 1: continue
        keep |= lab == i
    fill = rgb.copy(); fill[~keep] = np.median(rgb[keep].reshape(-1, 3), axis=0).astype(np.uint8)    # (the flat colours from the prop's own pixels: magenta never gets a slot)
    P = mpi.flat(fill, keep, 28); P = P.crop(P.getbbox()); return P


def shadowed(P):
    """his flat 2 px drop shadow under whatever touches the ground (south.js propImg does it at run time; baked here)"""
    a = np.asarray(P).copy(); h, w = a.shape[:2]; c = np.zeros((h + 2, w, 4), np.uint8); c[:h] = a; al = a[..., 3] > 0
    ys = np.nonzero(al.any(1))[0]; base = ys.max()
    for x in range(w):
        col = np.nonzero(al[:, x])[0]
        if len(col) and col.max() >= base - 2:
            for k in (1, 2):
                if c[col.max() + k, x, 3] == 0: c[col.max() + k, x] = (18, 28, 58, 96)
    return Image.fromarray(c), int(base)


def props(cell_t=22.95, cell_r=22.95, cave_cell=30.0):
    out = {}
    sm = sheet('trees-a.png', cell_t); bgf = mpi.is_bg
    for name, (x0, x1) in TREES.items():
        sub = sm[:80, x0:x1]; P = cutout(sub, (0, 0, sub.shape[1], sub.shape[0]), bgf); out[name] = P
    for name, (x0, x1) in TREES2.items():
        sub = sm[80:, x0:x1]; P = cutout(sub, (0, 0, sub.shape[1], sub.shape[0]), bgf); out[name] = P
    sm = sheet('rocks-a.png', cell_r)
    for name, box in ROCKS.items():
        if name == 'cave': continue
        out[name] = cutout(sm, box, key_glow=name.startswith('crystal'))
    big = sheet('rocks-a.png', cave_cell); k = cell_r / cave_cell; x, y, w, h = ROCKS['cave']
    out['cave'] = cutout(big, (int(x * k), int(y * k), int(w * k) + 2, int(h * k) + 2))
    for k_, P in out.items(): P.save(ART + 'out/p-' + k_ + '.png')
    print('props', {k_: P.size for k_, P in out.items()})
    return out


# ------------------------------------------------------------------ the island's shape
def blob(cx, cy, rx, ry, seed, amp=.07, w=W, h=H, s=1.0):
    rs = np.random.RandomState(seed); ks = [(k, rs.uniform(0, 6.28), amp * rs.uniform(.4, 1) / (1 + .35 * k)) for k in range(2, 9)]
    yy, xx = np.mgrid[0:h, 0:w]; dx, dy = (xx - cx * s) / (rx * s), (yy - cy * s) / (ry * s); th = np.arctan2(dy, dx); r = 1 + sum(a * np.sin(k * th + p) for k, p, a in ks)
    return dx * dx + dy * dy <= r * r


def shift(m, dy):
    o = np.zeros_like(m)
    if dy > 0: o[dy:] = m[:-dy]
    elif dy < 0: o[:dy] = m[-dy:]
    else: o[:] = m
    return o


def drop(m, n):
    """everything a cliff of height n under the edge of m covers"""
    o = m.copy()
    for d in range(1, n + 1): o |= shift(m, d)
    return o


def tile(sw, h, w, seed=0):
    """a swatch laid edge to edge, mirrored every other time (no seams), started somewhere different for each use"""
    t = np.concatenate([sw, sw[:, ::-1]], 1); t = np.concatenate([t, t[::-1]], 0); rs = np.random.RandomState(seed)
    oy, ox = rs.randint(0, t.shape[0]), rs.randint(0, t.shape[1])
    ny, nx = (h + oy) // t.shape[0] + 2, (w + ox) // t.shape[1] + 2
    return np.tile(t, (ny, nx, 1))[oy:oy + h, ox:ox + w]


def noise(h, w, seed, scale=60):
    rs = np.random.RandomState(seed); g = rs.rand(h // scale + 3, w // scale + 3)
    return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize(((w // scale + 3) * scale, (h // scale + 3) * scale), Image.BICUBIC))[:h, :w] / 255.


def path_mask(pts, w, h, rad):
    m = np.zeros((h, w), bool); yy, xx = np.mgrid[0:h, 0:w]
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        n = int(math.hypot(x1 - x0, y1 - y0) / 2) + 1
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            a, b = int(max(0, y - rad - 1)), int(min(h, y + rad + 2)); c, d = int(max(0, x - rad - 1)), int(min(w, x + rad + 2))
            m[a:b, c:d] |= (xx[a:b, c:d] - x) ** 2 + (yy[a:b, c:d] - y) ** 2 <= rad * rad
    return m


def smooth_path(pts, k=6):
    """a Catmull-Rom curve through the points: the path winds, it does not zigzag"""
    out = []
    P = [pts[0]] + pts + [pts[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = map(np.array, P[i - 1:i + 3])
        for t in np.linspace(0, 1, k, endpoint=False):
            t2, t3 = t * t, t * t * t
            out.append(tuple(.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)))
    out.append(pts[-1]); return out


# ------------------------------------------------------------------ THE HALL (the island you walk on)
def build(s=1.0, fh=FH, seed=0, sw=None, cl=None, mini=False):
    w, h = int(round(W * s)), int(round(H * s)); B = lambda *a: blob(*a, w=w, h=h, s=s)
    R0 = B(450, 582, 400, 442, 11, .07)
    R1 = B(450, 605, 322, 250, 12, .09) & shift(nd.binary_erosion(R0, iterations=int(14 * s) or 1), -fh)
    R2 = B(462, 505, 228, 162, 13, .10) & shift(nd.binary_erosion(R1, iterations=int(12 * s) or 1), -fh)
    R3 = B(450, 440, 152, 88, 14, .08) & shift(nd.binary_erosion(R2, iterations=int(12 * s) or 1), -fh)
    R = [R0, R1, R2, R3]
    for i in range(1, 4):                                          # one piece each, no holes
        lab, n = nd.label(R[i]); R[i] = nd.binary_fill_holes(lab == 1 + int(np.argmax(nd.sum(R[i], lab, range(1, n + 1)))))
    F = [None] + [drop(R[k], fh) & ~R[k] for k in (1, 2, 3)]       # each level's front face
    own = np.full((h, w), -1, np.int8); own[R0] = 0
    for k in (1, 2, 3): own[R[k] | F[k]] = k
    face = np.zeros((h, w), bool)
    for k in (1, 2, 3): face |= F[k] & (own == k)
    # THE STAIRS: one through each face, where the path crosses it (x in hall px)
    SX = [None, 420, 572, 402]; stairs = {}
    for k in (1, 2, 3):
        x = int(round(SX[k] * s)); col = np.nonzero(F[k][:, x])[0]; bot = int(col.max()); top = int(np.nonzero(R[k][:, x])[0].max())
        stairs[k] = {'x': x, 'top': top, 'bot': bot}
    # THE PATH: jetty -> camp -> stairs 1 -> along level 1 -> stairs 2 -> level 2 -> stairs 3 -> the cave mouth
    st = lambda k, d: (stairs[k]['x'] / s, (stairs[k]['bot'] if d else stairs[k]['top']) / s)
    jet = 462
    pts = [(jet, 1052), (458, 1010), (436, 962), st(1, 1)[0:1] + (st(1, 1)[1] + 4,)]
    p1 = [st(1, 0), (440, st(1, 0)[1] - 22), (505, 790), (560, st(2, 1)[1] + 34), (st(2, 1)[0], st(2, 1)[1] + 4)]
    p2 = [st(2, 0), (560, st(2, 0)[1] - 18), (505, 612), (430, 592), (st(3, 1)[0], st(3, 1)[1] + 4)]
    p3 = [st(3, 0), (414, st(3, 0)[1] - 10), (438, 500), (450, 494)]
    segs = [smooth_path(p) for p in (pts, p1, p2, p3)]
    P = np.zeros((h, w), bool)
    for sg in segs: P |= path_mask([(x * s, y * s) for x, y in sg], w, h, max(2, 6.5 * s))
    for k in (1, 2, 3): P &= ~F[k]                                 # (the stairs are the path through a face)
    return dict(w=w, h=h, s=s, R=R, F=F, own=own, face=face, stairs=stairs, path=P, segs=segs, jet=jet, fh=fh)


def compose(L, sw, cl, mini=False):
    w, h, s, R, F, own, fh = L['w'], L['h'], L['s'], L['R'], L['F'], L['own'], L['fh']
    sand, jung, rock = sw
    ash = np.clip(rock.astype(float) * 1.55 + np.array([18, 14, 22]), 0, 255).astype(np.uint8)
    img = np.zeros((h, w, 4), np.uint8); rgb = np.zeros((h, w, 3), float)
    T = {n: tile(t, h, w, i).astype(float) for i, (n, t) in enumerate([('sand', sand), ('jung', jung), ('rock', rock), ('ash', ash)])}
    n1, n2 = noise(h, w, 5, max(8, int(70 * s))), noise(h, w, 6, max(6, int(45 * s)))
    sea = own < 0; dcoast = nd.distance_transform_edt(~sea)
    lv0 = own == 0; beach = dcoast < (34 + 14 * n1) * s
    rgb[lv0] = np.where(beach[lv0, None], T['sand'][lv0], T['jung'][lv0])
    l1 = own == 1; rgb[l1] = np.where((n2[l1] > .66)[:, None], T['rock'][l1], T['jung'][l1])
    l2 = own == 2; rgb[l2] = np.where((n1[l2] > .45)[:, None], T['rock'][l2], T['jung'][l2])
    l3 = own == 3; rgb[l3] = np.where((n2[l3] > .78)[:, None], T['jung'][l3], T['rock'][l3])
    top = ~L['face'] & ~sea; pth = L['path'] & top
    rgb[pth] = T['ash'][pth]
    # (1 Dec 2026, footprints) what each pixel is made of, for amethyst.js: 1 black sand, 2 jungle floor (dirt), 3 the ash path; 0 rock, faces, stairs
    mat = np.zeros((h, w), np.uint8); mat[lv0 & beach] = 1; mat[lv0 & ~beach] = 2
    for lk, sel in ((1, l1 & ~(n2 > .66)), (2, l2 & ~(n1 > .45)), (3, l3 & (n2 > .78))): mat[sel] = 2
    mat[pth] = 3
    edge = pth & ~nd.binary_erosion(pth, iterations=1); rgb[edge] = rgb[edge] * .62 + np.array([10, 8, 14])
    # THE FACES: each column of a face reads the cliff strip from its top (the moss lip) down to its foot
    strip = [p for p in cl if p[2].shape[1] > 150]; stairsP = [p for p in cl if p[2].shape[1] <= 150]
    brown, ash_s = basalt(strip[0][2]), basalt(strip[-1][2], keep_green=False, light=1.25)
    for k in (1, 2, 3):
        S0 = ash_s if k == 3 else brown; sh_, sw_ = S0.shape[:2]; S2 = np.concatenate([S0, S0[:, ::-1]], 1); tw = S2.shape[1]
        ys, xs = np.nonzero(F[k] & (own == k))
        above = np.zeros((h, w), np.int16); last = np.full(w, -9999, int)
        for y in range(h):                                         # depth below the edge, per column
            row = R[k][y]; last[row] = y; above[y] = y - last
        d = above[ys, xs]; r = np.clip(((d - 1) * (sh_ - 1) / max(1, fh - 1)).astype(int), 0, sh_ - 1)
        col = S2[r, (xs * (1 if not mini else 2) + 37 * k) % tw].astype(float)
        dark = 1 - .28 * (d / fh)                                  # darker toward the foot
        rgb[ys, xs] = col * dark[:, None]; mat[ys, xs] = 0
    # THE STAIRS, put into each face (rows dropped evenly so they fit its height)
    sp = stairsP[0][2]; spb = basalt(sp, light=1.1)
    fgm = stairsP[0][3]
    for k, S in L['stairs'].items():
        hh = S['bot'] - S['top'] + int(6 * s) + 1; sy = np.linspace(0, sp.shape[0] - 1, hh).astype(int)
        ww = max(6, int(round(sp.shape[1] * s * (.82 if not mini else 1)))); sx = np.linspace(0, sp.shape[1] - 1, ww).astype(int)
        piece = spb[sy][:, sx].astype(float); pm = fgm[sy][:, sx]; x0 = S['x'] - ww // 2; y0 = S['top'] - int(6 * s)
        for yy in range(hh):
            for xx in range(ww):
                Y, X = y0 + yy, x0 + xx
                if 0 <= Y < h and 0 <= X < w and pm[yy, xx] and own[Y, X] >= k - 1: rgb[Y, X] = piece[yy, xx]; own[Y, X] = max(own[Y, X], k); mat[Y, X] = 0
        S['x0'], S['x1'] = int(x0 + ww * .3), int(x0 + ww * .7)
    # the dark line round each level, and the shadow under each face
    for k in (1, 2, 3):
        Tk = R[k] | F[k]; ring = nd.binary_dilation(Tk, iterations=1) & ~Tk & (own >= 0) & (own < k); rgb[ring] = NAVY
        sh = (drop(Tk, int(4 * s) or 1) & ~Tk & ~ring & (own < k) & (own >= 0)); rgb[sh] *= .62
        back = R[k] & ~shift(R[k], 1)                              # the back edge of a level: a light lip
        rgb[back & ~L['face']] = rgb[back & ~L['face']] * 1.25 + 8
    # THE HAZE: the lower you are, the darker and bluer (the summit is clear)
    tint = {0: (.74, (8, 10, 30)), 1: (.84, (4, 6, 18)), 2: (.93, (2, 2, 8)), 3: (1.0, (0, 0, 0))}
    for k, (m, add) in tint.items():
        sel = own == k; rgb[sel] = rgb[sel] * m + np.array(add)
    # THE COAST: shallows, foam, wet sand
    sh_w = (~sea[..., None]) * 0; land = ~sea
    dsea = nd.distance_transform_edt(sea)
    wet = sea & (dsea <= (7 if not mini else 4)); foam = sea & (dsea <= 1.5)
    rgb[wet] = (8, 94, 110); rgb[sea & (dsea > 3.5) & (dsea <= (7 if not mini else 4)) & (n2 > .5)] = (5, 82, 98); rgb[foam] = (187, 224, 242)
    wetsand = land & (dcoast <= 2); rgb[wetsand] = rgb[wetsand] * .7
    img[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8); img[..., 3] = np.where(land | wet, 255, 0)
    mat[sea] = 0; L['mat'] = mat
    return img


def jetty_piece():
    a = np.asarray(Image.open('assets/pirate/amethyst.png').convert('RGBA'))[340:392, 168:214]
    q = a[..., :3].astype(int); m = (a[..., 3] > 0) & ~((q[..., 2] > q[..., 0] + 25) & (q[..., 1] > q[..., 0] + 20)) & ~((q[..., 0] > 180) & (q[..., 1] > 190))   # not the shallows, not the foam
    cols = np.nonzero(m.mean(0) > .5)[0]; a = a[:, cols.min():cols.max() + 1].copy(); m = m[:, cols.min():cols.max() + 1]; a[~m] = 0
    q = a[..., :3].astype(int); pink = m & (q[..., 0] > q[..., 1] + 30) & (q[..., 2] > q[..., 1] + 5)   # (QA, 2 Dec) a mauve-pink line along the plank ends (the old key's fringe): plank brown
    wood = m & ~pink & (q[..., 0] > q[..., 1]) & (q[..., 1] > q[..., 2]); a[pink, :3] = np.median(a[wood, :3], axis=0).astype(np.uint8)
    return a


def walkmask(L, img, mini=False):
    w, h, own, face = L['w'], L['h'], L['own'], L['face']
    top = (own >= 0) & ~face; rail = int(3 * L['s']) or 1
    walk = np.zeros((h, w), bool)
    for k in range(4):
        m = top & (own == k); walk |= nd.binary_erosion(m, iterations=rail if k else int(5 * L['s']) or 1)
    for k, S in L['stairs'].items():                               # the stairs, and a little way onto each level at either end
        walk[S['top'] - int(8 * L['s']):S['bot'] + int(6 * L['s']), S['x0']:S['x1'] + 1] = True
    return walk


# ------------------------------------------------------------------ THE VOLCANO (a sprite stack: x across, y along (+y = toward you), z up)
def volcano(S=176, N=128, seed=3):
    C = S / 2; rs = np.random.RandomState(seed); R0 = S * .47; RC = S * .13; NT = N - 6     # base radius, crater radius, the rim's slice
    BAS = [(18, 15, 28), (36, 31, 52), (64, 57, 88)]; ASH = [(40, 36, 56), (72, 65, 96), (104, 96, 132)]
    LAVA = [(138, 34, 14), (255, 110, 30), (255, 214, 94)]; CRY = [(74, 26, 150), (160, 92, 240), (227, 184, 255)]
    yy, xx = np.mgrid[0:S, 0:S]; dx, dy = xx - C + .5, yy - C + .5; rr = np.hypot(dx, dy); th = np.arctan2(dy, dx)
    ridge = sum(rs.uniform(.015, .05) * np.sin(k * th + rs.uniform(0, 6.3)) for k in (3, 5, 7, 11, 13))
    runs = [(math.pi / 2 + a, rs.uniform(.2, .55)) for a in (-.95, -.3, .4, 1.05)] + [(-math.pi / 2 + .5, .4), (math.pi + .3, .3), (.2, .35)]   # lava runnels: most on the side you see
    crys = [(rs.uniform(0, 6.28), rs.randint(6, 70)) for _ in range(15)]
    L = np.array([-.72, .45])                                      # the light: from the left, a little in front
    # (QA, 2 Dec: "volcano shows faint slice lines") a pixel's tone no longer depends on its slice (it was: the ring each slice shows from above lit, its
    # inside a step darker, every 7th slice lit again for strata), which striped the flank in contour lines where the stack is seen from the side. Now it
    # is the slope's own light plus one fixed grain per (x, y), the same in every slice (rough rock, little gullies), and the ash cap starts at a
    # dithered height, not on one level line
    gr = np.random.RandomState(11).rand(S, S); GRAIN = np.where(gr < .11, -1, np.where(gr > .92, 1, 0)); CAP = NT * .72 + (np.random.RandomState(12).rand(S, S) - .5) * 9
    sl = []
    rad = lambda z: RC + 2 + (R0 - RC - 2) * (1 - z / NT) ** 1.35
    for z in range(N):
        im = np.zeros((S, S, 4), np.uint8)
        if z <= NT:
            r = rad(z) * (1 + ridge * (1 - z / NT * .6)); rn = rad(z + 1) * (1 + ridge * (1 - (z + 1) / NT * .6)) if z < NT else 0 * rr
            disk = rr <= r
            hole = (rr <= RC) if z >= NT - 7 else np.zeros_like(disk)
            disk &= ~hole
            nrm = (dx * L[0] + dy * L[1]) / np.maximum(rr, 1)
            topish = rr > rn - .5
            tone = np.where(nrm > .28, 2, np.where(nrm < -.38, 0, 1))
            tone = np.clip(tone + GRAIN, 0, 2)
            col = np.where((z > CAP)[..., None], np.array(ASH)[tone], np.array(BAS)[tone])
            # runnels
            for a0, wd in runs:
                da = np.abs(((th - a0 - .05 * math.sin(z * .17 + a0 * 3)) + math.pi) % (2 * math.pi) - math.pi)
                ln = 30 + 70 * wd; reach = NT - ln < z
                if not reach: continue
                k = (1 - (NT - z) / ln); ww = (.022 + .03 * k) * (1.35 if z > NT - 10 else 1)
                on = (da < ww) & (rr > r - 3) & disk
                col = np.where(on[..., None], np.array(LAVA)[np.where(da < ww * .35, 2, 1)], col)
                edge = (da >= ww) & (da < ww + .05) & (rr > r - 3) & disk
                col = np.where(edge[..., None], np.array(LAVA)[0], col)
            im[disk, :3] = col[disk]; im[disk, 3] = 255
            if z == NT - 7:                                        # the lava lake in the crater
                lake = rr <= RC; im[lake, :3] = np.where((((xx + yy) % 5 == 0) | (rr < RC * .45))[lake, None], LAVA[2], LAVA[1]); im[lake, 3] = 255
            for a0, z0 in crys:                                    # crystals on the flanks: three tones, poking out
                zc = z0 * N // 128; ln_c = max(3, round(9 * S / 176)); k_s = S / 176
                if zc <= z <= zc + ln_c:
                    hgt = (z - zc) / ln_c; rr0 = rad(zc) + 2 * k_s - hgt * 2 * k_s
                    cx, cy = C + math.cos(a0) * rr0, C + math.sin(a0) * rr0; rad_c = (3.4 * (1 - hgt) + .6) * k_s + .25
                    c = np.hypot(xx - cx, yy - cy) <= rad_c
                    tone_c = np.where((xx - cx) * L[0] + (yy - cy) * L[1] > 0, 2, np.where(hgt > .7, 2, 1)); tone_c = np.where((xx - cx) * L[0] + (yy - cy) * L[1] < -1.2, 0, tone_c)
                    im[c, :3] = np.array(CRY)[tone_c][c]; im[c, 3] = 255
        sl.append(Image.fromarray(im))
    return sl


# ------------------------------------------------------------------ placing the trees
SPECIES = {0: [('palm', 3), ('palm2', 2), ('palm3', 2), ('jtree', 3), ('banana', 2), ('fern', 2), ('fern2', 2)],
           1: [('jtree', 5), ('palm3', 2), ('banana', 2), ('fern', 2), ('fern2', 2), ('pine2', 1)],
           2: [('pine', 4), ('pine2', 4), ('pine3', 2), ('jtree', 2), ('fern2', 1)],
           3: [('pine3', 3), ('pine2', 1), ('crystal2', 2), ('spire', 1), ('crystal3', 2)]}


def place(L, walk, imgs, keep_out, seed=4, n_try=6000, gap=36):
    rs = np.random.RandomState(seed); own = L['own']; h, w = own.shape; out = []; pts = []
    dpath = nd.distance_transform_edt(~L['path']); dcoast = nd.distance_transform_edt(own >= 0)
    front = np.zeros_like(walk)                                     # just under a cliff: kept open, so the cliffs read
    for k in (1, 2, 3): Tk = L['R'][k] | L['F'][k]; front |= drop(Tk, L['fh'] + 24) & ~Tk
    for _ in range(n_try):
        x, y = rs.randint(8, w - 8), rs.randint(30, h - 8)
        if not walk[y, x] or dpath[y, x] < 15 or front[y, x]: continue
        k = int(own[y, x]); bad = False
        for (a, b, r) in keep_out:
            if (x - a) ** 2 + (y - b) ** 2 < r * r: bad = True; break
        if bad: continue
        g = gap + (6 if k == 0 else 0)
        if any((x - a) ** 2 + ((y - b) * 1.6) ** 2 < g * g for a, b in pts): continue
        sp = SPECIES[k]
        if k == 0 and dcoast[y, x] < 46: sp = [('palm', 3), ('palm2', 3), ('palm3', 2), ('fern2', 1)]
        names = [n for n, c in sp for _ in range(c)]; nm = names[rs.randint(len(names))]
        im = imgs[nm]; flip = bool(rs.rand() < .5)
        pts.append((x, y)); out.append((nm, x, y, flip, k))
    return out


# ------------------------------------------------------------------ everything
def atlas(items):
    W_ = 0; H_ = 0; rects = {}; x = 0
    for k, im in items: H_ = max(H_, im.height)
    sheet = Image.new('RGBA', (sum(i.width + 1 for _, i in items), H_), (0, 0, 0, 0))
    for k, im in items: sheet.alpha_composite(im, (x, 0)); rects[k] = [x, 0, im.width, im.height]; x += im.width + 1
    return sheet, rects


def main():
    sw = swatches(); cl = cliffs(); P = props()
    L = build(); img = compose(L, sw, cl)
    # the jetty: the old island's own planks, made longer
    J = jetty_piece(); jw = J.shape[1]; jx0 = L['jet'] - jw // 2; coast = int(np.nonzero(L['own'][:, L['jet']] >= 0)[0].max())
    jy0 = coast - 10; jlen = 1096 - jy0; rows = np.linspace(0, J.shape[0] - 1, jlen).astype(int) % J.shape[0]
    rows = np.array([i % J.shape[0] for i in range(jlen)]); jet = J[rows]
    for yy in range(jlen):
        for xx in range(jw):
            if jet[yy, xx, 3]: img[jy0 + yy, jx0 + xx] = jet[yy, xx]; L['mat'][jy0 + yy, jx0 + xx] = 0
    walk = walkmask(L, img)
    walk[coast - 12:1092, jx0 + 6:jx0 + jw - 6] = True
    own = L['own'].copy()
    # where things stand (hall px). The camp is the old one's own props (assets/pirate/props.png), placed by amethyst.js
    spots = {'spawn': [L['jet'], 1084], 'jettyEnd': [L['jet'], 1090],
             'trap': [450, 497], 'rocks': [L['stairs'][3]['x'], L['stairs'][3]['top'] - 10],
             'after': [L['stairs'][1]['x'], L['stairs'][1]['bot'] + 14], 'summit': [L['stairs'][3]['x'] + 8, L['stairs'][3]['top'] - 14],
             'jetty': [L['jet'], 1060], 'boil': [L['jet'], 1060],
             'hide': [[342, 932], [360, 933], [326, 934]], 'camp': [[356, 986], [378, 994], [402, 984]],
             # >>> THE JEWEL ROCK (next batch): the rock cut to the Seeing Stone's shape stands HERE, on level 2's east ledge, high over the sea.
             #     Kept clear of trees; nothing is drawn here yet. <<<
             'jewel': [630, 580]}
    camp = [('tent', 350, 944, 0), ('firepit', 380, 972, 0), ('crates2', 318, 970, 0), ('crates', 400, 930, 0), ('sign', 440, 1012, 0), ('boulder', 302, 936, 1)]
    keep = [(360, 960, 72), (380, 985, 40), (L['jet'], 1050, 40), (450, 450, 110), (630, 580, 26), (450, 497, 30)] + [(S['x'], (S['top'] + S['bot']) / 2, 34) for S in L['stairs'].values()]
    for x, y in [spots['trap'], spots['after'], spots['summit']] + spots['camp']:
        if not walk[y, x]: print('  !! not floor', x, y)
    trees = place(L, walk, P, keep)
    # a few crystals and boulders among them
    rs = np.random.RandomState(9); extra = []
    for _ in range(400):
        x, y = rs.randint(20, W - 20), rs.randint(60, H - 20)
        if not walk[y, x]: continue
        if any((x - a) ** 2 + (y - b) ** 2 < r * r for a, b, r in keep): continue
        if any((x - t[1]) ** 2 + (y - t[2]) ** 2 < 18 ** 2 for t in trees + extra): continue
        k = int(own[y, x]); nm = ['rock', 'boulder', 'crystal3', 'crystal2', 'rocks'][rs.randint(5)] if k < 2 else ['crystal', 'crystal2', 'crystal3', 'rock', 'spire'][rs.randint(5)]
        extra.append((nm, x, y, bool(rs.rand() < .5), k))
        if len(extra) > 34: break
    path_d = nd.distance_transform_edt(~L['path'])
    trees = [t for t in trees + extra if path_d[t[2], t[1]] >= 9]
    # (QA, 2 Dec, his note: "all props look properly placed") two kinds of clash, taken out after the fact (so every other tree stays exactly where it was):
    # a crystal, rock or boulder standing just behind a palm showed between its fronds, as if it sat up in the leaves; and a palm grew up through the
    # camp, its trunk under the signpost
    tall = [(x, y, P[nm].width, P[nm].height) for nm, x, y, fl, k in trees if nm.startswith('palm')]
    def in_crown(nm, x, y):
        if nm.startswith(('palm', 'jtree', 'pine', 'banana', 'fern')): return False
        w2, h2 = P[nm].width / 2, P[nm].height
        return any(abs(x - tx) < tw / 2 + w2 - 3 and y - h2 < ty - th * .45 and y > ty - th + 2 and y < ty for tx, ty, tw, th in tall)   # (its picture runs into the crown)
    trees = [t for t in trees if not in_crown(*t[:3]) and not any(abs(t[1] - cx) < 24 and abs(t[2] - cy) < 30 for _, cx, cy, _f in camp)]
    # ...and nothing tall stands in FRONT of the jewel rock (jewel.js: a 64 px stone; you stand 30 px south of it to use it): a pine there covered the
    # stone and, as you walked up behind it, faded to a see-through ghost over the stone and you
    # (the same for every place the quest stands you: nothing tall right in front of you there)
    for jx, jy, mg in [spots['jewel'] + [16]] + [p + [4] for p in [spots['trap'], spots['after'], spots['summit'], spots['rocks']] + spots['camp']]:
        trees = [t for t in trees if not (t[2] > jy and t[2] - P[t[0]].height < jy - 4 and abs(t[1] - jx) < P[t[0]].width / 2 + mg)]
    # the props sheet (each with its baked drop shadow)
    shp = {k: shadowed(v) for k, v in P.items()}
    sheet_, rects = atlas(sorted((k, v[0]) for k, v in shp.items())); sheet_.save(OUT + 'hall-props.png', optimize=True)
    bases = {k: v[1] for k, v in shp.items()}
    # their feet are solid (like the town's trees)
    for nm, x, y, fl, k in trees:
        im = P[nm]; fw = max(3, min(10, round(im.width * .18))) if not nm.startswith(('fern', 'crystal3')) else 0
        if nm in ('boulder', 'rocks', 'spire'): fw = max(fw, im.width // 3)
        if fw: walk[max(0, y - 4):y + 1, max(0, x - fw):x + fw + 1] = False
    Image.fromarray(img).save(OUT + 'ground.png', optimize=True)
    # the volcano's foot and the cave's rock are solid; the camp's things too (make_pirate.py's own foot sizes)
    yy, xx = np.mgrid[0:H, 0:W]; walk[((xx - 450) / 82.) ** 2 + ((yy - 440) / 44.) ** 2 <= 1] = False
    walk[468:494, 412:489] = False
    for nm, x, y, fl in camp:
        hw, rows = mpi.WIDE_FOOT.get(nm, (5, 4))
        if rows: walk[max(0, y - rows):y + 2, max(0, x - hw):x + hw + 1] = False
    g = np.where(own >= 0, 60 + 50 * own.clip(0), 0).astype(np.uint8); g[coast - 12:1100, jx0:jx0 + jw] = np.maximum(g[coast - 12:1100, jx0:jx0 + jw], 60)   # (the jetty is level 0, not sea)
    wm = np.dstack([walk.astype(np.uint8) * 255, g, L['mat'] * 60, np.full_like(g, 255)]); Image.fromarray(wm).save(OUT + 'walk.png', optimize=True)
    # THE VOLCANO
    sl = volcano(); S = sl[0].width; strip = Image.new('RGBA', (S * len(sl), S)); [strip.paste(im, (i * S, 0)) for i, im in enumerate(sl)]; strip.save(OUT + 'volcano.png', optimize=True)
    meta = {'w': W, 'h': H, 'fh': FH, 'stairs': {k: {kk: int(vv) for kk, vv in v.items()} for k, v in L['stairs'].items()},
            'volcano': {'s': S, 'n': len(sl), 'squash': mp.SQUASH, 'x': 450, 'y': 440},
            'spots': spots, 'camp': camp, 'rects': rects, 'base': bases,
            'trees': [[nm, int(x), int(y), int(fl), int(k)] for nm, x, y, fl, k in sorted(trees, key=lambda t: t[2])]}
    # AT SEA: the same island, small
    meta['sea'] = sea_isle(sw, cl, P)
    json.dump(meta, open(OUT + 'amethyst.json', 'w'), separators=(',', ':'))
    print('trees', len(trees), 'stairs', meta['stairs'])
    if 'check' in ARGS: check(img, walk, own, trees, P, sl, camp, spots)
    print('packed:', {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))})


SEA_S = .42


def sea_isle(sw, cl, P):
    L = build(s=SEA_S, fh=int(FH * SEA_S), mini=True); img = compose(L, sw, cl, mini=True); h, w = img.shape[:2]
    # the jetty: longer here, so her bow clears the coast when she lies alongside it
    J = jetty_piece(); jw = 14; x0 = int(L['jet'] * SEA_S) - jw // 2; coast = int(np.nonzero(L['own'][:, x0 + jw // 2] >= 0)[0].max())
    H2 = h + 96; big = np.zeros((H2, w, 4), np.uint8); big[:h] = img
    # (the jetty runs out over open water. QA, 2 Dec: it used to stand in a squared-off box of teal "shallows", a hard rectangle at sea; now the sea itself
    #  shows between its broken planks, and the game's own depth teal (sea.js seaDepthShal) lights the water round the island)
    sea = big[..., 3] == 0
    for yy in range(coast - 4, coast + 48):
        for xx in range(x0, x0 + jw):
            c = J[(yy - coast) % J.shape[0], min(J.shape[1] - 1, int((xx - x0) * J.shape[1] / jw))]
            if c[3]: big[yy, xx] = c
    land = big[..., 3] > 0
    walkm = np.zeros(land.shape, bool); walkm[:h] = nd.binary_erosion((L['own'] >= 0) & ~L['face'], iterations=3)
    walkm[coast - 6:coast + 46, x0 + 3:x0 + jw - 3] = True
    q = big[..., :3].astype(int); wet = (q[..., 2] > q[..., 0] + 25) & (q[..., 1] > q[..., 0] + 20) & (q[..., 0] < 40); white = (q[..., 0] > 180) & (q[..., 1] > 200)
    solid = land & ~wet & ~white
    solid[coast:coast + 48, x0:x0 + jw] = True
    Image.fromarray(big).save(OUT + 'amethyst.png', optimize=True)
    # its props: the volcano (a smaller stack, turned to face you and drawn here once) and trees read at half size
    vs = volcano(S=58, N=44, seed=3); mp.S = 58; vim = mp.render(vs, 0); vim = vim.crop(vim.getbbox())
    small = {}
    sm = sheet('trees-a.png', 22.95 * 2)
    for name, (a, b) in TREES.items():
        sub = sm[:40, a // 2:(b + 1) // 2]; small[name] = cutout(sub, (0, 0, sub.shape[1], sub.shape[0]))
    sm2 = sheet('rocks-a.png', 22.95 * 2); x, y, ww, hh = ROCKS['crystal2']; small['crystal'] = cutout(sm2, (x // 2, y // 2, ww // 2 + 1, hh // 2 + 1), key_glow=True)
    items = [('volcano', vim)] + sorted(small.items())
    sheet_, rects = atlas(items); sheet_.save(OUT + 'props.png', optimize=True)
    rs = np.random.RandomState(21); pl = []
    vx, vy = int(450 * SEA_S), int(470 * SEA_S)
    pl.append({'k': 'volcano', 'x': vx - vim.width // 2, 'y': vy - vim.height + 1, 'base': vy, 'flip': False})
    pts = []
    for _ in range(3000):
        x, y = rs.randint(4, w - 4), rs.randint(10, h - 4)
        if not walkm[y, x] or abs(x - vx) < 34 and abs(y - vy) < 30 or abs(x - x0) < 14 and y > coast - 30: continue
        if any((x - a) ** 2 + ((y - b) * 1.5) ** 2 < 13 ** 2 for a, b in pts): continue
        k = int(L['own'][y, x]); nm = ['palm', 'palm2', 'jtree', 'palm3'][rs.randint(4)] if k < 2 else ['pine', 'pine2', 'pine3', 'crystal'][rs.randint(4)]
        im = small[nm]; pts.append((x, y)); pl.append({'k': nm, 'x': x - im.width // 2, 'y': y - im.height + 1, 'base': y, 'flip': bool(rs.rand() < .5)})
        if len(pts) > 90: break
        walkm[max(0, y - 2):y + 1, max(0, x - 2):x + 3] = False
    if 'check' in ARGS:
        c = Image.new('RGBA', (w + 20, H2 + 60), (18, 58, 110, 255)); c.alpha_composite(Image.fromarray(big), (10, 50)); sh = Image.open(OUT + 'props.png')
        for q2 in sorted(pl, key=lambda q2: q2['base']):
            r = rects[q2['k']]; im = sheet_.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])); im = im.transpose(Image.FLIP_LEFT_RIGHT) if q2['flip'] else im; c.alpha_composite(im, (10 + q2['x'], 50 + q2['y']))
        c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(ART + '_check-sea.png')
    # (1 Dec, the ship helper: Blight's ship is now 154 x 64 and moors by her MIDDLE) she lies east-west across the jetty's end, her middle 22 px south of it
    boat = [x0 + jw // 2 + 2, coast + 47 + 22]; foot = [x0 + jw // 2, coast + 34, 'front']
    print('sea isle', w, H2, 'boat', boat, 'foot', foot, walkm[foot[1], foot[0]], solid[boat[1], boat[0]])
    return {'name': 'Amethyst Cay', 'x': 715, 'y': 709, 'w': w, 'h': H2, 'props': pl, 'rects': rects,
            'land': [{'boat': boat, 'foot': foot, 'big': 1, 'a': 0}],
            'spots': {'trap': [-9000, -9000], 'rocks': [-9000, -9000], 'after': [foot[0], foot[1]], 'hide': [[-9000, -9000]] * 3, 'camp': [[-9000, -9000]] * 3},   # (pirate.js's spots: nothing of the quest happens on this little picture any more, amethyst.js has it)
            'walk': mpi.rle(walkm), 'solid': mpi.rle(solid)}


def check(img, walk, own, trees, P, sl, camp, spots):
    c = Image.fromarray(img).copy(); base = Image.new('RGBA', c.size, (18, 58, 110, 255)); base.alpha_composite(c); c = base
    sh = Image.open('assets/pirate/props.png'); R = json.load(open('assets/pirate/pirate.json'))['props']
    objs = []
    for nm, x, y, fl, k in trees:
        im = P[nm]; im = im.transpose(Image.FLIP_LEFT_RIGHT) if fl else im; objs.append((y, im, x - im.width // 2, y - im.height + 1))
    for nm, x, y, fl in camp:
        r = R[nm]; im = sh.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])); im = im.transpose(Image.FLIP_LEFT_RIGHT) if fl else im; objs.append((y, im, x - im.width // 2, y - im.height + 1))
    mp.S = sl[0].width; v = mp.render(sl, 0); v = v.crop(v.getbbox()); objs.append((440 + 48, v, 450 - v.width // 2, 440 + 48 - v.height + 1))
    cv_ = P['cave']; objs.append((497 - 2, cv_, 450 - cv_.width // 2, 497 - 2 - cv_.height + 1))
    ch = Image.open('assets/final/beanie/front.png').convert('RGBA')
    for k_ in ('spawn', 'trap', 'after', 'summit'): x, y = spots[k_]; objs.append((y, ch, x - 11, y - 30))
    for y, im, x, yy in sorted(objs, key=lambda o: o[0]): c.alpha_composite(im, (int(x), int(yy)))
    c.save(ART + '_check-hall.png')
    c.resize((c.width * 2, c.height * 2), Image.NEAREST).crop((500, 700, 1400, 1300)).save(ART + '_check-hall-mid.png')
    wm = Image.fromarray(np.dstack([np.where(walk, 255, 0), (own.clip(0) * 60).astype(np.uint8), np.zeros_like(own, np.uint8), np.full(own.shape, 255, np.uint8)]).astype(np.uint8)); wm.save(ART + '_check-walk.png')
    pp = sorted(P.items()); w_ = sum(p.width + 6 for _, p in pp) + 30; c2 = Image.new('RGBA', (w_, 110), (40, 40, 60, 255)); x = 4
    for k_, p in [('_', ch)] + pp: c2.alpha_composite(p, (x, 104 - p.height)); x += p.width + 6
    c2.resize((c2.width * 3, c2.height * 3), Image.NEAREST).save(ART + '_check-props.png')
    props_check()
    v2 = Image.new('RGBA', (v.width + 20, v.height + 50), (40, 40, 60, 255)); v2.alpha_composite(v, (10, 10)); v2.alpha_composite(ch, (v.width // 2, v.height + 10))
    v2.resize((v2.width * 3, v2.height * 3), Image.NEAREST).save(ART + '_check-volcano.png')


def props_check(Z=6):
    """_check-props2.png: every cut prop as the game has it (the island's, the sea's small ones, the crab arena's), at 6x, each on the island's
    dark ground AND on pure green, so any pink left on an edge shows; the count of pink-tinted edge pixels is printed per prop"""
    sheets = [('hall', OUT + 'hall-props.png', json.load(open(OUT + 'amethyst.json'))['rects']), ('sea', OUT + 'props.png', json.load(open(OUT + 'amethyst.json'))['sea']['rects'])]
    if os.path.exists('assets/crab/crab.json'): sheets.append(('crab', 'assets/crab/props.png', json.load(open('assets/crab/crab.json'))['arena']['props']))
    rows = []
    for nm, f, R in sheets:
        sh = Image.open(f).convert('RGBA'); row = []
        for k, r in R.items():
            if k == 'volcano': continue
            im = sh.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])); a = np.asarray(im).astype(int); on = a[..., 3] > 0
            edge = on & ~nd.binary_erosion(on, structure=N4); bad = edge & (a[..., 0] > a[..., 1] + 40) & (a[..., 2] > a[..., 1] + 40) & (np.abs(a[..., 0] - a[..., 2]) < 40)
            print('  check', nm, k, 'pink edge px', int(bad.sum()))
            row.append(im)
        rows.append(row)
    pad = 4; Wd = max(sum(i.width + pad for i in r) for r in rows) + pad; Hd = sum(max(i.height for i in r) + pad for r in rows) + pad
    out = Image.new('RGBA', (Wd * 2 * Z, Hd * Z), (0, 0, 0, 255))
    for half, bgc in enumerate([(40, 36, 58, 255), (0, 255, 0, 255)]):
        c = Image.new('RGBA', (Wd, Hd), bgc); y = pad
        for r in rows:
            x = pad; hh = max(i.height for i in r)
            for im in r: c.alpha_composite(im, (x, y + hh - im.height)); x += im.width + pad
            y += hh + pad
        out.paste(c.resize((Wd * Z, Hd * Z), Image.NEAREST), (half * Wd * Z, 0))
    out.save(ART + '_check-props2.png'); print('check sheet', out.size)


if __name__ == '__main__':
    if ARGS[:1] == ['props2']: props_check()
    else: main()
