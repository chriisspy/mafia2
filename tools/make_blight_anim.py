"""CAPTAIN BLIGHT, ANIMATED + HIS HAND-MADE ATTACK EFFECTS (3 Dec 2026, boss fight rework, helper HA).

  python -I tools/make_blight_anim.py        -> assets/blight/anim.png + anim.json (his frames), fx.png + fx.json (effects, crawlers, puddles)
                                                 + check strips in ../mafia2-art/blight/rework/

HOW: hand-pixelled here, on his OWN sprites (assets/blight/people.png: the true form front + side; pirate.js's back view with the hood
swapped for the back of his cap and hair). AI frames (PixelLab animate_image, tried 3 Dec) changed his face from frame to frame, so every frame
is built from his real pixels: a small rig (head / body / sleeve / legs moved a pixel at a time), arms re-drawn per pose in his coat colours with
the game's navy outline, and his cutlass / pistol / bottle / jar drawn into his hand. One game pixel = one pixel here. No key colours at all
(everything is drawn on transparency).

Every frame sits in a 48 x 48 cell; his feet's bottom row is y 43, his middle x 24 (ANCHOR). Facings: f (front), s (his side, facing right;
blight.js mirrors it for left), k (back).
"""
import json, math, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
OUT = 'assets/blight/'
ART = os.path.join(os.path.dirname(ROOT), 'mafia2-art', 'blight', 'rework') + os.sep
os.makedirs(ART, exist_ok=True)
CW, CH, AX, AY = 48, 48, 24, 43


def hx(c, a=255):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (a,)


# his own colours (read off people.png)
P = {k: hx(v) for k, v in {
    'a': '#01032e', 'b': '#626f78', 'c': '#40454b', 'd': '#d78673', 'e': '#d8bfa2', 'f': '#9aa1ae', 'g': '#8e7a96', 'l': '#eaf1f4', 'k': '#ece8dd', 't': '#9d8fae',
    'h': '#3a1450', 'i': '#1a0a26', 'j': '#6c2a8e', 'p': '#7a2ed0', 'o': '#b25cff', 'n': '#f4d8ff', 'm': '#352233',
    'q': '#163145', 'r': '#234957', 's': '#214857', 'u': '#142d40', 'v': '#1b3d4e', 'R': '#2e5e6c',
    # his things
    'W': '#eef4ff', 'S': '#9aa4b8', 'T': '#5e6878', 'G': '#e0b060', 'Y': '#a87a34', 'w': '#5a3a22', 'x': '#8a5a32', 'X': '#c88a4a',
    'E': '#e8b8ff', 'V': '#b25cff', 'U': '#6c2a8e', 'Z': '#3a1450', 'C': '#e43b44', 'D': '#9e2835', 'F': '#8fe6c8', 'H': '#3f9a86',
}.items()}
A = P['a']


class Cell:
    """one frame: a 48x48 grid of pixels"""
    def __init__(self, src=None):
        self.p = {}
        if src: self.p = dict(src.p)

    def put(self, x, y, c):
        if 0 <= x < CW and 0 <= y < CH:
            if c is None or c[3] == 0: self.p.pop((x, y), None)
            else: self.p[(x, y)] = c

    def get(self, x, y): return self.p.get((x, y))

    def paste(self, im, x0, y0):
        q = im.load()
        for y in range(im.height):
            for x in range(im.width):
                c = q[x, y]
                if c[3] > 127: self.put(x0 + x, y0 + y, c[:3] + (255,))

    def region(self, x0, y0, x1, y1):   # inclusive box -> {(x,y): c}
        return {(x, y): c for (x, y), c in self.p.items() if x0 <= x <= x1 and y0 <= y <= y1}

    def move(self, box, dx, dy, keep_under=True):
        """lift every pixel in box and drop it dx,dy away (what was under it stays: the body behind)"""
        R = self.region(*box)
        if not keep_under:
            for k in R: self.p.pop(k, None)
        for (x, y), c in R.items(): self.put(x + dx, y + dy, c)

    def erase(self, box):
        for k in list(self.region(*box)): self.p.pop(k, None)

    def recolor(self, m):
        for k, c in self.p.items():
            if c in m: self.p[k] = m[c]

    def img(self):
        im = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); q = im.load()
        for (x, y), c in self.p.items(): q[x, y] = c
        return im

    def outline(self, keep=None):
        """the navy outline round anything that lost it (after a move): a pixel next to the outside gets navy"""
        add = []
        for (x, y), c in self.p.items():
            if c == A: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in self.p: add.append((x + dx, y + dy))
        for k in add:
            if keep and k not in keep: continue
            self.p[k] = A


def pat(cell, rows, x0, y0, pal=None, flipx=False):
    pal = pal or P
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch in '. ': continue
            xx = x0 + (len(row) - 1 - x if flipx else x)
            cell.put(xx, y0 + y, pal[ch])


# ------------------------------------------------------------------ HIS THREE VIEWS
def crop(im, r): return im.crop((r[0], r[1], r[0] + r[2], r[1] + r[3]))


PEOPLE = Image.open(OUT + 'people.png').convert('RGBA'); PJ = json.load(open(OUT + 'blight.json'))['people']
FRONT, SIDE = crop(PEOPLE, PJ['b/front']), crop(PEOPLE, PJ['b/side'])
PIM = Image.open('assets/pirate/people.png').convert('RGBA'); PIJ = json.load(open('assets/pirate/pirate.json'))['people']['rects']
BACK0 = crop(PIM, PIJ['blight/back'])

# THE BACK OF HIS HEAD (hood down, as in his true form): his cap from behind (no badge), grey hair with white streaks, the rot creeping
# up the left of his neck (his left = our left from behind), the hood bunched on his shoulders (pirate.js's own folds, rows 13 on)
BACK_HEAD = [
    '.......................',
    '.......................',
    '.......................',
    '.......aaaaaaaaaa......',
    '......abbbbbbbbbba.....',
    '......abccccccccca.....',
    '......acccccccccca.....',
    '....acccccccccccccca...',
    '....aaaaaaaaaaaaaaaa...',
    '....affffffffffffffa...',
    '....afflfffflffffffa...',
    '....ajflfffflfffflfa...',
    '....ahjffffffffbflba...',
    '....aihbfbffbfffbbaa...',
    '.....aabbbfffbbbaa.....',
]


def back_view():
    im = Image.new('RGBA', (24, 36), (0, 0, 0, 0)); im.alpha_composite(BACK0.crop((0, 13, 24, 36)), (0, 13))
    q = im.load()
    # the lowered hood: a lit rim along its top fold, a dark crease under it (so it reads as cloth bunched on his shoulders, not a cape)
    for x in range(1, 23):
        ys = [y for y in range(12, 20) if q[x, y][3] and q[x, y][:3] != P['a'][:3]]
        if ys: q[x, ys[0]] = P['R']; 
        if len(ys) > 2 and 4 < x < 19: q[x, ys[0] + 2] = P['u']
    for y, row in enumerate(BACK_HEAD):
        for x, ch in enumerate(row):
            if ch == '.': continue
            q[x + 1, y] = P[ch]
    return im


BACK = back_view()


def base(face):
    c = Cell()
    if face == 'f': c.paste(FRONT, AX - 11, AY - 35)       # 23 x 36 (feet rows 32-35)
    elif face == 's': c.paste(SIDE, AX - 11, AY - 34)      # 22 x 35
    else: c.paste(BACK, AX - 12, AY - 35)                  # 24 x 36
    return c


# where things are on him, in CELL coordinates (front: x0 = 13, y0 = 8; side: x0 = 13, y0 = 9; back: x0 = 12, y0 = 8)
FX0, FY0 = AX - 11, AY - 35
SX0, SY0 = AX - 11, AY - 34
KX0, KY0 = AX - 12, AY - 35


# ------------------------------------------------------------------ RIG PIECES
def legs_front(c, x0, y0, lL, lR, bob=0, cols=((5, 8), (13, 17))):
    """his two short legs, from under the coat to the planks; lift one by lL / lR rows (the foot tucks up, its sole shows)"""
    for (a, b), lift in zip(cols, (lL, lR)):
        c.erase((x0 + a, y0 + 32, x0 + b, y0 + 35))
        for y in range(32 + bob, 36 - lift):
            for x in range(a, b + 1):
                if c.get(x0 + x, y0 + y) is None or y >= 33: c.put(x0 + x, y0 + y, A)
        if lift:
            for x in range(a + 1, b): c.put(x0 + x, y0 + 35 - lift, hx('#1a1f5c'))


def legs_side(c, x0, y0, f, r):
    """side legs: two navy legs that stride. f, r = forward offset of the front / rear leg (px), lift = foot up a row"""
    c.erase((x0 + 4, y0 + 32, x0 + 18, y0 + 34))
    for off, lift, col in ((r[0], r[1], hx('#0a0c3c')), (f[0], f[1], A)):
        xa = x0 + 9 + off
        for y in range(32, 35 - lift):
            for x in range(xa, xa + 3): c.put(x, y0 + y, col)
        c.put(xa + 3, y0 + 34 - lift, col)   # the toe
    for x in range(x0 + 8, x0 + 16):     # the coat's hem stays on top
        if c.get(x, y0 + 31) is None: c.put(x, y0 + 31, A)


def sway_hem(c, x0, y0, rows, dx):
    """the coat's hem swings a pixel"""
    if not dx: return
    box = (x0 - 2, y0 + rows[0], x0 + 26, y0 + rows[1])
    R = c.region(*box)
    for k in R: c.p.pop(k, None)
    for (x, y), col in R.items(): c.put(x + dx, y, col)


def breathe(c, x0, y0, cut, w=24):
    """in-breath: everything above row `cut` sinks one pixel (the chest settles); the row at the cut is lost under it"""
    R = c.region(x0 - 4, 0, x0 + w + 4, y0 + cut - 1)
    for k in R: c.p.pop(k, None)
    for (x, y), col in R.items(): c.put(x, y + 1, col)


ROT_UP = {P['j']: P['p'], P['p']: P['o'], P['o']: P['n'], P['h']: P['j']}
ROT_DN = {P['o']: P['p'], P['n']: P['o']}


def rot_pulse(c, k):
    """the rot on him pulses: k = 0 rest, 1 brighter, 2 brightest (a white-violet flare in the eye)"""
    for _ in range(k): c.recolor(ROT_UP)


# an arm: a sleeve from shoulder to hand, his coat's colours, the navy outline; a hand at the end
def seg(a, b):
    (x0, y0), (x1, y1) = a, b; n = max(abs(x1 - x0), abs(y1 - y0), 1)
    return [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(n + 1)]


def arm(c, sh, hand, th=2, elbow=None, hand_col='e', back=False):
    pts = seg(sh, elbow) + seg(elbow, hand)[1:] if elbow else seg(sh, hand)
    core = set()
    for (x, y) in pts[:-1]:
        for dx in range(th):
            for dy in range(th): core.add((x + dx - th // 2 + (1 if th == 1 else 0) * 0, y + dy - th // 2))
    hx_, hy_ = hand
    handpx = {(hx_ + dx, hy_ + dy) for dx in (-1, 0) for dy in (-1, 0)}
    core -= handpx
    allp = core | handpx
    for (x, y) in allp:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            q = (x + dx, y + dy)
            if q not in allp and (abs(dx) + abs(dy) == 1): c.put(q[0], q[1], A)
    dark = P['u'] if back else P['q']
    for (x, y) in core:
        col = P['s']
        if (x, y - 1) not in allp: col = P['R'] if not back else P['r']
        elif (x, y + 1) not in allp: col = dark
        c.put(x, y, col)
    for (x, y) in handpx: c.put(x, y, P[hand_col])
    c.put(hx_, hy_, P['d'])


def blade(c, hand, ang, L=12, curve=.035, guard=True):
    """his cutlass from the hand outward at angle ang (radians, screen: 0 = right, + = down). Curved, a bright edge, outlined."""
    hxp, hyp = hand
    px = []
    a = ang
    x, y = hxp + math.cos(ang) * 2, hyp + math.sin(ang) * 2
    for i in range(L):
        px.append((round(x), round(y), i)); a += curve; x += math.cos(a); y += math.sin(a)
    body = {}
    nx, ny = -math.sin(ang), math.cos(ang)   # the blade's back side (toward +normal) is the darker steel
    for (x, y, i) in px:
        body[(x, y)] = 'W'
        if i < L - 2:   # the steel behind the edge, and the cutlass's broad belly near the tip
            q = (round(x + nx), round(y + ny))
            if q not in body: body[q] = 'S'
        if L - 7 <= i < L - 3:
            q = (round(x + nx * 2), round(y + ny * 2))
            if q not in body: body[q] = 'T'
    # outline
    for (x, y) in list(body):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in body: c.put(q[0], q[1], A)
    for (x, y), ch in body.items(): c.put(x, y, P[ch])
    if guard:   # the gold guard across, the pommel behind the fist
        gx, gy = hxp + math.cos(ang) * 1.2, hyp + math.sin(ang) * 1.2
        for t in (-1, 0, 1):
            c.put(round(gx + nx * t), round(gy + ny * t), P['G'] if t < 1 else P['Y'])
        c.put(round(hxp - math.cos(ang) * 1.6), round(hyp - math.sin(ang) * 1.6), P['G'])
    return px[-1][:2]


GUN_S = ['.aaaaaaaa.', 'axxTSSSSSa', 'axxaaaaaa.', 'axa.......', '.a........']   # side: muzzle to the right
GUN_F = ['.aaa.', 'aTSTa', 'aSaSa', 'aTSTa', 'axxxa', '.axa.']                      # front: the muzzle at you
GUN_U = ['.a.', 'aSa', 'aSa', 'aSa', 'aTa', 'axa', 'axxa', '.aa']                    # up: held for the reload
BOTTLE = ['.aa.', 'aCDa', 'aaaa', 'aUEa', 'aVUa', 'aEVa', 'aVUa', '.aa.']             # red wax, purple rot, a glint
JAR = ['.aaaaa.', 'axxxxxa', '.aaaaa.', 'aVVEVVa', 'aVVVVUa', 'aUVVVUa', 'aZUUUZa', '.aaaaa.']


# ------------------------------------------------------------------ THE FRAMES
FR = {}   # name -> [Cell]


def F(name, cells): FR[name] = cells


def front_arm_off(c, side='R'):
    """lift his right-hand (our right) sleeve off the front: the coat's side carries on under it"""
    x0, y0 = FX0, FY0
    c.erase((x0 + 18, y0 + 20, x0 + 22, y0 + 30))
    for y in range(20, 31):
        if c.get(x0 + 17, y0 + y) is not None: c.put(x0 + 18, y0 + y, A)
    for y in range(21, 29): c.put(x0 + 17, y0 + y, P['s'] if y % 3 else P['q'])
    c.put(x0 + 18, y0 + 29, A); c.put(x0 + 17, y0 + 29, A)


def side_arm_off(c):
    """lift his near sleeve off the side view; the coat under it"""
    x0, y0 = SX0, SY0
    for y in range(20, 27):
        for x in range(8, 16):
            q = c.get(x0 + x, y0 + y)
            if q is not None and q not in (P['a'],) and q[:3] not in (hx('#958281')[:3], hx('#e8ebe9')[:3], hx('#3b404b')[:3], hx('#d9c0a6')[:3]):
                c.put(x0 + x, y0 + y, hx('#163144') if (x + y) % 5 else hx('#183245'))
    for y in range(21, 27):
        if c.get(x0 + 8, y0 + y) == A: c.put(x0 + 8, y0 + y, hx('#163144'))


def mk_idle():
    for face, x0, y0, cut, hem in (('f', FX0, FY0, 21, (29, 32)), ('s', SX0, SY0, 20, (27, 31)), ('k', KX0, KY0, 21, (29, 32))):
        out = []
        for i in range(6):
            c = base(face)
            if i in (2, 3): breathe(c, x0, y0, cut)
            if face == 's' and i in (1, 2, 3): sway_hem(c, x0, y0, (15, 20), -1 if i == 2 else 0)   # the coat's tail behind him lifts
            if face != 's': sway_hem(c, x0, y0, hem, (0, 0, 1, 1, 0, -1)[i] if face == 'f' else (0, 0, 0, 1, 1, 0)[i])
            rot_pulse(c, (0, 1, 2, 1, 0, 0)[i] if face != 'k' else 0)
            if face == 'f' and i in (3, 4, 5):   # a drip runs off the rot on his cheek into his beard
                c.put(x0 + 16, y0 + 19 + (i - 3) * 2, P['j']);
                if i == 5: c.put(x0 + 16, y0 + 22, P['h'])
            out.append(c)
        F('idle_' + face, out)


def mk_walk():
    # 8 frames, 95 ms each like the cast: feet take turns, the body rises on the passing frames, the free arm swings, the hem swings
    LIFT = [(0, 0), (1, 0), (2, 0), (1, 0), (0, 0), (0, 1), (0, 2), (0, 1)]
    BOB = [0, -1, -1, 0, 0, -1, -1, 0]
    for face, x0, y0 in (('f', FX0, FY0), ('k', KX0, KY0)):
        out = []
        for i in range(8):
            c = base(face)
            sway_hem(c, x0, y0, (29, 31), (0, 1, 1, 0, 0, -1, -1, 0)[i])
            # the arms swing: one sleeve a pixel up while the other's down
            sw = (0, 1, 1, 0, 0, -1, -1, 0)[i]
            if sw:
                c.move((x0 + 0, y0 + 22, x0 + 4, y0 + 30), 0, -sw, keep_under=False)
                c.move((x0 + 18, y0 + 22, x0 + 23, y0 + 30), 0, sw, keep_under=False)
                c.outline()
            if BOB[i]: c.move((0, 0, CW - 1, y0 + 32), 0, BOB[i], keep_under=False)
            legs_front(c, x0, y0, *LIFT[i], bob=BOB[i], cols=((5, 8), (13, 17)) if face == 'f' else ((5, 8), (15, 18)))
            rot_pulse(c, 1 if i in (2, 3) and face == 'f' else 0)
            out.append(c)
        F('walk_' + face, out)
    out = []
    STR = [((2, 0), (-2, 0)), ((1, 0), (-1, 1)), ((0, 0), (0, 1)), ((-1, 0), (1, 0)), ((-2, 0), (2, 0)), ((-1, 1), (1, 0)), ((0, 1), (0, 0)), ((1, 0), (-1, 0))]
    for i in range(8):
        c = base('s'); x0, y0 = SX0, SY0
        f, r = STR[i]
        legs_side(c, x0, y0, f, r)
        sway_hem(c, x0, y0, (15, 22), (0, -1, -1, 0, 0, -1, -1, 0)[i])   # his coat tail streams behind
        if BOB[i]: c.move((0, 0, CW - 1, y0 + 31), 0, BOB[i], keep_under=False)
        rot_pulse(c, 1 if i in (2, 3) else 0)
        out.append(c)
    F('walk_s', out)


def mk_sweep():
    """the cutlass: WIND-UP (arm back, blade raised over his shoulder, a crouch), SLASH (arm flung through, blade out flat), STUCK
    (both hands on the hilt, bent to the planks: the blade is drawn in the world, bitten in), PULL (leaning back, tugging)"""
    # FRONT (the blade on our right; he swings it down and across at you)
    x0, y0 = FX0, FY0
    sh = (x0 + 18, y0 + 20)
    # wind-up: 2 frames (raising, raised high and back, a crouch)
    c1 = base('f'); front_arm_off(c1); arm(c1, sh, (x0 + 22, y0 + 15)); blade(c1, (x0 + 22, y0 + 15), -1.25, L=11); rot_pulse(c1, 1)
    c2 = base('f'); breathe(c2, x0, y0, 22); front_arm_off(c2); arm(c2, (sh[0], sh[1] + 1), (x0 + 22, y0 + 11), elbow=(x0 + 22, y0 + 17)); blade(c2, (x0 + 22, y0 + 11), -2.2, L=12); rot_pulse(c2, 2)
    # slash: 2 frames (the blade flung across in front of him, then through to the far side, low)
    c3 = base('f'); front_arm_off(c3); blade(c3, (x0 + 13, y0 + 27), 2.75, L=12, curve=-.03); arm(c3, sh, (x0 + 13, y0 + 27)); rot_pulse(c3, 2)
    c4 = base('f'); front_arm_off(c4); blade(c4, (x0 + 8, y0 + 28), 2.95, L=11, curve=-.02); arm(c4, sh, (x0 + 8, y0 + 28), elbow=(x0 + 14, y0 + 27)); rot_pulse(c4, 1)
    # stuck: bent over, both fists low before him (the blade itself is in the planks: drawn by blight.js at the bite)
    c5 = base('f'); breathe(c5, x0, y0, 22); breathe(c5, x0, y0, 22); front_arm_off(c5); arm(c5, (sh[0], sh[1] + 2), (x0 + 14, y0 + 31)); arm(c5, (x0 + 4, y0 + 22), (x0 + 11, y0 + 31))
    # pull: leaning back, the fists jerked up a pixel, twice
    c6 = Cell(c5); c6.move((0, 0, CW - 1, y0 + 31), 0, -1, keep_under=False); c6.outline()
    F('sweep_f', [c1, c2, c3, c4, c5, c6])
    # SIDE (facing right)
    x0, y0 = SX0, SY0
    sh = (x0 + 12, y0 + 19)
    c1 = base('s'); side_arm_off(c1); arm(c1, sh, (x0 + 6, y0 + 15)); blade(c1, (x0 + 6, y0 + 15), -2.0, L=11); rot_pulse(c1, 1)
    c2 = base('s'); breathe(c2, x0, y0, 21); side_arm_off(c2); blade(c2, (x0 + 4, y0 + 12), -2.6, L=12, curve=.03); arm(c2, (sh[0], sh[1] + 1), (x0 + 4, y0 + 12), elbow=(x0 + 7, y0 + 19)); rot_pulse(c2, 2)
    c3 = base('s'); side_arm_off(c3); arm(c3, sh, (x0 + 22, y0 + 21)); blade(c3, (x0 + 22, y0 + 21), .15, L=13, curve=.02); rot_pulse(c3, 2)
    c4 = base('s'); side_arm_off(c4); arm(c4, sh, (x0 + 21, y0 + 25)); blade(c4, (x0 + 21, y0 + 25), .75, L=11, curve=.03); rot_pulse(c4, 1)
    c5 = base('s'); breathe(c5, x0, y0, 21); breathe(c5, x0, y0, 21); side_arm_off(c5); arm(c5, (sh[0], sh[1] + 2), (x0 + 20, y0 + 30))
    c6 = Cell(c5); c6.move((0, 0, CW - 1, y0 + 30), -1, -1, keep_under=False); c6.outline()
    F('sweep_s', [c1, c2, c3, c4, c5, c6])


def mk_throw():
    x0, y0 = FX0, FY0; sh = (x0 + 18, y0 + 20)
    c1 = base('f'); front_arm_off(c1); arm(c1, sh, (x0 + 22, y0 + 23)); pat(c1, BOTTLE, x0 + 20, y0 + 19); rot_pulse(c1, 0)          # a bottle out of his coat
    c2 = base('f'); breathe(c2, x0, y0, 22); front_arm_off(c2); pat(c2, BOTTLE, x0 + 21, y0 + 5); arm(c2, (sh[0], sh[1] + 1), (x0 + 22, y0 + 12), elbow=(x0 + 22, y0 + 18)); rot_pulse(c2, 1)   # reach back
    c3 = base('f'); front_arm_off(c3); arm(c3, sh, (x0 + 16, y0 + 27)); rot_pulse(c3, 2)                                                  # thrown: the arm through, empty
    F('throw_f', [c1, c2, c3])
    x0, y0 = SX0, SY0; sh = (x0 + 12, y0 + 19)
    c1 = base('s'); side_arm_off(c1); arm(c1, sh, (x0 + 13, y0 + 25)); pat(c1, BOTTLE, x0 + 12, y0 + 21)
    c2 = base('s'); breathe(c2, x0, y0, 21); side_arm_off(c2); pat(c2, BOTTLE, x0 + 2, y0 + 7); arm(c2, (sh[0], sh[1] + 1), (x0 + 4, y0 + 14), elbow=(x0 + 8, y0 + 19)); rot_pulse(c2, 1)
    c3 = base('s'); side_arm_off(c3); arm(c3, sh, (x0 + 23, y0 + 18)); rot_pulse(c3, 2)
    F('throw_s', [c1, c2, c3])


def mk_pistol():
    x0, y0 = FX0, FY0; sh = (x0 + 18, y0 + 20)
    c1 = base('f'); front_arm_off(c1); arm(c1, sh, (x0 + 21, y0 + 27)); pat(c1, GUN_U[::-1], x0 + 20, y0 + 27)                   # drawn from his belt
    c2 = base('f'); front_arm_off(c2); arm(c2, sh, (x0 + 18, y0 + 23)); pat(c2, GUN_F, x0 + 16, y0 + 18); rot_pulse(c2, 1)       # aiming at you
    c3 = base('f'); c3.move((0, 0, CW - 1, y0 + 22), 0, -1, keep_under=False); c3.outline(); front_arm_off(c3); arm(c3, (sh[0], sh[1] - 1), (x0 + 19, y0 + 19)); pat(c3, GUN_F, x0 + 17, y0 + 14); rot_pulse(c3, 2)   # FIRE: the kick throws his arm up
    c4 = base('f'); front_arm_off(c4); arm(c4, sh, (x0 + 21, y0 + 16), elbow=(x0 + 22, y0 + 21)); pat(c4, GUN_U, x0 + 20, y0 + 8)        # reload: gun up
    c5 = Cell(c4); arm(c5, (x0 + 4, y0 + 22), (x0 + 18, y0 + 14), elbow=(x0 + 9, y0 + 22))                                        # ...the other hand rams it
    F('pistol_f', [c1, c2, c3, c4, c5])
    x0, y0 = SX0, SY0; sh = (x0 + 12, y0 + 19)
    c1 = base('s'); side_arm_off(c1); arm(c1, sh, (x0 + 14, y0 + 26)); pat(c1, GUN_U[::-1], x0 + 13, y0 + 26)
    c2 = base('s'); side_arm_off(c2); arm(c2, sh, (x0 + 23, y0 + 19)); pat(c2, GUN_S, x0 + 22, y0 + 17); rot_pulse(c2, 1)
    c3 = base('s'); c3.move((0, 0, CW - 1, y0 + 22), -1, 0, keep_under=False); c3.outline(); side_arm_off(c3); arm(c3, (sh[0] - 1, sh[1]), (x0 + 21, y0 + 16)); pat(c3, ['..aaaaa', '.aSSSSa', 'aTaaa..', 'axa....', 'axxa...', '.aa....'], x0 + 20, y0 + 12); rot_pulse(c3, 2)
    c4 = base('s'); side_arm_off(c4); arm(c4, sh, (x0 + 17, y0 + 16), elbow=(x0 + 15, y0 + 22)); pat(c4, GUN_U, x0 + 16, y0 + 8)
    c5 = Cell(c4); c5.move((x0 + 14, y0 + 8, x0 + 20, y0 + 24), 0, 1, keep_under=False); c5.outline()
    F('pistol_s', [c1, c2, c3, c4, c5])


def mk_parry_hurt():
    x0, y0 = FX0, FY0; sh = (x0 + 18, y0 + 20)
    c = base('f'); front_arm_off(c); blade(c, (x0 + 20, y0 + 25), -1.72, L=13, curve=-.02); arm(c, sh, (x0 + 20, y0 + 25)); rot_pulse(c, 2)
    F('parry_f', [c])
    x0, y0 = SX0, SY0; sh = (x0 + 12, y0 + 19)
    c = base('s'); side_arm_off(c); blade(c, (x0 + 19, y0 + 21), -1.45, L=12, curve=.0); arm(c, sh, (x0 + 19, y0 + 21)); rot_pulse(c, 2)
    F('parry_s', [c])
    # HURT: the head snaps back a pixel, the eye squeezes, the rot flares
    for face, x0, y0, hb in (('f', FX0, FY0, (0, -1)), ('s', SX0, SY0, (-1, 0))):
        c1 = base(face); c1.move((0, 0, CW - 1, y0 + 14), hb[0], hb[1], keep_under=False); c1.outline(); rot_pulse(c1, 2)
        c2 = base(face); c2.move((0, 0, CW - 1, y0 + 31), hb[0], 0, keep_under=False); c2.outline(); rot_pulse(c2, 1)
        if face == 'f': c1.put(x0 + 7, y0 + 12 - 1, P['a']); c1.put(x0 + 8, y0 + 12 - 1, P['a'])   # his good eye squeezed shut
        F('hurt_' + face, [c1, c2])


def mk_kneel_drink():
    # KNEEL: his legs gone under him, the coat pooled on the planks; he heaves for breath (2 frames)
    x0, y0 = FX0, FY0
    def kneel(c0):
        c = Cell(); R = c0.region(0, 0, CW - 1, y0 + 26)
        for (x, y), col in R.items(): c.put(x, y + 5, col)
        R2 = c0.region(0, y0 + 27, CW - 1, y0 + 31)
        for (x, y), col in R2.items():
            if (x, y + 5) not in c.p or y > y0 + 28: c.put(x - (1 if x < AX else -1) * (1 if y > y0 + 28 else 0), y + 4, col)
        c.outline(); return c
    k1 = kneel(base('f')); k2 = Cell(k1); k2.move((0, 0, CW - 1, y0 + 20), 0, 1, keep_under=False); k2.outline()
    F('kneel_f', [k1, k2])
    # DRINK (standing, front): the jar comes up, to his mouth, tipped back, head back; he swallows
    x0, y0 = FX0, FY0; sh = (x0 + 18, y0 + 20)
    c1 = base('f'); front_arm_off(c1); arm(c1, sh, (x0 + 20, y0 + 24)); pat(c1, JAR, x0 + 17, y0 + 16)
    c2 = base('f'); front_arm_off(c2); pat(c2, JAR, x0 + 11, y0 + 14); arm(c2, sh, (x0 + 17, y0 + 19), elbow=(x0 + 21, y0 + 22)); rot_pulse(c2, 1)
    c3 = base('f'); c3.move((0, 0, CW - 1, y0 + 13), 0, -1, keep_under=False); c3.outline(); front_arm_off(c3)
    jr = Image.new('RGBA', (7, 8)); [jr.putpixel((x, y), P[ch]) for y, row in enumerate(JAR) for x, ch in enumerate(row) if ch != '.']
    jr = jr.transpose(Image.ROTATE_90); c3.paste(jr, x0 + 10, y0 + 14)
    arm(c3, sh, (x0 + 18, y0 + 18), elbow=(x0 + 21, y0 + 21)); rot_pulse(c3, 2)
    c4 = Cell(c3); rot_pulse(c4, 0); c4.put(x0 + 9, y0 + 21, P['o']); c4.put(x0 + 9, y0 + 23, P['V']); c4.put(x0 + 10, y0 + 25, P['j'])   # rot runs down his beard
    F('drink_f', [c1, c2, c3, c4])
    # empty-handed after the jar falls (the change starts from here)
    c5 = base('f'); front_arm_off(c5); arm(c5, sh, (x0 + 21, y0 + 26)); rot_pulse(c5, 2)
    F('drop_f', [c5])


def mk_punch():
    """(4 Dec) his UPPERCUT for the hit intro: the fist drawn back low at his hip (a crouch), then flung straight up past his head"""
    x0, y0 = FX0, FY0; sh = (x0 + 18, y0 + 20)
    c1 = base('f'); breathe(c1, x0, y0, 22); front_arm_off(c1); arm(c1, (sh[0], sh[1] + 1), (x0 + 21, y0 + 28)); rot_pulse(c1, 1)
    c2 = base('f'); c2.move((0, 0, CW - 1, y0 + 24), 0, -1, keep_under=False); c2.outline(); front_arm_off(c2); arm(c2, (sh[0], sh[1] - 1), (x0 + 20, y0 + 3), elbow=(x0 + 22, y0 + 12)); rot_pulse(c2, 2)
    c3 = base('f'); front_arm_off(c3); arm(c3, sh, (x0 + 21, y0 + 6), elbow=(x0 + 22, y0 + 13)); rot_pulse(c3, 1)
    F('punch_f', [c1, c2, c3])
    x0, y0 = SX0, SY0; sh = (x0 + 12, y0 + 19)
    c1 = base('s'); breathe(c1, x0, y0, 21); side_arm_off(c1); arm(c1, (sh[0], sh[1] + 1), (x0 + 8, y0 + 27)); rot_pulse(c1, 1)
    c2 = base('s'); c2.move((0, 0, CW - 1, y0 + 24), 1, -1, keep_under=False); c2.outline(); side_arm_off(c2); arm(c2, (sh[0] + 1, sh[1] - 1), (x0 + 20, y0 + 3), elbow=(x0 + 19, y0 + 13)); rot_pulse(c2, 2)
    c3 = base('s'); side_arm_off(c3); arm(c3, sh, (x0 + 19, y0 + 7), elbow=(x0 + 18, y0 + 14)); rot_pulse(c3, 1)
    F('punch_s', [c1, c2, c3])


# ---------------------------------------------------------------- (4 Dec) THE RUINED MAN after the monster: no hat (his grey hair wild), cuts and bruises,
# his coat torn at the hem and half burned, the rot scars fading to dull mauve. Hand-pixelled on his own plain reveal frame.
RVI = Image.open('assets/pirate/reveal.png').convert('RGBA'); RVJ = json.load(open('assets/pirate/reveal.json'))['rects']
HAIR = [
    '.......................',
    '.......................',
    '.......................',
    '.......................',
    '.........aa.....a......',
    '.......aaflaaa.afa.....',
    '.....aafflffffaaffa....',
    '...aaflffffflfffffaa...',
    '....affffbffffbfffla...',
]
SCAR = hx('#6e5470'); SCAR2 = hx('#93738c'); CUT = hx('#c03040'); CUTD = hx('#7a1e2a'); BRU = hx('#8c6a86'); CHAR = hx('#2a1c1a'); CHAR2 = hx('#3c2a24'); EMB = hx('#e0782a')
COAT = {P[k][:3] for k in 'qrsuvR'} | {hx(h)[:3] for h in ('#152d40', '#163144', '#183245', '#214858', '#234c59', '#254b58')}


def ruin_front():
    plain, rot = crop(RVI, RVJ['blight/plain']), crop(RVI, RVJ['blight/rot']); c = Cell(); c.paste(plain, FX0, FY0); x0, y0 = FX0, FY0
    for y in range(0, 9):   # the hat gone: his hair, wild
        for x in range(23): c.p.pop((x0 + x, y0 + y), None)
    for y, row in enumerate(HAIR):
        for x, ch in enumerate(row):
            if ch != '.': c.put(x0 + x, y0 + y, P[ch])
    rp = rot.load(); pp = plain.load()
    for y in range(36):   # the rot's scars, fading (where the rot was and is not now)
        for x in range(23):
            a, b = rp[x, y], pp[x, y]
            if a[3] > 127 and b[3] > 127 and a[:3] != b[:3] and 10 <= y <= 17 and 12 <= x <= 17 and a[:3] not in (P['a'][:3],) and (x + 2 * y) % 3 == 0:
                c.put(x0 + x, y0 + y, SCAR if (x + y) % 2 else SCAR2)   # (a few faded marks, not a mask)
    for (x, y, col) in ((6, 9, CUT), (7, 10, CUT), (8, 10, CUTD), (15, 13, CUT), (16, 14, CUTD), (13, 11, BRU), (14, 11, BRU), (5, 12, BRU)):   # cuts and bruises
        if c.get(x0 + x, y0 + y) is not None: c.put(x0 + x, y0 + y, col)
    # the coat: half burned (his left, our right), torn along the hem, a hole or two
    for (x, y), col in list(c.p.items()):
        lx_, ly = x - x0, y - y0
        if col[:3] in COAT and ly >= 21:
            n = ((lx_ // 2) * 7 + (ly // 2) * 5) % 9   # (burned in clumps, not a dither)
            if lx_ >= 13 and n < 3: c.p[(x, y)] = CHAR if (lx_ + ly) % 3 else CHAR2
            elif lx_ < 12 and n == 0 and ly in (24, 25): c.p[(x, y)] = CHAR
    for (lx_, ly) in ((15, 25), (18, 23)): c.put(x0 + lx_, y0 + ly, EMB)
    for lx_ in range(2, 21):   # the hem, ragged
        if lx_ % 3 == 0:
            for ly in (31, 30):
                if c.get(x0 + lx_, y0 + ly) not in (None,) and ly == 31: c.p.pop((x0 + lx_, y0 + ly), None)
    c.outline()
    return c


def ruin_back():
    c = Cell(); c.paste(BACK, KX0, KY0); x0, y0 = KX0, KY0
    for y in range(0, 9):
        for x in range(24): c.p.pop((x0 + x, y0 + y), None)
    for y, row in enumerate(HAIR):
        for x, ch in enumerate(row):
            if ch != '.': c.put(x0 + x + 1, y0 + y, P[ch])
    for (x, y) in list(c.p):   # narrower shoulders: the hood's wide flare trimmed (lying, it read as wings)
        if 12 <= y - y0 <= 21 and not (3 <= x - x0 <= 20): c.p.pop((x, y), None)
    for (x, y), col in list(c.p.items()):
        lx_, ly = x - x0, y - y0
        if col[3] and ly >= 14 and col[:3] != P['a'][:3]:
            n = ((lx_ // 2) * 5 + (ly // 2) * 7) % 9
            if lx_ >= 12 and n < 3: c.p[(x, y)] = CHAR if (lx_ + ly) % 3 else CHAR2
    c.put(x0 + 16, y0 + 22, EMB); c.outline()
    return c


def mk_ruin():
    x0, y0 = FX0, FY0
    st = ruin_front()
    def kneel(c0):
        c = Cell(); R = c0.region(0, 0, CW - 1, y0 + 26)
        for (x, y), col in R.items(): c.put(x, y + 5, col)
        for (x, y), col in c0.region(0, y0 + 27, CW - 1, y0 + 31).items():
            if (x, y + 5) not in c.p or y > y0 + 28: c.put(x - (1 if x < AX else -1) * (1 if y > y0 + 28 else 0), y + 4, col)
        c.outline(); return c
    k1 = kneel(st); k2 = Cell(k1); k2.move((0, 0, CW - 1, y0 + 24), 0, 1, keep_under=False); k2.outline()     # breathing: the shoulders sag a pixel
    cough = Cell(k1); cough.move((0, 0, CW - 1, y0 + 21), 0, 2, keep_under=False); cough.outline()            # a cough: his head drops
    for (x, y) in ((7, 16), (8, 16), (14, 16), (15, 16)): cough.put(x0 + x, y0 + y, P['a'])                    # (eyes screwed shut)
    slump = Cell(k1); slump.move((0, 0, CW - 1, y0 + 25), 0, 4, keep_under=False); slump.outline()            # slumping forward
    # FACE DOWN (4 Dec, redrawn): his own SIDE frame, ruined (the cap gone, grey hair, the coat burned), laid down a quarter turn so his face is to the ground
    sd = Cell(); sd.paste(SIDE, SX0, SY0); x0s, y0s = SX0, SY0
    for (x, y), col in list(sd.p.items()):
        lx_, ly = x - x0s, y - y0s
        if ly <= 9 and col[:3] in (P['b'][:3], P['c'][:3]): sd.p[(x, y)] = P['l'] if (lx_ + ly) % 4 == 0 else P['f'] if (lx_ * 3 + ly) % 5 else P['b']   # his hair where the cap was
        elif ly == 9 and col[:3] == P['a'][:3] and 6 < lx_ < 19: sd.p[(x, y)] = P['f']   # (no brim)
        elif ly >= 15 and col[:3] in COAT:
            n = ((lx_ // 2) * 5 + (ly // 2) * 7) % 9
            if n < 3: sd.p[(x, y)] = CHAR if (lx_ + ly) % 3 else CHAR2
    ROTC = {P[k][:3] for k in 'hijopnm'}
    for (x, y), col in list(sd.p.items()):   # the rot burned out of him: skin again, a few faded scars
        if col[:3] in ROTC: sd.p[(x, y)] = SCAR if (x + y) % 3 == 0 else P['e'] if (x * 2 + y) % 5 else P['d']
    for (x, y) in list(sd.p):   # the brim's lip past his brow: gone
        if y - y0s in (8, 9) and x - x0s >= 19: sd.p.pop((x, y), None)
    for (lx_, ly, col) in ((14, 11, CUT), (15, 12, CUTD), (13, 16, BRU)): sd.put(x0s + lx_, y0s + ly, col)
    sd.put(x0s + 6, y0s + 22, EMB); sd.outline()
    im = sd.img().crop((SX0, SY0 + 3, SX0 + 22, SY0 + 35)).rotate(-90, expand=True, resample=Image.NEAREST)
    d1 = Cell(); d1.paste(im, AX - im.width // 2, AY - im.height + 1); d2 = Cell(d1)
    d2.move((AX - 10, AY - im.height, AX + 8, AY - im.height + 6), 0, -1, keep_under=True)   # (a shallow breath: his back rises a pixel)
    F('ruin_stand', [st]); F('ruin_kneel', [k1, k2]); F('ruin_cough', [cough]); F('ruin_slump', [slump]); F('ruin_down', [d1, d2])
    # THE CHANGE BACK: jewel.js's own reveal frames, reversed (the monster form, the pulse, the rot, the ink...), then the ruined man
    seq = []
    for k in ('blight/monster', 'blight/pulse', 'blight/rot', 'blight/eyedark', 'blight/ink3', 'blight/ink2', 'blight/ink1', 'blight/crack'):
        im = crop(RVI, RVJ[k]); c = Cell(); c.paste(im, AX - im.width // 2, AY - im.height + 1); seq.append(c)
    seq.append(st); F('morph_f', seq)


def build_blight():
    mk_idle(); mk_walk(); mk_sweep(); mk_throw(); mk_pistol(); mk_parry_hurt(); mk_kneel_drink(); mk_punch(); mk_ruin()


def sheet_of(frames):
    names = list(frames); n = sum(len(v) for v in frames.values()); cols = 16
    rows = (n + cols - 1) // cols
    sh = Image.new('RGBA', (cols * CW, rows * CH), (0, 0, 0, 0)); J = {}; i = 0
    for k in names:
        J[k] = []
        for c in frames[k]:
            x, y = (i % cols) * CW, (i // cols) * CH; sh.alpha_composite(c.img(), (x, y)); J[k].append(i); i += 1
    return sh, J


def check_strips(frames, path, bg=(58, 66, 88, 255), z=4):
    rows = list(frames.items()); W = max(len(v) for _, v in rows) * CW; H = len(rows) * CH
    im = Image.new('RGBA', (W, H), bg)
    for r, (k, v) in enumerate(rows):
        for i, c in enumerate(v): im.alpha_composite(c.img(), (i * CW, r * CH))
    im.resize((W * z, H * z), Image.NEAREST).save(path)


def zoom(names, path, z=8):
    check_strips({k: FR[k] for k in names}, path, z=z)


if __name__ == '__main__':
    build_blight()
    if sys.argv[1:2] == ['z']:
        zoom(sys.argv[2].split(','), ART + '_z.png'); sys.exit(0)
    sh, J = sheet_of(FR)
    sh.save(OUT + 'anim.png', optimize=True)
    json.dump({'cell': [CW, CH], 'anchor': [AX, AY], 'cols': 16, 'frames': J}, open(OUT + 'anim.json', 'w'), separators=(',', ':'))
    check_strips(FR, ART + '_check-anim-3x.png', z=3)
    print('anim', sh.size, {k: len(v) for k, v in FR.items()})
