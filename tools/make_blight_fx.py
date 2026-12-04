"""CAPTAIN BLIGHT'S DUEL: HAND-MADE EFFECTS (3 Dec 2026, boss fight rework, helper HA). Pixel by pixel, at the game's own scale.

  python -I tools/make_blight_fx.py          -> assets/blight/fx.png + fx.json, check strips in ../mafia2-art/blight/rework/
  python -I tools/make_blight_fx.py z NAME,NAME   -> ../mafia2-art/blight/rework/_zfx.png (8x) for a look

fx.json: {name: [[x, y, w, h, ax, ay], ...frames]} (ax, ay = the frame's own pivot: feet / centre / muzzle).
Things drawn along a free angle (the cutlass smear, the cracking planks, the aim sight, the tracer) are drawn by blight.js itself, pixel by pixel,
in these same colours.
"""
import json, math, os, random, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
OUT = 'assets/blight/'
ART = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'blight', 'rework') + os.sep


def hx(c, a=255): return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (a,)


C = {k: hx(v) for k, v in {
    'a': '#01032e', 'i': '#14061e', 'Z': '#2a0e3a', 'h': '#3a1450', 'U': '#6c2a8e', 'p': '#8a3ac8', 'V': '#b25cff', 'E': '#e0a8ff', 'n': '#f8e4ff', 'W': '#ffffff',
    'g': '#a6d65a', 'G': '#d8f08a', 'k': '#4e6a2a',                     # the sickly green in the rot's glow
    'F': '#8fe6c8', 'H': '#3f9a86', 'w': '#e8f4ff',                     # glass
    'y': '#fff6c8', 'Y': '#ffd25e', 'O': '#ff8a2a', 'R': '#d8402a', 'r': '#8a2a20',   # fire
    's': '#8a8098', 'S': '#5a5068', 'd': '#3a3448',                     # smoke
    'B': '#8a6a50', 'b': '#6b5440', 'x': '#4e3c2e', 'X': '#2e2218',     # wood
    'm': '#9aa4b8', 'M': '#eef4ff', 'T': '#5e6878', 'o': '#e0b060', 'q': '#a87a34',   # steel, gold
    'e': '#ff3040', 'c': '#ffb0b8', 'D': '#9e2835',                     # the sight's red
}.items()}
A = C['a']
SPR = {}   # name -> [(Image, ax, ay)]


def img(w, h): return Image.new('RGBA', (w, h), (0, 0, 0, 0))


def put(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height: im.putpixel((x, y), C[c] if isinstance(c, str) else c)


def pat(rows, pal=None):
    im = img(max(len(r) for r in rows), len(rows))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch not in '. ': put(im, x, y, ch)
    return im


def outline(im, col='a', diag=False):
    q = im.load(); W, H = im.size; add = []
    for y in range(H):
        for x in range(W):
            if q[x, y][3]: continue
            nb = ((1, 0), (-1, 0), (0, 1), (0, -1)) + (((1, 1), (-1, -1), (1, -1), (-1, 1)) if diag else ())
            if any(0 <= x + dx < W and 0 <= y + dy < H and q[x + dx, y + dy][3] and q[x + dx, y + dy][:3] != C['a'][:3] for dx, dy in nb): add.append((x, y))
    for x, y in add: q[x, y] = C[col]
    return im


def flipx(im): return im.transpose(Image.FLIP_LEFT_RIGHT)


def add(name, frames):
    SPR[name] = frames


# ================================================================== ROT CRAWLER ("rot bug"): a skittering rot louse, side view (facing right)
# 18 x 13. A domed, segmented shell in the rot's purples, two glowing sacs on its back that pulse, a small head with pale mandibles and
# a burning eye, a string of drool, six jointed legs that skitter in a tripod gait (4 frames).
BUG_BODY = [
    '..................',
    '.....aaa..aaa.....',
    '....aEnVaaEnVa....',
    '...aaVVpaaVVpaa...',
    '..aZhUUhhhUUhhZa..',
    '.aZhUpUhUUpUhUUZaa',
    '.aZUhUUhUpUhUUhZGaa',
    'aaZZhhhZhhhZhhhZaMa',
    '.aiZZZZiZZZiZZZZaMa',
    '..aiiiiiiiiiiiiia..',
]


def bug_frame(step, sac, drool, dead=False):
    im = img(22, 14)
    body = pat(BUG_BODY)
    q = body.load()
    if sac:   # the sacs swell and glow
        for y in range(body.height):
            for x in range(body.width):
                c = q[x, y]
                if c[:3] == C['V'][:3]: q[x, y] = C['E'] if sac > 1 else C['V']
                elif c[:3] == C['E'][:3]: q[x, y] = C['n'] if sac > 1 else C['E']
                elif c[:3] == C['p'][:3] and sac > 1: q[x, y] = C['V']
    by = 1 if step in (1, 3) else 0   # the shell bobs as it skitters
    # legs: 3 pairs; tripod A = front-near, back-near, middle-far; B the others. Each leg: a hip at the shell's underside, a knee up-out, a foot down.
    hips = [(5, 9), (9, 9), (13, 9)]
    for k, (hx_, hy_) in enumerate(hips):
        for far in (1, 0):
            grp = (k + far) % 2
            ph = (step + (2 if grp else 0)) % 4
            sw = (-1, 0, 1, 0)[ph]; lift = 1 if ph == 3 else 0
            dx = (k - 1) * 2 + sw + (1 if far else 0)
            col = C['Z'] if far else C['a']
            knee = (hx_ + dx // 2 + (1 if k == 2 else -1 if k == 0 else 0), hy_ + 1 + by)
            foot = (hx_ + dx + (2 if k == 2 else -2 if k == 0 else 0), 13 - lift)
            for (x0, y0), (x1, y1) in ((( hx_, hy_ + by), knee), (knee, foot)):
                n = max(abs(x1 - x0), abs(y1 - y0), 1)
                for t in range(n + 1):
                    im.putpixel((max(0, min(21, round(x0 + (x1 - x0) * t / n))), max(0, min(13, round(y0 + (y1 - y0) * t / n)))), col)
            if not far: im.putpixel((max(0, min(21, foot[0])), foot[1]), C['h'])   # a lit claw tip
    im.alpha_composite(body, (1, by))
    if drool:   # a string of drool off the mandible, lengthening, then a drop
        x = 18
        for t in range(drool): put(im, x, 9 + by + t, 'g' if t < drool - 1 else 'G')
    return im


def mk_bug():
    add('bug_walk', [(bug_frame(s, (0, 1, 2, 1)[s], 0), 11, 13) for s in range(4)])
    add('bug_idle', [(bug_frame(0, s, (0, 1, 2, 3)[s]), 11, 13) for s in range(4)])
    # SPAWN: a rot pustule swells on the planks (4), splits (2), the bug climbs out (handled by blight.js: it rises out of the burst)
    fr = []
    for k in range(6):
        im = img(17, 12); cx, cy = 8, 10
        r = (3, 4, 5, 6, 6, 6)[k]
        for y in range(12):
            for x in range(17):
                dx, dy = (x - cx) / (r + .5), (y - cy) / (r * .8 + .5)
                if dy > .45: continue
                d = dx * dx + dy * dy
                if d <= 1:
                    col = 'Z' if d > .7 else 'U' if d > .35 else ('p' if k < 3 else 'V')
                    if k >= 2 and abs(dx + .3) < .18 and dy < 0 and d < .5: col = 'E' if k < 4 else 'n'   # a bright glint, the skin stretching
                    put(im, x, y, col)
        if k >= 4:   # the split: a jagged dark crack across the top, light boiling out
            for x in range(cx - 4, cx + 5):
                yy = cy - 4 + (x * 7 % 3) - (1 if k == 5 else 0)
                put(im, x, yy, 'i'); put(im, x, yy + 1, 'V' if k == 4 else 'n')
        outline(im)
        for x in range(cx - r - 1, cx + r + 2): put(im, x, 11, 'Z' if (x % 2) else 'h')   # its foot spread on the planks
        fr.append((im, 8, 11))
    # burst: the skin peels open, goo slops out, the shreds lie flat
    for k in range(3):
        im = img(21, 12); cx, cy = 10, 10
        rng = random.Random(4 + k)
        for a in range(10):
            ang = a / 10 * math.tau + rng.random() * .3; L = 4 + k * 2 + rng.randint(-1, 1)
            for t in range(L):
                put(im, round(cx + math.cos(ang) * t), round(cy + math.sin(ang) * t * .45), 'U' if t < L - 1 else 'Z')
        for x in range(cx - 3, cx + 4): put(im, x, cy, 'V' if k == 0 else 'p')
        if k == 0:
            for (x, y) in ((cx, cy - 3), (cx - 2, cy - 5), (cx + 3, cy - 4), (cx + 1, cy - 6)): put(im, x, y, 'E')
        outline(im)
        fr.append((im, 10, 11))
    add('bug_spawn', fr)
    # DEATH: it bursts (a splat of goo and shell bits), its legs twitch in the air, it melts into a little puddle
    fr = []
    for k in range(6):
        im = img(24, 14); cx, cy = 12, 11
        rng = random.Random(11)
        rad = (4, 7, 8, 8, 8, 8)[k]
        for a in range(14):   # the splat: irregular spokes of goo
            ang = a / 14 * math.tau + rng.random() * .25; L = rad * (.6 + rng.random() * .5)
            for t in range(int(L) + 1):
                put(im, round(cx + math.cos(ang) * t), round(cy + math.sin(ang) * t * .45), 'U' if t < L * .6 else 'h')
            if k >= 1 and rng.random() < .5: put(im, round(cx + math.cos(ang) * (L + 2)), round(cy + math.sin(ang) * (L + 2) * .45), 'p')   # flecks
        for y in range(cy - 1, cy + 2):
            for x in range(cx - 3, cx + 4): put(im, x, y, 'Z')
        put(im, cx - 1, cy - 1, 'V' if k < 3 else 'p'); put(im, cx + 2, cy, 'E' if k < 2 else 'V')   # the burst sacs, still glowing a little
        # the legs: on its back, twitching
        tw = (0, 1, -1, 1, 0, 0)[k]
        for j, lx_ in enumerate((cx - 3, cx - 1, cx + 2)):
            h = 3 - (j % 2) + (tw if j != 1 else -tw)
            if k >= 4: h = max(1, h - (k - 3))
            for t in range(h): put(im, lx_ + (t if j == 2 else -t if j == 0 else 0) // 2, cy - 2 - t, 'a')
        outline(im)
        if k >= 3:   # it sinks into the planks: thin out the outer goo (dithered)
            q = im.load()
            for y in range(14):
                for x in range(24):
                    if q[x, y][3] and ((x + y) % (6 - k + 2) == 0) and abs(x - cx) > 4 - (k - 3): q[x, y] = (0, 0, 0, 0)
        fr.append((im, 12, 11))
    add('bug_die', fr)


# ================================================================== THE ROT BOTTLE in flight: 8 turns (45 degrees), the glass glint travelling round
BOT_V = ['..aa..', '.aCDa.', '.aaaa.', '.aFwa.', 'aUEVUa', 'aVUVUa', 'aUVVUa', '.aaaa.']


def mk_bottle():
    C['C'] = hx('#e43b44')
    up = pat(BOT_V)
    dg = pat(['....aa.', '...aCDa', '..aaaa.', '.aFwUa.', 'aUEVUa.', 'aVUVa..', '.aaa...'])
    R = lambda im: im.transpose(Image.ROTATE_270)
    FV = lambda im: im.transpose(Image.FLIP_TOP_BOTTOM)
    seq = [up, dg, R(up), FV(dg), FV(up), FV(flipx(dg)), flipx(R(up)), flipx(dg)]
    fr = []
    for k, sm in enumerate(seq):
        sm = sm.copy(); q = sm.load()
        if k in (1, 5):   # the glint catches the light every half turn
            for y in range(sm.height):
                for x in range(sm.width):
                    if q[x, y][3] and q[x, y][:3] == C['w'][:3]: q[x, y] = C['W']
        fr.append((sm, sm.width // 2, sm.height // 2))
    add('bottle', fr)
    # the wisp it trails: little smoke curls (3 sizes), purple-grey
    add('wisp', [(pat(r), 1, 1) for r in (['.E.', 'EVE', '.p.'], ['V.', '.p'], ['p'])])


# ================================================================== THE SHATTER: a crown of purple splash rising and falling (6 frames)
def mk_splash():
    fr = []
    rng = random.Random(7)
    spokes = [(a / 11 * math.tau + rng.random() * .3, .7 + rng.random() * .5) for a in range(11)]
    for k in range(6):
        im = img(31, 24); cx, cy = 15, 19
        rise = (2, 6, 9, 8, 5, 2)[k]; spread = (4, 7, 10, 12, 13, 14)[k]
        # the base: a wet flat ring on the planks
        for y in range(cy - 3, cy + 4):
            for x in range(cx - spread, cx + spread + 1):
                dx, dy = (x - cx) / (spread + .5), (y - cy) / (spread * .38 + .5)
                if dx * dx + dy * dy <= 1: put(im, x, y, 'U' if dx * dx + dy * dy > .45 else 'p')
        # the crown: drops thrown up and out along each spoke (a parabola), the tips bright
        for ang, sp in spokes:
            ox, oy = math.cos(ang) * spread * .8 * sp, math.sin(ang) * spread * .3
            h = rise * sp * (1 if math.sin(ang) < 0.3 else .6)
            for t in range(int(h) + 1):
                x, y = round(cx + ox + math.cos(ang) * t * .4), round(cy + oy - t)
                put(im, x, y, 'V' if t < h - 1 else ('n' if k < 3 else 'E'))
            if k >= 3:   # falling drops
                put(im, round(cx + ox * 1.25), round(cy + oy - h + (k - 2) * 2), 'E')
        if k < 2:   # the flash of the impact
            for (x, y) in ((cx, cy - 1), (cx - 1, cy), (cx + 1, cy), (cx, cy - 2)): put(im, x, y, 'n')
        outline(im)
        fr.append((im, cx, cy))
    add('splash', fr)
    # glass shards: tiny tumbling slivers (4 spins), green-white glass with a glint
    add('shard', [(pat(r), 1, 1) for r in (['wF', 'FH'], ['.w.', 'FFH'], ['w', 'F', 'H'], ['HFw'])])


# ================================================================== ROT PUDDLES: irregular, bubbling, a sickly glowing rim
def blob_mask(w, h, seed):
    """a splash of rot as a union of overlapping blobs, a few droplets thrown clear of it"""
    rng = random.Random(seed); cx, cy = w / 2 - .5, h / 2 - .5; E = [(cx, cy, w * .3, h * .32)]
    for _ in range(4):
        a = rng.uniform(0, math.tau); r = rng.uniform(.12, .26)
        E.append((cx + math.cos(a) * w * r, cy + math.sin(a) * h * r, w * rng.uniform(.14, .22), h * rng.uniform(.16, .26)))
    for _ in range(3):   # droplets
        a = rng.uniform(0, math.tau)
        E.append((cx + math.cos(a) * w * .42, cy + math.sin(a) * h * .4, rng.uniform(1.2, 2.2), rng.uniform(1.0, 1.6)))
    m = set()
    for y in range(h):
        for x in range(w):
            if any(((x - ex) / ew) ** 2 + ((y - ey) / eh) ** 2 <= 1 for ex, ey, ew, eh in E): m.add((x, y))
    return m, (round(cx), round(cy))


def bfs(cells, seeds):
    from collections import deque
    D = {k: 0 for k in seeds if k in cells}; q = deque(D)
    while q:
        x, y = q.popleft()
        for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if n in cells and n not in D: D[n] = D[(x, y)] + 1; q.append(n)
    return D


def edge_dist(cells):
    edge = [k for k in cells if any(n not in cells for n in ((k[0] + 1, k[1]), (k[0] - 1, k[1]), (k[0], k[1] + 1), (k[0], k[1] - 1)))]
    return bfs(cells, edge)


def mk_puddles():
    # three sizes, two shapes each. Frames: SPREAD (5: it runs out from the middle along its own shape), LIVE (4: the rim's glow walks round,
    # the middle shimmers), DRY (4: it shrinks in from its edges, dithered, into the planks)
    meta = {}
    for size, (w, h) in (('s', (19, 11)), ('m', (31, 17)), ('l', (41, 23))):
        for v in range(2):
            M, c0 = blob_mask(w, h, 30 + v * 7 + w)
            if c0 not in M: c0 = min(M, key=lambda k: (k[0] - w / 2) ** 2 + (k[1] - h / 2) ** 2)
            M = set(bfs(M, [c0])); rng = random.Random(v + w); noise = {k: rng.random() for k in M}
            CD = {k: math.hypot((k[0] - c0[0]) / (w / 2), (k[1] - c0[1]) / (h / 2)) + noise[k] * .12 for k in M}; cmax = max(CD.values())   # it runs out round, a little ragged

            def draw(cells, live_k, dried=0):
                im = img(w, h); ED = edge_dist(cells)
                for (x, y) in cells:
                    e = ED[(x, y)]
                    if dried and e == 0 and (x + 2 * y) % 3 == 0: continue
                    if e == 0: col = 'Z'
                    elif e == 1:   # the glowing rim: the glow walks round it, flecks of sickly green
                        a = (math.atan2(y - h / 2, (x - w / 2) * h / w) / math.tau + live_k / 4) % 1
                        col = 'E' if a < .16 else ('g' if noise[(x, y)] > .9 else 'V')
                    elif e == 2: col = 'p' if noise[(x, y)] > .5 else 'U'
                    elif e == 3: col = 'U'
                    else: col = 'h' if noise[(x, y)] > .2 or (x + y + live_k) % 5 else 'U'
                    put(im, x, y, col)
                if live_k >= 0 and len(cells) == len(M):   # a wet glint, sliding a little
                    g = min(cells, key=lambda k: (k[0] - w * .38 - live_k % 2) ** 2 + (k[1] - h * .32) ** 2)
                    if ED[g] >= 2: put(im, g[0], g[1], 'E'); put(im, g[0] + 1, g[1], 'p')
                return im
            name = 'pool_%s%d' % (size, v)
            fr = [(draw({k for k in M if CD[k] <= cmax * r}, -1), w // 2, h // 2) for r in (.2, .4, .6, .8, 1.0)]
            fr += [(draw(M, k), w // 2, h // 2) for k in range(4)]
            ED = edge_dist(M); emax = max(ED.values())
            for k in (1, 2, 3, 4):
                lim = cmax * (1 - k * .21)   # it dries in from its edges, its own shape shrinking, a dithered band at the edge
                keep = {q for q in M if CD[q] <= lim - .08 or (CD[q] <= lim + .1 and (q[0] + q[1]) % 2)}
                fr.append((draw(keep, -1, 1) if keep else img(w, h), w // 2, h // 2))
            add(name, fr)
            meta[name] = [[x - w // 2, y - h // 2] for (x, y) in sorted(M) if ED[(x, y)] >= 3][::3]   # spots in the middle where bubbles come up
    # a BUBBLE: it swells, wobbles, pops (a ring, a spit of drops), a curl of smoke lifts off (drawn on the pool, 8 frames)
    B = [
        ['.p.', 'pVp', '.p.'],
        ['.aa.', 'aEVa', 'aVUa', '.aa.'],
        ['.aaa.', 'aEnVa', 'aVVUa', 'aUUUa', '.aaa.'],
        ['.aaa.', 'aEnVa', 'aVVVa', '.aUa.'],
        ['E...E', '.....', '..n..', '.....', 'E...E'],
        ['.p.p.', 'p...p', '.p.p.'],
        ['.s.', 's.s', '.S.'],
        ['S.', '.d'],
    ]
    add('bubble', [(pat(r), len(r[0]) // 2, len(r) - 1) for r in B])
    # SMOKE off the pools: a sickly wisp rising (5 frames)
    W5 = [['.E.', 'EsE'], ['.s.', 'sSs', '.s.'], ['s.s', '.S.', 'S.S'], ['.S.', 'd.d'], ['d']]
    add('poolsmoke', [(pat(r), len(r[0]) // 2, len(r) - 1) for r in W5])
    return meta


# ================================================================== THE PISTOL: muzzle flash (8 ways x 3 frames), smoke puff, reticle
def mk_gun():
    dirs = []
    for d in range(8):
        ang = d / 8 * math.tau; ux, uy = math.cos(ang), math.sin(ang)
        fr = []
        for k in range(3):
            im = img(19, 19); cx = cy = 9
            L = (9, 7, 3)[k]; Wd = (3, 2, 1)[k]
            for y in range(19):
                for x in range(19):
                    dx, dy = x - cx, y - cy
                    f = dx * ux + dy * uy; s = -dx * uy + dy * ux
                    if f < -1: continue
                    # a cone of flame forward, a star of side spikes at the muzzle
                    cone = f >= 0 and abs(s) <= Wd * (1 - f / (L + 1)) + .5 and f <= L
                    if k < 2 and not cone:   # two flame rays thrown out either side of the barrel
                        for ra in (.85, -.85):
                            rf = dx * math.cos(ang + ra) + dy * math.sin(ang + ra); rs = -dx * math.sin(ang + ra) + dy * math.cos(ang + ra)
                            if 2 <= rf <= (7 if k == 0 else 5) and abs(rs) < .7: cone = True
                    spike = k < 2 and (abs(f) < .6 and abs(s) <= (4 - k * 2)) or (k == 0 and abs(abs(f) - abs(s)) < .6 and abs(f) <= 3 and f > -1)
                    if cone or spike:
                        r = (f / (L + 1)) if cone else .7
                        col = ('y' if r < .3 else 'Y' if r < .6 else 'O') if k < 2 else ('Y' if r < .4 else 'O')
                        if k == 0 and f < 1.5 and abs(s) < 1.5: col = 'W'
                        put(im, x, y, col)
            if k == 2:
                for t in range(1, 4): put(im, round(cx + ux * (t + 3)), round(cy + uy * (t + 3)), 'R')
            fr.append((im, cx, cy))
        dirs.append(fr)
    for d in range(8): add('flash%d' % d, dirs[d])
    # a SMOKE PUFF (powder smoke): it billows out, greys, thins to dither and is gone (6 frames)
    fr = []
    for k in range(6):
        im = img(15, 13); cx, cy = 7, 7
        rng = random.Random(3)
        blobs = [(rng.uniform(-3, 3), rng.uniform(-2, 2), rng.uniform(2, 3.4)) for _ in range(4)]
        g = 1 + k * .25
        for y in range(13):
            for x in range(15):
                inside = None
                for (bx, by, br) in blobs:
                    d = math.hypot(x - cx - bx * g, (y - cy - by * g + k * .6) * 1.1) / (br * (.6 + k * .14))
                    if d <= 1: inside = min(inside or 9, d)
                if inside is None: continue
                if k >= 3 and (x + y + k) % (7 - k) == 0: continue
                if k >= 4 and (x * 3 + y) % 3 == 0: continue
                col = 'y' if k == 0 and inside < .5 else ('s' if inside < .55 else 'S') if k < 3 else ('S' if inside < .5 else 'd')
                put(im, x, y, col)
        fr.append((im, cx, cy))
    add('puff', fr)
    # THE SIGHT's mark on you: a red pip with ticks round it; locked = a hard bright cross, blinking
    def brackets(n, c, mid, cc):
        rows = [['.'] * n for _ in range(n)]
        for (x, y) in ((0, 0), (1, 0), (0, 1), (n - 1, 0), (n - 2, 0), (n - 1, 1), (0, n - 1), (1, n - 1), (0, n - 2), (n - 1, n - 1), (n - 2, n - 1), (n - 1, n - 2)): rows[y][x] = c
        h = n // 2
        for (dx, dy) in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)): rows[h + dy][h + dx] = cc if (dx or dy) else mid
        return [''.join(r) for r in rows]
    add('reticle', [(pat(brackets(11, 'D', 'c', 'D')), 5, 5), (pat(brackets(11, 'e', 'c', 'e')), 5, 5), (pat(brackets(9, 'e', 'W', 'e')), 4, 4), (pat(brackets(9, 'W', 'e', 'c')), 4, 4)])
    C['n'] = hx('#f8e4ff')
    # where the shot lands: a burst of splinters and dust (5 frames)
    fr = []
    for k in range(5):
        im = img(17, 13); cx, cy = 8, 9
        rng = random.Random(9)
        for a in range(9):
            ang = -math.pi * rng.random(); L = (2, 4, 6, 7, 7)[k] * (.6 + rng.random() * .6)
            x, y = round(cx + math.cos(ang) * L), round(cy + math.sin(ang) * L * .8 + (k - 2) * (1 if k > 2 else 0))
            put(im, x, y, 'B' if a % 3 else 'Y' if k < 2 else 'b');
            if k < 3: put(im, x + 1, y, 'x')
        if k < 2: put(im, cx, cy, 'y'); put(im, cx, cy - 1, 'Y')
        for x in range(cx - 2, cx + 3):
            if k > 1: put(im, x, cy + 1, 'X')
        fr.append((im, cx, cy))
    add('impact', fr)


# ================================================================== THE CUTLASS: stuck in the planks (3 leans), the gash it leaves, a parry spark
def mk_cutlass():
    def stuck(lean):
        im = img(17, 20); bx, by = 8, 17   # where the blade bites the plank
        # the cracked plank round the bite: splintered dark split, lifted slivers
        for x in range(bx - 6, bx + 7):
            put(im, x, by + (1 if (x * 5) % 3 == 0 else 0), 'X')
        for (x, y, c) in ((bx - 4, by - 1, 'B'), (bx + 3, by - 1, 'B'), (bx - 5, by - 2, 'b'), (bx + 5, by - 1, 'b'), (bx - 2, by + 2, 'X'), (bx + 2, by + 2, 'X')):
            put(im, x, y, c)
        # the blade: out of the wood at a lean, hilt up
        ang = -math.pi / 2 + lean; ux, uy = math.cos(ang), math.sin(ang)
        pts = []
        for t in range(13):
            x, y = bx + ux * t + (math.sin(t / 13 * 2) * .6 * (1 if lean >= 0 else -1)), by + uy * t
            pts.append((round(x), round(y)))
        body = {}
        for i, (x, y) in enumerate(pts[:10]):
            body[(x, y)] = 'M'; body.setdefault((x + 1, y), 'm') if lean <= 0 else body.setdefault((x - 1, y), 'm')
        gx, gy = pts[10]
        for dx in (-2, -1, 0, 1, 2): body[(gx + dx, gy)] = 'o' if dx < 2 else 'q'
        for (x, y) in pts[11:13]: body[(x, y)] = 'w'
        body[pts[12]] = 'o'
        for k, c in body.items(): put(im, k[0], k[1], c if c != 'w' else 'x')
        outline(im)
        put(im, bx, by, 'X')
        return im
    add('stuck', [(stuck(l), 8, 17) for l in (-.35, 0, .35)])
    # the GASH his blade leaves: a splintered split in the boards with pale torn wood at its lips (fades in blight.js)
    def gash(L, seed):
        im = img(L + 4, 7); rng = random.Random(seed); y = 3
        for x in range(2, L + 2):
            if rng.random() < .3: y = max(2, min(4, y + rng.choice((-1, 1))))
            put(im, x, y, 'X');
            if 3 < x < L: put(im, x, y + 1, 'i')
            if rng.random() < .4: put(im, x, y - 1, 'B')
            if rng.random() < .25: put(im, x, y + 2, 'b')
        for k in range(3):
            x = rng.randint(3, L); put(im, x, y - 2, 'B'); put(im, x + 1, y - 3, 'b')
        return im
    add('gash', [(gash(13, 1), 8, 3), (gash(11, 2), 7, 3), (gash(15, 3), 9, 3)])
    # PARRY SPARK: a white star, its points thrown out, fading through gold (5 frames)
    S = [
        ['...W...', '...W...', '..WnW..', 'WWnWnWW', '..WnW..', '...W...', '...W...'],
        ['W..y..W', '.W.y.W.', '..yWy..', 'yyW.Wyy', '..yWy..', '.W.y.W.', 'W..y..W'],
        ['Y.....Y', '...Y...', '.......', 'Y..y..Y', '.......', '...Y...', 'Y.....Y'],
        ['O.....O', '.......', '.......', '...Y...', '.......', '.......', 'O.....O'],
        ['.......', '.......', '.......', '...O...', '.......', '.......', '.......'],
    ]
    add('spark', [(pat(r), 3, 3) for r in S])
    # SPLINTERS (for the bite and the shot): tumbling slivers of wood
    add('splinter', [(pat(r), 1, 1) for r in (['BBb'], ['B.', '.b'], ['B', 'b'], ['.B', 'b.'])])


# ================================================================== TELEGRAPHS: the rot GLYPH where a bottle will land (not a circle)
def mk_glyph():
    # a rot sigil burnt into the planks: a skull-mark in the middle, six barbed rune spikes round it, uneven, broken. It burns brighter as the
    # bottle comes down (frames 0-3), the last frame a white-hot flash just before the smash.
    w, h = 31, 17; cx, cy = 15, 8
    rng = random.Random(21)
    spikes = [(i / 6 * math.tau + rng.uniform(-.2, .2), rng.uniform(.75, 1.0)) for i in range(6)]
    def frame(k):
        im = img(w, h)
        hot = ('h', 'U', 'V', 'E', 'n')[k]; core = ('U', 'V', 'E', 'n', 'W')[k]
        for (a, L) in spikes:
            ux, uy = math.cos(a), math.sin(a) * .55
            n = int(14 * L)
            for t in range(5, n):
                x, y = round(cx + ux * t), round(cy + uy * t)
                put(im, x, y, hot if t < n - 2 else core)
            # a barb at the end, bent back
            bx, by = round(cx + ux * (n - 2)), round(cy + uy * (n - 2))
            put(im, bx + round(-uy * 2), by + round(ux * 1), hot)
            # a rune tick across the spike
            mx, my = round(cx + ux * 9), round(cy + uy * 9)
            put(im, mx + round(-uy * 1.6), my + round(ux), core); put(im, mx - round(-uy * 1.6), my - round(ux), core)
        # the broken inner ring (arcs, gaps)
        for i in range(40):
            a = i / 40 * math.tau
            if (i // 5) % 3 == 2: continue
            put(im, round(cx + math.cos(a) * 5.5), round(cy + math.sin(a) * 3.2), hot)
        # the skull mark: eyes, nose, teeth
        for (x, y, c) in ((-1, -1, core), (1, -1, core), (0, 0, hot), (-1, 1, hot), (0, 1, core), (1, 1, hot)):
            put(im, cx + x, cy + y, c)
        outline(im, 'i')   # burnt into the boards: a scorched edge round every stroke
        return im
    add('glyph', [(frame(k), cx, cy) for k in range(5)])


# ================================================================== PROPS THAT BURN: a charred barrel and a stack of crates (the dock's fires sit on them)
def mk_props():
    add('barrel', [(pat([
        '..aaaaaaa..',
        '.aXxbbbxXa.',
        'axbbBbbbbxa',
        'aaXXXXXXXaa',
        'aXxBxxxxxXa',
        'aTdTTTTdTTa',
        'aXxBxxxxUXa',
        'aXxBxxxUVXa',
        'aXxBxxxxUXa',
        'aTdTTTTdTTa',
        'aXxBxxxxUXa',
        'aXXxxxxxUXa',
        '.aXXXXXXXa.',
        '..aaaaaaa..']), 5, 13)])
    def crate(w, h, seed):
        im = img(w, h); r = random.Random(seed)
        for y in range(h):
            for x in range(w):
                edge = x in (0, w - 1) or y in (0, h - 1)
                frame = x in (1, w - 2) or y in (1, h - 2)
                diag = abs((x - 1) - (y - 1) * (w - 3) / max(1, h - 3)) < .8
                col = 'a' if edge else 'B' if (frame and y == 1) else 'b' if frame else 'B' if diag else ('x' if (y % 3) else 'X')
                if not edge and r.random() < .16: col = 'X'   # charred
                put(im, x, y, col)
        return im
    st = img(15, 19); st.alpha_composite(crate(15, 11, 3), (0, 8)); st.alpha_composite(crate(11, 9, 5), (3, 0))
    for (x, y) in ((4, 18), (5, 18), (12, 17)): put(st, x, y, 'U')   # rot leaking out of the bottom
    add('crates', [(st, 7, 18)])
    # a broken railing post sticking up out of a hole's rim: charred, its top splintered
    add('stub', [(pat(['.a.a.', 'aBabA'[:4] + 'a', 'abxXa', 'abxXa', 'abxXa', 'aXxXa', 'abXXa', 'aXXXa', '.aaa.']), 2, 8)])


# ================================================================== (4 Dec) RUBBLE: you come down through the island's rock; you lie under a heap of it, climb out, it stays scattered
def mk_rubble():
    C['k1'] = hx('#2a2230'); C['k2'] = hx('#3a3448'); C['k3'] = hx('#5a5068'); C['k4'] = hx('#8a8098')
    def stones(w, h, n, seed, heap):
        im = img(w, h); r = random.Random(seed); cx = w / 2
        for i in range(n):
            if heap: x = cx + r.gauss(0, w * .2); y = h - 2 - abs(r.gauss(0, h * .45)) * (1 - abs(x - cx) / (w * .6))
            else: x = r.uniform(2, w - 3); y = r.uniform(h * .3, h - 2)
            rw, rh = r.randint(2, 5), r.randint(2, 3)
            for yy in range(rh):
                for xx in range(rw):
                    if (xx in (0, rw - 1)) and (yy in (0, rh - 1)) and r.random() < .6: continue
                    put(im, int(x) + xx, int(y) - yy, C['k4'] if yy == rh - 1 and xx < rw - 1 else C['k3'] if yy else C['k2'])
            if r.random() < .25:   # a broken plank end in it
                L = r.randint(4, 7)
                for xx in range(L): put(im, int(x) + xx - L // 2, int(y) + 1, 'B' if xx % 3 else 'b')
        q = im.load()
        out = []
        for y in range(h):
            for x in range(w):
                if q[x, y][3]: continue
                if any(0 <= x + dx < w and 0 <= y + dy < h and q[x + dx, y + dy][3] and q[x + dx, y + dy][:3] != C['a'][:3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))): out.append((x, y))
        for x, y in out: q[x, y] = C['k1']
        return im
    add('rubble', [(stones(34, 16, 26, 5, True), 17, 15)])
    add('rubble_flat', [(stones(40, 12, 14, 9, False), 20, 10)])


def pack(sprites):
    order = sorted(sprites.items(), key=lambda kv: -max(f[0].height for f in kv[1]))
    W = 512; x = y = rowh = 0; places = {}
    for name, frames in order:
        for i, (im, ax, ay) in enumerate(frames):
            if x + im.width + 1 > W: x = 0; y += rowh + 1; rowh = 0
            places.setdefault(name, []).append([x, y, im.width, im.height, ax, ay]); x += im.width + 1; rowh = max(rowh, im.height)
    H = y + rowh + 1
    sheet = img(W, H)
    for name, frames in order:
        for (im, ax, ay), p in zip(frames, places[name]): sheet.alpha_composite(im, (p[0], p[1]))
    return sheet, places


def check(names, path, z=6):
    rows = [SPR[n] for n in names]
    W = max(sum(f[0].width + 3 for f in r) for r in rows); H = sum(max(f[0].height for f in r) + 3 for r in rows)
    im = Image.new('RGBA', (W, H), (74, 62, 52, 255)); y = 0
    for r in rows:
        x = 0
        for f in r: im.alpha_composite(f[0], (x, y)); x += f[0].width + 3
        y += max(f[0].height for f in r) + 3
    im.resize((W * z, H * z), Image.NEAREST).save(path)


def build():
    mk_bug(); mk_bottle(); mk_splash(); meta = mk_puddles(); mk_gun(); mk_cutlass(); mk_glyph(); mk_props(); mk_rubble()
    return meta


if __name__ == '__main__':
    meta = build()
    if sys.argv[1:2] == ['z']:
        check(sys.argv[2].split(','), ART + '_zfx.png', z=8); sys.exit(0)
    sheet, places = pack(SPR)
    sheet.save(OUT + 'fx.png', optimize=True)
    json.dump({'spr': places, 'bubbles': meta}, open(OUT + 'fx.json', 'w'), separators=(',', ':'))
    check(list(SPR), ART + '_check-fx-3x.png', z=3)
    print('fx', sheet.size, len(SPR))
