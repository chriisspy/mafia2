# THE JEWEL ROCK AND BLIGHT'S REVEAL (1 Dec 2026, World Update 3, batch 3): every picture jewel.js uses, drawn here in code.
#   python -I tools/make_jewel.py          all of it          python -I tools/make_jewel.py check   + the check sheets in mafia2-art/pirate/reveal/
# OUT (assets/pirate/):
#   reveal.png + reveal.json   Blight's reveal frames (made from HIS OWN sprite, assets/pirate/people.png: same 23 x 36 box, same cast height, straight on),
#                              the rotten dock, the skull rock, the skull island silhouette
#   jewelrock.png              the jewel rock: a sprite stack (his rule: special things are 3D), slices s x s side by side, read by index.html stackFrame
#   quest-btn.png              the quest button: his button art (assets/buttons/leaderboard-2.png) with a scroll in his icon recipe (as bottle-btn.png)
# No magenta anywhere (his rule): everything here is drawn on transparency.
import json, os, sys, math, random
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
OUT = 'assets/pirate/'
ART = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'pirate', 'reveal') + os.sep
ARGS = sys.argv[1:]
os.makedirs(ART, exist_ok=True)


def hx(c, a=255):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (a,)


def grid(rows, pal):
    h, w = len(rows), max(len(r) for r in rows); im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); o = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in pal: o[x, y] = hx(pal[ch])
    return im


# ------------------------------------------------------------------ BLIGHT, REVEALED: his own front sprite, the hood fallen back, the rot showing
# The face, beard, coat and boots are his own pixels. Only the head top is redrawn (the cap he always wore under the hood, now in the open, his grey
# hair at the sides), the hood lies bunched on his shoulders, and the rot is painted over the side of his face on our right, his neck and collar.
# One eye glows (jewel.js lights it too).
ROT = {'R': '#1a0a26', 'r': '#3a1450', 'v': '#6c2a8e', 'E': '#f4d8ff', 'e': '#b25cff', 'q': '#9d8fae'}
HEAD = [  # rows 0-9 of the new head (23 wide): the grey captain's cap and his hair. Colours: his own palette letters (see blight_reveal)
    '.......................',
    '.......................',
    '.......................',
    '.......aaaaaaaaaa......',
    '......ahhhhhhhhhha.....',
    '......aiiiiffgiiia.....',
    '......aiiiiiiiiiia.....',
    '....aiiiiiiiiiiiiiia...',
    '....aaaaaaaaaaaaaaaa...',
    '....ajjjggffffggjjja...',
]
# where the rot is (x, y, letter) over his own front sprite: the side of his face on our right, up from the collar, round the eye
ROT_AT = '''
................rR.....
...............v.rr....
..............v.rRr....
.............rr..Rr....
.............Rr..Rr....
............rRr..rR....
.............vr..Rr....
..............rR.r.....
................rRv....
...............r..R....
................rr.....
...............v.r.....
..............r.r......
.............rRr.......
............rRvRr......
.............r.r.......
'''.strip('\n').split('\n')   # rows 9 to 24


def blight_frames():
    im = Image.open(OUT + 'people.png').convert('RGBA'); J = json.load(open(OUT + 'pirate.json'))['people']['rects']
    def crop(k):
        r = J[k]; return im.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))
    front, back = crop('blight/front'), crop('blight/back'); W, H = front.size
    # his palette, read off his sprite (the letters HEAD uses)
    P = {'a': '#01032e', 'h': '#626f78', 'i': '#40454b', 'f': '#d78673', 'g': '#d8bfa2', 'j': '#9aa1ae', 'l': '#eaf1f4'}
    rev = front.copy(); o = rev.load(); src = front.load()
    for y in range(0, 10):
        for x in range(W): o[x, y] = (0, 0, 0, 0)
        for x, ch in enumerate(HEAD[y]):
            if ch in P: o[x, y] = hx(P[ch])
    # row 10: his forehead (row 11 of the old face, the hood's shadow line under the brim is gone); the hood's sides beside his face go
    for x in range(W): o[x, 10] = src[x, 11] if 4 <= x <= 19 else (0, 0, 0, 0)
    for y in range(11, 17):
        for x in list(range(0, 4)) + list(range(20, W)): o[x, y] = (0, 0, 0, 0)
    # the hood, fallen back: a fold of it on each shoulder, behind his head (his own hood colours)
    hood = {'a': '#01032e', 'b': '#142d40', 'c': '#234957', 'd': '#163145', 'e': '#214857'}
    FOLD_L = ['....', '....', '..aa', '.adc', 'aecc', 'acce']   # rows 12-17, cols 0-3
    FOLD_R = ['...', '...', 'a..', 'ca.', 'cda', 'cea']           # rows 12-17, cols 20-22
    for k in range(6):
        for x, ch in enumerate(FOLD_L[k]):
            if ch in hood: o[x, 12 + k] = hx(hood[ch])
        for x, ch in enumerate(FOLD_R[k]):
            if ch in hood: o[20 + x, 12 + k] = hx(hood[ch])
    plain = rev.copy()   # (his face before the rot shows: the hood is down, he is still smiling)
    for k, row in enumerate(ROT_AT):
        y = 9 + k
        for x, ch in enumerate(row):
            if ch in ROT and o[x, y][3] > 0:
                c = o[x, y]
                if c[:3] == hx(P['a'])[:3]: continue   # (his outline stays)
                o[x, y] = hx(ROT[ch])
    # the beard on that side goes sick and grey; the glowing eye (his eye on our right: cols 15-16, rows 13-14)
    for y in range(15, 23):
        for x in range(14, 19):
            c = o[x, y]
            if c[3] and c[:3] in (hx(P['l'])[:3], hx(P['j'])[:3]) and (x + y) % 2: o[x, y] = hx(ROT['q'])
    # the skin round the rot goes grey-violet (dead skin), only on that side
    for y in range(9, 17):
        for x in range(13, 19):
            c = o[x, y]
            if c[3] and c[:3] in (hx(P['f'])[:3], hx(P['g'])[:3]): o[x, y] = hx('#8e7a96')
    o[15, 13] = hx(ROT['E']); o[16, 13] = hx(ROT['e']); o[15, 14] = hx(ROT['e']); o[16, 14] = hx('#7a2ed0')
    # halfway: the hood sliding back off his cap (the old hood's top, four pixels lower, behind nothing but over his cap)
    fall = plain.copy(); fo = fall.load()
    for y in range(0, 9):
        for x in range(W):
            c = src[x, y]
            if c[3] and (x <= 4 or x >= 18 or y <= 3):
                ty = y + 4
                if ty < H: fo[x, ty] = c
    # (the owner's note, 1 Dec: "make the blight reveal to a monster a lot better transition") the change, drawn in steps, all from these same pixels:
    slip = plain.copy(); so = slip.load()   # the hood only just slipping: its top two pixels lower, still over his cap
    for y in range(0, 9):
        for x in range(W):
            c = src[x, y]
            if c[3] and (x <= 4 or x >= 18 or y <= 5) and y + 2 < H: so[x, y + 2] = c
    crack = plain.copy(); co = crack.load()   # the grin cracks: a dark split under his moustache, a thread of rot at his collar
    for x, y in ((10, 18), (11, 19), (12, 18), (13, 19), (14, 18)): co[x, y] = hx(ROT['R'])
    for x, y in ((13, 24), (14, 23), (14, 24)): co[x, y] = hx(ROT['r'])
    # the rot spreading like ink: up from his collar (14, 25), three steps, then all of it
    def stage(d):
        f = crack.copy(); q = f.load(); r = rev.load(); c0 = crack.load()
        for y in range(H):
            for x in range(W):
                if r[x, y] != c0[x, y] and math.hypot(x - 14, (y - 25) * 1.1) <= d and not (13 <= y <= 14 and 15 <= x <= 16): q[x, y] = r[x, y]
        return f
    ink1, ink2, ink3 = stage(6), stage(11), stage(30)
    eyedark = ink3.copy(); eo = eyedark.load()   # his eye goes dark
    for x, y in ((15, 13), (16, 13), (15, 14), (16, 14)): eo[x, y] = hx('#06030c')
    pulse = rev.copy(); po = pulse.load(); rv = rev.load()   # the veins pulse (swapped with 'rot' while it beats)
    for y in range(H):
        for x in range(W):
            if rv[x, y][:3] == hx(ROT['v'])[:3]: po[x, y] = hx('#c27cff')
            elif rv[x, y][:3] == hx(ROT['r'])[:3]: po[x, y] = hx('#5a1e7a')
    # THE MONSTER: the same body hunched and grown: in a box 4 wider and 3 taller (feet on the same row), shoulders up into rot spikes, the rot down his
    # coat and over more of his face, his hands gone to claws, the hood folds torn. Still his face, his beard, his cap, his outline.
    MW, MH = W + 4, H + 4; mon = Image.new('RGBA', (MW, MH), (0, 0, 0, 0)); mon.alpha_composite(rev, (2, 4)); mo = mon.load()
    SPK = {'R': ROT['R'], 'r': ROT['r'], 'v': ROT['v'], 'a': '#01032e'}
    spikes = ['.a.....................a.', 'ava...................ava', 'avra.................arva', '.avra...............arva.', '.aRva...............avRa.', '..arva.............avra..', '..aRRa.............aRRa..']
    for k, row in enumerate(spikes):
        for x, ch in enumerate(row):
            if ch in SPK and not (mo[x + 1, 20 + k][3] and mo[x + 1, 20 + k][:3] != hx('#01032e')[:3] and ch == 'a'): mo[x + 1, 20 + k] = hx(SPK[ch])
    for y in range(4, MH):   # more of the face and the coat: rot over his skin on both sides now, streaks down the coat
        for x in range(MW):
            c = mo[x, y]
            if not c[3]: continue
            sy, sx = y - 4, x - 2
            if c[:3] in (hx(P['f'])[:3], hx(P['g'])[:3], hx('#8e7a96')[:3]) and (sx >= 11 or (sx, sy) in ((7, 9), (8, 10), (6, 11), (9, 15), (8, 16))): mo[x, y] = hx(ROT['r'] if (sx + sy) % 2 else ROT['R'])
            elif 24 <= sy <= 31 and c[:3] not in (hx('#01032e')[:3],) and (sx * 7 + sy * 3) % 11 == 0: mo[x, y] = hx(ROT['v'])
    for hx_, hy in ((2, 30), (3, 30), (22, 30), (23, 30)): mo[hx_, hy] = hx(ROT['R'])   # claws: the hands dark, two hooks under each
    for cx, cy in ((2, 31), (4, 31), (22, 31), (24, 31)): mo[cx, cy] = hx('#e8d8ff'); mo[cx, cy + 1] = hx('#01032e')
    mo[17, 17] = hx(ROT['E']); mo[18, 17] = hx(ROT['E']); mo[17, 18] = hx(ROT['e']); mo[18, 18] = hx(ROT['e'])   # (his eye, brighter)
    # outline anything new against the air
    ol = mon.copy(); oo = ol.load()
    for y in range(MH):
        for x in range(MW):
            if not mo[x, y][3] and any(0 <= x + a < MW and 0 <= y + b < MH and mo[x + a, y + b][3] and mo[x + a, y + b][:3] != (1, 3, 46) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): oo[x, y] = (1, 3, 46, 255)
    return {'blight/back': back, 'blight/front': front, 'blight/slip': slip, 'blight/fall': fall, 'blight/plain': plain, 'blight/crack': crack, 'blight/ink1': ink1, 'blight/ink2': ink2,
            'blight/ink3': ink3, 'blight/eyedark': eyedark, 'blight/rot': rev, 'blight/pulse': pulse, 'blight/monster': ol}


# ------------------------------------------------------------------ THE JEWEL ROCK: a standing stone, a sprite stack (one row, R_N slices of R_S x R_S)
# Its face is the slices' near edge (+y). The hollow is a notch cut 3 deep into that face, the outline of the Seeing Stone (crab.js's jewel, 13 x 13,
# 13 slices): a gem, widest a third of the way down. Faint runes are cut into the face round it (jewel.js makes them glow).
R_S, R_N, R_SQ = 26, 46, .55
R_HZ = (20, 35)   # the hollow, from slice to slice (bottom, top)
RUNES = [  # (x, z) on the face, x from the middle: little marks, each 3-4 px
    [(-6, 12), (-6, 13), (-6, 14), (-5, 13), (-7, 15)], [(5, 11), (6, 12), (5, 13), (6, 14), (5, 15)],
    [(-7, 24), (-7, 25), (-6, 26), (-7, 27)], [(7, 23), (6, 24), (7, 25), (7, 26)],
    [(-2, 40), (-1, 41), (0, 40), (1, 41), (2, 40)], [(-3, 5), (-2, 6), (-1, 5)], [(2, 6), (3, 5), (4, 6)]]


def rock_shape(z):
    k = z / (R_N - 1); hw = 10.5 - 2.2 * k
    if z > R_N - 9: t = (z - (R_N - 9)) / 9; hw *= math.sqrt(max(0, 1 - t * t)) * .85 + .15 * (1 - t)
    hw += .6 * math.sin(z * .9) * (1 - k)   # (an uneven, weathered edge)
    hd = max(1.5, hw * .5); return hw, hd


def hollow_w(z):
    a, b = R_HZ; m = a + (b - a) * .62   # widest point, a third down from the top
    if z < a or z > b: return -1
    return 4.6 * ((z - a) / (m - a)) ** .8 if z <= m else 4.6 * (1 - (z - m) / (b - m) * .4)


def rock_strip():
    S, N = R_S, R_N; im = Image.new('RGBA', (S * N, S), (0, 0, 0, 0)); o = im.load(); c = S / 2 - .5
    TOP, MID, DRK, DDK, SIDE = hx('#9a92b8'), hx('#6c6588'), hx('#4a4466'), hx('#322d4a'), hx('#3c3756')
    RUNE, HOLE, RIM, FLOOR = hx('#8a5ad8'), hx('#140a24'), hx('#2a1840'), hx('#5c3c86')
    runes = {(round(c + x), z) for g in RUNES for (x, z) in g}
    CRACK = {(round(c + x), z) for (x, z) in [(-3, 3), (-3, 4), (-4, 5), (-4, 6), (-3, 7), (3, 30), (4, 31), (4, 32), (5, 33), (-1, 38), (-2, 37)]}
    LITE = hx('#857ea6')
    for z in range(N):
        hw, hd = rock_shape(z); hz = hollow_w(z); hzu = hollow_w(z + 1)
        for y in range(S):
            for x in range(S):
                dx, dy = (x - c) / hw, (y - c) / hd
                if dx * dx + dy * dy > 1: continue
                front = math.sqrt(max(0, 1 - dx * dx)) * hd   # how far the face is at this x
                fy = c + front
                if y > fy - 1.6:   # the face (what shows below the slice above): lit from the left, the light band on top
                    col = TOP if z > N - 4 else DRK if dx > .55 else LITE if dx < -.45 else MID
                else: col = TOP if (x - c) < hw * .3 and y < c else SIDE if abs(dx) > .75 else MID   # the top (only the last slice and the step edges show)
                if z < 3 and y > fy - 1.6: col = DDK   # (the foot, in the ground's shadow)
                if abs(x - c) <= hz + .01 and hz > 0 and y > fy - 3.2:   # the hollow: cut 3 deep
                    continue
                if hz > 0 and abs(x - c) <= hz + .01 and fy - 4.4 < y <= fy - 3.2: col = HOLE   # its back wall
                if hz < 0 and hzu > 0 and abs(x - c) <= hzu + .01 and y > fy - 3.2: col = FLOOR   # its floor (the slice under it)
                if hz > 0 and abs(abs(x - c) - hz) < .9 and y > fy - 4.4: col = RIM
                if y > fy - 1.6 and (x, z) in CRACK: col = DDK
                if y > fy - 1.6 and (x, z) in runes: col = RUNE
                o[z * S + x, y] = col
    im.save(OUT + 'jewelrock.png')
    zc = (R_HZ[0] + R_HZ[1]) / 2; return {'s': S, 'n': N, 'squash': R_SQ, 'hz': list(R_HZ), 'hd': round(rock_shape(int(zc))[1], 2)}


# ------------------------------------------------------------------ THE SHAPE OF HIS ISLAND: a skull, seen from above (what the vision leaves you)
# A cranium, cheekbones, a jaw with a row of teeth: its eye sockets and nose are lagoons (holes). One flat colour, a lighter rim inside its edge
# (jewel.js glows it purple and remembers it). A ragged coast so it reads as land, not a drawing of a skull.
def skull_isle():
    W, H = 74, 70; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o = im.load(); rnd = random.Random(11)
    jag = [rnd.uniform(-1.4, 1.4) for _ in range(64)]
    def inside(x, y):
        a = math.atan2(y - 28, x - 37); j = jag[int((a + math.pi) / (2 * math.pi) * 64) % 64]
        cr = ((x - 37) / (31 + j)) ** 2 + ((y - 28) / (25 + j)) ** 2 <= 1   # the cranium
        jaw = 19 + j * .5 <= x <= 55 - j * .5 and 36 <= y <= 60 + (1 if x % 7 < 4 else -2)   # the jaw (its teeth: the bottom edge in bumps)
        cheek = ((x - 37) / 26) ** 2 + ((y - 44) / 8) ** 2 <= 1
        if (x < 23 or x > 51) and 46 <= y <= 50: cheek = jaw = False   # (the notch under each cheekbone)
        tooth_gap = y >= 54 and (x - 21) % 6 == 0 and 21 <= x <= 53
        eye = ((x - 26) / 7.5) ** 2 + ((y - 33) / 7) ** 2 <= 1 or ((x - 48) / 7.5) ** 2 + ((y - 33) / 7) ** 2 <= 1
        nose = 41 <= y <= 47 and abs(x - 37) <= (y - 40) * .55
        return (cr or jaw or cheek) and not eye and not nose and not tooth_gap
    for y in range(H):
        for x in range(W):
            if inside(x, y): o[x, y] = hx('#1c0e2a')
    for y in range(H):   # the rim: a lighter line just inside the coast
        for x in range(W):
            if o[x, y][3] and any(not (0 <= x + a < W and 0 <= y + b < H) or not o[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): o[x, y] = hx('#5a2a7e')
    return im


# ------------------------------------------------------------------ THE SKULL ROCK: the rock his dock lies beside, straight on, rising out of the water
def skull_rock():
    W, H = 96, 84; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o = im.load(); rnd = random.Random(5)
    L = [hx(c) for c in ('#7a7290', '#5a536e', '#3e3852', '#2a2540', '#1a1630')]   # light band top ... dark underneath
    for y in range(H):
        for x in range(W):
            nx, ny = (x - 48) / 40, (y - 34) / 32
            dome = nx * nx + ny * ny <= 1 and y < 52
            jaw = abs(x - 48) <= 27 - max(0, y - 66) * .6 and 44 <= y <= 78
            base = abs(x - 48) <= 44 - (83 - y) * .6 and y >= 70   # (the rock spreads where it meets the water)
            if not (dome or jaw or base): continue
            eye = ((x - 34) / 9.5) ** 2 + ((y - 40) / 8.5) ** 2 <= 1 or ((x - 62) / 9.5) ** 2 + ((y - 40) / 8.5) ** 2 <= 1
            nose = 49 <= y <= 60 and abs(x - 48) <= (y - 47) * .42
            teeth = 66 <= y <= 74 and (x - 30) % 6 == 0 and 30 <= x <= 66
            if eye or nose: o[x, y] = hx('#07040f'); continue
            if teeth: o[x, y] = L[4]; continue
            # light from above-left: a sphere's normal on the dome, flat faces below
            if dome and y < 46: lz = max(0, -.55 * nx - .7 * ny + .45 * math.sqrt(max(0, 1 - nx * nx - ny * ny)))
            else: lz = .32 - (y - 46) / 90 - (.15 if x > 60 else 0)
            lz += rnd.uniform(-.06, .06)
            k = 0 if lz > .62 else 1 if lz > .4 else 2 if lz > .2 else 3
            o[x, y] = L[k]
    # the outline (the game's navy), and the eyes' rims a step darker
    out = im.copy(); q = out.load()
    for y in range(H):
        for x in range(W):
            if not o[x, y][3] and any(0 <= x + a < W and 0 <= y + b < H and o[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = (1, 3, 46, 255)
    # (QA, 2 Dec: "things going into water must fade in dithered steps, not end in a line") its foot no longer stops on one ruler-straight row: the last
    # rows sink into the sea, darker and bluer, then broken up in an ordered dither, more of the water showing through the lower it goes
    BAY = (0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5); F0 = H - 10
    for y in range(F0, H):
        k = (y - F0 + 1) / (H - F0 + 1)
        for x in range(W):
            c = q[x, y]
            if not c[3]: continue
            if BAY[(y & 3) * 4 + (x & 3)] / 16 < k * .95: q[x, y] = (0, 0, 0, 0); continue
            q[x, y] = (int(c[0] * .7 + 14 * .3), int(c[1] * .7 + 30 * .3), int(c[2] * .7 + 74 * .3), 255)
    return out


# ------------------------------------------------------------------ HIS DOCK: rotten planks out over the water, seen the game's way (from above, front faces)
def dock():
    W, H = 46, 132; im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o = im.load(); rnd = random.Random(3)
    PL = [hx(c) for c in ('#6e5446', '#57402f', '#46342a', '#2e211c')]
    missing = {6, 13, 14, 21}   # planks rotted through
    for i in range(H // 5):
        y0 = 8 + i * 5
        if y0 + 4 > H - 6: break
        short = rnd.randint(0, 6) if i in (9, 17) else 0
        for y in range(y0, y0 + 4):
            for x in range(5 + (short if i % 2 else 0), W - 5 - (0 if i % 2 else short)):
                if i in missing and 12 < x < 30: continue
                o[x, y] = PL[0] if y == y0 else PL[3] if y == y0 + 3 else PL[1] if (x + i * 7) % 11 else PL[2]
    for py in (4, 52, 100):   # the posts: a stump each side, its top lit
        for sx in (2, W - 7):
            for y in range(py, py + 16):
                for x in range(sx, sx + 5):
                    o[x, y] = hx('#7e6250') if y < py + 2 else hx('#4a3628') if x < sx + 3 else hx('#33251d')
    out = im.copy(); q = out.load()
    for y in range(H):
        for x in range(W):
            if not o[x, y][3] and any(0 <= x + a < W and 0 <= y + b < H and o[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = (1, 3, 46, 255)
    return out


# ------------------------------------------------------------------ THE QUEST BUTTON: his button art with a rolled quest scroll, his icon recipe (bottle_btn's way)
SCROLL_ICON = ['.KKKKKKKK.', 'KwWWWWWWwK', 'KCCCCCCCCK', '.KPPPPPPK.', '.KPiiiiPK.', '.KPPPPPPK.', '.KPiiPRRK.', 'KwWWWWRrrK', 'KCCCCCCrCK', '.KKKKKKKK.']
SCROLL_PAL = {'K': '#181425', 'W': '#ead4aa', 'w': '#c28569', 'C': '#b86f3d', 'P': '#e4a672', 'i': '#733e39', 'R': '#e43b44', 'r': '#9e2835'}


def quest_btn():
    im = Image.open('assets/buttons/leaderboard-2.png').convert('RGBA'); o = im.load(); bg = o[2, 11]
    for top in (0, 17):
        for y in range(top + 2, top + 12):
            for x in range(3, 13): o[x, y] = bg
        for y, row in enumerate(SCROLL_ICON):
            for x, ch in enumerate(row):
                if ch in SCROLL_PAL: o[3 + x, top + 2 + y] = hx(SCROLL_PAL[ch])
    im.save(OUT + 'quest-btn.png'); return im


def pack(parts):   # one sheet, rects in a json
    pad = 2; x = pad; H = max(p.height for p in parts.values()) + pad * 2; rects = {}
    W = sum(p.width + pad for p in parts.values()) + pad; sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for k, p in parts.items(): sh.alpha_composite(p, (x, pad)); rects[k] = [x, pad, p.width, p.height]; x += p.width + pad
    sh.save(OUT + 'reveal.png'); return rects


def stack_render(strip, S, N, sq):   # a copy of index.html stackFrame at angle 0, for the check sheet
    h = round(S * sq); W, H = S + 4, h + N + 4; out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for z in range(N):
        sl = strip.crop((z * S, 0, z * S + S, S)).resize((S, max(1, round(S * sq))), Image.NEAREST)
        out.alpha_composite(sl, (2, H - 2 - h // 2 - z - sl.height // 2))
    o = out.load(); edge = []
    for y in range(H):
        for x in range(W):
            if o[x, y][3] < 60 and any(0 <= x + a < W and 0 <= y + b < H and o[x + a, y + b][3] >= 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge: o[x, y] = (1, 3, 46, 255)
    return out


def sheet_check(frames, name, scale=8, bg=(70, 70, 92, 255)):
    W = sum(f.width + 2 for f in frames) + 2; H = max(f.height for f in frames) + 4; s = Image.new('RGBA', (W, H), bg); x = 2
    for f in frames: s.alpha_composite(f, (x, 2)); x += f.width + 2
    s.resize((W * scale, H * scale), Image.NEAREST).save(ART + name)


if __name__ == '__main__':
    B = blight_frames()
    sheet_check([B['blight/front'], B['blight/fall'], B['blight/plain'], B['blight/rot'], B['blight/back']], '_check-blight.png')
    RK = rock_strip(); rk = stack_render(Image.open(OUT + 'jewelrock.png'), R_S, R_N, R_SQ)
    sheet_check([rk, B['blight/front']], '_check-rock.png', 6, (52, 70, 60, 255))
    SK, SR, DK = skull_isle(), skull_rock(), dock(); QB = quest_btn()
    TF = ['blight/front', 'blight/slip', 'blight/fall', 'blight/plain', 'blight/crack', 'blight/ink1', 'blight/ink2', 'blight/ink3', 'blight/eyedark', 'blight/rot', 'blight/pulse', 'blight/monster']
    sheet_check([B[k] for k in TF], '_check-transform.png', 8, (34, 30, 58, 255))
    parts = dict({'blight/back': B['blight/back']}, **{k: B[k] for k in TF}, skull=SK, skullrock=SR, dock=DK)
    rects = pack(parts); json.dump({'rects': rects, 'rock': RK}, open(OUT + 'reveal.json', 'w'), separators=(',', ':'))
    sheet_check([DK, SR, B['blight/back'], B['blight/rot'], SK], '_check-scene.png', 4, (16, 30, 54, 255))
    sheet_check([QB, Image.open(OUT + 'bottle-btn.png').convert('RGBA'), Image.open('assets/buttons/chat-2.png').convert('RGBA')], '_check-questbtn.png', 10, (255, 255, 255, 255))
    for k, p in parts.items(): p.save(ART + k.replace('/', '-') + '.png')   # (the sources, one file each)
    print('ok', RK, {f: os.path.getsize(OUT + f) for f in ('reveal.png', 'reveal.json', 'jewelrock.png', 'quest-btn.png')})
