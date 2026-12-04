"""SMUGGLER'S COVE (2 Dec 2026, World Update 3, batch 5): the hidden smugglers' den, Captain Isla Vane, her brig, the cannon duel, the market.

  isle    assets/smug/smug.png     SMUGGLER'S COVE from above: a ring of tall grey cliffs (grass on top), a straight front-facing cliff face along the south,
                                   a little beach and a jetty below it, a narrow gorge with plank steps up through the south cliffs into the hidden middle:
                                   a dark inner pool, boardwalks on posts, a stone floor under the inner north wall. A Nano Banana EDIT of
                                   ../mafia2-art/smug/src/_anchor-ground.png (the same anchor Castaway Key was made from: real Coconut Cay, Gull Rock and
                                   Dead Calm Cove ground at 8 screen px a game px on pure #00FF00), read on that 8 px grid (one block = one game pixel).
                                     src/ground-b.png (picked: grey cliffs like Gull Rock's, room on the inner floor). rejected: ground-a.png (brown
                                     cliffs, the inner floor too thin for the den).
                                   Fixed here: shallows and their foam line added all round (the AI's island touched the top edge: no water there);
                                   the pool's north end floored over between the boardwalks (floor_north) so there is room in front of the den;
                                   (2 Dec, his ask) the pool turned bluer with ripples (pool: under the dusk its flat dark teal read as ground) and a
                                   plank walk straight across it from the gorge to the den (bridge); the walk mask now reaches the floor's south edge.
          assets/smug/props.png    the den's front, the market stall, a torch post, a lantern pole (src/props-c.png, src/props-a.png: Nano Banana edits of
                                   _anchor-props.png, his sea and pirate props on the top row). The AI drew these about twice as big as the game's own
                                   props (a torch post 2.5 people tall), so they are read on a 22.9 px grid: two of its pixels to one of ours, which is
                                   what puts them at the cast's scale (the den 4 people wide). The sacks and the chest (src/props-a.png) are read on
                                   its own 11.45 grid like Pete's props; the barrels and crates are Castaway Key's own (assets/pete/props.png).
                                   Key: #00FF00 flooded in from the edges only, plus pure key green shut inside a prop (the sign's bracket) - never magenta.
  people  assets/smug/people.png   CAPTAIN ISLA VANE and three smugglers (a big one in a bandana, a hooded lookout, the barkeep), a Nano Banana edit of
                                   src/_anchor-people.png (four of the cast at true size, 12 screen px a game px), read on the AI's own grid
                                   (make_pirate.read_people3): Isla, the lookout and the barkeep from people-a.png, the big one from people-b.png.
                                   The AI tinted their hats green from the key: put back (hats black, the barkeep's scarf red, the hood grey).
                                   check: ../mafia2-art/smug/_check-people.png (beside the cast at game size and 6x)
  brig    assets/smug/brig.png     HER BRIG, THE RED WIDOW: naval.js's black brig (assets/naval/brig.png, a sprite stack: column z = slice z) with her sails
                                   in red and black bands and the pennants taken off her mastheads (smug.js flies her own flag and strikes it).
  sails   assets/smug/sails.png    BLACK SAILS for The Reckoning (the market): the rig band of assets/pirate/ship.png (row 2: bands 3-5 of the wrapped strip)
                                   with the canvas, patches and yards' cloth turned black and plum. smug.js swaps it in for her row 2 when you fly them.
  json    assets/smug/smug.json    the island (sea.js seaAddIsle's own shape), the props, the people's rects and eyes, the spots.

Run from the mafia2 folder:  python -I tools/make_smug.py [check]
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import make_pirate as P
import make_projects as mpj
import make_pete as PE

OUT, ART = 'assets/smug/', '../mafia2-art/smug/'
SRC = ART + 'src/'
os.makedirs(OUT, exist_ok=True)
CHECK = 'check' in sys.argv
AT = (2950, 2050)                # the island's middle on the sea's map: east of the big ship, between Coconut Cay (north) and Gull Rock (south)
PAD = 18                         # water added round the AI's picture (its island touched the top edge)
MINT, MINT_SH, FOAM = (135, 213, 190), (118, 192, 172), (200, 242, 238)


def key_green(a):
    """the AI's key and the tints round it (it shades the background in patches)"""
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (g > 120) & (g > r + 60) & (g > b + 60)


def pure_key(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    return (g > 190) & (r < 110) & (b < 110)


# ------------------------------------------------------------------ the ground
def floor_north(rgb):
    """the pool's north end, between the two boardwalks, floored over with the north floor's own stones (so there is room to stand in front of the den);
    a darker row of wet stone along the new water's edge"""
    a = rgb.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    water = (g - r > 18) & (b - r > 18) & (r < 120)
    H, W = water.shape; yy, xx = np.mgrid[0:H, 0:W]
    cut = 123 + PAD + np.round(2.2 * np.sin(xx / 6.3) + 1.4 * np.sin(xx / 2.7 + 1))            # (its edge wanders a little: never one ruled line)
    box = (xx >= 186 + PAD) & (xx <= 322 + PAD) & (yy < cut) & (yy > 70 + PAD)
    src = rgb[82 + PAD:98 + PAD, 200 + PAD:262 + PAD].copy()                    # a patch of plain north floor
    new = box & water
    rgb[new] = src[(yy[new] - 82) % src.shape[0], (xx[new] - 200) % src.shape[1]]
    edge = new & ~nd.binary_erosion(new | ~water, iterations=1)                 # (the floor's own edge against the water that is left)
    lip = nd.binary_dilation(new, iterations=1) & water & ~new
    rgb[lip] = (52, 66, 84)
    rgb[edge] = (rgb[edge].astype(float) * .78).astype(np.uint8)


BRIDGE = (238, 262, 134, 196)    # (2 Dec, his ask: walk straight across) the plank walk over the pool, gorge top to the den: x0, x1, y0, y1 in the picture's pixels
POSTS = []                       # (filled by bridge(): kept out of the walk mask)
POOL = {'deep': (28, 64, 110), 'mid': (38, 92, 132), 'edge': (60, 104, 138), 'rip': (78, 140, 180), 'hi': (112, 182, 212)}


def pool_mask(rgb):
    a = rgb.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    H, W = r.shape; yy, xx = np.mgrid[0:H, 0:W]
    inner = ((xx - 227 - PAD) / 160.0) ** 2 + ((yy - 140 - PAD) / 75.0) ** 2 <= 1
    return (g - r > 18) & (b - r > 18) & (r < 120) & inner


def bridge(rgb):
    """(2 Dec) a plank walk straight across the pool from the gorge's top to the den, made of the west boardwalk's own planks (its posts copied
    to both sides), so you can walk the straight line to Isla"""
    x0, x1, y0, y1 = BRIDGE; w = x1 - x0; water = pool_mask(rgb)
    src = rgb[124:124 + (y1 - y0), 122:122 + w].copy()                          # the west boardwalk's planks (cols 122.., no posts in them)
    rgb[y0:y1, x0:x1] = src
    post = rgb[136:153, 146:151].copy(); pa = post.astype(int)                  # one of its posts (the wood and its dark outline; not the water behind)
    pm = ~((pa[..., 1] - pa[..., 0] > 18) & (pa[..., 2] - pa[..., 0] > 18)) & ~((pa[..., 0] > 100) & (pa[..., 2] > pa[..., 0] + 15))
    for py in (y0 + 10, y0 + 34):
        for px, fl in ((x1, False), (x0 - 5, True)):
            p, m = (post[:, ::-1], pm[:, ::-1]) if fl else (post, pm)
            reg = rgb[py:py + p.shape[0], px:px + p.shape[1]]; ok = m & water[py:py + p.shape[0], px:px + p.shape[1]] | m & (np.arange(p.shape[0])[:, None] < 7)
            reg[ok] = p[ok]; POSTS.append((px, py, p.shape[1], p.shape[0]))
    # its shadow on the water down the east side, and a dark outline down the west (where the planks meet water)
    for y in range(y0, y1):
        for x in (x1, x1 + 1):
            if water[y, x]: rgb[y, x] = (rgb[y, x].astype(int) * .62).astype(np.uint8)


def pool(rgb):
    """(2 Dec) the pool read as ground under the dusk (flat dark teal): turned bluer, with ripples, so it reads as water"""
    water = pool_mask(rgb); a = rgb.astype(int); lum = a.sum(-1)
    deep = water & (a[..., 1] < 100); edge = water & (a[..., 0] > 90)
    rgb[water] = POOL['mid']; rgb[deep] = POOL['deep']; rgb[edge] = POOL['edge']
    d = nd.distance_transform_edt(water)
    H, W = water.shape
    for j, y in enumerate(range(PAD + 100, PAD + 215, 7)):
        for i, x in enumerate(range(PAD + 90 + (j % 2) * 7, PAD + 380, 14)):
            h = (x * 73856093 ^ y * 19349663) & 1023
            xx, yy, L = x + (h % 7) - 3, y + (h >> 3) % 3 - 1, 3 + (h >> 5) % 3
            if yy >= H or xx + L >= W or not all(water[yy, xx + k] and d[yy, xx + k] >= 3 for k in range(L)): continue
            rgb[yy, xx:xx + L] = POOL['rip']
            if L >= 4: rgb[yy, xx + 1:xx + L - 1] = POOL['hi']


def ground():
    a = np.asarray(Image.open(SRC + 'ground-b.png').convert('RGB')); sm = mpj.sample(a, 8.0)[113:]      # under the strip (112 rows)
    bg = P.flood_bg(sm, PE.is_green2); ys, xs = np.nonzero(~bg); sm, bg = sm[ys.min():ys.max() + 1, xs.min():xs.max() + 1], bg[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    rgb = np.asarray(Image.fromarray(sm).quantize(160, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')).copy()
    rgb = np.pad(rgb, ((PAD, PAD), (PAD, PAD), (0, 0))); bg = np.pad(bg, PAD, constant_values=True)
    rgb[bg] = 0
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    wet = (g > r + 30) & (b > r + 20) & (g > 140) & ~bg
    white = (r > 200) & (g > 220) & (b > 200) & ~bg
    dry = ~bg & ~wet & ~white
    lab, n = nd.label(dry); sizes = nd.sum(dry, lab, range(1, n + 1)); big = 1 + int(np.argmax(sizes))
    land = nd.binary_fill_holes(lab == big)
    for i, s in enumerate(sizes, 1):                                            # (the rocks in the shallows: solid too)
        if i != big and s >= 10: land |= lab == i
    # SHALLOWS ALL ROUND: the AI's own where it painted them; where its island met the picture's edge (the top), the same band added: 14 px of mint,
    # a darker ring at a third of the way out, the foam line on the outside (Coconut Cay's own look)
    d = nd.distance_transform_edt(~land)
    old = wet | white
    band = (d <= 14) & ~land
    sh = band | (old & (d <= 60))
    rgb[sh & ~old] = MINT
    ring = sh & ~nd.binary_erosion(sh, iterations=1, border_value=0) & ~land
    rgb[ring] = FOAM
    rgb[(d > 4) & (d <= 5) & sh & ~old] = MINT_SH
    bg = ~(sh | land)
    rgb[bg] = 0
    floor_north(rgb); pool(rgb); bridge(rgb)
    return rgb, bg, land


def walk_mask(rgb, land):
    """where feet may be: the jetty, the beach's sand, the gorge's steps, and inside the ring the stone floor and the boardwalks (never the pool, the cliffs or
    their tops). Inside the ring: an ellipse round the hidden cove, less its water (the wood over the water is floor)"""
    H, W = land.shape; yy, xx = np.mgrid[0:H, 0:W]; X, Y = xx - PAD, yy - PAD
    a = rgb.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sand = (r > 185) & (g > 150) & (b < 175) & (r > b + 30) & (Y > 288)
    wood = (r > g + 8) & (g > b) & (r > 70) & (r < 200) & (r - b > 30)
    water = (g - r > 18) & (b - r > 18) & (r < 120) & ~wood
    jetty = (X >= 214) & (X <= 241) & (Y >= 318) & (Y <= 378)
    gorge = (X >= 215) & (X <= 238) & (Y >= 196) & (Y <= 304)
    inner = ((X - 227) / 147.0) ** 2 + ((Y - 140) / 63.0) ** 2 <= 1
    # (2 Dec) the stone floor's south edge ran on past the ellipse to the grass: a wider ellipse there, floor only (never the grass, never water)
    grass = (g > r + 20) & (g > b + 10)
    south = (((X - 227) / 160.0) ** 2 + ((Y - 140) / 74.0) ** 2 <= 1) & (Y > 150) & ~water & ~grass
    south = nd.binary_opening(south, iterations=2) & nd.binary_dilation(inner & ~water, iterations=12)
    walk = nd.binary_erosion(sand & land, iterations=2) | jetty | gorge | (inner & ~water) | south
    walk = nd.binary_opening(walk, iterations=1)
    walk &= nd.binary_erosion(land, iterations=2) | jetty
    for px, py, pw, ph in POSTS: walk[py:py + ph, px:px + pw] = False            # (the bridge's posts stand in the water)
    return walk


def isle_ground():
    rgb, bg, land = ground(); walk = walk_mask(rgb, land); solid = land.copy()
    img = np.dstack([rgb, np.where(bg, 0, 255).astype(np.uint8)])
    return img, walk, solid


# ------------------------------------------------------------------ the props
def read_props(f, y0, cell, want, flat=26):
    """want: {name: (x0, x1)} in the picture's pixels (each prop's left and right edge). Read on `cell`; green from the edges and pure key inside dropped."""
    a = np.asarray(Image.open(SRC + f).convert('RGB'))[y0:]; sm = mpj.sample(a, cell)
    bg = P.flood_bg(sm, key_green) | pure_key(sm); lab, n = nd.label(nd.binary_dilation(~bg, iterations=1)); out = {}
    for i, sl in enumerate(nd.find_objects(lab)):
        if (lab[sl] == i + 1).sum() < 20: continue
        x0p, x1p = sl[1].start * cell, sl[1].stop * cell
        name = next((k for k, (a0, a1) in want.items() if a0 - 60 <= x0p <= a0 + 60 and a1 - 60 <= x1p <= a1 + 60), None)
        if not name: continue
        q = sm[sl]; m = (lab[sl] == i + 1) & ~bg[sl] & ~key_green(q)
        for _ in range(6):                                                    # the AI's green fringe, peeled from the outside in
            qi = q.astype(int); keyish = (qi[..., 1] > qi[..., 0] + 25) & (qi[..., 1] > qi[..., 2] + 25) & (qi[..., 1] > 90)
            edge = m & ~nd.binary_erosion(m, border_value=0) & keyish
            if not edge.any(): break
            m &= ~edge
        cl, cn = nd.label(m, structure=np.ones((3, 3)))
        for j, sz in enumerate(nd.sum(m, cl, range(1, cn + 1)), 1):
            if sz <= 3: m &= cl != j
        q = q.copy(); q[~m] = q[m][0]                                         # (the palette from the prop alone: green would pull its warm lights green)
        Pm = P.flat(q, m, flat); Pm = Pm.crop(Pm.getbbox()); out[name] = Pm; print('prop', name, Pm.size, 'from', f, cell)
    return out


def shorten(im, keep_top, keep_bot):
    """a post: its top (the torch's bracket, the lantern) and its foot kept, the plain pole between them cut out"""
    a = np.asarray(im); return Image.fromarray(np.concatenate([a[:keep_top], a[-keep_bot:]]))


def props():
    out = {}
    out.update(read_props('props-c.png', 1250, 22.9, {'den': (204, 2961), 'stall': (3334, 4556)}, 30))
    out.update(read_props('props-a.png', 1250, 22.9, {'torch': (3321, 3477), 'lantern': (3576, 3774)}, 20))
    out.update(read_props('props-a.png', 1250, 22.9, {'sacks': (4446, 4989), 'chest': (5039, 5424)}, 22))
    PJ = json.load(open('assets/pete/pete.json'))['props']; ps = Image.open('assets/pete/props.png').convert('RGBA')
    for k in ('barrels', 'crates'):
        x, y, w, h = PJ[k]; out[k] = ps.crop((x, y, x + w, y + h)); print('prop', k, 'from Castaway Key', out[k].size)
    for k in ('torch', 'lantern', 'sacks', 'chest'): out[k] = PE.recolor_green(out[k])          # (the AI's dark green key fringe down their sides)
    t = np.asarray(out['torch']).copy(); r, g, bb = [t[..., i].astype(int) for i in range(3)]
    t[:7][((r > 180) & (g > 70) & (bb < 120))[:7]] = 0                                     # its painted flame off: smug.js lights a living one in the bowl
    out['torch'] = shorten(Image.fromarray(t), 16, 11)
    l = out['lantern']; out['lantern'] = shorten(l, 17, 15)
    return out


# where things stand: (name, foot x, foot y, flip) in the island picture's own pixels (the AI's picture + PAD)
LAYOUT = [('den', 254, 101), ('torch', 187, 106), ('torch', 321, 106), ('stall', 150, 204), ('sacks', 96, 170), ('chest', 334, 110),
          ('barrels', 306, 196), ('crates', 310, 324, 1), ('lantern', 258, 326), ('torch', 226, 214), ('torch', 252, 214)]
WIDE_FOOT = {'den': (60, 8), 'stall': (25, 7), 'torch': (2, 2), 'lantern': (2, 2), 'sacks': (14, 5), 'chest': (9, 4), 'barrels': (24, 7), 'crates': (22, 7)}
# the people, where they stand (and the den's door: Isla comes out of it to talk, and the duel's end is played there)
SPOTS = {'isla': [232, 112], 'burly': [338, 150], 'hood': [190, 322], 'barkeep': [184, 200], 'wake': [240, 314], 'win': [252, 119]}
# where a boat ties up: the jetty's end; her (The Reckoning) lying east-west off the beach's east end, bow to the east
LAND = [{'boat': [228 + PAD, 400 + PAD], 'foot': [228 + PAD, 372 + PAD, 'back']},
        {'boat': [446 + PAD, 452 + PAD], 'foot': [262 + PAD, 316 + PAD, 'front'], 'big': 1, 'a': 0}]
GLOWS = []                       # filled from LAYOUT: where smug.js draws a flame and its light


def isle(allp):
    img, walk, solid = isle_ground(); h, w = img.shape[:2]; pl = []
    Image.fromarray(img).save(OUT + 'smug.png', optimize=True)   # (sea.js isleArt fetches <dir><id>.png: the island's id is 'smug')
    for name, fx, fy, *flip in LAYOUT:
        fx += PAD; fy += PAD; Pm = allp[name]; hw, rows = WIDE_FOOT.get(name, (6, 4))
        if rows: walk[max(0, fy - rows):fy + 2, max(0, fx - hw):fx + hw + 1] = False
        pl.append({'k': name, 'x': fx - Pm.width // 2, 'y': fy - Pm.height + 1, 'base': fy, 'flip': bool(flip and flip[0])})
        if name == 'torch': GLOWS.append([fx, fy - Pm.height + 3, 't'])
        if name == 'lantern': GLOWS.append([fx, fy - Pm.height + 12, 'l'])
        if name == 'den': GLOWS.extend([[fx - 25, fy - 29, 'w'], [fx + 25, fy - 29, 'w'], [fx - 40, fy - 32, 'l']])
    sp = {k: [v[0] + PAD, v[1] + PAD] for k, v in SPOTS.items()}
    for k, v in sp.items():
        if not walk[v[1], v[0]]: print('  !! spot not floor:', k, v)
    for q in LAND:
        if not walk[q['foot'][1], q['foot'][0]]: print('  !! landing foot not floor:', q)
    allq = [(q['k'], q['x'], q['y'], allp[q['k']].width, allp[q['k']].height, q['base']) for q in pl]
    for i in range(len(allq)):
        for j in range(i + 1, len(allq)):
            A, B = allq[i], allq[j]
            if A[1] < B[1] + B[3] and B[1] < A[1] + A[3] and A[2] < B[2] + B[4] and B[2] < A[2] + A[4]: print('  ?? overlap', A[0], B[0], 'feet', A[5], B[5])
    inner = {'cx': 227 + PAD, 'cy': 140 + PAD, 'rx': 150, 'ry': 66}
    meta = {'name': "Smuggler's Cove", 'x': AT[0] - w // 2, 'y': AT[1] - h // 2, 'w': w, 'h': h, 'props': pl, 'land': LAND, 'spots': sp, 'walk': P.rle(walk), 'solid': P.rle(solid),
            'glows': GLOWS, 'inner': inner}
    if CHECK:
        c = Image.new('RGBA', (w, h), (18, 46, 118, 255)); c.alpha_composite(Image.fromarray(img))
        wm = Image.new('RGBA', (w, h), (255, 60, 60, 0)); wm.putalpha(Image.fromarray((walk).astype(np.uint8) * 60));
        cw = c.copy(); cw.alpha_composite(wm)
        obs = [(q['base'], allp[q['k']].transpose(Image.FLIP_LEFT_RIGHT) if q['flip'] else allp[q['k']], q['x'], q['y']) for q in pl]
        pp = Image.open(OUT + 'people.png').convert('RGBA'); PJ = json.load(open(OUT + 'smug.json'))['people'] if os.path.exists(OUT + 'smug.json') else None
        if PJ:
            for k in ('isla', 'burly', 'hood', 'barkeep'):
                x, y, ww, hh = PJ['rects'][k]; im = pp.crop((x, y, x + ww, y + hh)); obs.append((sp[k][1], im, sp[k][0] - ww // 2, sp[k][1] - hh + 1))
        ch = Image.open('assets/final/beanie/front.png').convert('RGBA'); obs.append((sp['wake'][1], ch, sp['wake'][0] - 11, sp['wake'][1] - 30))
        for base in (c, cw):
            for _, im, x, y in sorted(obs, key=lambda o: o[0]): base.alpha_composite(im, (x, y))
        c.save(ART + '_check-cove-1x.png'); c.resize((w * 3, h * 3), Image.NEAREST).save(ART + '_check-cove-3x.png'); cw.resize((w * 2, h * 2), Image.NEAREST).save(ART + '_check-cove-walk.png')
    return meta


# ------------------------------------------------------------------ the people
HAT = {'black': [(24, 22, 34), (42, 40, 54), (66, 64, 82)], 'red': [(104, 22, 30), (160, 36, 42), (212, 72, 60)], 'grey': [(40, 40, 52), (62, 62, 78), (92, 92, 110)]}


def unhat(im, ramp, top=None, gold=False):
    """the AI tinted their headwear green from the key: each greenish colour put back on the ramp by how light it is (a gold trim stays gold)"""
    a = np.asarray(im).copy(); al = a[..., 3] > 0; r, g, b = [a[..., i].astype(int) for i in range(3)]
    gr = al & ((g > r + 5) | ((g >= r) & (g > b + 30))) & (b < 110)
    if top is not None: gr[top:] = False
    cols = np.unique(a[gr][:, :3], axis=0)
    if not len(cols): return im
    L = cols.astype(int).sum(1); order = np.argsort(L)
    for k, i in enumerate(order):
        c = cols[i]; m = gr & np.all(a[..., :3] == c, axis=-1)
        if gold and c[0] > 100: a[m, :3] = (214, 170, 72); continue
        a[m, :3] = HAT[ramp][min(2, k * 3 // max(1, len(cols)))]
    return Image.fromarray(a)


def clean_key(f):
    """the AI shaded its green background in dim bands (one is too dull for read_people3's key): flooded in from the edges with a looser green (the
    figures' navy outline stops it) and painted pure #00FF00 first, into src/<f>-key.png"""
    a = np.asarray(Image.open(SRC + f + '.png').convert('RGB')).copy(); r, g, b = [a[..., i].astype(int) for i in range(3)]
    loose = (g > 110) & (g > r + 45) & (g > b + 40)
    lab, n = nd.label(loose); edge = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1]); edge.discard(0)
    big = [i for i, s in enumerate(nd.sum(loose, lab, range(1, n + 1)), 1) if s > 200000]          # (and the big pools of it between them)
    a[np.isin(lab, list(edge) + big)] = (0, 255, 0); Image.fromarray(a).save(SRC + f + '-key.png')


def people():
    clean_key('people-a'); clean_key('people-b')
    A = P.read_people3('../../smug/src/people-a-key.png', ['isla', '_b', 'hood', 'barkeep'], lo=25, hi=45)
    B = P.read_people3('../../smug/src/people-b-key.png', ['_isla', 'burly', '_h', '_k'], lo=25, hi=45)
    got = {'isla': A['isla'], 'burly': B['burly'], 'hood': A['hood'], 'barkeep': A['barkeep']}
    fix = {'isla': ('black', 14, True), 'burly': ('black', 10, False), 'hood': ('grey', None, False), 'barkeep': ('red', 11, False)}
    out = {}
    for k, (im, eyes) in got.items():
        ramp, top, gold = fix[k]; out[k] = (unhat(im, ramp, top, gold), eyes)
    sheet, rects = P.atlas([(k, v[0]) for k, v in out.items()]); sheet.save(OUT + 'people.png', optimize=True)
    if CHECK:
        row = [Image.open(f'assets/final/{n}/front.png').convert('RGBA') for n in ('ponytail', 'beanie', 'farmer', 'fisher')] + [v[0] for v in out.values()]
        W = sum(i.width + 4 for i in row) + 8; c = Image.new('RGBA', (W, 46), (60, 110, 80, 255)); x = 6
        for q in row: c.alpha_composite(q, (x, 42 - q.height)); x += q.width + 4
        big = c.resize((c.width * 6, c.height * 6), Image.NEAREST); o = Image.new('RGBA', (big.width, big.height + 52), (40, 70, 55, 255)); o.alpha_composite(c, (0, 0)); o.alpha_composite(big, (0, 52)); o.save(ART + '_check-people.png')
    return {'rects': rects, 'eyes': {k: v[1] for k, v in out.items()}}


# ------------------------------------------------------------------ her brig, THE RED WIDOW
def tv(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def brig():
    im = np.asarray(Image.open('assets/naval/brig.png').convert('RGBA')).copy(); S = 176; rows = im.shape[0] // S; n = im.shape[1] // S
    SAIL = [tv('#08080e'), tv('#18181f'), tv('#30303a')]; RED = [tv('#5a1414'), tv('#a82424'), tv('#e04a3a')]; PEN = SAIL + [tv('#a82424'), tv('#5a1414'), tv('#e04a3a')]
    BLK = [tv('#0c0a10'), tv('#1c1820'), tv('#34303c')]
    for r in range(rows):
        for z in range(n):
            sl = im[r * S:(r + 1) * S, z * S:(z + 1) * S]
            if z >= 73:                                                       # the pennants off her mastheads (smug.js flies her flag)
                for y in list(range(66 - 10, 66)) + list(range(112 - 10, 112)):
                    for x in (87, 88, 89):
                        if sl[y, x, 3] and tuple(sl[y, x, :3]) in PEN: sl[y, x] = 0
            band = ((z - 24) // 6) % 2 == 0 if 24 <= z <= 72 else False        # her canvas in bands, red and black
            for t in range(3):
                m = np.all(sl[..., :3] == SAIL[t], axis=-1) & (sl[..., 3] > 0)
                sl[m, :3] = RED[t] if band else BLK[t]
    Image.fromarray(im).save(OUT + 'brig.png', optimize=True); print('brig', im.shape)


# ------------------------------------------------------------------ black sails for The Reckoning
def sails():
    J = json.load(open('assets/pirate/pirate.json'))['ship']; S = J['s']; b0 = J['b0'][2]; nb = J['b0'][3] - b0
    im = np.asarray(Image.open('assets/pirate/ship.png').convert('RGBA'))[b0 * S:(b0 + nb) * S].copy()
    MAP = {'#b8ad94': '#121218', '#ddd3b8': '#22222c', '#f4eedc': '#3a3a48', '#8a7d66': '#2a1e2a', '#a89a7e': '#3a2a3a', '#c4b89c': '#4e3a4e',
           '#6a7f8a': '#1a1a24', '#8fa3ad': '#2a2a36', '#b8c8d0': '#40404e'}
    for f, t in MAP.items():
        m = np.all(im[..., :3] == tv(f), axis=-1) & (im[..., 3] > 0); im[m, :3] = tv(t)
    Image.fromarray(im).save(OUT + 'sails.png', optimize=True); print('sails', im.shape, 'bands', nb)
    return {'s': S, 'n': J['len'][2], 'squash': J['squash'], 'cols': J['cols'], 'b0': [0], 'len': [J['len'][2]]}


def main():
    pj = people()
    allp = props(); sheet, rects = P.atlas(sorted(allp.items())); sheet.save(OUT + 'props.png', optimize=True)
    old = json.load(open(OUT + 'smug.json')) if os.path.exists(OUT + 'smug.json') else {}
    json.dump(dict(old, people=pj), open(OUT + 'smug.json', 'w'), separators=(',', ':'))   # (people first: the check picture reads them)
    I = isle(allp)
    if 'nobig' not in sys.argv: brig()
    J = {'isle': I, 'props': rects, 'people': pj}   # (2 Dec: no sails.png any more; smug.js recolours The Reckoning's own rig at run time, same table as sails())
    json.dump(J, open(OUT + 'smug.json', 'w'), separators=(',', ':'))
    print('packed', {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))}, 'isle', I['x'], I['y'], I['w'], I['h'])


if __name__ == '__main__':
    main()
