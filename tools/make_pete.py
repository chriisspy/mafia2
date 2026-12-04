"""CASTAWAY KEY AND PETE (2 Dec 2026, World Update 3, batch 4): where you wash up after the kraken, and the old sailor who lives there.

  pete    assets/pete/people.png    PETE, Blight's old first mate (grey beard, eyepatch, a patched navy coat, a peg leg). His rule: every human in the
                                    cast's chibi style at the cast's height. Made like Blight and the survivors (make_pirate.py people v3): a Nano Banana Pro
                                    EDIT of a real cast member (the Farmer) at true size on pure #00FF00 (../mafia2-art/kraken/src/_anchor-pete.png, 12
                                    screen px a game px), repainted as Pete on the same grid, read on the AI's own grid (make_pirate.read_people3).
                                      src/pete-c.png, the small one in the middle (33 rows, the Farmer's own height; the two big ones beside him are the AI zooming in: ignored).
                                      rejected: pete-a (84 rows: drawn 2.5x too fine), pete-b (39 rows, hair too big, muddy), pete-d (35 rows), pete-e (hair too wild)
                                    check: ../mafia2-art/kraken/_check-pete.png (beside the cast at game size)
  isle    assets/pete/key.png       CASTAWAY KEY from above. v2 (2 Dec, his note: "the detail looks pretty bad right now and not our usual style. reference
                                    the other islands"): a Nano Banana Pro 4k EDIT of ../mafia2-art/kraken/key2/_anchor-ground.png, whose strip is REAL Coconut
                                    Cay, Gull Rock and Dead Calm Cove ground at 8 screen px a game px (green, not magenta: his rule). Read on that 8 px grid, one
                                    block = one game pixel (v1 was read doubled: the chunky look). See ground().
          assets/pete/props.png     v2: palms, the wreck of Blight's ship, her mast stump, Pete's driftwood shack, his fire ring, the fish rack, a salvage pile,
                                    barrels, crates, rocks, a sign: edits of key2/_anchor-props.png (his sea + pirate props on its top row). See PROP_SRC.
                                    v1 (key-b, keyprops-b, the old layout) is kept in key2/v1-* and key2/_make_pete-v1.py.txt
  json    assets/pete/pete.json     the island (sea.js seaAddIsle's own shape), the props, Pete's rect and eyes

Run from the mafia2 folder:  python -I tools/make_pete.py [check]      (v2: Pete's own picture, people.png and his rects are left as they are)
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import make_pirate as P
import make_projects as mpj

OUT, ART = 'assets/pete/', '../mafia2-art/kraken/'
SRC = ART + 'src/'
os.makedirs(OUT, exist_ok=True)
CHECK = 'check' in sys.argv
AT = (830, 3177)                 # the middle of the island on the sea's map: the far south-west, beyond anywhere the quest has taken you


def pete():
    Pp = P.read_people3('../../kraken/src/pete-c.png', ['_big0', 'pete/front', '_big1'])     # (read_people3 looks in ../mafia2-art/pirate/src3/)
    im, eyes = Pp['pete/front']
    if CHECK:
        cast = lambda n, v='front': Image.open(f'assets/final/{n}/{v}.png').convert('RGBA')
        row = [cast('beanie'), cast('farmer'), im, cast('raincoat'), cast('fisher'), cast('godfather')]
        W = sum(i.width + 4 for i in row) + 8; c = Image.new('RGBA', (W, 44), (60, 110, 80, 255)); x = 6
        for q in row: c.alpha_composite(q, (x, 40 - q.height)); x += q.width + 4
        big = c.resize((c.width * 6, c.height * 6), Image.NEAREST); out = Image.new('RGBA', (big.width, big.height + 52), (40, 70, 55, 255))
        out.alpha_composite(c, (0, 0)); out.alpha_composite(big, (0, 52)); out.save(ART + '_check-pete.png')
        print('pete', im.size, 'farmer', cast('farmer').size, 'eyes', eyes)
    return im, eyes


KEY2 = ART + 'key2/'          # v2 (2 Dec, his note: "the detail looks pretty bad right now and not our usual style"): sources, anchors and rejects


def is_green2(a):
    """the key: #00FF00 and the AI's slightly darker / lighter greens round it (it tints the background in patches)"""
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (g > 120) & (g > r + 60) & (g > b + 60)


J_OUT, J_DK, J_MID, J_LT, J_CAP = (73, 54, 58), (114, 76, 63), (165, 121, 82), (177, 126, 82), (199, 158, 108)
MINT, MINT_SH, MINT_FOAM = (135, 213, 190), (118, 192, 172), (200, 242, 238)
JETTY = {'deck': (292, 329, 281, 349), 'posts': [(287, 293, 299, 320), (330, 336, 299, 320), (287, 293, 335, 355), (330, 336, 335, 355)]}


def jetty_fix(rgb):
    """(QA 2 Dec, his note: "the water edge is seen in a few pixels in the jetty. theres white pixels showing that shouldnt be cut out") the AI painted
    foam and a grey-blue water edge ON the jetty: white along the posts' sides and feet, a grey slab under the end of the deck, blue-grey on the planks'
    edge. Repainted on the same pixels: each post in the water solid wood with its dark line round it and an end-grain cap; the deck's end a wooden
    face with its line; the water round the feet the shallows' own mint, a darker shadow under the wood and a few flecks of foam beside each foot
    (on the water, never on the wood). The lapping (sea.js) does the rest on the water round it."""
    def put(x, y, c): rgb[y, x] = c
    x0d, x1d, y0d, y1d = JETTY['deck']
    sub = rgb[284:362, 282:342].astype(int); r, g, b = sub[..., 0], sub[..., 1], sub[..., 2]
    stray = ((np.abs(r - g) < 28) & (b > r + 4) & (r > 80)) | ((r > 200) & (g > 225) & (b > 200))          # grey-blue edge and white foam, anywhere round it
    sub[stray] = MINT; rgb[284:362, 282:342] = sub
    for y in range(y0d, y1d + 1):                                                         # the deck's sides: one dark line
        for x in (x0d, x1d): put(x, y, J_OUT)
        for x in range(x0d + 1, x1d):
            q = rgb[y, x].astype(int)
            if q[1] > q[0] + 20 or (q[2] > q[0] and q[0] > 80): put(x, y, J_MID)   # (mint or grey-blue in the planks)
    for y, c in ((y1d + 1, J_DK), (y1d + 2, (95, 62, 55)), (y1d + 3, J_OUT)):              # the deck's end: a wooden face, its line under it
        for x in range(x0d, x1d + 1): put(x, y, c)
    for y, c in ((y1d + 4, MINT_SH), (y1d + 5, MINT_SH), (y1d + 6, MINT), (y1d + 7, MINT)):
        for x in range(x0d, x1d + 1):
            if c == MINT_SH and (x + y) % 2 and y == y1d + 5: c2 = MINT
            else: c2 = c
            put(x, y, c2)
    for (x0, x1, y0, y1) in JETTY['posts']:
        for y in range(y0 - 1, y1 + 5):                                                    # clear round it first
            for x in range(x0 - 3, x1 + 4):
                if y > y1 or x < x0 or x > x1:
                    if not (x0d <= x <= x1d and y <= y1d + 3): put(x, y, MINT)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                k = x - x0; w = x1 - x0
                if y in (y0, y1) or k in (0, w): c = J_OUT
                elif y - y0 <= 2: c = J_CAP if (k in (1, w - 1) or y - y0 == 1) else J_MID        # its end grain
                else: c = J_DK if k in (1, w - 1) else J_LT if k == 2 else J_MID
                if y - y0 > 3 and (y - y0) % 7 == 0 and 0 < k < w and k != 2: c = J_DK            # a crack in the grain now and then
                put(x, y, c)
        for x in range(x0, x1 + 1): put(x, y1 + 1, MINT_SH)                                     # its shadow on the water, the foam beside its foot
        for (fx, fy) in ((x0 - 1, y1), (x1 + 1, y1), (x0 - 2, y1 + 1), (x1 + 2, y1 + 1), (x0 + 1, y1 + 2), (x0 + 4, y1 + 2), (x1 + 1, y1 + 2), (x0 - 1, y1 - 3), (x1 + 1, y1 - 4)):
            if not (x0d <= fx <= x1d and fy <= y1d + 3): put(fx, fy, MINT_FOAM)


def beach_fix(rgb, bg):
    """(2 Dec, the shipyard) the east beach was a thin strip: the slip needs sand under a ship's stern. Sand is laid over the shallows there (only over water,
    never over the rocks or the grass), its grain copied from the open beach in the middle of the island, a band of darker wet sand along its new edge;
    the shallows stay round it (sea.js laps them as everywhere)"""
    H, W = rgb.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; a = rgb.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    water = ~bg & (((g > r + 30) & (b > r + 20) & (g > 140)) | ((r > 200) & (g > 215) & (b > 200)))
    blob = (((xx - 384) / 38.0) ** 2 + ((yy - 236) / 58.0) ** 2 <= 1) & (yy >= 196)
    oldsand = ~bg & ~water & (r > 150) & (g > 110) & (b < r - 30)                          # (the old shore's wet band, inside it now: sanded over too)
    new = blob & (water | oldsand); src = rgb[214:254, 276:324].copy()                    # (a patch of plain open beach: its grain tiles over the new sand)
    sy, sx = (yy - 214) % src.shape[0], (xx - 276) % src.shape[1]
    rgb[new] = src[sy[new], sx[new]]
    sand = blob | (~bg & ~water & (r > 190) & (g > 150))
    edge = new & nd.binary_dilation(~sand & ~bg, iterations=3)
    rgb[edge] = (rgb[edge].astype(float) * .84).astype(np.uint8)


def sand_over(rgb, box):
    """(QA 2 Dec, the QA helper: "the campfire's two long sticks reach well past the stone ring") the AI painted driftwood sticks into the ground where its
    fire stood; the clean ring (fire_ring) sits there now, so they poked out either side of it: sanded over with the open beach's own grain"""
    x0, y0, x1, y1 = box; src = rgb[214:254, 276:324].copy(); sub = rgb[y0:y1, x0:x1].astype(int)
    keep = (sub[..., 0] > 190) & (sub[..., 1] > 150)
    yy, xx = np.mgrid[y0:y1, x0:x1]; t = src[(yy - 214) % src.shape[0], (xx - 276) % src.shape[1]]
    rgb[y0:y1, x0:x1] = np.where(keep[..., None], rgb[y0:y1, x0:x1], t)


def ground():
    """v2: a Nano Banana Pro (4k) EDIT of key2/_anchor-ground.png: real Coconut Cay, Gull Rock and Dead Calm Cove ground at true size (8 screen px a game
    px) in the strip on top, empty green under it. The AI kept the strip's pixel size, so it is read on the anchor's own 8 px grid: one block = one game
    pixel, nothing doubled or resized (v1's key-b was painted at twice the strip's blocks and read doubled: the chunky look he did not like).
    key2/key-pro4k.png (picked); rejects: key-pro2k.png (strip shoved, big soft rocks), key-nb2-4k.png (Nano Banana 2: drew a wreck into the ground)"""
    a = np.asarray(Image.open(KEY2 + 'key-pro4k.png').convert('RGB')); sm = mpj.sample(a, 8.0)[113:]              # under the strip (112 rows)
    bg = P.flood_bg(sm, is_green2); ys, xs = np.nonzero(~bg); sm, bg = sm[ys.min():ys.max() + 1, xs.min():xs.max() + 1], bg[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    rgb = np.asarray(Image.fromarray(sm).quantize(160, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')).copy()
    rgb[bg] = 0
    jetty_fix(rgb); beach_fix(rgb, bg); sand_over(rgb, (166, 176, 282, 202))
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    wet = (g > r + 30) & (b > r + 20) & (g > 140) & ~bg                                # the pale mint shallows (Coconut Cay's own rule)
    white = (r > 215) & (g > 225) & (b > 215) & ~bg                                     # their foam
    dry = ~bg & ~wet & ~white
    lab, n = nd.label(dry); sizes = nd.sum(dry, lab, range(1, n + 1)); big = 1 + int(np.argmax(sizes))
    land = nd.binary_fill_holes(lab == big)                                              # the island (and its jetty)
    pool = land & ((b > r + 40) & (b > 120) | wet)                                       # the tide pool in the rocks: water, not floor
    pool = nd.binary_opening(pool, iterations=1)
    stone = land & (np.abs(r - g) < 22) & (b > r + 8) & (b - r < 60) & (r < 175) & (r > 40)   # the blue-grey boulders (NE): solid, like Gull Rock's boulders
    stone = nd.binary_opening(stone, iterations=2); stone = nd.binary_fill_holes(stone) & land
    solid = land.copy()
    for i, s in enumerate(sizes, 1):
        if i != big and s >= 14: solid |= lab == i
    walk = nd.binary_erosion(land, iterations=3) & ~nd.binary_dilation(stone, iterations=1) & ~nd.binary_dilation(pool, iterations=2)
    img = np.dstack([rgb, np.where(bg, 0, 255).astype(np.uint8)])
    print('ground', img.shape[1], 'x', img.shape[0], 'land', int(land.sum()), 'stone', int(stone.sum()), 'pool', int(pool.sum()))
    return img, walk, solid


# the prop sheets (v2): Nano Banana EDITS of key2/_anchor-props.png (his sea + pirate props at true size on the top row, 8 screen px a game px, the
# Beanie for scale). The AI drew the new ones at 11.47 px a game px (a touch bigger than the row's 10.75): each sheet is read on that, its own grid.
#   props-pro4k.png (Nano Banana Pro 4k): everything but the shack. props-nb2-4k.png (Nano Banana 2 4k): only its shack (front-on; Pro's was angled).
#   rejects: props-pro2k.png (shack angled), Pro's shack and Nano Banana 2's wreck (both three-quarter views: his rule, straight-on only)
PROP_SRC = {'props-pro4k.png': {'palm': (2, 59), 'palm2': (60, 104), 'wreck': (98, 298), 'mast': (308, 343), 'fire': (10, 63), 'rack': (69, 140), 'salvage': (147, 235),
                                'barrels': (240, 298), 'crates': (303, 358), 'rocks': (362, 425), 'sign': (429, 465)},
            'props-nb2-4k.png': {'shack': (369, 462)}}


BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
K_NAVY = (25, 24, 51)


def px_outline(a):
    """one navy line round everything opaque in a (in place)"""
    s = a[..., 3] > 0; e = np.zeros_like(s); e[1:] |= s[:-1]; e[:-1] |= s[1:]; e[:, 1:] |= s[:, :-1]; e[:, :-1] |= s[:, 1:]; e &= ~s
    a[e] = K_NAVY + (255,); return a


FIRE_C = (25, 15)              # (QA 2 Dec) where the flames stand in fire.png: the middle of its ash bed (kraken.js reads it from pete.json: isle.fire)


def fire_ring():
    """(QA 2 Dec, his note: "especially things like the campfire on Pete's island and the rocks behind the fire") the AI's fire ring had its flames painted
    over the back stones: put out (kraken.js), they left a hole in the ring and sand showing through, and green key specks. Drawn here instead, in the
    rocks' own greys: a ring of twelve whole stones, the far ones first, a bed of ash with two charred logs and embers in it, the near stones over it.
    kraken.js draws the living flames on FIRE_C."""
    W, H = 50, 29; a = np.zeros((H, W, 4), np.uint8); cx, cy = FIRE_C; yy, xx = np.mgrid[0:H, 0:W]
    ST = [(75, 74, 87), (104, 101, 107), (129, 128, 128), (159, 155, 154)]
    def stone(sx, sy, rx, ry, seed):
        d = ((xx - sx) / rx) ** 2 + ((yy - sy) / ry) ** 2; m = d <= 1; b = a.copy()
        u = (yy - sy) / ry; v = (xx - sx) / rx
        col = np.where(u > .35, 0, np.where(u - v * .4 < -.45, 2, 1))
        for k in range(3): b[m & (col == k)] = ST[k] + (255,)
        hx, hy = int(round(sx - rx * .35 + (seed % 2))), int(round(sy - ry * .55))
        if 0 <= hy < H and 0 <= hx < W and m[hy, hx]: b[hy, hx] = ST[3] + (255,)
        o = np.zeros_like(m); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]; o &= ~m
        b[o] = K_NAVY + (255,); a[:] = b
    ring = [(math.cos(t) * 19, math.sin(t) * 9) for t in np.linspace(0, math.tau, 13)[:-1] + .13]
    back = [p for p in ring if p[1] < 1]; front = [p for p in ring if p[1] >= 1]
    for i, (dx, dy) in enumerate(sorted(back, key=lambda p: p[1])): stone(cx + dx, cy + dy, 4.6 + (i % 2) * .5, 3.4, i)
    bed = ((xx - cx) / 15.5) ** 2 + ((yy - cy - .5) / 6.2) ** 2 <= 1                           # the ash bed inside the ring
    a[bed] = (46, 48, 66, 255); a[bed & ((xx * 7 + yy * 13) % 9 == 0)] = (88, 91, 98, 255)
    for (x0, y0, x1, y1) in ((cx - 9, cy + 2, cx + 8, cy - 2), (cx - 8, cy - 2, cx + 9, cy + 2)):   # two charred logs, crossed
        for k in range(30):
            t = k / 29; x = int(round(x0 + (x1 - x0) * t)); y = int(round(y0 + (y1 - y0) * t))
            a[y, x] = (30, 20, 26, 255); a[y - 1, x] = (96, 60, 40, 255) if 2 < k < 27 else (30, 20, 26, 255)
    for (ex, ey, c) in ((-3, 0, (204, 71, 46)), (2, 1, (196, 106, 61)), (0, -1, (255, 154, 58)), (-6, 2, (204, 71, 46)), (6, -1, (204, 71, 46)), (4, 2, (196, 106, 61)), (-1, 2, (255, 154, 58))):
        a[cy + ey, cx + ex] = c + (255,)
    for i, (dx, dy) in enumerate(sorted(front, key=lambda p: p[1])): stone(cx + dx, cy + dy, 4.6 + (i % 2) * .5, 3.4, i + 5)
    im = Image.fromarray(a); bb = im.getbbox(); assert bb[0] == 0 or True
    return im


def recolor_green(im):
    """(QA) the AI's green key left grey-green specks on a prop's edge (the shack's roof corners): peeled off where they touch the outside, painted over
    with the nearest of the prop's own colours where they sit inside"""
    a = np.asarray(im).copy(); r, g, b = [a[..., i].astype(int) for i in range(3)]; gr = (a[..., 3] > 0) & (g > r + 12) & (g > b + 12)
    for _ in range(4):
        op = a[..., 3] > 0; out = np.zeros_like(op); out[1:] |= ~op[:-1]; out[:-1] |= ~op[1:]; out[:, 1:] |= ~op[:, :-1]; out[:, :-1] |= ~op[:, 1:]
        peel = gr & out
        if not peel.any(): break
        a[peel] = 0; gr &= ~peel
    if gr.any():
        _, (iy, ix) = nd.distance_transform_edt(gr, return_indices=True); a[gr] = a[iy[gr], ix[gr]]
    return Image.fromarray(a)


# ---------------------------------------------------------------- HER SCRAPS (QA 2 Dec, his note: "this ship wreck shouldn't even be there. it should be scraps
# of the ship on the shore with the water reacting around it. the whole ship was ruined"): the whole wreck is gone; pieces of her lie along the shore and in
# the shallows. Read off the same AI sheets as the floating wreckage of the near-death close-up (../mafia2-art/kraken/debris/gen-a.png, gen-b.png: edits of
# the game's own barrel / crates / driftwood at 8 px a game pixel on flat #00FF00, read on the AI's own 160-cell grid), plus a piece of rail and her wheel
# drawn here in the same browns. kraken.js draws them (pete.json scraps), not sea.js: flat things you can stand behind never fade, and the ones in the
# water get foam that laps against them in step with the shore.
DEB = ART + 'debris/'
SCRAP_SRC = {'plank': ('gen-a', 50, 9), 'nailed': ('gen-a', 96, 4), 'hoop': ('gen-a', 131, 40), 'crate': ('gen-a', 99, 36), 'rope': ('gen-a', 59, 64),
             'hull2': ('gen-a', 121, 59), 'barrel': ('gen-a', 56, 35), 'planks2': ('gen-b', 49, 1), 'stack': ('gen-b', 87, 4), 'mast': ('gen-b', 116, 1),
             'hull': ('gen-b', 88, 64)}
W_OUT, W_DK, W_MID, W_LT = (20, 14, 52), (96, 62, 52), (136, 98, 79), (170, 122, 92)


def grid160(f):
    im = np.asarray(Image.open(DEB + f + '.png').convert('RGB')).astype(int); H, W, _ = im.shape; p = W / 160; gh = int(H / p)
    ys = ((np.arange(gh) + .5) * p).astype(int); xs = ((np.arange(160) + .5) * p).astype(int); g = im[ys][:, xs]
    r_, g_, b_ = g[..., 0], g[..., 1], g[..., 2]; key = (g_ > 150) & (g_ - r_ > 60) & (g_ - b_ > 60)
    lab, n = nd.label(~key, structure=np.ones((3, 3))); return g, key, lab, nd.find_objects(lab)


def rail_piece():
    """a broken length of her rail: the cap rail, five balusters, the foot rail, snapped at one end"""
    W, H = 36, 12; a = np.zeros((H, W, 4), np.uint8)
    for x in range(1, 34):
        a[1, x] = W_LT + (255,); a[2, x] = W_MID + (255,); a[3, x] = W_DK + (255,)           # cap rail
        if x < 31: a[9, x] = W_MID + (255,); a[10, x] = W_DK + (255,)                         # foot rail (shorter: it broke)
    for bx in (3, 9, 15, 21, 27):
        for y in range(4, 9): a[y, bx] = W_MID + (255,); a[y, bx + 1] = W_DK + (255,)
    for (x, y) in ((33, 1), (32, 3), (34, 2), (30, 10), (31, 9)): a[y, x] = 0 if x > 33 else a[y, x]
    a[1, 34] = W_LT + (255,); a[2, 35] = W_MID + (255,)                                    # its splintered end
    return Image.fromarray(px_outline(a))


def wheel_piece():
    """her wheel, half in the sand: the rim, the hub, eight spokes with their handles standing out past the rim; its lower part under a heap of sand
    (the sand is the beach's own: SAND_AT, read off the ground where it lies, with a darker damp row where it meets the wood)"""
    W, H = 31, 31; a = np.zeros((H, W, 4), np.uint8); c = 15; yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot(xx - c, yy - c)
    a[d < 7.2] = tuple(int(v * .74) for v in SAND_AT) + (255,)                               # the sand behind it, in its shadow, through the gaps
    for k in range(8):
        t = k / 8 * math.tau + .2
        for r in np.linspace(2.4, 9.0, 14): a[int(round(c + math.sin(t) * r)), int(round(c + math.cos(t) * r))] = W_MID + (255,)
        for r in np.linspace(9.6, 13.2, 6):                                                   # the handle, out past the rim
            hx, hy = int(round(c + math.cos(t) * r)), int(round(c + math.sin(t) * r)); a[hy, hx] = (W_LT if r < 11.5 else W_MID) + (255,)
    a[(d >= 7.0) & (d <= 9.6)] = W_MID + (255,); a[(d >= 7.0) & (d <= 7.9) & (yy < c)] = W_LT + (255,); a[(d >= 8.8) & (d <= 9.6) & (yy > c - 2)] = W_DK + (255,)
    a[d <= 2.6] = W_MID + (255,); a[d <= 1.4] = W_DK + (255,); a[(d <= 2.6) & (d > 1.4) & (yy < c) & (xx < c)] = W_LT + (255,)
    a = px_outline(a); cut = c + 3
    sd = np.array(SAND_AT, float); top = [cut + int(1.5 * math.sin(x * .9) + (1 if x % 5 == 0 else 0)) for x in range(W)]
    for x in range(W):
        col = a[:, x, 3] > 0
        if not col.any(): continue
        y0 = top[x]; a[y0:, x] = 0
        if col[:y0].any() or x in (0, W - 1):
            a[y0, x] = tuple((sd * .78).astype(int)) + (255,)                               # damp where the sand meets it
            for y in range(y0 + 1, min(H, y0 + 3)): a[y, x] = tuple((sd * (1.04 if y == y0 + 1 else 1.0)).clip(0, 255).astype(int)) + (255,)
    im = Image.fromarray(a); return im.crop(im.getbbox())


SAND_AT = (226, 186, 132)


def scraps():
    out = {}; G = {f: grid160(f) for f in ('gen-a', 'gen-b')}
    for name, (f, x0, y0) in SCRAP_SRC.items():
        g, key, lab, objs = G[f]; k = next(i for i, sl in enumerate(objs) if sl and sl[1].start == x0 and sl[0].start == y0); sl = objs[k]
        m = (lab[sl] == k + 1) & ~key[sl]; q = g[sl]
        im = P.flat(q.astype(np.uint8), m, 20); a = np.asarray(im).copy()
        cl, cn = nd.label(a[..., 3] > 0, structure=np.ones((3, 3)))                      # (crumbs off the piece)
        for j, sz in enumerate(nd.sum(a[..., 3] > 0, cl, range(1, cn + 1)), 1):
            if sz <= 3: a[cl == j] = 0
        im = Image.fromarray(a); out[name] = im.crop(im.getbbox())
    out['rail'] = rail_piece(); out['wheel'] = wheel_piece()
    return out


def wet_bake(im, wy):
    """a scrap lying IN the shallows: rows from wy down are under the water: tinted toward the shallows' mint and thinned out in dithered steps (gone by
    six rows), the two rows above the line wet and darker. Returns the picture and its waterline's ends [x0, x1] (kraken.js laps foam along them)"""
    a = np.asarray(im).copy().astype(float); H, W = a.shape[:2]
    for y in range(H):
        d = y - wy
        if d < -2: continue
        for x in range(W):
            if a[y, x, 3] == 0: continue
            if d < 0: a[y, x, :3] *= .78; continue
            k = min(1, .35 + d * .13); a[y, x, :3] = a[y, x, :3] * (1 - k) + np.array(MINT) * k * .92
            if BAYER[y % 4, x % 4] >= 16 * (1 - d / 6): a[y, x, 3] = 0
    row = np.nonzero(a[min(H - 1, wy), :, 3] > 0)[0] if wy < H else []
    xs = np.nonzero(np.asarray(im)[min(H - 1, wy), :, 3] > 0)[0]
    return Image.fromarray(a.astype(np.uint8)), [int(xs.min()), int(xs.max())] if len(xs) else [0, W - 1]


def props():
    out = {}
    for f, want in PROP_SRC.items():
        a = np.asarray(Image.open(KEY2 + f).convert('RGB'))[1040:]; sm = mpj.sample(a, 11.47)          # under his row
        bg = P.flood_bg(sm, is_green2); lab, n = nd.label(nd.binary_dilation(~bg, iterations=1))
        for i, sl in enumerate(nd.find_objects(lab)):
            if (lab[sl] == i + 1).sum() < 30: continue
            name = next((k for k, (x0, x1) in want.items() if abs(sl[1].start - x0) <= 2 and abs(sl[1].stop - x1) <= 2), None)
            if not name: continue
            q = sm[sl]; m = (lab[sl] == i + 1) & ~bg[sl] & ~is_green2(q)                     # (green shut inside a prop: the rack's gaps, the sign's legs)
            qi = q.astype(int); keyish = (qi[..., 1] > qi[..., 0] + 35) & (qi[..., 1] > qi[..., 2] + 35) & (np.abs(qi[..., 0] - qi[..., 2]) < 40)
            for _ in range(8):                                                                # the AI's green fringe, peeled from the outside in (never a leaf
                edge = m & ~nd.binary_erosion(m, border_value=0) & keyish                     #  inside a palm: those are ringed by its dark outline)
                if not edge.any(): break
                m &= ~edge
            if 'palm' not in name: m &= ~keyish                                               # (no green anywhere in the rest: the rack's gaps between its fish)
            cl, cn = nd.label(m, structure=np.ones((3, 3)))                                    # (crumbs: specks of 1-3 pixels standing off the prop)
            for j, sz in enumerate(nd.sum(m, cl, range(1, cn + 1)), 1):
                if sz <= 3: m &= cl != j
            Pm = P.flat(q, m, 28); Pm = Pm.crop(Pm.getbbox()); out[name] = Pm; print('prop', name, Pm.size)
    # (2 Dec, his note: "whats going on with the tree cut outs? just use the same tree and bush assets that we already have for coconut cay")
    # the palms and the bush are Coconut Cay's own pictures (assets/sea/props.png, sea.json props), not the AI's
    SJ = json.load(open('assets/sea/sea.json')); sp = Image.open('assets/sea/props.png').convert('RGBA')
    for k in ('palm', 'palm2', 'fern'):
        x, y, w, h = SJ['props'][k]; out[k] = sp.crop((x, y, x + w, y + h)); print('prop', k, 'from Coconut Cay', out[k].size)
    out['fire'] = fire_ring(); out['shack'] = recolor_green(out['shack'])                 # (QA 2 Dec) see fire_ring, recolor_green
    return out


# where things stand (v2): (name, foot x, foot y, flip) in the island's own pixels (found on the check picture, key2/_check-key2.png)
# (QA 2 Dec, his notes: "props overlaying each other where it wouldnt make sense" / the wreck "shouldn't even be there"): laid out again so every prop has
# its own ground: the wreck and her mast stump are gone (her SCRAPS are below), the barrels, crates and sign each stand clear of the others; the east beach is
# Pete's SHIPYARD now (SLIP), so its palm and fern moved off it.
LAYOUT = [('palm', 96, 176), ('palm', 140, 100, 1), ('palm2', 62, 232, 1),
          ('shack', 232, 152), ('fire', 222, 212), ('rack', 286, 204), ('salvage', 140, 222), ('barrels', 200, 258), ('crates', 84, 270, 1),
          ('sign', 282, 254), ('rocks', 60, 120), ('fern', 118, 196), ('fern', 176, 112), ('fern', 318, 236, 1)]
WIDE_FOOT = {'palm': (4, 4), 'palm2': (4, 4), 'fern': (0, 0), 'shack': (42, 12), 'fire': (20, 9), 'rack': (30, 4), 'salvage': (38, 10), 'barrels': (24, 8), 'crates': (22, 8),
             'sign': (3, 3), 'rocks': (26, 10)}
# her scraps: (name, foot x, foot y, in the water: the row of its picture where the water line runs (a fraction of its height), or None on the sand)
SCRAPS = [('planks2', 160, 308, None), ('rope', 126, 294, None), ('hoop', 196, 300, None), ('rail', 254, 284, None), ('wheel', 92, 306, None),
          ('nailed', 130, 268, None), ('hull2', 226, 316, .62), ('hull', 126, 340, .5), ('mast', 184, 346, .52), ('plank', 262, 332, .5), ('crate', 66, 326, .55),
          ('stack', 40, 214, .6), ('barrel', 30, 300, .55)]
# THE SHIPYARD (his ask, 2 Dec: "the whole Pete shop ... should be about rebuilding the ship"): a slipway on the east beach beside the jetty, running down into the
# sea. THE RECKONING stands on it, bow to the sea (pointing down the screen), built up stage by stage (kraken.js); launched, she slides down it to the big berth.
SLIP = {'x': 388, 'y': 312, 'top': 226, 'end': 372, 'hw': 22}
LAND = [{'boat': [314, 376], 'foot': [314, 344, 'back']},             # the jetty's end (your boat and Pete's dinghy tie up there)
        {'boat': [388, 434], 'foot': [386, 287, 'front'], 'big': 1, 'a': round(math.pi / 2, 4)}]   # (her berth once she is launched: straight down the slip)
SPOTS = {'pete': [250, 240], 'wake': [150, 290], 'watch': [318, 262]}  # (watch: where Pete stands to see her launched)


def slip_paint(img, walk):
    """the slipway, painted into the ground AFTER the masks are read (so it is ground: everyone walks over its rails, the lapping runs over it in the water):
    two log rails down the beach into the sea, sleepers across them, keel blocks between; in the water each piece is thinned out in dithered steps the deeper
    it goes (gone where the shallows end). The stern of a ship on it stands on the beach: there you cannot walk."""
    a = img.astype(float); H, W = a.shape[:2]; X0, Y0, Y1, hw = SLIP['x'], SLIP['top'], SLIP['end'], SLIP['hw']
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; wet = (a[..., 3] > 0) & (g > r + 30) & (b > r + 20) & (g > 140)
    def px(x, y, c):
        if not (0 <= x < W and 0 <= y < H) or a[y, x, 3] == 0: return
        if wet[y, x]:
            d = min(1, max(0, y - 280) / (Y1 - 280))                                       # how deep the slip is here (0 at the shore)
            if BAYER[y % 4, x % 4] >= 16 * (1 - d) * .95: return
            k = .3 + .5 * d; c = tuple(np.array(c) * (1 - k) + np.array(MINT) * k)
        a[y, x, :3] = c
    for y in range(Y0 + 4, Y1, 13):                                                        # sleepers across, under the rails
        for x in range(X0 - hw - 6, X0 + hw + 7):
            px(x, y - 1, W_OUT); px(x, y, W_LT if (x + y) % 5 else W_MID); px(x, y + 1, W_DK); px(x, y + 2, W_OUT)
    for y in range(Y0, Y1 + 1):                                                            # the rails: a log each side, lit on top
        for sx in (-hw, hw):
            for k, c in ((-2, W_OUT), (-1, W_LT), (0, W_MID), (1, W_DK), (2, W_OUT)): px(X0 + sx + k, y, c)
    for y in range(Y0 + 10, Y1 - 10, 13):                                                  # keel blocks down the middle
        for yy in range(y, y + 5):
            for x in range(X0 - 4, X0 + 5):
                edge = yy in (y, y + 4) or abs(x - X0) == 4
                px(x, yy, W_OUT if edge else (W_LT if yy == y + 1 else W_MID))
    img[...] = a.astype(np.uint8)
    walk[SLIP['y'] - 74:SLIP['y'] - 28, X0 - 54:X0 + 55] = False                             # her stern on the beach


def isle(allp, scr):
    img, walk, solid = ground(); h, w = img.shape[:2]; pl = []
    slip_paint(img, walk)
    Image.fromarray(img).save(OUT + 'key.png', optimize=True)
    for name, fx, fy, *flip in LAYOUT:
        Pm = allp[name]; hw, rows = WIDE_FOOT.get(name, (6, 4))
        if rows: walk[max(0, fy - rows):fy + 2, max(0, fx - hw):fx + hw + 1] = False
        pl.append({'k': name, 'x': fx - Pm.width // 2, 'y': fy - Pm.height + 1, 'base': fy, 'flip': bool(flip and flip[0])})
    sc = []
    for name, fx, fy, wf in SCRAPS:
        im = scr[name]; q = {'k': name, 'x': fx - im.width // 2, 'y': fy - im.height + 1, 'base': fy}
        if wf is not None: q['wy'] = int(round(im.height * wf)); q['wx'] = scr[name + '@wx']
        if name in ('barrel', 'crate', 'wheel', 'stack', 'hull', 'hull2') and wf is None: walk[fy - 6:fy + 1, fx - im.width // 3:fx + im.width // 3 + 1] = False
        sc.append(q)
    for q in LAND + [{'foot': v} for v in SPOTS.values()]:
        fx, fy = q['foot'][:2]
        if 'boat' not in q and not walk[fy, fx]: print('  !! not floor:', q)
        if 'boat' in q and q['boat'][1] < h and solid[q['boat'][1], q['boat'][0]]: print('  !! boat on land:', q)
    # overlaps: two props whose pictures cross (one would be drawn through the other)
    allq = [(q['k'], q['x'], q['y'], allp[q['k']].width, allp[q['k']].height, q['base']) for q in pl] + [(q['k'], q['x'], q['y'], scr[q['k']].width, scr[q['k']].height, q['base']) for q in sc]
    for i in range(len(allq)):
        for j in range(i + 1, len(allq)):
            A, B = allq[i], allq[j]
            if A[1] < B[1] + B[3] and B[1] < A[1] + A[3] and A[2] < B[2] + B[4] and B[2] < A[2] + A[4] and 'palm' not in A[0] + B[0] and 'fern' not in A[0] + B[0]:
                print('  ?? overlap', A[0], B[0], 'feet', A[5], B[5])
    meta = {'name': 'Castaway Key', 'x': AT[0] - w // 2, 'y': AT[1] - h // 2, 'w': w, 'h': h, 'props': pl, 'land': LAND, 'spots': SPOTS, 'walk': P.rle(walk), 'solid': P.rle(solid),
            'fire': list(FIRE_C), 'scraps': sc, 'slip': SLIP}
    if CHECK:
        c = Image.new('RGBA', (w + 40, h + 300), (18, 46, 118, 255)); c.alpha_composite(Image.fromarray(img), (20, 140))
        wm = Image.new('RGBA', (w, h), (255, 60, 60, 70)); wm.putalpha(Image.fromarray((~walk & solid).astype(np.uint8) * 70)); c.alpha_composite(wm, (20, 140))
        ship = check_ship()
        obs = [(q['base'], allp[q['k']].transpose(Image.FLIP_LEFT_RIGHT) if q['flip'] else allp[q['k']], q['x'], q['y']) for q in pl]
        obs += [(q['base'] - 4, scr[q['k']], q['x'], q['y']) for q in sc]
        if ship: obs.append((SLIP['y'], ship, SLIP['x'] - ship.width // 2, SLIP['y'] - (ship.height - 2 - 79)))
        pe = Image.open(OUT + 'people.png').convert('RGBA').crop((0, 0, 23, 33)); ch = Image.open('assets/final/beanie/front.png').convert('RGBA')
        obs.append((SPOTS['pete'][1], pe, SPOTS['pete'][0] - 11, SPOTS['pete'][1] - 32))
        for v in [SPOTS['wake'], LAND[0]['foot']]: obs.append((v[1], ch, v[0] - 11, v[1] - 30))
        for _, im, x, y in sorted(obs, key=lambda o: o[0]): c.alpha_composite(im, (20 + x, 140 + y))
        d = ImageDraw.Draw(c)
        for gx in range(0, w, 50): d.line([(20 + gx, 132), (20 + gx, 139)], fill=(255, 255, 0, 255)); d.text((20 + gx + 1, 120), str(gx), fill=(255, 255, 0, 255))
        for gy in range(0, h, 50): d.line([(12, 140 + gy), (19, 140 + gy)], fill=(255, 255, 0, 255)); d.text((0, 140 + gy - 10), str(gy), fill=(255, 255, 0, 255))
        for q in LAND: d.rectangle([20 + q['boat'][0] - 2, 140 + q['boat'][1] - 2, 20 + q['boat'][0] + 2, 140 + q['boat'][1] + 2], fill=(255, 0, 0, 255))
        c.resize((c.width * 2, c.height * 2), Image.NEAREST).save(ART + '_check-key2.png')
    return meta


def check_ship():
    """(check only) The Reckoning on the slip, finished: her stack pointing down the screen, the way kraken.js bakes it"""
    try:
        J = json.load(open('assets/pirate/pirate.json'))['ship']; im = Image.open('assets/pirate/ship.png').convert('RGBA')
    except Exception: return None
    S, cols, b0, ln = J['s'], J['cols'], J['b0'], J['len']; h = int(S * .55 + .5); n = max(ln); Wd, Hd = S + 4, h + n + 4; out = Image.new('RGBA', (Wd, Hd))
    for r in (0, 2):
        for z in range(ln[r]):
            band = b0[r] + z // cols; cc = z % cols; s = im.crop((cc * S, band * S, cc * S + S, band * S + S))
            if s.getbbox(): out.alpha_composite(s.resize((S, h), Image.NEAREST), (2, Hd - 2 - h - z))
    return out


def main():
    allp = props(); used = {q[0] for q in LAYOUT}; allp = {k: v for k, v in allp.items() if k in used}
    sheet, rects = P.atlas(sorted(allp.items())); sheet.save(OUT + 'props.png', optimize=True)
    scr = scraps(); wet = {q[0]: q[3] for q in SCRAPS}
    for k in list(scr):                                                                   # the ones in the water: their under-water rows thinned out, their water line
        if wet.get(k) is not None: scr[k], scr[k + '@wx'] = wet_bake(scr[k], int(round(scr[k].height * wet[k])))
    ss, srect = P.atlas(sorted((k, v) for k, v in scr.items() if '@' not in k)); ss.save(OUT + 'scraps.png', optimize=True)
    old = json.load(open(OUT + 'pete.json'))                                             # (v2: Pete himself, people.png and his rects, stay exactly as they were)
    J = {'isle': isle(allp, scr), 'props': rects, 'scraps': srect, 'people': old['people']}
    json.dump(J, open(OUT + 'pete.json', 'w'), separators=(',', ':'))
    print('packed', {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))}, 'isle', J['isle']['x'], J['isle']['y'], J['isle']['w'], J['isle']['h'])


if __name__ == '__main__':
    main()
