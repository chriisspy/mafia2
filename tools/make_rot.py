"""ROT ISLAND (2 Dec 2026, World Update 3, batch 6): Captain Blight's lair, past the fog. rot.js draws it; the boss is blight.js.

  layout   the island's plan on the game grid (box IW x IH, its middle at AT on the 5200 x 4000 sea). Its outline from above is THE SKULL of jewel.js's
           reveal (assets/pirate/reveal.png 'skull', scaled 6x and smoothed): the cranium, two EYE SOCKETS (dark tide pools), the NOSE (a cleft), the jaw,
           and the TEETH (five jagged rocks in the shallows along the south shore). The CROWN: a raised crater (the rot monster's arena, entered by a gap
           in its south-east rim). THE WORKSHOP, Blight's hut, is built into the crater rim's south face (the brow). BLIGHT'S ROTTEN DOCK (the reveal's own
           dock picture) runs south from the jaw's east end; his ship (H4's) lies along it. You land at a little jetty on the west cheek.
  anchor   src/_anchor-isle.png: that plan as a flat blockout (K screen px a game px), which Nano Banana Pro repaints (src/isle-a.png), read back
           on its own grid and snapped to a flat palette. THE WALK MASK IS OURS (from the plan), never read off the AI's picture.
  hall     THE WORKSHOP inside (a place of its own, rot.js ROTH): src/_anchor-hall.png -> src/hall-a.png -> assets/rot/hall.png (+ hall-walk.png).
  props    dead trees, rot growths, broken cages, bottle heaps, a gibbet post: src/_anchor-props.png -> src/props-a.png -> assets/rot/props.png
  hoard    BLIGHT'S HOARD (3 Dec): his treasure chest in the workshop, a sprite stack modelled in code as voxels -> assets/rot/hoard.png (rows: HROWS)
  json     assets/rot/rot.json

Run from the mafia2 folder:  python -I tools/make_rot.py anchor | build [check]
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

OUT, ART = 'assets/rot/', '../mafia2-art/rot/'
SRC = ART + 'src/'
for d in (OUT, ART, SRC): os.makedirs(d, exist_ok=True)
CHECK = 'check' in sys.argv

IW, IH = 560, 470            # the island's box (game px)
AT = (2975, 565)             # its middle on the sea: x 2695-3255, y 330-800
K = 6                        # anchor: screen px a game px
SK = (55, -2, 6)             # the reveal's skull icon -> the box: x = 55 + 6 ix, y = -2 + 6 iy
B4 = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4)

# ---------------------------------------------------------------- the plan (box px)
EYES = [(211, 196, 40, 37), (343, 196, 40, 37)]          # the sockets: middle x, y, rx, ry (tide pools)
NOSE = [(283, 236), (258, 280), (308, 280)]              # the cleft: apex, base left, base right
CRATER = (283, 74, 105, 46, 80, 30)                     # middle, outer rx ry (the rim's foot), inner rx ry (its floor)
CR_GAP = (28, 58)                                       # the way in: degrees round the rim (0 = east, + = down the screen)
FACE = 14                                               # a south-facing rock face's height (the rim, the shore)
HUT = (252, 314, 96, 140)                               # the workshop's front: x0, x1, y top (its roof), y foot (the door's sill)
DOOR = (283, 140)                                       # its door (where you step in / out)
TEETH = [(195, 30), (231, 30), (267, 30), (303, 30), (338, 28)]   # x, width; their tops from the jaw's shore, their faces down into the water
DOCK = (380, 300)                                       # the reveal's dock: its middle x, its top y (it runs 132 px south)
JETTY = (68, 112, 209, 222)                             # the west jetty: x0, x1, y0, y1
SPOTS = {'land': [82, 226], 'blight': [380, 420], 'crater': [283, 80], 'door': [DOOR[0], 146], 'out': [DOOR[0], 158]}
LAND = [{'boat': [82, 257], 'foot': [82, 238, 'back'], 'a': -math.pi / 2},
        {'boat': [14, 226], 'foot': [74, 226, 'right'], 'big': 1, 'a': -math.pi / 2}]
DOCK_SHIP = [453, 380, math.pi / 2]                     # Blight's ship along his dock's east side, bow out to sea (H4 draws it there)


def skull_icon():
    im = np.asarray(Image.open('assets/pirate/reveal.png').convert('RGBA'))[2:72, 332:406]
    return im[..., 3] > 0


def land_mask():
    """the skull, cranium to jaw (the teeth are their own rocks): the icon, holes filled, scaled up and smoothed, its coast a little ragged"""
    a = skull_icon(); a[53:] = False; a = nd.binary_fill_holes(a)
    ox, oy, s = SK; big = np.zeros((IH, IW))
    sm = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((a.shape[1] * s, a.shape[0] * s), Image.NEAREST)) / 255.
    y0, x0 = max(0, oy), ox; big[y0:y0 + sm.shape[0] - (y0 - oy), x0:x0 + sm.shape[1]] = sm[y0 - oy:, :IW - x0]
    big = nd.gaussian_filter(big, 3.2)
    yy, xx = np.mgrid[0:IH, 0:IW]
    wob = .06 * np.sin(xx / 7.1 + yy / 13.) + .05 * np.sin(yy / 5.3 - xx / 9.7) + .04 * np.sin((xx + yy) / 3.1)
    land = (big + wob) > .5
    land |= rect(JETTY[0] + 30, JETTY[1], JETTY[2] - 6, JETTY[3] + 6) & nd.binary_dilation(land, iterations=10)   # (a little beach round the jetty's foot)
    lab, n = nd.label(land); sz = nd.sum(land, lab, range(1, n + 1)); return lab == 1 + int(np.argmax(sz))


def rect(x0, x1, y0, y1):
    m = np.zeros((IH, IW), bool); m[max(0, y0):y1, max(0, x0):x1] = True; return m


def ell(cx, cy, rx, ry):
    yy, xx = np.mgrid[0:IH, 0:IW]; return ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1


def tri(p):
    yy, xx = np.mgrid[0:IH, 0:IW]; (ax, ay), (bx, by), (cx, cy) = p
    def side(x1, y1, x2, y2): return (xx - x2) * (y1 - y2) - (x1 - x2) * (yy - y2)
    d1, d2, d3 = side(ax, ay, bx, by), side(bx, by, cx, cy), side(cx, cy, ax, ay)
    return ~(((d1 < 0) | (d2 < 0) | (d3 < 0)) & ((d1 > 0) | (d2 > 0) | (d3 > 0)))


def south_face(top, h):
    """the rock face under a raised area's south edge: every pixel up to h below it, in the same column, that is not the area itself"""
    f = np.zeros_like(top)
    for d in range(1, h + 1): f[d:] |= top[:-d]
    return f & ~top


def plan():
    """every part of the island as masks (box px)"""
    L = land_mask(); P = {}
    yy, xx = np.mgrid[0:IH, 0:IW]
    P['land'] = L
    P['eyes'] = ell(*EYES[0]) | ell(*EYES[1])
    P['nose'] = tri(NOSE)
    cx, cy, rx, ry, ix, iy = CRATER
    outer, inner = ell(cx, cy, rx, ry), ell(cx, cy, ix, iy)
    ang = np.degrees(np.arctan2((yy - cy) * rx / ry, xx - cx))
    gap = (ang > CR_GAP[0]) & (ang < CR_GAP[1]) & outer & ~inner
    P['rim'] = outer & ~inner & ~gap
    P['gap'] = gap
    P['floor'] = inner | gap
    P['rimface'] = south_face(outer & ~gap, FACE) & ~outer & L                 # the rim's south face (outside)
    P['rimin'] = (inner & ~nd.binary_erosion(inner, iterations=1)) | (south_face(~inner, 12) & inner & ~gap)   # its inner north wall, seen over the floor
    hut = rect(HUT[0], HUT[1], HUT[2], HUT[3]); P['hut'] = hut
    # the teeth: jagged rocks standing in the water, their tops just under the jaw's shore
    shore = L & ~np.roll(L, -1, axis=0)
    T = np.zeros((IH, IW), bool); TF = np.zeros_like(T)
    for i, (tx, tw) in enumerate(TEETH):
        col = np.nonzero(L[:, tx])[0]; ys = col.max() if len(col) else 300
        # a fang of rock: a wide ragged crown just under the shore, its face tapering to a crooked point in the water
        h = 40 - 6 * abs(math.sin(i * 1.7)); lean = (i - 2) * 2.2; w2 = tw / 2
        poly = [(tx - w2, ys + 2), (tx - w2 + 3, ys - 1), (tx - 2, ys + 1), (tx + 3, ys - 2), (tx + w2 - 2, ys), (tx + w2, ys + 4),
                (tx + w2 - 2, ys + 12), (tx + w2 * .55 + lean * .5, ys + h * .6), (tx + 2 + lean, ys + h), (tx - 3 + lean, ys + h - 4),
                (tx - w2 * .6 + lean * .4, ys + h * .55), (tx - w2 + 1, ys + 12)]
        pm = Image.new('L', (IW, IH), 0); ImageDraw.Draw(pm).polygon(poly, fill=255); fang = np.asarray(pm) > 0
        top = fang & (yy <= ys + 9) & ~L; jag = fang
        T |= top | (jag & ~L); TF |= jag & ~L & ~top
    P['teeth'] = T; P['toothface'] = TF
    P['shoreface'] = south_face(L, 10) & ~L & ~T & ~rect(DOCK[0] - 23, DOCK[0] + 23, 0, IH)
    P['dock'] = rect(DOCK[0] - 23, DOCK[0] + 23, DOCK[1], DOCK[1] + 132)
    P['jetty'] = rect(*JETTY)
    # the ash paths (just a guide for the painter: where the walk is): the west jetty -> round the west eye -> the brow -> the crater's gap, and down the east side to the dock
    path = np.zeros((IH, IW), bool)
    def walkline(pts, w):
        nonlocal path
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
            for k in range(n + 1):
                u = k / n; path |= ell(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, w, w * .8)
    walkline([(108, 215), (135, 175), (170, 150), (230, 146), (283, 148), (330, 146), (366, 128), (372, 104)], 9)
    walkline([(366, 128), (412, 160), (420, 220), (410, 265), (384, 298), (380, 318)], 9)
    walkline([(135, 230), (160, 262), (215, 292), (283, 300), (350, 300), (380, 310)], 7)
    walkline([(283, 148), (283, 160)], 8)
    P['path'] = path & L
    return P


PAL = dict(key=(0, 255, 0), shal=(96, 118, 106), shalD=(78, 94, 96), foam=(178, 196, 168),
           rock=(58, 54, 66), rockD=(46, 42, 54), rockL=(76, 70, 84), ash=(104, 96, 100), ashD=(88, 80, 86),
           face=(36, 32, 44), faceL=(52, 48, 60), black=(14, 10, 20),
           pool=(30, 26, 56), poolM=(44, 58, 68), poolE=(66, 90, 82), poolG=(130, 70, 180),
           rim=(70, 64, 78), floor=(42, 32, 52), crack=(150, 80, 220), crackL=(206, 150, 255),
           plank=(92, 66, 52), plankD=(66, 48, 40), roof=(44, 38, 42), door=(18, 12, 16), wax=(200, 40, 50),
           bone=(168, 164, 156), boneD=(146, 138, 130), rot=(104, 46, 140), rotL=(176, 110, 230))


def blockout():
    P = plan(); L = P['land']; rng = np.random.default_rng(13); yy, xx = np.mgrid[0:IH, 0:IW]
    img = np.zeros((IH, IW, 3), np.uint8); img[:] = PAL['key']
    sea = nd.distance_transform_edt(~(L | P['teeth'] | P['dock'] | P['jetty']))
    sh = sea <= 16; img[sh] = PAL['shal']; img[sh & (sea > 6) & (B4[yy % 4, xx % 4] < 6)] = PAL['shalD']
    img[sh & (sea > 15)] = PAL['foam']
    blk = nd.gaussian_filter(rng.random((IH, IW)), 9); blk = (blk - blk.min()) / (blk.max() - blk.min())   # (big soft patches only: the AI copies fine noise as blocks)
    img[L] = PAL['rock']; img[L & (blk < .3)] = PAL['rockD']; img[L & (blk > .72)] = PAL['rockL']
    img[P['path']] = PAL['ash']
    # rot patches on the ground (purple), a few
    for _ in range(26):
        x, y = rng.integers(90, 470), rng.integers(30, 310)
        if not L[y, x] or P['path'][y, x]: continue
        r = rng.integers(4, 9); m = ell(x, y, r, r * .7) & L & ~P['path']; img[m] = PAL['rot']; img[m & ell(x, y, r * .45, r * .3)] = PAL['rotL']
    sf = P['shoreface']; img[sf] = PAL['face']
    # the eye sockets: a dark rim, their north wall face, the pool (deep middle)
    for (cx, cy, rx, ry) in EYES:
        e = ell(cx, cy, rx, ry); lip = e & ~ell(cx, cy, rx - 3, ry - 3)
        wall = e & south_face(~e, 12) & ~lip
        img[e] = PAL['poolM']; img[ell(cx, cy + 8, rx - 14, ry - 16)] = PAL['pool']
        img[wall] = PAL['face']
    n = P['nose']; img[n] = PAL['black']; img[n & south_face(~n, 10)] = PAL['face']
    # the crater: the rim (raised), its south face, its floor (sunken, purple cracks glowing), its inner north wall
    img[P['rimface']] = PAL['face']
    img[P['rim']] = PAL['rim']
    img[P['floor']] = PAL['floor']; img[P['rimin']] = PAL['face']
    cx, cy = CRATER[:2]
    for k in range(9):
        a = k / 9 * 2 * math.pi + .3; x0, y0 = cx, cy + 6
        for s in range(40):
            x0 += math.cos(a) * 2; y0 += math.sin(a) * 1.1; a += rng.normal(0, .35)
            xi, yi = int(x0), int(y0)
            if 0 <= xi < IW and 0 <= yi < IH and P['floor'][yi, xi] and not P['rimin'][yi, xi]: img[yi, xi] = PAL['crack'] if s % 3 else PAL['crackL']
    gp = P['gap']; img[gp] = PAL['ash']; img[gp & (yy % 4 == 0)] = PAL['ashD']    # steps up through the gap
    # the hut, built into the rim's south face: a plank front, a sagging roof, the door, a red wax seal on it
    x0, x1, y0, y1 = HUT
    img[y0:y0 + 12, x0 - 4:x1 + 4] = PAL['roof']; img[y0 + 12:y1, x0:x1] = PAL['plank']
    for x in range(x0, x1, 6): img[y0 + 12:y1, x] = PAL['plankD']
    dx = DOOR[0]; img[y1 - 20:y1, dx - 7:dx + 7] = PAL['door']; img[y1 - 13:y1 - 10, dx + 3:dx + 6] = PAL['wax']
    img[y0 + 18:y0 + 26, x0 + 6:x0 + 16] = PAL['door']; img[y0 + 18:y0 + 26, x1 - 16:x1 - 6] = PAL['door']   # two small dark windows
    # the teeth: pale bone-grey rock, their faces
    img[P['teeth']] = PAL['bone']; img[P['toothface']] = PAL['boneD']
    # the dock and the jetty: rotten planks
    for k in ('dock', 'jetty'):
        m = P[k]; img[m] = PAL['plank']; img[m & ((yy if k == 'dock' else xx) % 5 == 0)] = PAL['plankD']
    return img, P


def anchor():
    img, P = blockout()
    Image.fromarray(img).save(ART + '_blockout-1x.png')
    Image.fromarray(img).resize((IW * 3, IH * 3), Image.NEAREST).save(ART + '_blockout-3x.png')
    Image.fromarray(img).resize((IW * K, IH * K), Image.NEAREST).save(SRC + '_anchor-isle.png')
    print('anchor', IW * K, IH * K)


# ---------------------------------------------------------------- THE PROPS (island + workshop): an anchor sheet of real game props on top for scale
# and style, rough silhouettes below at the size each new prop must be; Nano Banana Pro paints them (src/props-a.png), read back on the anchor's grid
PW, PH, KP = 420, 236, 8
# name: (x, y foot-left, w, h, colour, shape) in the 1x anchor. shape: 'tree' a trunk and bare branches, 'box', 'post', 'blob'
PROP_SLOTS = {
    'tree':    (8, 156, 44, 66, (128, 124, 120), 'tree'),
    'tree2':   (60, 156, 34, 50, (128, 124, 120), 'tree'),
    'gibbet':  (104, 156, 26, 58, (70, 62, 66), 'post'),
    'cage':    (140, 156, 24, 22, (70, 62, 66), 'box'),
    'rot':     (172, 156, 40, 26, (110, 50, 150), 'blob'),
    'rot2':    (220, 156, 26, 18, (110, 50, 150), 'blob'),
    'bottles': (256, 156, 26, 14, (90, 140, 110), 'blob'),
    'bones':   (292, 156, 22, 10, (190, 186, 176), 'blob'),
    'crates':  (324, 156, 30, 26, (110, 80, 60), 'box'),
    'stake':   (366, 156, 12, 40, (90, 70, 56), 'post'),
    'rack':    (8, 228, 52, 52, (100, 72, 54), 'box'),
    'desk':    (70, 228, 50, 34, (100, 72, 54), 'box'),
    'jar':     (130, 228, 20, 30, (120, 70, 170), 'box'),
    'waxpot':  (160, 228, 20, 22, (60, 56, 64), 'box'),
    'bcrate':  (190, 228, 24, 18, (110, 80, 60), 'box'),
    'chart':   (224, 228, 40, 30, (200, 180, 140), 'box'),
    'chair':   (274, 228, 16, 22, (100, 72, 54), 'box'),
    'barrel2': (300, 228, 18, 22, (110, 80, 60), 'box'),
}
REF_ROW = [('assets/final/beanie/front.png', None), ('assets/sea/props.png', 'palm2'), ('assets/pete/props.png', 'barrels'), ('assets/deep/hall-props.png', 'rot'), ('assets/final/fisher/front.png', None)]


def props_anchor():
    a = Image.new('RGBA', (PW, PH), (0, 255, 0, 255)); x = 8
    SJ = json.load(open('assets/sea/sea.json'))['props']; PJ = json.load(open('assets/pete/pete.json'))['props']; DJ = json.load(open('assets/deep/deep.json'))['hall']['rects']
    for f, k in REF_ROW:
        im = Image.open(f).convert('RGBA')
        if k: r = (SJ if 'sea' in f else PJ if 'pete' in f else DJ)[k]; im = im.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
        a.alpha_composite(im, (x, 78 - im.height)); x += im.width + 10
    d = np.asarray(a).copy(); rng = np.random.default_rng(4)
    for k, (x0, fy, w, h, col, sh) in PROP_SLOTS.items():
        y0 = fy - h; yy, xx = np.mgrid[0:h, 0:w]; m = np.zeros((h, w), bool)
        if sh == 'box': m[:] = True
        elif sh == 'blob': m = ((xx - w / 2) / (w / 2)) ** 2 + ((yy - h) / h) ** 2 <= 1
        elif sh == 'post': m[:, w // 2 - 2:w // 2 + 2] = True; m[:4, :] = True
        elif sh == 'tree':
            m[h // 3:, w // 2 - 3:w // 2 + 3] = True
            for b in range(6):
                ang = -math.pi / 2 + rng.uniform(-1.1, 1.1); px, py = w / 2, h / 3 + rng.uniform(0, h / 4)
                for t in range(int(h * .45)):
                    px += math.cos(ang); py += math.sin(ang) * .9; ang += rng.normal(0, .12)
                    if 0 <= int(px) < w and 0 <= int(py) < h: m[int(py), max(0, int(px) - 1):int(px) + 1] = True
        c = np.array(col); dk = (c * .6).astype(np.uint8)
        reg = d[y0:fy, x0:x0 + w]; reg[m, :3] = c; reg[m, 3] = 255
        e = m & ~nd.binary_erosion(m, border_value=0); reg[e, :3] = dk
    Image.fromarray(d).convert('RGB').save(ART + '_anchor-props-1x.png')
    Image.fromarray(d).convert('RGB').resize((PW * KP, PH * KP), Image.NEAREST).save(SRC + '_anchor-props.png')
    print('props anchor', PW * KP, PH * KP)


# ---------------------------------------------------------------- THE WORKSHOP inside (a place of its own: rot.js ROTH)
HW, HH = 300, 232
WALL = (12, 288, 14, 62, 214)      # floor x0, x1; the back wall's top, its foot (the floor starts); the floor's bottom (the front wall)
HDOOR = (150, 214)                 # the way out: bottom middle (walk down through it)
KH = 8


def hall_walk():
    x0, x1, wt, wf, fb = WALL; m = np.zeros((HH, HW), bool); m[wf:fb, x0:x1] = True
    m[fb:fb + 14, HDOOR[0] - 10:HDOOR[0] + 10] = True        # the doorway
    return m


def hall_blockout():
    x0, x1, wt, wf, fb = WALL; yy, xx = np.mgrid[0:HH, 0:HW]
    img = np.zeros((HH, HW, 3), np.uint8); img[:] = (10, 8, 14)
    img[wt - 8:fb + 8, x0 - 8:x1 + 8] = (34, 30, 40)                     # wall tops round it
    img[wt:wf, x0:x1] = (64, 58, 70)                                     # the back wall: rock
    for x in range(x0, x1, 46): img[wt:wf, x:x + 4] = (92, 66, 52)      # its plank bracing
    img[wf - 3:wf, x0:x1] = (44, 38, 48)
    fl = (yy >= wf) & (yy < fb) & (xx >= x0) & (xx < x1)
    img[fl] = (86, 64, 50); img[fl & (yy % 8 == 0)] = (62, 46, 38)
    img[fb:fb + 14, HDOOR[0] - 10:HDOOR[0] + 10] = (86, 64, 50)          # the doorway
    # on the back wall: two long shelves of bottles (left), the riddle drafts pinned in the middle, the big sea chart (right)
    for (a, b) in ((x0 + 6, 120), (176, 230)):
        for k, sy in enumerate(range(wt + 6, wf - 6, 11)):
            img[sy + 8:sy + 10, a:b] = (100, 72, 54)
            for bx in range(a + 2, b - 2, 4): img[sy + 2:sy + 8, bx:bx + 2] = (70, 140, 110); img[sy + 1, bx:bx + 2] = (200, 40, 50)
    for i in range(7): px, py = 128 + (i % 4) * 11, wt + 8 + (i // 4) * 16; img[py:py + 12, px:px + 9] = (220, 206, 170)
    img[wt + 6:wf - 8, 238:282] = (200, 180, 140); img[wt + 6:wf - 8, 238] = (120, 90, 60)
    for (cx, cy) in ((250, 30), (262, 44), (272, 26)): img[cy - 2:cy + 3, cx - 2:cx + 3] = (190, 30, 40)
    # on the floor: crumpled riddle drafts by the desk, drips of red wax, broken glass
    rng = np.random.default_rng(8)
    for _ in range(10): px, py = rng.integers(30, 90), rng.integers(100, 140); img[py:py + 3, px:px + 3] = (226, 214, 180)
    for _ in range(8): px, py = rng.integers(200, 270), rng.integers(90, 150); img[py:py + 2, px:px + 2] = (180, 30, 40)
    return img


def hall_anchor():
    img = hall_blockout(); Image.fromarray(img).save(ART + '_hall-blockout-1x.png')
    Image.fromarray(img).resize((HW * KH, HH * KH), Image.NEAREST).save(SRC + '_anchor-hall.png')
    a = Image.open('assets/interiors/smithy.png').convert('RGB'); a.resize((a.width * KH, a.height * KH), Image.NEAREST).save(SRC + '_ref-smithy.png')
    print('hall anchor', HW * KH, HH * KH)


# ---------------------------------------------------------------- reading the AI's island back
ISRC = SRC + 'isle-b.png'          # Nano Banana Pro (came back nano_banana_2), 4608 x 3712, picked from 3 (isle-a: copied the blockout's noise; isle-c: lost the jetty)
IMAP = (8.43, -49, 7.995, -16)     # its pixels from ours: X = sx x + ox, Y = sy y + oy (fitted on the island's box: it came back ~2% wider than the plan)


def read_isle():
    a = np.asarray(Image.open(ISRC).convert('RGB')).astype(int); sx, ox, sy, oy = IMAP; out = np.zeros((IH, IW, 3), np.uint8)
    for y in range(IH):
        cy = int(sy * (y + .5) + oy)
        for x in range(IW):
            cx = int(sx * (x + .5) + ox)
            if 2 <= cx < a.shape[1] - 2 and 2 <= cy < a.shape[0] - 2: out[y, x] = np.median(a[cy - 2:cy + 3, cx - 2:cx + 3].reshape(-1, 3), axis=0)
            else: out[y, x] = (0, 255, 0)
    return out


def ai_land(q):
    q = q.astype(int); r, g, b = q[..., 0], q[..., 1], q[..., 2]; L = (r + g + b) / 3
    key = (g > r + 60) & (g > b + 60); shal = ~key & (np.abs(g - r) < 34) & (np.abs(g - b) < 34) & (L > 100)
    wat = key | shal | (L > 200); lab, n = nd.label(wat); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
    land = ~np.isin(lab, list(edge)); land = nd.binary_opening(land, iterations=1)
    lab, n = nd.label(land); sz = nd.sum(land, lab, range(1, n + 1)); return np.isin(lab, 1 + np.nonzero(sz > 30)[0])


# ---------------------------------------------------------------- reading the AI's props back (src/props-a.png: 5504 x 3072, 13.1 px a game px: its own grid)
PSRC = SRC + 'props-a.png'
# where the AI put each one, in the read's own pixels (x0, x1, y0, y1): it drew most a little bigger than asked, on its own grid
PROP_BOX = {'tree': (3, 63, 84, 158), 'tree2': (64, 96, 96, 158), 'gibbet': (97, 136, 90, 158), 'cage': (136, 173, 100, 158), 'rot': (174, 216, 104, 158),
            'rot2': (217, 249, 122, 158), 'bottles': (249, 286, 130, 158), 'bones': (287, 321, 134, 158), 'crates': (321, 357, 100, 158), 'stake': (360, 384, 110, 158),
            'rack': (5, 63, 162, 232), 'desk': (65, 154, 165, 232), 'jar': (154, 186, 175, 232), 'waxpot': (186, 221, 190, 232), 'bcrate': (221, 268, 172, 232),
            'chart': (268, 339, 175, 232), 'chair': (339, 381, 174, 232), 'barrel2': (381, 416, 185, 232)}


def is_key(q):
    q = q.astype(int); r, g, b = q[..., 0], q[..., 1], q[..., 2]; return (g > 150) & (g > r + 50) & (g > b + 50)


def read_props():
    a = np.asarray(Image.open(PSRC).convert('RGB')).astype(int); G = a.shape[1] / PW
    q = np.zeros((PH, PW, 3), np.uint8); q[:] = (0, 255, 0)
    for y in range(min(PH, int(a.shape[0] / G))):
        cy = int((y + .5) * G)
        for x in range(PW):
            cx = int((x + .5) * G); q[y, x] = np.median(a[max(0, cy - 2):cy + 3, max(0, cx - 2):cx + 3].reshape(-1, 3), axis=0)
    Image.fromarray(q).resize((PW * 3, PH * 3), Image.NEAREST).save(ART + '_props-read-3x.png')
    key = is_key(q); out = {}
    for k, (a0, a1, y0, y1) in PROP_BOX.items():
        if True:
            reg, kk = q[y0:y1, a0:a1], key[y0:y1, a0:a1]
            lab, n = nd.label(kk); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
            body = ~np.isin(lab, list(edge)) & ~kk
            lab2, n2 = nd.label(body, structure=np.ones((3, 3)))
            if n2 == 0: continue
            sz = nd.sum(body, lab2, range(1, n2 + 1)); big = 1 + int(np.argmax(sz)); keep = lab2 == big
            ys, xs = np.nonzero(keep); bb = (xs.min() - 3, ys.min() - 3, xs.max() + 4, ys.max() + 4)
            for j in range(1, n2 + 1):                                       # (bits close by: a chain link, a flame, a bottle beside the heap)
                if j != big and sz[j - 1] >= 3:
                    yj, xj = np.nonzero(lab2 == j)
                    if xj.min() >= bb[0] and xj.max() <= bb[2] and yj.min() >= bb[1] - 4 and yj.max() <= bb[3]: keep |= lab2 == j
            im = np.zeros(reg.shape[:2] + (4,), np.uint8); im[keep, :3] = reg[keep]; im[keep, 3] = 255
            f = Image.fromarray(im); f = f.crop(f.getbbox()); out[k] = f
    return out


def snap(img, mask, n, extra=None):
    """the picture's own colours, flat: median cut over the masked pixels"""
    px = img[mask].reshape(-1, 1, 3).astype(np.uint8)
    pal = [c for _, c in Image.fromarray(px).quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB').getcolors(4096)]
    if extra: pal += extra
    PAL_ = np.array(pal, int); out = img.copy(); ys, xs = np.nonzero(mask)
    for i in range(0, len(ys), 20000):
        q = img[ys[i:i + 20000], xs[i:i + 20000]].astype(int); out[ys[i:i + 20000], xs[i:i + 20000]] = PAL_[np.argmin(((q[:, None] - PAL_[None]) ** 2).sum(-1), axis=1)]
    return out


# ---------------------------------------------------------------- BLIGHT'S HOARD (3 Dec 2026): his treasure chest in the workshop, a sprite stack (his rule: special things are 3D)
# Modelled in code as voxels (a carve from four flat views cannot give an open chest's hollow, nor a lid that swings on its hinge): the body, the barrel lid
# turned on its back hinge to any angle, the gold heaped over the rim with crystals, the chains and the padlock with his red wax seal.
# One strip, rows of HN slices (HS x HS, index.html stackFrame reads it): shut, chains, cracked (the seal split), heap (the chains fallen in front),
# lid1..lid7 (the lid opening over the full chest), full (wide open), half, empty (gold dust).
HS, HN, HSQ = 40, 30, .55
HX0, HX1, HYB, HYF, HBZ, HLZ = 5, 34, 12, 27, 11, 6     # the body: x, y (back, front) inclusive; its height; the lid's rise
HCX = (HX0 + HX1 + 1) / 2                                # 20: the middle (between columns 19 and 20)
HD = HYF - HYB + 1                                       # 16 deep
LID_A = [0, 7, 17, 30, 45, 61, 77, 92, 106]                  # the lid's angle in the frames (degrees)
HROWS = ['shut', 'chains', 'cracked', 'heap', 'lid1', 'lid2', 'lid3', 'lid4', 'lid5', 'lid6', 'lid7', 'full', 'half', 'empty']


def hhx(s): s = s.lstrip('#'); return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16), 255)


HPAL = {'wood': ['#0d0a15', '#1b1523', '#2b2131', '#3f3040', '#55424a'],
     'inner': ['#060409', '#0e0a12', '#17111b', '#221a26', '#2e2430'],
     'iron': ['#16161f', '#2c2c3c', '#4a4a60', '#76768f', '#a4a4bc'],
     'gold': ['#2e220a', '#5c4616', '#8c6e24', '#bc9a3a', '#e2c868'],
     'coin': ['#7a420c', '#b8741a', '#e6a82c', '#ffd85a', '#fff4b8'],
     'chain': ['#1c1c26', '#3a3a4c', '#62627a', '#9696ae', '#d2d2e4'],
     'wax': ['#34040c', '#6c0e1a', '#a81c28', '#dc3a3a', '#ff7a62'],
     'purp': ['#102a56', '#1f5fa8', '#3d9fe0', '#8fe6ff', '#ffffff']}   # (the game's own crystal: mine.js CRY_ICON's cyan, his coordinator's call 3 Dec)
HPAL = {k: [hhx(c) for c in v] for k, v in HPAL.items()}
HLIGHT = np.array([-.38, .52, .76]); HLIGHT = HLIGHT / np.linalg.norm(HLIGHT)


def tone(n, bias=0):
    s = float(np.dot(n, HLIGHT)) / (np.linalg.norm(n) + 1e-9)
    t = 1 if s < -.05 else 2 if s < .45 else 3 if s < .7 else 4
    return max(0, min(4, t + bias))


class Vox:
    def __init__(s): s.v = np.zeros((HN, HS, HS, 4), np.uint8)
    def put(s, x, y, z, c):
        x, y, z = int(x), int(y), int(z)
        if 0 <= x < HS and 0 <= y < HS and 0 <= z < HN: s.v[z, y, x] = c
    def get(s, x, y, z): return s.v[z, y, x, 3] > 0 if 0 <= x < HS and 0 <= y < HS and 0 <= z < HN else False
    def strip(s):
        out = np.zeros((HS, HS * HN, 4), np.uint8)
        for z in range(HN): out[:, z * HS:(z + 1) * HS] = s.v[z]
        return out


def rnd(*a):   # a fixed noise for a voxel (the same every build)
    h = 2166136261
    for q in a: h = ((h ^ (int(q) & 0xffff)) * 16777619) & 0xffffffff
    return (h >> 8) / float(1 << 24)


def band(x): return x - HX0 in (3, 4) or HX1 - x in (3, 4)                 # the iron bands (two, wrapping body and lid)
def corner(x): return x - HX0 <= 2 or HX1 - x <= 2                        # the gold corners' columns


def body(V, state):
    """the box (and what is in it when open): state shut | full | half | empty"""
    open_ = state != 'shut'
    for z in range(HBZ):
        for y in range(HYB, HYF + 1):
            for x in range(HX0, HX1 + 1):
                inside = HX0 + 2 <= x <= HX1 - 2 and HYB + 2 <= y <= HYF - 2 and z >= 2
                if inside and open_: continue
                front = y >= HYF - 1; top = z == HBZ - 1
                if front:
                    if z <= 1: c = HPAL['iron'][1 + (y == HYF)]                                     # the iron foot (the plinth below sticks out further)
                    elif corner(x) and (z <= 3 or z >= HBZ - 3): c = HPAL['gold'][3 if (z == HBZ - 1 or x in (HX0, HX1)) else 2]
                    elif band(x): c = HPAL['iron'][3 if (z % 3 == 1 and x - HX0 in (3,) or z % 3 == 1 and HX1 - x == 4) else 2]
                    elif abs(x + .5 - HCX) <= 2.6 and z >= HBZ - 5: c = HPAL['gold'][1] if (z == HBZ - 4 and abs(x + .5 - HCX) < 1) else HPAL['gold'][3 if z == HBZ - 1 else 2]   # the hasp plate, its keyhole
                    elif z in (4, 7): c = HPAL['wood'][0]                                                # the plank seams
                    else: c = HPAL['wood'][2 if rnd(x, z, 1) > .16 else 1] if z != HBZ - 1 else HPAL['wood'][3]
                elif top:
                    if corner(x) and (y <= HYB + 2 or y >= HYF - 2): c = HPAL['gold'][4 if y >= HYF - 1 else 3]
                    elif band(x): c = HPAL['iron'][3]
                    elif inside or (HX0 + 2 <= x <= HX1 - 2 and HYB + 2 <= y <= HYF - 2): c = HPAL['inner'][2]
                    else: c = HPAL['wood'][3 if y >= HYF - 2 else 2]
                elif open_ and (HX0 + 2 <= x <= HX1 - 2 and HYB + 2 <= y <= HYF - 2): c = HPAL['inner'][1]      # the floor inside
                elif open_ and (x in (HX0 + 1, HX1 - 1) or y in (HYB + 1, HYF - 1)): c = HPAL['inner'][2 if y == HYB + 1 else 1]   # the walls' inner faces
                else: c = HPAL['wood'][1]
                V.put(x, y, z, c)
    for z in range(2):                                                                             # the plinth: an iron-bound base, a voxel proud all round
        for y in range(HYB - 1, HYF + 2):
            for x in range(HX0 - 1, HX1 + 2):
                if HX0 <= x <= HX1 and HYB <= y <= HYF: continue
                V.put(x, y, z, HPAL['iron'][2 if (y >= HYF + 1 and z == 1) else 1 if y >= HYF + 1 else 1])
    if open_:
        # the inside walls' tops (the rim) catch the light; the back wall's inner face shows above the gold
        for y in range(HYB + 1, HYF):
            for x in (HX0 + 1, HX1 - 1): pass
        heap(V, state)


def heap_h(x, y, state):
    cx, cy = HCX - .5, (HYB + HYF) / 2
    u, w = (x - cx) / ((HX1 - HX0) / 2 - 1), (y - cy) / (HD / 2 - 1)
    d = max(0, 1 - u * u - w * w * .9)
    if state == 'full': return HBZ - 2 + 4.6 * d ** .6 + 1.2 * rnd(x, y, 7) * (d > 0)
    if state == 'half': return HBZ - 5 + 2.4 * d ** .7 + .8 * rnd(x, y, 8) * (d > 0)
    return 1


def heap(V, state):
    if state == 'empty':   # swept out: a drift of gold dust and a few coins left in the back of it (the front wall hides its floor)
        for y in range(HYB + 2, HYF - 1):
            for x in range(HX0 + 2, HX1 - 1):
                e = abs(x + .5 - HCX) / ((HX1 - HX0) / 2)
                hd = 1 + int(4.6 * max(0, 1 - (y - HYB - 2) / 5.5) * (1 - .35 * e * e) + .6 * rnd(x, y, 12))
                for z in range(2, hd + 1):
                    r = rnd(x, y, z, 11); top = z == hd
                    V.put(x, y, z, HPAL['coin'][3 if r < .1 else 2 if r < .42 else 1] if top and r < .7 else HPAL['inner'][2])
        for (x, y, z) in ((HX0 + 8, HYB + 3, 6), (HX0 + 9, HYB + 3, 6), (HX1 - 7, HYB + 4, 5), (HX0 + 16, HYB + 2, 6)): V.put(x, y, z, HPAL['coin'][4])
        return
    full = state == 'full'
    x0, x1, y0, y1 = HX0 + 2, HX1 - 2, HYB + 2, HYF - 2
    if full: x0, x1, y0, y1 = HX0 + 1, HX1 - 1, HYB + 1, HYF                                   # (heaped over the rim)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            h = heap_h(x, y, state)
            if full and (x in (HX0 + 1, HX1 - 1) or y in (HYB + 1, HYF - 1, HYF)): h = min(h, HBZ + (1 if rnd(x, y, 3) < .5 else 0)) if h > HBZ else -1
            top = int(h); rimrow = full and (x in (HX0 + 1, HX1 - 1) or y in (HYB + 1, HYF - 1, HYF))
            for z in range(HBZ if rimrow else 2, top + 1):
                gx = heap_h(x + 1, y, state) - heap_h(x - 1, y, state); gy = heap_h(x, y + 1, state) - heap_h(x, y - 1, state)
                n = np.array([-gx, -gy, 2.0]); t = tone(n) if z == top else 1
                r = rnd(x, y, z, 5)
                if z == top and r < .12: t = 4                      # a coin catching the light
                elif z == top and r > .9: t = 1                      # a coin's dark rim
                if z < top and (y >= HYF - 1 or z == top - 1): t = 2 if rnd(x, z, 9) > .3 else 1
                V.put(x, y, z, HPAL['coin'][t])
    if full:
        for (x, y) in ((HX0 + 6, HYF + 1), (HX0 + 7, HYF + 1), (HX1 - 8, HYF + 1), (HX1 - 6, HYF + 2), (HX1 - 5, HYF + 2)):   # coins spilt over the front, lying on the plinth/floor
            V.put(x, y, 2 if y == HYF + 1 else 0, HPAL['coin'][3])
    # crystals (the game's cyan) poking out of the gold (faceted: a lit face, a shaded side; the full chest: four; half: one)
    xs = [(HX0 + 7, HYB + 5, 5), (HX1 - 8, HYB + 4, 6), (HX0 + 15, HYF - 4, 3), (HX1 - 13, HYF - 5, 4)] if full else [(HX1 - 10, HYB + 7, 3)]
    for (cx, cy, hh) in xs:
        b = int(heap_h(cx, cy, state)) - 1
        for k in range(hh + 1):
            for dx in (-1, 0, 1):
                for dy in (0, 1):
                    if k >= hh - 1 and dx != 0: continue                          # (it narrows to a point)
                    if k == hh and dy == 0: continue
                    t = (4 if dx == 0 else 3 if dx < 0 else 1) if dy == 1 else 2
                    V.put(cx + dx, cy + dy, b + k, HPAL['purp'][t])


def vtop(u):   # the lid's outer arc (local: u forward from the hinge, v up)
    t = (u - HD / 2) / (HD / 2 + .35)
    return 2 + (HLZ - 2) * math.sqrt(max(0, 1 - t * t))


def lid(V, deg, tongue=True):
    th = math.radians(deg); ct, st = math.cos(th), math.sin(th)
    for z in range(HBZ - 4, HN):
        for y in range(0, HS):
            dy, dz = (y + .5) - HYB, (z + .5) - HBZ
            u, v = dy * ct + dz * st, -dy * st + dz * ct
            for x in range(HX0, HX1 + 1):
                hang = tongue and HD <= u < HD + 1.1 and -3.2 <= v < 1 and abs(x + .5 - HCX) <= 1.6       # the hasp's tongue, hanging down the front
                if not hang and not (0 <= u < HD and 0 <= v < vtop(u)): continue
                hol = 1.1 <= u < HD - 1.1 and HX0 + 1 <= x <= HX1 - 1 and v < vtop(u) - 1.25
                if hol and not hang: continue
                if hang: c = HPAL['gold'][3 if v > -.5 else 2]; V.put(x, y, z, c); continue
                outer = v >= vtop(u) - 1.25 or u >= HD - 1.1 or u < 1.1 or x in (HX0, HX1)
                if not outer:                                                     # the underside: the lid's dark inner face (seen when it is open)
                    rim = u < 2.2 or u > HD - 2.2 or x <= HX0 + 1 or x >= HX1 - 1
                    V.put(x, y, z, HPAL['wood'][2] if rim and v < .9 else HPAL['inner'][1] if int(u) in (5, 10) else HPAL['inner'][2 if v < .9 else 3]); continue
                if x in (HX0, HX1) and not (v >= vtop(u) - 1.25 or u >= HD - 1.1 or u < 1.1):   # the end caps
                    V.put(x, y, z, HPAL['gold'][2] if (u > HD - 3 or u < 3) else HPAL['wood'][1]); continue
                # the outer surface's normal (local u, v), turned with the lid into the world's (y, z)
                if u >= HD - 1.1: nu, nv = 1.0, .15
                elif u < 1.1: nu, nv = -1.0, .15
                else:
                    t = (u - HD / 2) / (HD / 2 + .35); s_ = math.sqrt(max(.04, 1 - t * t)); nu, nv = (HLZ - 2) * t / ((HD / 2 + .35) * s_) * .9, 1.0
                n = np.array([0.0, nu * ct - nv * st, nu * st + nv * ct])
                tn = tone(n)
                if corner(x) and (u >= HD - 3 or u < 3): c = HPAL['gold'][min(4, tn + 1)]
                elif band(x): c = HPAL['iron'][tn + (1 if (int(u) % 3 == 1 and (x - HX0 == 3 or HX1 - x == 4)) else 0) if tn < 4 else 4]
                elif abs(x + .5 - HCX) <= 1.6 and u >= HD - 2: c = HPAL['gold'][tn]
                elif int(u) in (5, 10) and u < HD - 1.1 and v >= vtop(u) - 1.25: c = HPAL['wood'][max(0, tn - 2)]     # the plank seams across it
                else: c = HPAL['wood'][tn if rnd(x, int(u), 2) > .14 else max(0, tn - 1)]
                V.put(x, y, z, c)


def chain_link(i, tn): return HPAL['chain'][max(0, min(4, tn + (1 if i % 3 != 2 else -2)))]


def chain_path(V, x, pts, tn):
    """a chain 3 voxels wide along a path of (y, z) points in the plane at x: face-on links (a ring, the wood showing through) and edge-on links in turn"""
    k = 0; last = None
    for p in pts:
        if p == last: continue
        last = p; ph = k % 5; k += 1; y, z = p; t = tn(p)
        if ph in (1, 2):
            V.put(x - 1, y, z, HPAL['chain'][min(4, t + (1 if ph == 1 else 0))]); V.put(x + 1, y, z, HPAL['chain'][max(0, t - 1)])
        elif ph == 4: V.put(x, y, z, HPAL['chain'][max(0, t - 1)])
        else: V.put(x, y, z, HPAL['chain'][min(4, t + (1 if ph == 0 else 0))])


def chains(V, cracked=False):
    for x in (HX0 + 9, HX1 - 9):
        pts = [(HYF + 1, z) for z in range(2, HBZ)]                              # up the front, a voxel proud of it
        for k in range(0, 600):                                                   # over the lid's arc, front to back
            u = HD + .4 - k / 600 * (HD + .8); v = vtop(min(HD - .01, max(0, u))) + .6
            pts.append((int(HYB + u), int(HBZ + v)))
        pts += [(HYB - 1, z) for z in range(HBZ, 1, -1)]                          # down the back
        chain_path(V, x, pts, lambda p: 3 if p[1] >= HBZ + 2 else 2)
    # the padlock through the hasp: its shackle, its body, his seal on it
    for z in range(HBZ - 4, HBZ - 1):
        for x in (int(HCX) - 3, int(HCX) + 2): V.put(x, HYF + 2, z, HPAL['iron'][3])
    for x in range(int(HCX) - 3, int(HCX) + 3): V.put(x, HYF + 2, HBZ - 1, HPAL['iron'][3 if x < HCX else 2])
    for z in range(HBZ - 9, HBZ - 4):
        for x in range(int(HCX) - 4, int(HCX) + 4):
            for y in (HYF + 2, HYF + 3):
                e = x in (int(HCX) - 4, int(HCX) + 3) or z == HBZ - 9
                V.put(x, y, z, HPAL['iron'][1 if e else 2 if z < HBZ - 6 else 3])
    # the wax seal: a round blob on the padlock's face, his mark pressed in (a dark skull pixel pair), a drip below
    S_ = [(-2, 1), (-1, 1), (0, 1), (1, 1), (-2, 0), (-1, 0), (0, 0), (1, 0), (-2, -1), (-1, -1), (0, -1), (1, -1), (-1, 2), (0, 2), (-1, -2), (0, -2), (-3, 0), (2, 0)]
    zc = HBZ - 7
    for (dx, dz) in S_:
        x, z = int(HCX) + dx, zc + dz
        t = 3 if dz >= 1 else 2 if dz >= 0 else 1
        if (dx, dz) in ((-1, 0), (0, 0)): t = 0                               # the mark
        if cracked and (dx, dz) in ((1, 1), (0, -1), (-2, 1)): t = 0           # the crack running through it
        if cracked and (dx, dz) in ((1, 0), (2, 0)): continue                  # a chip broken off
        V.put(x, HYF + 4, z, HPAL['wax'][t + (1 if dz == 2 else 0)])
        V.put(x, HYF + 3, z, HPAL['wax'][1])
    if not cracked: V.put(int(HCX) - 1, HYF + 4, zc - 3, HPAL['wax'][2])


def chain_heap(V):
    """the chains fallen in a heap in front of the chest, the padlock on it, the broken seal's bits"""
    cx, cy = HCX - .5, HYF + 6.2
    for y in range(HYF + 2, HS):
        for x in range(HX0 - 2, HX1 + 3):
            u, w = (x - cx) / 10.5, (y - cy) / 3.6
            u2, w2 = (x - cx - 6) / 5, (y - cy + 1) / 2.4
            d = 1 - u * u - w * w + .25 * math.sin(x * 1.3 + y * 2.1)
            d2 = 1 - u2 * u2 - w2 * w2
            if d <= 0 and d2 <= 0: continue
            if rnd(x, y, 21) < .22 and max(d, d2) < .45: continue              # (loose links at its edge)
            hh = 1 if max(d, d2) < .55 else 2
            for z in range(hh):
                i = (x + 2 * y + z) % 3
                V.put(x, y, z, chain_link(i, 2 + (z == hh - 1)))
    for z in range(2):                                                          # the padlock lying on its side
        for x in range(int(cx) - 6, int(cx) - 1):
            for y in range(int(cy) - 1, int(cy) + 2): V.put(x, y, z + 1, HPAL['iron'][2 + (z == 1)])
    for (x, y) in ((int(cx) - 4, int(cy) + 2), (int(cx) - 3, int(cy) + 2), (int(cx) + 4, int(cy) + 3), (int(cx) - 9, int(cy) + 1)): V.put(x, y, 0, HPAL['wax'][2])


def hoard_rows():
    rows = {}
    def mk(f): V = Vox(); f(V); return V.strip()
    rows['shut'] = mk(lambda V: (body(V, 'full'), lid(V, 0)))
    rows['chains'] = mk(lambda V: chains(V))
    rows['cracked'] = mk(lambda V: chains(V, True))
    rows['heap'] = mk(chain_heap)
    for i, a in enumerate(LID_A[1:-1]): rows['lid%d' % (i + 1)] = mk(lambda V, a=a: (body(V, 'full'), lid(V, a)))
    rows['full'] = mk(lambda V: (body(V, 'full'), lid(V, LID_A[-1])))
    rows['half'] = mk(lambda V: (body(V, 'half'), lid(V, LID_A[-1])))
    rows['empty'] = mk(lambda V: (body(V, 'empty'), lid(V, LID_A[-1])))
    rows['shut'] = mk(lambda V: (body(V, 'shut'), lid(V, 0)))
    strip = np.concatenate([rows[k] for k in HROWS], axis=0)
    return Image.fromarray(strip)


def hoard_render(strip, S, N, sq, row=0):   # index.html stackFrame at angle 0 (as make_jewel.py's copy)
    h = round(S * sq); W, H = S + 4, h + N + 4; out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for z in range(N):
        sl = strip.crop((z * S, row * S, z * S + S, row * S + S)).resize((S, max(1, round(S * sq))), Image.NEAREST)
        out.alpha_composite(sl, (2, H - 2 - h // 2 - z - sl.height // 2))
    o = out.load(); edge = []
    for y in range(H):
        for x in range(W):
            if o[x, y][3] < 60 and any(0 <= x + a < W and 0 <= y + b < H and o[x + a, y + b][3] >= 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge: o[x, y] = (1, 3, 46, 255)
    return out


HOARD = (150, 102)                  # in the workshop: the chest's foot (the front of its plinth), against the back wall under the riddle drafts, facing the door
HOARD_FOOT = (2 + int(HCX), 47)     # that foot in a stackFrame picture (W = HS + 4, H = HS * HSQ + HN + 4; its slice middle at H - 2 - h/2 - z)
HOARD_MOUTH = (2 + int(HCX), 32)    # the middle of its open mouth (the rim's height), where the gold light and the coins come from


def hoard_build():
    st = hoard_rows(); st.save(OUT + 'hoard.png', optimize=True)
    fr = {k: hoard_render(st, HS, HN, HSQ, i) for i, k in enumerate(HROWS)}
    def over(*a):
        c = a[0].copy()
        for b in a[1:]: c.alpha_composite(b)
        return c
    seq = [over(fr['shut'], fr['chains']), over(fr['shut'], fr['cracked']), over(fr['shut'], fr['heap'])] + [over(fr[k], fr['heap']) for k in HROWS[4:]]
    W = sum(f.width + 2 for f in seq) + 2; H = max(f.height for f in seq) + 4
    s = Image.new('RGBA', (W, H), (58, 44, 36, 255)); x = 2
    for f in seq: s.alpha_composite(f, (x, 2)); x += f.width + 2
    s.save(ART + '_check-hoard-1x.png'); s.resize((W * 5, H * 5), Image.NEAREST).save(ART + '_check-hoard-5x.png')
    return {'s': HS, 'n': HN, 'squash': HSQ, 'rows': HROWS, 'at': list(HOARD), 'foot': list(HOARD_FOOT), 'mouth': list(HOARD_MOUTH), 'lid': LID_A}, fr



# ---------------------------------------------------------------- THE BUILD
PEEL = ('tree', 'tree2', 'gibbet', 'cage', 'stake', 'bones', 'chair', 'barrel2', 'waxpot', 'desk')
# the island as the AI drew it (measured on _isle-read.png): what is not floor
PITS = [(209, 205, 47, 47), (345, 205, 47, 47)]          # the eye sockets' pits with their rock rims
RIM_OUT = (283, 80, 126, 70)                            # the crater with its rim and its south face
FLOOR = (283, 81, 70, 18)                               # its floor (the monster's arena)
STEPS = [(336, 86), (375, 142)]                         # the steps down its south-east side (a line, 11 px wide)
HUTR = (246, 320, 96, 148)                              # the hut (its door is the way in)
DOORR = (276, 290, 140, 152)
NOSER = (244, 322, 196, 306)                            # where the cleft is looked for (its dark pixels)
TEETHR = (168, 365, 276, 402)
SHAL = 13                                               # the shallows' width
SHAL_C = dict(a=(74, 96, 90), b=(62, 82, 82), lip=(46, 60, 66), foam=(150, 172, 150))
TINT = [(70, 48, 96), (52, 84, 66)]                     # the sick water round it: purple and green, dithered, see-through
# where the props stand (name, foot x, foot y, flip) in the box
LAYOUT = [('tree', 150, 128), ('tree2', 432, 150), ('tree', 128, 292, 1), ('tree2', 452, 255, 1), ('tree2', 176, 70),
          ('gibbet', 130, 186), ('cage', 166, 258), ('cage', 426, 206, 1), ('stake', 362, 298), ('stake', 400, 296),
          ('rot', 404, 86), ('rot', 172, 112, 1), ('rot2', 258, 262), ('rot2', 318, 268, 1), ('rot2', 440, 178), ('rot2', 112, 160),
          ('bottles', 310, 158), ('bottles', 236, 160, 1), ('bottles', 422, 288), ('bones', 236, 292), ('bones', 186, 170, 1), ('crates', 232, 148)]
FOOT = {'tree': (5, 4), 'tree2': (3, 3), 'gibbet': (4, 3), 'cage': (12, 4), 'stake': (2, 2), 'rot': (14, 5), 'rot2': (9, 4), 'bottles': (10, 3), 'bones': (0, 0), 'crates': (13, 5)}
GLOW_OF = {'rot': (0, -16, 'r'), 'rot2': (0, -9, 'r')}


def teeth_props(q, land):
    """the teeth stand in front of the jaw: cut out as props (sorted by their feet), their pixels kept in the ground under them too"""
    x0, x1, y0, y1 = TEETHR; qi = q.astype(int); r, g, b = qi[..., 0], qi[..., 1], qi[..., 2]; L = (r + g + b) / 3
    box = rect(x0, x1, y0, y1); bone = box & (r >= g - 3) & (r > b) & (L > 92) & ((qi.max(-1) - qi.min(-1)) < 34)
    lab, n = nd.label(bone); out = []; allm = np.zeros_like(bone)
    for i in range(1, n + 1):
        m = lab == i
        if m.sum() < 40: continue
        m = nd.binary_fill_holes(nd.binary_closing(m, iterations=1))
        ring = nd.binary_dilation(m, iterations=1) & ~m & (L < 90) & box
        m |= ring; allm |= m
        ys, xs = np.nonzero(m); bx0, by0 = xs.min(), ys.min()
        im = np.zeros((ys.max() - by0 + 1, xs.max() - bx0 + 1, 4), np.uint8); sub = m[by0:ys.max() + 1, bx0:xs.max() + 1]
        im[sub, :3] = q[by0:ys.max() + 1, bx0:xs.max() + 1][sub]; im[sub, 3] = 255
        out.append((Image.fromarray(im), int(bx0), int(by0), int(ys.max())))
    return out, allm


def isle_build(allp):
    q = read_isle(); land = ai_land(q)
    yy, xx = np.mgrid[0:IH, 0:IW]
    dk = Image.open('assets/pirate/reveal.png').convert('RGBA'); R = json.load(open('assets/pirate/reveal.json'))['rects']['dock']
    dock = np.asarray(dk.crop((R[0], R[1], R[0] + R[2], R[1] + R[3]))); dx0, dy0 = DOCK[0] - R[2] // 2, DOCK[1]
    dockm = np.zeros((IH, IW), bool); dockm[dy0:dy0 + R[3], dx0:dx0 + R[2]] = dock[..., 3] > 0
    dockbox = rect(dx0 - 6, dx0 + R[2] + 6, dy0 + 8, dy0 + R[3] + 22)
    land &= ~dockbox                                                            # (the AI's own dock goes: the reveal's is laid in its place)
    lab, n = nd.label(land); sz = nd.sum(land, lab, range(1, n + 1)); land = np.isin(lab, 1 + np.nonzero(sz > 30)[0])
    teeth, tm = teeth_props(q, land)
    pic = np.zeros((IH, IW, 4), np.uint8)
    body = snap(q, land, 56); pic[land, :3] = body[land]; pic[land, 3] = 255
    solid = land | dockm | nd.binary_closing(dockm, iterations=2)
    # the shallows: murky grey-green, a darker lip under the rock, a pale foam line, their outer edge a dithered step into the sea
    d = nd.distance_transform_edt(~solid); dth = B4[yy % 4, xx % 4]
    sh = (d > 0) & (d <= SHAL)
    pic[sh, :3] = SHAL_C['a']; pic[sh, 3] = 255; pic[sh & (d > 5) & (d <= 8) & (dth < 8), :3] = SHAL_C['b']; pic[sh & (d > 8), :3] = SHAL_C['b']
    pic[sh & (d <= 1.5), :3] = SHAL_C['lip']
    foam = sh & (d > SHAL - 1.5); pic[foam, :3] = SHAL_C['foam']
    edge = (d > SHAL) & (d <= SHAL + 2); pic[edge & (dth < 6), :3] = SHAL_C['foam']; pic[edge & (dth < 6), 3] = 255
    # the reveal's dock over the shallows (its gaps show the water through)
    reg = pic[dy0:dy0 + R[3], dx0:dx0 + R[2]]; dm = dock[..., 3] > 0; reg[dm, :3] = dock[dm, :3]; reg[dm, 3] = 255
    # the sick water round it: see-through (under 128: never the shallows to the game), thinned out in dithered steps
    far = (d > SHAL + 2) & (d < 84); k = np.clip((d - 40) / 44., 0, 1)
    noise = nd.gaussian_filter(np.random.default_rng(2).random((IH, IW)), 4); noise = (noise - noise.min()) / (noise.max() - noise.min())
    on = far & (dth >= 16 * k) & ~((d > SHAL) & (d <= SHAL + 2) & (dth < 6))
    purple = noise > .5
    pic[on & purple, :3] = TINT[0]; pic[on & ~purple, :3] = TINT[1]; pic[on, 3] = 84
    # THE WALK
    walk = nd.binary_erosion(land & ~nd.binary_dilation(tm, iterations=2), iterations=2)
    for (cx, cy, rx, ry) in PITS: walk &= ~ell(cx, cy, rx, ry)
    nr = rect(*NOSER); qi = q.astype(int); cleft = nr & (qi.sum(-1) / 3 < 46); cleft = nd.binary_dilation(nd.binary_opening(cleft, iterations=1), iterations=3); walk &= ~cleft
    walk &= ~ell(*RIM_OUT); fl = ell(*FLOOR)
    st = np.zeros((IH, IW), bool); (a0, b0), (a1, b1) = STEPS
    for t in np.linspace(0, 1, 60): st |= ell(a0 + (a1 - a0) * t, b0 + (b1 - b0) * t, 5.5, 4.5)
    walk |= (fl | st) & land
    walk &= ~rect(*HUTR); walk |= rect(*DOORR) & land
    dw = dockm & (xx >= dx0 + 7) & (xx < dx0 + R[2] - 7); walk |= nd.binary_opening(dw, iterations=1)
    walk |= rect(70, 112, 219, 232); walk |= rect(DOCK[0] - 12, DOCK[0] + 12, DOCK[1] - 8, DOCK[1] + 14) & (land | dockm)   # (the jetty's planks; the dock's head up onto the jaw)
    # the props
    pl = []; glows = []
    for name, fx, fy, *flip in LAYOUT:
        Pm = allp[name]; hw, rows = FOOT.get(name, (4, 3))
        if rows: walk[max(0, fy - rows):fy + 2, max(0, fx - hw):fx + hw + 1] = False
        pl.append({'k': name, 'x': fx - Pm.width // 2, 'y': fy - Pm.height + 1, 'base': fy, 'flip': bool(flip and flip[0])})
        if name in GLOW_OF: g = GLOW_OF[name]; glows.append([fx + g[0], fy + g[1], g[2]])
        if not land[fy, fx]: print('  !! prop not on land', name, fx, fy)
    for i, (im, bx, by, base) in enumerate(teeth):
        k = 'tooth%d' % i; allp[k] = im; pl.append({'k': k, 'x': bx, 'y': by, 'base': base, 'flip': False})
    walk = nd.binary_opening(walk, iterations=1)
    lab, n = nd.label(walk); sz = nd.sum(walk, lab, range(1, n + 1)); li = lab[SPOTS['land'][1], SPOTS['land'][0]]
    for i, z in enumerate(sz, 1):
        if li != i and z > 40: print('  ?? cut-off floor piece', z, np.argwhere(lab == i)[0])
    if li: walk = lab == li
    for k, v in SPOTS.items():
        if not walk[v[1], v[0]]: print('  !! spot not floor:', k, v)
    for qd in LAND:
        if not walk[qd['foot'][1], qd['foot'][0]]: print('  !! landing foot not floor:', qd)
    Image.fromarray(pic).save(OUT + 'rot.png', optimize=True)
    meta = {'name': 'Rot Island', 'x': AT[0] - IW // 2, 'y': AT[1] - IH // 2, 'w': IW, 'h': IH, 'props': pl, 'land': LAND, 'spots': SPOTS,
            'walk': P.rle(walk), 'solid': P.rle(solid), 'glows': glows, 'crater': list(FLOOR), 'pits': PITS, 'dock': DOCK_SHIP}
    # check pictures: game size and 3x, with the props and two people for scale; the walk mask over it
    c = Image.new('RGBA', (IW, IH), (24, 40, 92, 255)); c.alpha_composite(Image.fromarray(pic))
    obs = [(qd['base'], allp[qd['k']].transpose(Image.FLIP_LEFT_RIGHT) if qd['flip'] else allp[qd['k']], qd['x'], qd['y']) for qd in pl]
    ch = Image.open('assets/final/beanie/front.png').convert('RGBA'); obs.append((SPOTS['land'][1], ch, SPOTS['land'][0] - 11, SPOTS['land'][1] - 30))
    rv = Image.open('assets/pirate/reveal.png').convert('RGBA'); RB = json.load(open('assets/pirate/reveal.json'))['rects']['blight/rot']
    bl = rv.crop((RB[0], RB[1], RB[0] + RB[2], RB[1] + RB[3])); obs.append((SPOTS['blight'][1], bl, SPOTS['blight'][0] - RB[2] // 2, SPOTS['blight'][1] - RB[3] + 1))
    for _, im, x, y in sorted(obs, key=lambda o: o[0]): c.alpha_composite(im, (x, y))
    c.save(ART + '_check-isle-1x.png'); c.resize((IW * 3, IH * 3), Image.NEAREST).save(ART + '_check-isle-3x.png')
    w = c.copy(); wm = Image.new('RGBA', (IW, IH), (255, 60, 60, 0)); wm.putalpha(Image.fromarray(walk.astype(np.uint8) * 90)); w.alpha_composite(wm)
    w.resize((IW * 2, IH * 2), Image.NEAREST).save(ART + '_check-isle-walk.png')
    return meta


HSRC = SRC + 'hall-a.png'           # Nano Banana Pro, 4800 x 3584: 15.55 px a game px (fitted on its frame)
HMAP = (15.55, 69, 15.55, 8)
HFLOOR = (13, 287, 90, 212)          # the floor you walk on (x0, x1, y0, y1): the shelves' wall came back taller than the plan
HLAY = [('rack', 100, 160), ('rack', 200, 160, 1), ('desk', 58, 120), ('jar', 268, 128), ('waxpot', 236, 122), ('bcrate', 268, 202), ('barrel2', 30, 204)]
HFOOT = {'rack': (25, 6), 'desk': (40, 10), 'jar': (8, 4), 'waxpot': (10, 4), 'bcrate': (18, 6), 'barrel2': (11, 5), 'chair': (10, 4)}
HSPOT = {'in': [150, 206], 'door': [150, 214]}


def hall_build(allp, HFR=None):
    a = np.asarray(Image.open(HSRC).convert('RGB')).astype(int); sx, ox, sy, oy = HMAP; out = np.zeros((HH, HW, 3), np.uint8)
    for y in range(HH):
        cy = int(sy * (y + .5) + oy)
        for x in range(HW):
            cx = int(sx * (x + .5) + ox)
            out[y, x] = np.median(a[cy - 3:cy + 4, cx - 3:cx + 4].reshape(-1, 3), axis=0) if 3 <= cx < a.shape[1] - 3 and 3 <= cy < a.shape[0] - 3 else (0, 0, 0)
    m = out.sum(-1) > 30; out = snap(out, m, 64); out[~m] = 0
    Image.fromarray(out).save(OUT + 'hall.png', optimize=True)
    x0, x1, y0, y1 = HFLOOR; walk = np.zeros((HH, HW), bool); walk[y0:y1, x0:x1] = True; walk[y1:HH, 140:160] = True
    pl = []
    for name, fx, fy, *flip in HLAY:
        Pm = allp[name]; hw, rows = HFOOT[name]; walk[max(0, fy - rows):fy + 2, max(0, fx - hw):fx + hw + 1] = False
        pl.append({'k': name, 'x': fx - Pm.width // 2, 'y': fy - Pm.height + 1, 'base': fy, 'flip': bool(flip and flip[0])})
    walk[90:122, 14:100] = False                                                # (nobody squeezes in behind the desk)
    walk[88:HOARD[1] + 2, HOARD[0] - 18:HOARD[0] + 19] = False                  # BLIGHT'S HOARD: his chest against the back wall
    w = np.zeros((HH, HW, 3), np.uint8); w[walk] = 255; Image.fromarray(w).save(OUT + 'hall-walk.png', optimize=True)
    c = Image.fromarray(out).convert('RGBA')
    obs = [(qd['base'], allp[qd['k']].transpose(Image.FLIP_LEFT_RIGHT) if qd['flip'] else allp[qd['k']], qd['x'], qd['y']) for qd in pl]
    ch = Image.open('assets/final/beanie/front.png').convert('RGBA'); obs.append((150, ch, 150 - 11, 150 - 30))
    if HFR: obs.append((HOARD[1], HFR, HOARD[0] - HOARD_FOOT[0], HOARD[1] - HOARD_FOOT[1]))
    for _, im, x, y in sorted(obs, key=lambda o: o[0]): c.alpha_composite(im, (x, y))
    c.save(ART + '_check-workshop-1x.png'); c.resize((HW * 3, HH * 3), Image.NEAREST).save(ART + '_check-workshop-3x.png')
    wc = c.copy(); wm = Image.new('RGBA', (HW, HH), (255, 60, 60, 0)); wm.putalpha(Image.fromarray(walk.astype(np.uint8) * 90)); wc.alpha_composite(wm); wc.resize((HW * 2, HH * 2), Image.NEAREST).save(ART + '_check-workshop-walk.png')
    return {'w': HW, 'h': HH, 'props': pl, 'spots': HSPOT, 'floor': list(HFLOOR),
            'lights': [[64, 74, 'c'], [167, 49, 'c'], [211, 103, 'c'], [228, 96, 'c'], [270, 105, 'c'], [268, 108, 'j']], 'hoard': list(HOARD)}


def build():
    global P
    import make_pirate as P
    import make_pete as PE
    allp = read_props()
    for k in PEEL: allp[k] = PE.recolor_green(allp[k])
    for k in ('chair', 'chart'): allp.pop(k, None)                              # (made, not used: the chart is on the workshop's wall)
    HO, hfr = hoard_build(); hc = hfr['shut'].copy(); hc.alpha_composite(hfr['chains'])
    I = isle_build(allp); H = hall_build(allp, hc)
    sheet, rects = P.atlas(sorted(allp.items())); sheet.save(OUT + 'props.png', optimize=True)
    json.dump({'isle': I, 'props': rects, 'hall': H, 'hoard': HO}, open(OUT + 'rot.json', 'w'), separators=(',', ':'))
    try:   # (4 Dec) his bottles in the new look (heaps, rack, crate) painted back over the AI ones: tools/make_jewel_vision.py rot_bottles
        import importlib.util as _u; _s = _u.spec_from_file_location('make_jewel_vision', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'make_jewel_vision.py'))
        _m = _u.module_from_spec(_s); _s.loader.exec_module(_m); _m.rot_bottles()
    except Exception as e: print('bottles not repainted:', e)
    print('packed', {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))}, 'isle', I['x'], I['y'], I['w'], I['h'])


if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'build'
    if what == 'build': build()
    if what == 'anchor': anchor()
    if what == 'props_anchor': props_anchor()
    if what == 'hall_anchor': hall_anchor()
    if what == 'hoard': hoard_build()
    if what == 'props_read':
        P_ = read_props(); W = sum(p.width + 3 for p in P_.values()); H = max(p.height for p in P_.values()); c = Image.new('RGBA', (W, H), (60, 56, 70, 255)); x = 0
        for k, p in P_.items(): c.alpha_composite(p, (x, H - p.height)); print(k, p.size); x += p.width + 3
        c.resize((W * 4, H * 4), Image.NEAREST).save(ART + '_props-4x.png')
    if what == 'read':
        q = read_isle(); np.save(ART + '_isle-read.npy', q); Image.fromarray(q).save(ART + '_isle-read.png'); Image.fromarray(q).resize((IW * 3, IH * 3), Image.NEAREST).save(ART + '_isle-read-3x.png')
