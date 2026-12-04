"""THE BLIGHT BOSS AND THE ENDING (2 Dec 2026, World Update 3, batch 6): every picture blight.js uses.

  python -I tools/make_blight.py anchors     the two Nano Banana anchors (../mafia2-art/blight/_anchor-dock.png, _anchor-pit.png)
  python -I tools/make_blight.py             everything in assets/blight/ (+ check sheets in ../mafia2-art/blight/)

OUT (assets/blight/):
  dock.png + dock-walk.png   HIS ROTTEN DOCK by night, THE BLACK TIDE moored along its north side (the duel, and the ending). 480 x 400.
                             A Nano Banana Pro 4k EDIT of _anchor-dock.png: its top strip is REAL game ground (Wreck Reef's wreck, the crab cove's rock,
                             his reveal dock, at 8 screen px a game px), MY LAYOUT under it; read on that 8 px grid (one block = one game pixel),
                             snapped to flat colours. The walk mask is MY layout's (the planks, minus the crates and the holes), not guessed from colour.
  pit.png + pit-walk.png     THE SKULL'S CRATER: black rock, a ring of rot, purple light in the cracks (the monster). 480 x 400. The same way.
  people.png + blight.json   Blight in his true form (hood off, rot on him: front from jewel.js's own reveal frames, his side made the same way from
                             HIS OWN side sprite), the ruined man after the rot burns off, the ghosts of the people he tricked (Wreck Reef's four
                             + the three survivors' sprites turned to ghosts), his cutlass / pistol / bottle / jar, the rot crawler, a tendril.
  monster.png                THE ROT MONSTER: a sprite stack (his rule: special things are 3D), in PARTS like the Crab King (body; one arm in four
                             poses, mirrored for the other side): blight.js stacks them slice by slice when it bakes an angle.
No magenta anywhere (his rule): green #00FF00 keys, flood-filled from the edges.
"""
import json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
sys.path.insert(0, os.path.join(ROOT, 'tools'))
OUT = 'assets/blight/'
ART = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'blight') + os.sep
SRC = ART + 'src' + os.sep
ARGS = sys.argv[1:]
os.makedirs(OUT, exist_ok=True); os.makedirs(SRC, exist_ok=True)
NAVY = (1, 3, 46, 255)
GW, GH = 480, 400
GUIDE = (16, 112)


def hx(c, a=255):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (a,)


def over(im, bg):
    b = Image.new('RGBA', im.size, bg); b.alpha_composite(im.convert('RGBA')); return b


# ------------------------------------------------------------------ THE ANCHORS
def strip_dock():
    """the top 112 rows: real game art the AI must match (wood, night water, dark rock, his own dock)"""
    s = Image.new('RGBA', (512, 112), hx('#00ff00'))
    reef = over(Image.open('assets/reef/reef.png'), hx('#7fcfbf'))
    s.paste(reef.crop((272, 40, 452, 152)), (0, 0))
    s.paste(Image.open('assets/crab/arena.png').convert('RGBA').crop((0, 260, 200, 372)), (182, 0))
    rv = Image.open('assets/pirate/reveal.png').convert('RGBA'); J = json.load(open('assets/pirate/reveal.json'))['rects']
    d = J['dock']; dock = rv.crop((d[0], d[1], d[0] + d[2], d[1] + 112))
    bg = Image.new('RGBA', (130, 112), hx('#16283a')); bg.alpha_composite(dock, (6, 0))
    for k, x in (('blight/rot', 60), ('blight/front', 88)):
        r = J[k]; bg.alpha_composite(rv.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])), (x, 40))
    s.paste(bg, (382, 0))
    return s


def strip_pit():
    s = Image.new('RGBA', (512, 112), hx('#00ff00'))
    a = Image.open('assets/crab/arena.png').convert('RGBA')
    s.paste(a.crop((0, 0, 256, 112)), (0, 0)); s.paste(a.crop((200, 150, 456, 262)), (256, 0))
    return s


def guide_dock():
    from PIL import ImageDraw
    g = Image.new('RGBA', (GW, GH), hx('#12293a')); d = ImageDraw.Draw(g)
    # THE BLACK TIDE alongside, her starboard side to the dock: a long black hull, a dark deck, two masts, the bowsprit east
    d.polygon([(18, 6), (420, 6), (470, 38), (420, 70), (18, 70), (8, 38)], fill=hx('#141218'))
    d.polygon([(28, 14), (412, 14), (452, 38), (412, 62), (28, 62), (20, 38)], fill=hx('#3b2f2c'))
    for x in range(40, 410, 9): d.line([(x, 16), (x, 60)], fill=hx('#2c2321'))
    d.line([(452, 38), (478, 36)], fill=hx('#2a2018'), width=3)
    for mx in (150, 320):
        d.ellipse([mx - 7, 31, mx + 7, 45], fill=hx('#4a3424')); d.rectangle([mx - 60, 35, mx + 60, 41], fill=hx('#1e1c22'))
    d.rectangle([40, 24, 90, 52], fill=hx('#2a2220'))                       # her stern cabin roof
    # the gangplank down to the dock
    d.rectangle([226, 66, 252, 112], fill=hx('#7a5a3a'))
    # the dock: rotten grey-brown planks, ragged ends, pilings, holes, rot growing over it
    d.polygon([(62, 110), (420, 108), (424, 200), (414, 318), (64, 320), (56, 214)], fill=hx('#6b5440'))
    for y in range(112, 318, 6): d.line([(60, y), (420, y)], fill=hx('#4e3c2e'))
    d.rectangle([206, 318, 274, 392], fill=hx('#6b5440'))                    # the dock's end, out over the water
    for y in range(320, 392, 6): d.line([(206, y), (274, y)], fill=hx('#4e3c2e'))
    for x, y in [(60, 112), (60, 210), (60, 316), (420, 112), (420, 206), (414, 316), (140, 322), (340, 322), (204, 390), (276, 390), (204, 350), (276, 350)]:
        d.ellipse([x - 6, y - 5, x + 6, y + 5], fill=hx('#2e2018'))
    for x0, y0, x1, y1 in [(92, 292, 116, 304), (382, 132, 400, 144), (300, 300, 316, 310)]:
        d.ellipse([x0, y0, x1, y1], fill=hx('#0a1a26'))                       # holes through to the water
    for x, y, r in [(150, 200, 18), (330, 250, 14), (270, 150, 12), (118, 150, 10), (240, 350, 9)]:
        d.ellipse([x - r, y - r * .7, x + r, y + r * .7], fill=hx('#4a2466'))
    for x0, y0, x1, y1 in [(70, 116, 108, 152), (372, 274, 410, 312)]:
        d.rectangle([x0, y0, x1, y1], fill=hx('#8a5a32')); d.rectangle([x0 + 2, y0 + 2, x1 - 2, y1 - 2], outline=hx('#5c3a22'))
    for x, y in [(116, 130), (122, 134), (366, 292), (360, 296), (130, 300)]:
        d.rectangle([x, y, x + 3, y + 6], fill=hx('#2f7a5e'))                 # his bottles
    for x, y in [(70, 200), (410, 200), (212, 384), (268, 384)]:
        d.rectangle([x - 2, y - 2, x + 2, y + 2], fill=hx('#ffcc66'))         # lanterns on posts
    return g


def guide_pit():
    from PIL import ImageDraw
    g = Image.new('RGBA', (GW, GH), hx('#100c16')); d = ImageDraw.Draw(g)
    d.ellipse([22, 26, 458, 392], fill=hx('#5a1c86'))                         # the ring of rot, glowing
    d.ellipse([34, 38, 446, 380], fill=hx('#8a3ac0'))
    d.ellipse([60, 66, 420, 356], fill=hx('#2a2330'))                         # the floor: black rock
    for i in range(14):
        a0 = i / 14 * math.tau; x, y = 240, 212
        for k in range(26):
            a = a0 + math.sin(k * .7 + i) * .4; nx, ny = x + math.cos(a) * 6, y + math.sin(a) * 4.6
            d.line([(x, y), (nx, ny)], fill=hx('#b86aff'), width=1); x, y = nx, ny
    for x, y in [(110, 120), (370, 120), (90, 300), (390, 300), (240, 72)]:
        d.polygon([(x, y - 14), (x + 6, y), (x, y + 4), (x - 6, y)], fill=hx('#5a4a6a'))
    for x, y in [(140, 310), (330, 92), (360, 330)]:
        d.rectangle([x, y, x + 8, y + 3], fill=hx('#d8d0c0'))                 # bones
    return g


def anchors():
    for name, st, gd in (('dock', strip_dock(), guide_dock()), ('pit', strip_pit(), guide_pit())):
        a = Image.new('RGBA', (512, 512), hx('#00ff00')); a.paste(st, (0, 0)); a.paste(gd, GUIDE)
        a.resize((4096, 4096), Image.NEAREST).convert('RGB').save(ART + '_anchor-' + name + '.png')
        gd.resize((GW * 2, GH * 2), Image.NEAREST).save(ART + '_guide-' + name + '.png')
        print('anchor', name)


def read_ai(name, ncol=112):
    import make_projects as mpj
    a = np.asarray(Image.open(SRC + name + '-a.png').convert('RGB')); sm = mpj.sample(a, 8.0)
    x0, y0 = GUIDE; sm = sm[y0:y0 + GH, x0:x0 + GW].copy()
    return np.asarray(Image.fromarray(sm).quantize(ncol, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')).copy()


def arenas():
    """the two places, read on the AI's 8 px grid; and where you can walk on each"""
    from scipy import ndimage as nd
    out = {}
    # THE DOCK: the planks are grey-brown, the water dark blue. Walk = the planks joined to the middle of the dock, south of the ship's gangplank,
    # without the crates, the lantern posts and the pilings (props I placed: my guide's own rects), and the holes through to the water
    rgb = read_ai('dock'); r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    water = (b > r + 6) & (r + g + b < 260)
    land = ~water; land = nd.binary_opening(land, iterations=1); land[:104] = False
    lab, n = nd.label(land); land = lab == lab[210, 240]
    hl, hn = nd.label(~land); hs = nd.sum(~land, hl, range(1, hn + 1))
    for i, sz in enumerate(hs, 1):
        if sz < 30: land |= hl == i                                   # (nails, stains: walked over; the real holes are bigger)
    walk = nd.binary_erosion(land, iterations=4)
    for x0, y0, x1, y1 in [(60, 108, 122, 160), (358, 266, 420, 320)]: walk[y0:y1, x0:x1] = False     # the crate stacks
    for x, y in [(60, 112), (60, 210), (60, 316), (420, 112), (420, 206), (414, 316), (140, 322), (340, 322), (204, 390), (276, 390), (204, 350), (276, 350),
                 (70, 200), (410, 200), (125, 112), (190, 112), (300, 112), (360, 112)]:
        walk[max(0, y - 9):y + 7, max(0, x - 11):x + 12] = False                                        # pilings, lantern posts
    lab, n = nd.label(walk); walk = lab == lab[210, 240]
    walk[324:] = False                                                       # (the pier is for the ending, not the duel)
    # THE PIER'S END: the AI ran the pier off the bottom of the picture. 100 more rows of the same night water (tiled from the open water at the
    # bottom left), the pier carried on by one more span of its own (rows 338-388: a pair of posts and the planks between), then its end: a dark front edge
    # (2 Dec, review: the first try tiled one block of water and showed a grid.) Now: the plain night water colour, and the AI's OWN ripple marks
    # (each little chevron cut out of its open water) stamped at scattered, seeded places, never in rows or columns, a few flipped
    PAD = 220; big = np.zeros((GH + PAD, GW, 3), np.uint8); big[:GH] = rgb
    wat = rgb[330:400]; cols, cnt = np.unique(wat.reshape(-1, 3), axis=0, return_counts=True); base = cols[cnt.argmax()]
    big[GH:] = base
    diff = np.abs(rgb.astype(int) - base.astype(int)).sum(2) > 10
    lab_r, nr = nd.label(diff); marks = []
    for i, sl in enumerate(nd.find_objects(lab_r), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if not (3 <= h <= 7 and 9 <= w <= 24): continue
        y0, x0_ = sl[0].start, sl[1].start
        if y0 < 330 or y0 > 395: continue                                  # (only the open water south of the dock)
        ring = (slice(max(0, y0 - 3), y0 + h + 3), slice(max(0, x0_ - 3), x0_ + w + 3))
        if diff[ring].sum() != (lab_r[ring] == i).sum(): continue          # (nothing else near it: a lone ripple, not a post or the pier)
        m = lab_r[sl] == i; marks.append((rgb[sl].copy(), m))
    rng = np.random.default_rng(7); placed = []
    for k in range(400):
        if len(placed) >= 26: break
        x, y = int(rng.integers(4, GW - 28)), int(rng.integers(GH + 2, GH + PAD - 8))
        if 182 < x + 12 < 300 and y < 446: continue
        if any(abs(x - px) < 52 and abs(y - py) < 22 for px, py in placed): continue
        im, m = marks[int(rng.integers(len(marks)))]
        if rng.random() < .35: im, m = im[:, ::-1], m[:, ::-1]
        hh, ww = m.shape; reg = big[y:y + hh, x:x + ww]; reg[m] = im[m]; placed.append((x, y))
    print('ripples', len(marks), 'kinds,', len(placed), 'stamped')
    x0, x1 = 196, 286; big[388:438, x0:x1] = rgb[338:388, x0:x1]
    r_, g_, b_ = [big[:, :, i].astype(int) for i in range(3)]
    for y in range(388, 438):                                                # (round the posts: the water beside the pier, as it is there)
        for x in range(x0, x1):
            if b_[y, x] > r_[y, x] + 6 and r_[y, x] + g_[y, x] + b_[y, x] < 260: big[y, x] = rgb[min(399, y - 50), x]
    edge = [x for x in range(x0, x1) if not (big[437, x, 2] > int(big[437, x, 0]) + 6 and int(big[437, x].sum()) < 260)]
    for x in edge: big[438, x] = (58, 44, 44); big[439, x] = (36, 28, 34); big[440, x] = (20, 22, 40)
    rgb = big; walk = np.vstack([walk, np.zeros((PAD, GW), bool)])
    Image.fromarray(rgb).save(OUT + 'dock.png', optimize=True); Image.fromarray(walk.astype(np.uint8) * 255).save(OUT + 'dock-walk.png', optimize=True)
    ys, xs = np.nonzero(walk); out['dock'] = {'w': GW, 'h': GH, 'walk': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]}
    print('dock walk x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), int(walk.sum()))
    # THE PIT: the floor is the black rock inside the ring of rot (the thin glowing cracks across it are not walls)
    rgb = read_ai('pit'); r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    purple = (b > g + 40) & (r > g + 20) & (b > 120)
    ring = nd.binary_opening(purple, iterations=2)
    lab, n = nd.label(~ring); floor = nd.binary_fill_holes(lab == lab[200, 240])
    walk = nd.binary_erosion(floor, iterations=7)
    Image.fromarray(rgb).save(OUT + 'pit.png', optimize=True); Image.fromarray(walk.astype(np.uint8) * 255).save(OUT + 'pit-walk.png', optimize=True)
    ys, xs = np.nonzero(walk); out['pit'] = {'w': GW, 'h': GH, 'walk': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]}
    print('pit walk x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), int(walk.sum()))
    return out


if __name__ == '__main__' and ARGS[:1] == ['arenas']:
    print(arenas())
    for n in ('dock', 'pit'):
        a = Image.open(OUT + n + '.png').convert('RGBA'); w = Image.open(OUT + n + '-walk.png').convert('L')
        tint = Image.new('RGBA', a.size, (0, 255, 0, 90)); a2 = a.copy(); a2.paste(tint, (0, 0), w.point(lambda v: 90 if v else 0))
        sh = Image.new('RGBA', (a.width * 2 + 8, a.height), (0, 0, 0, 255)); sh.paste(a, (0, 0)); sh.paste(a2, (a.width + 8, 0)); sh.resize((sh.width * 2, sh.height * 2), Image.NEAREST).save(ART + '_check-' + n + '.png')
    sys.exit(0)


# ------------------------------------------------------------------ BLIGHT, THE GHOSTS (all from the game's own sprites)
RV = {'R': '#1a0a26', 'r': '#3a1450', 'v': '#6c2a8e', 'E': '#f4d8ff', 'e': '#b25cff', 'q': '#9d8fae'}
SIDE_HEAD = [   # rows 0-10 of his RIGHT-facing sprite, hood off: the grey captain's cap (peak forward), grey hair at the back. '?' = keep his own pixel
    '......................',
    '......................',
    '......................',
    '......................',
    '.......aaaaaaaaa......',
    '......ahhhhhhhhha.....',
    '.....ahiiiiiiiiiha....',
    '.....aiiiiiiiiiiia....',
    '....aqiiiiiiiiiiiia...',
    '....aqqaaaaaaaaaaaaaa.',
    '....aqqqqqqa?????????a',
]
BACK_HAIR = {11: '....aqqqqqqa', 12: '....aqqqqqa', 13: '....aqqqqa', 14: '.....aqqa'}   # the back of his head under the cap (cols 0-11)
SP = {'a': '#01032e', 'h': '#626f78', 'i': '#40454b', 'q': '#9aa1ae', 'm': '#d9c0a6', 'k': '#958281', 'n': '#e8ebe9', 'l': '#3b404b'}


def blight_people():
    pim = Image.open('assets/pirate/people.png').convert('RGBA'); PJ = json.load(open('assets/pirate/pirate.json'))['people']['rects']
    rv = Image.open('assets/pirate/reveal.png').convert('RGBA'); RJ = json.load(open('assets/pirate/reveal.json'))['rects']
    cp = lambda im, r: im.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
    front, pulse, plain = cp(rv, RJ['blight/rot']), cp(rv, RJ['blight/pulse']), cp(rv, RJ['blight/plain'])
    # HIS SIDE, hood off, the rot on his cheek (the right-facing one; blight.js mirrors it for the left)
    side = cp(pim, PJ['blight/right']); o = side.load(); W, H = side.size; src = side.copy().load()
    for y, row in enumerate(SIDE_HEAD):
        for x in range(W):
            ch = row[x] if x < len(row) else '.'
            if ch == '?': continue
            o[x, y] = hx(SP[ch]) if ch in SP else (0, 0, 0, 0)
    for y, row in BACK_HAIR.items():
        for x in range(12):
            ch = row[x] if x < len(row) else None
            if ch is None: continue
            if ch in SP: o[x, y] = hx(SP[ch])
            elif ch == '.': o[x, y] = (0, 0, 0, 0)
    for x in range(12, 21): o[x, 10] = src[x, 11] if src[x, 11][3] else o[x, 10]
    o[12, 10] = hx(SP['a']); o[21, 10] = hx(SP['a'])
    for x in range(13, 21):
        if not o[x, 10][3] or o[x, 10][:3] == hx(SP['a'])[:3]: o[x, 10] = hx(SP['m'])
    skin = {hx(SP['m'])[:3], hx(SP['k'])[:3]}
    for y in range(10, 22):   # the rot over the cheek we see, streaks down into the beard, his eye burning
        for x in range(12, 18):
            c = o[x, y]
            if c[3] and c[:3] in skin and ((x * 7 + y * 3) % 5 < 3 or x < 15): o[x, y] = hx(RV['r'] if (x + y) % 2 else RV['R'])
            elif c[3] and c[:3] == hx(SP['n'])[:3] and y < 20 and (x + y) % 3 == 0 and x < 16: o[x, y] = hx(RV['q'])
    for (x, y) in ((13, 11), (14, 12), (13, 14), (16, 17)): o[x, y] = hx(RV['v'])
    o[15, 12] = hx(RV['E']); o[15, 13] = hx(RV['e']); o[16, 12] = hx(RV['e'])
    side_p = side.copy(); sp = side_p.load()
    for y in range(H):
        for x in range(W):
            c = sp[x, y]
            if c[3] and c[:3] == hx(RV['v'])[:3]: sp[x, y] = hx('#c27cff')
            elif c[3] and c[:3] == hx(RV['r'])[:3]: sp[x, y] = hx('#5a1e7a')
    # THE RUINED MAN: the rot burned off him. His plain face (hood down), the colour gone out of him, scorch marks where the rot was
    ruin = plain.copy(); ro = ruin.load(); W2, H2 = ruin.size
    for y in range(H2):
        for x in range(W2):
            c = ro[x, y]
            if not c[3] or c[:3] == (1, 3, 46): continue
            g = int(.3 * c[0] + .59 * c[1] + .11 * c[2]); k = .55
            ro[x, y] = (int(c[0] * (1 - k) + g * k * .95), int(c[1] * (1 - k) + g * k * .92), int(c[2] * (1 - k) + g * k * 1.05), 255)
    for (x, y) in ((15, 12), (16, 14), (14, 16), (17, 15), (13, 23), (14, 24), (15, 22)): ro[x, y] = hx('#2a2230')
    def kneel(im):   # on his knees: his legs gone under him, the rest lower
        w, h = im.size; out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); body = im.crop((0, 0, w, 27)); out.alpha_composite(body, (0, 5))
        feet = im.crop((0, 31, w, h)); out.alpha_composite(feet, (0, h - feet.height)); return out
    # THE GHOSTS of the people he tricked: the three survivors' sprites in Wreck Reef's ghost colours (the reef's own four are loaded from assets/reef)
    gim = Image.open('assets/reef/ghosts.png').convert('RGBA'); gp = sorted({c[:3] for c in gim.get_flattened_data() if c[3] > 200}, key=lambda c: sum(c))
    def ghost(im):
        im = im.copy(); q = im.load(); w, h = im.size
        for y in range(h):
            for x in range(w):
                c = q[x, y]
                if not c[3]: continue
                L = (.3 * c[0] + .59 * c[1] + .11 * c[2]) / 255; L = min(1, L * 1.15 + .08)
                q[x, y] = gp[min(len(gp) - 1, int(L * (len(gp) - 1) + .5))] + (255,)
        for k in range(7):   # the bottom dissolves, dithered (as the reef's ghosts)
            y = h - 1 - k
            for x in range(w):
                if q[x, y][3] and ((x + y * 2) % 4) < (4 - k * 4 // 7): q[x, y] = (0, 0, 0, 0)
        return im
    gh = [ghost(cp(pim, PJ[k])) for k in ('surv1/front', 'surv2/front', 'surv3/front')]
    parts = {'b/front': front, 'b/pulse': pulse, 'b/mon': cp(rv, RJ['blight/monster']), 'b/side': side, 'b/sidep': side_p, 'b/kneel': kneel(front), 'b/ruin': ruin, 'b/ruink': kneel(ruin),
             'g/s1': gh[0], 'g/s2': gh[1], 'g/s3': gh[2]}
    return parts


def pack(parts):
    W = sum(im.width + 1 for im in parts.values()); H = max(im.height for im in parts.values())
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = 0; rects = {}
    for k, im in parts.items(): sheet.paste(im, (x, 0)); rects[k] = [x, 0, im.width, im.height]; x += im.width + 1
    return sheet, rects


def people_check(parts):
    ims = list(parts.values()); sh, _ = pack(parts); bg = Image.new('RGBA', sh.size, (58, 66, 88, 255)); bg.alpha_composite(sh)
    bg.resize((bg.width * 6, bg.height * 6), Image.NEAREST).save(ART + '_check-people.png')


if __name__ == '__main__' and ARGS[:1] == ['people']:
    people_check(blight_people()); sys.exit(0)


if __name__ == '__main__' and ARGS[:1] == ['anchors']:
    anchors(); sys.exit(0)


# ------------------------------------------------------------------ THE ROT MONSTER (a sprite stack, in parts like the Crab King)
# x = across (his left +), y = along (his FACE points DOWN, +y), z = up. Blight grown huge and hunched: his dark teal coat in tatters, the rot bursting out of
# his back and shoulders in purple spikes and boils with glowing veins, his head low and forward (grey captain's cap, white beard gone sick on one side,
# ONE great glowing eye), two huge arms ending in rotten claws. About three times your height on the screen.
from make_crab import Vox, strip, zspan, rnd, spike


def hexc(*hs):
    return [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in hs]


COAT = hexc('#0c1f2c', '#1a3848', '#2a586a')
COAT2 = hexc('#081620', '#122a38', '#1c3e50')
ROTM = hexc('#1a0a26', '#3a1450', '#6c2a8e')
ROTL = hexc('#3a1450', '#6c2a8e', '#a454d8')
VEIN = (194, 124, 255)
GLOW, GLOW2 = (244, 216, 255), (178, 92, 255)
SKIN = hexc('#4a4052', '#76667e', '#9e8fae')
BEARD = hexc('#7c8090', '#b8bcc8', '#eaf1f4')
CAPC = hexc('#262a30', '#40454b', '#626f78')
BOOT = hexc('#120e16', '#241c22', '#3a2e32')
CLAWC = hexc('#6c6488', '#b8aed2', '#f4eeff')
BRASS = hexc('#6a4a20', '#a87a34', '#e0b060')
DARKM = (10, 4, 18)
MS, MC = 96, 48          # body slices and their middle
MY = 42                  # the middle of his chest, along
SH = (25, MY + 6, 58)    # his left shoulder (x off the middle, y, z): the arm strips are modelled with the shoulder at their own middle
AS, AC = 112, 56         # arm slices and their middle


def m_body(frame=0):
    """0, 1 idle (1 = breath in) | 2, 3 walking | 4 down (on one knee, the end) | 5 roar (head thrown up)"""
    m = Vox(MS); lift = {1: 1, 4: -12}.get(frame, 0); roar = frame == 5; down = frame == 4
    for sx in (-1, 1):   # legs: thick, short, bowed; boots
        step = 0
        if frame in (2, 3): step = 1 if (sx > 0) == (frame == 2) else -1
        hip = (MC + sx * 11, MY - 2, 24 + lift); foot = (MC + sx * 14, MY + step * 7, 3 if step > 0 else 0)
        if down: foot = (MC + sx * 14, MY + (10 if sx > 0 else -6), 0); hip = (MC + sx * 11, MY, 13)
        knee = ((hip[0] + foot[0]) / 2 + sx * 3, (hip[1] + foot[1]) / 2 + 4, (hip[2] + foot[2]) / 2 + (2 if not down else -2))
        m.limb(hip, knee, 7, 6, COAT2); m.limb(knee, foot, 6, 5, BOOT)
        m.ball(foot[0], foot[1] + 3, foot[2] + 2, 6, 8, 3, BOOT)
    z0 = 14 + lift   # the coat's skirt: a flared, torn bell round his hips
    for z in range(z0, z0 + 20):
        k = (z - z0) / 20; rx, ry = 24 - 6 * k, 17 - 4 * k
        for y in range(int(MY - ry - 1), int(MY + ry + 2)):
            for x in range(int(MC - rx - 1), int(MC + rx + 2)):
                d = ((x - MC) / rx) ** 2 + ((y - MY) / ry) ** 2
                if .55 < d <= 1:
                    ang = math.atan2(y - MY, x - MC)
                    if z < z0 + 4 and int((ang + 4) * 5) % 3 == 0: continue        # the torn hem
                    m.put(x, y, z, COAT2 if z < z0 + 8 else COAT)
    m.ball(MC, MY + 1, 46 + lift, 25, 18, 17, COAT)   # the torso: huge, hunched forward
    m.ball(MC, MY + 7, 52 + lift, 23, 15, 13, COAT)
    for z in range(32 + lift, 35 + lift):   # a belt
        for x in range(MC - 26, MC + 27):
            for y in range(MY - 19, MY + 20):
                if (x, y, z) in m.v and ((x - MC) / 25) ** 2 + ((y - MY - 1) / 18) ** 2 > .7: m.v[(x, y, z)] = BOOT
    for z in (40, 46, 52):   # brass buttons
        zz = z + lift; ys = [yy for (xx, yy, z_) in m.v if xx == MC + 3 and z_ == zz]
        if ys: m.put(MC + 3, max(ys), zz, BRASS[2]); m.put(MC + 3, max(ys), zz - 1, BRASS[1])
    # THE ROT: it has burst out of his back and shoulders. A great hump of it, spikes, boils with veins
    m.ball(MC - 4, MY - 8, 58 + lift, 16, 12, 12, ROTM)
    for i in range(22):
        a = rnd(i * 3.1) * math.tau; r = 6 + rnd(i * 7.7) * 14
        x, y = MC + math.cos(a) * r * 1.2 - 3, MY - 8 + math.sin(a) * r * .7
        z = m.top(int(x), int(y))
        if z is None: continue
        h = int(5 + rnd(i * 1.9) * (12 if r < 12 else 7))
        spike(m, int(x), int(y), z + 1, h, ROTL, wide=2 if h > 8 else 1)
    for sx in (-1, 1):   # shoulder spikes, the grand outline
        for k, (dx, dy, h) in enumerate(((22, 4, 16), (27, 0, 12), (18, -2, 13), (24, 9, 9))):
            x, y = MC + sx * dx, MY + dy; z = m.top(x, y)
            if z is not None: spike(m, x - (1 if sx < 0 else 0), y, z + 1, h, ROTL, wide=3 if k == 0 else 2)
    tp = m.tops()
    for (x, y), z in tp.items():   # veins over the rot, rot creeping over the coat
        c = m.v.get((x, y, z))
        if c is ROTM and rnd(x * 13 + y * 7) < .12: m.v[(x, y, z)] = VEIN
        if c is COAT and y < MY - 4 and rnd(x * 5 + y * 11) < .08: m.put(x, y, z + 1, ROTM)
    for (cx, cy) in ((MC + 12, MY - 6), (MC - 15, MY + 2), (MC + 4, MY - 14)):   # boils
        z = m.top(cx, cy)
        if z is not None: m.ball(cx, cy, z, 3, 3, 2.4, ROTL); m.put(cx, cy, z + 2, GLOW)
    # THE HEAD: low and forward, out of the hunched shoulders
    hz = 62 + lift + (6 if roar else 0); hy = MY + 17 - (3 if roar else 0)
    m.ball(MC, hy, hz, 9, 8, 9, SKIN)
    for y in range(hy - 6, hy + 10):   # his beard: a great white mass under the face, sick and grey on his left
        for x in range(MC - 9, MC + 10):
            for z in range(hz - 13, hz - 1):
                if ((x - MC) / 9.5) ** 2 + ((y - hy - 3) / 7) ** 2 + ((z - hz + 6) / 7) ** 2 <= 1:
                    m.put(x, y, z, BEARD if x <= MC + 1 or rnd(x * 3 + z * 5) < .4 else ROTM)
    for z in range(hz + 6, hz + 11):   # the captain's cap
        r = 10 if z == hz + 6 else 8
        for y in range(hy - r, hy + r + 1):
            for x in range(MC - r, MC + r + 1):
                if ((x - MC) / r) ** 2 + ((y - hy + (1 if z > hz + 6 else 0)) / (r * .9)) ** 2 <= 1: m.put(x, y, z, CAPC)
    fy = max(y for (x, y, z) in m.v if x == MC and abs(z - hz) <= 1 and m.v[(x, y, z)] is SKIN)
    for x in range(MC - 7, MC + 8):   # the face: rot over his left side
        for z in range(hz - 2, hz + 6):
            for y in range(fy - 1, fy + 1):
                if (x, y, z) in m.v and x >= MC + 1 and rnd(x * 7 + z * 3) < .7: m.v[(x, y, z)] = ROTM
    for y in (fy, fy + 1):   # eyes: his right a small dark one, his left THE eye, big and burning
        m.put(MC - 4, y, hz + 2, DARKM); m.put(MC - 3, y, hz + 2, DARKM)
        for x in range(MC + 2, MC + 7):
            for z in range(hz + 1, hz + 5): m.put(x, y, z, GLOW if (x in (MC + 3, MC + 4) and z in (hz + 2, hz + 3)) else GLOW2)
    for x in range(MC - 3, MC + 4): m.put(x, fy + 1, hz - 2, DARKM)   # the mouth, a dark split
    return m, {'eye': [4, fy - MC, hz + 3], 'head': [0, hy - MC, hz]}


def m_arm(pose):
    """ONE arm (his left; the other is its mirror) in a strip of its own, the SHOULDER at the strip's middle (x, y) and at its real height (z).
    rest: hanging, the fist by his knee | up: raised high over his head | slam: driven forward into the ground | reach: thrust forward, claws open"""
    m = Vox(AS); C = AC; s = (C, C, SH[2])
    if pose == 'rest': el, ha = (C + 8, C + 4, 36), (C + 9, C + 10, 14)
    elif pose == 'up': el, ha = (C + 6, C - 2, 82), (C + 2, C + 6, 104)
    elif pose == 'slam': el, ha = (C + 6, C + 20, 40), (C + 4, C + 40, 6)
    else: el, ha = (C + 6, C + 18, 52), (C + 4, C + 44, 44)
    m.limb(s, el, 8, 7, COAT); m.limb(el, ha, 7, 6, ROTM)
    m.ball(s[0], s[1], s[2] + 2, 10, 9, 8, COAT)   # the shoulder
    for i in range(6):   # rot spikes along the forearm
        t = .2 + i * .13; x, y, z = (el[0] + (ha[0] - el[0]) * t, el[1] + (ha[1] - el[1]) * t, el[2] + (ha[2] - el[2]) * t)
        spike(m, int(x) + 4, int(y), int(z) + 3, 4 + i % 3 * 2, ROTL, wide=1)
    hx_, hy_, hz_ = ha; m.ball(hx_, hy_, hz_, 8, 8, 7, ROTM)   # the hand: a great rotten fist, five long pale claws
    for (x, y, z) in list(m.v):
        if math.dist((x, y, z), ha) < 8.2 and rnd(x * 3 + y * 5 + z * 7) < .1: m.v[(x, y, z)] = VEIN
    dv = [ha[i] - el[i] for i in range(3)]; L = math.sqrt(sum(d * d for d in dv)) or 1; dv = [d / L for d in dv]
    for k in range(5):
        off = (k - 2) * 3.2
        base = (hx_ + off, hy_ + dv[1] * 6, hz_ + dv[2] * 6)
        ln = 5 if pose == 'rest' else 9
        tip = (base[0] + dv[0] * ln + off * .4, base[1] + dv[1] * ln + (3 if pose == 'rest' else 0), max(4 if pose == 'rest' else 0, base[2] + dv[2] * ln - (2 if pose == 'reach' else 0)))
        for j in range(11):
            t = j / 10; m.put(base[0] + (tip[0] - base[0]) * t, base[1] + (tip[1] - base[1]) * t, max(0, base[2] + (tip[2] - base[2]) * t), CLAWC[2] if t > .7 else CLAWC[1] if t > .3 else CLAWC[0])
    return m, {'hand': [ha[0] - C, ha[1] - C, ha[2]]}


MPOSE = ['rest', 'up', 'slam', 'reach']


def monster():
    bodies = [m_body(f) for f in range(6)]; meta = bodies[0][1]
    nb = max(b[0].height() for b in bodies); bs = [b[0].slices(nb) for b in bodies]
    arms = {p: m_arm(p) for p in MPOSE}; na = max(a[0].height() for a in arms.values()); as_ = [arms[p][0].slices(na) for p in MPOSE]
    bim = strip(bs, MS, nb); aim = strip(as_, AS, na)
    W = max(bim.width, aim.width); sheet = Image.new('RGBA', (W, bim.height + aim.height), (0, 0, 0, 0)); sheet.paste(bim, (0, 0)); sheet.paste(aim, (0, bim.height))
    sheet.save(OUT + 'monster.png', optimize=True)
    J = {'squash': .55, 'body': {'s': MS, 'n': nb, 'y': 0, 'rows': len(bs), 'z': zspan(bs)}, 'arm': {'s': AS, 'n': na, 'y': bim.height, 'poses': MPOSE, 'z': zspan(as_)},
         'shoulder': [SH[0], SH[1] - MC], 'eye': meta['eye'], 'head': meta['head'], 'hand': {p: arms[p][1]['hand'] for p in MPOSE}}
    print('monster', sheet.size, 'body n', nb, 'arm n', na)
    return J, bs, as_


def m_stack(bs, as_, row, L, R, turn, sc=160):
    """a check render (blight.js bakes the same way): the body row, his left arm pose L, his right arm pose R (mirrored)"""
    sq = .55; n = max(len(bs[row]), len(as_[0])); h = round(sc * sq); W, H = sc + 4, h + n + 4
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for z in range(n):
        lay = Image.new('RGBA', (sc + 2, sc + 2), (0, 0, 0, 0))
        if z < len(bs[row]): lay.alpha_composite(bs[row][z], (1 + sc // 2 - MS // 2, 1 + sc // 2 - MS // 2))
        for pose, sd in ((L, 1), (R, -1)):
            sl = as_[MPOSE.index(pose)]
            if z >= len(sl): continue
            s = sl[z]
            if sd < 0: s = s.transpose(Image.FLIP_LEFT_RIGHT)
            lay.alpha_composite(s, (1 + sc // 2 + sd * SH[0] - AS // 2, 1 + sc // 2 + (SH[1] - MC) - AS // 2))
        r = lay.rotate(-turn, Image.NEAREST).resize((sc + 2, round((sc + 2) * sq)), Image.NEAREST)
        out.alpha_composite(r, (1, H - 2 - h - z))
    px = out.load()
    edge = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] < 60 and any(0 <= x + a < W and 0 <= y + b < H and px[x + a, y + b][3] >= 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in edge: px[x, y] = NAVY
    return out.crop(out.getbbox())


def monster_check(bs, as_):
    views = [m_stack(bs, as_, 0, 'rest', 'rest', 0), m_stack(bs, as_, 0, 'rest', 'rest', 45), m_stack(bs, as_, 0, 'up', 'rest', 0), m_stack(bs, as_, 0, 'slam', 'rest', 0),
             m_stack(bs, as_, 5, 'up', 'up', 0), m_stack(bs, as_, 0, 'reach', 'rest', 0), m_stack(bs, as_, 0, 'rest', 'rest', 180), m_stack(bs, as_, 4, 'slam', 'slam', 0)]
    W = sum(v.width + 6 for v in views); H = max(v.height for v in views)
    sh = Image.new('RGBA', (W, H), (40, 34, 52, 255)); x = 0
    for v in views: sh.alpha_composite(v, (x, H - v.height)); x += v.width + 6
    sh.resize((W * 3, H * 3), Image.NEAREST).save(ART + '_check-monster.png')


if __name__ == '__main__' and ARGS[:1] == ['monster']:
    J, bs, as_ = monster(); monster_check(bs, as_); sys.exit(0)


def main():
    A = arenas()
    P = blight_people(); sheet, rects = pack(P); sheet.save(OUT + 'people.png', optimize=True); people_check(P)
    J, bs, as_ = monster(); monster_check(bs, as_)
    J = {'monster': J, 'people': rects, 'dock': A['dock'], 'pit': A['pit']}
    json.dump(J, open(OUT + 'blight.json', 'w'), separators=(',', ':'))
    print('people', sheet.size, 'done')


if __name__ == '__main__' and not ARGS:
    main()
