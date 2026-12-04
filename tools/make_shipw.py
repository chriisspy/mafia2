"""THE BLACK TIDE (2 Dec 2026, World Update 3, batch 6): Captain Blight's flagship, the player's own ship once he is beaten (pq 14). shipw.js draws her.

His pick (2 Dec): concept A, "sleek and menacing" (../mafia2-art/shipw/concepts/a.png, raw/a-raw.png). Not carved from the AI sheet (a trial carve made a solid
block of her sails: concepts/raw/_carve-test-a.png): MODELLED HERE IN VOXELS like The Reckoning (tools/make_pirate.py ship_model), with concept A as the reference
for her shape, colours and details: a long low black hull with cool blue-grey highlights, a blue-grey weathered deck, a deep purple band and tarnished gold lines,
five gun ports a side with purple lids, a tall stern castle with lit gallery windows, two bottle-green lanterns on posts at the stern, a carved bone-white SKULL
under a long bowsprit, three masts of torn black sails with a purple sheen, a tattered black flag, purple rot growths along her waterline (some glow).

  assets/shipw/ship.png    THE PACKED STRIP: every slice of every row cropped to its own box and packed into one picture (most of a 304 x 304 slice is
                           empty: a plain strip like The Reckoning's would decode to ~170 MB on a phone). shipw.json says where each one is.
  assets/shipw/shipw.json  sizes, the boxes (pack.r[row][z] = [x, y, w, h, ox, oy] or 0), her deck (walk), glow points, gun spots

ROWS (the same contract as VES.blight, so sea.js draws her the same way): 0 hull (all of her but the rig and the wheel) | 1 her bulwarks (over the feet of
whoever steers) | 2 the MIZZEN rig | 3 THE WHEEL | 4 the MAIN rig | 5 the FORE rig (with the jib). Rows 2, 4, 5 are her rig in three, split by where along her
each voxel is (half way between masts), so sea.js sorts someone on her deck between her masts (shipw.js gives them as V.parts).
The NOSE points DOWN (+y) in every slice. x = across (+ = starboard), y = along, z = up from the waterline (nothing under it).

Run from the mafia2 folder:  python -I tools/make_shipw.py [check]
  check: ../mafia2-art/shipw/_check-tide-16.png (16 headings, game size; beside The Reckoning and a cast member) and _check-tide-16-3x.png
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
OUT, ART = 'assets/shipw/', '../mafia2-art/shipw/'
ARGS = sys.argv[1:]
os.makedirs(OUT, exist_ok=True)

S, SQUASH, NZ = 304, 0.55, 168
C = S // 2
NAVY = (1, 3, 46, 255)                                   # the game's one outline (index.html stackFrame)
R = np.random.default_rng(7)

# ------------------------------------------------------------------ her shape (all in voxels; along = y - C)
Y0, Y1 = C - 128, C + 124                                # transom, stem (at deck height)
QD_Y, FC_Y = Y0 + 62, Y1 - 50                            # the stern castle runs aft of QD_Y; the forecastle forward of FC_Y
MD_Z, QD_Z, FC_Z, RAIL = 22, 40, 31, 5                   # main deck, castle deck, forecastle deck, bulwark height over each
HW_MAX, HW_STERN = 49, 38
WHEEL_Y, STAND_Y, WHEEL_Z = Y0 + 44, Y0 + 32, QD_Z + 14  # the wheel (its aft face), where the one steering stands, its hub
MASTS = [(QD_Y - 8, 118), (C + 2, 152), (FC_Y - 4, 136)] # (along, top): mizzen, main, fore
STAIRS = (14, 21)
PORTS = [Y0 + 76, Y0 + 104, Y0 + 132, Y0 + 160, Y0 + 188] # gun ports, both sides
PORT_Z = 15
LAN = [(-1, Y0 + 6), (1, Y0 + 6)]                        # the two green lanterns (side, along)
BOWSPRIT = ((C, Y1 - 6, FC_Z + 2), (C, Y1 + 22, FC_Z + 13))


def hw(y):                                               # half her width along her: a narrow flat transom, long full middle, a long sharp bow
    if y < Y0 or y > Y1: return -1
    t = (y - Y0) / (Y1 - Y0)
    if t < .22: return int(round(HW_STERN + (HW_MAX - HW_STERN) * (t / .22) ** .55))
    if t < .6: return HW_MAX
    return int(round(HW_MAX * (1 - ((t - .6) / .4) ** 1.75)))


def deck_z(y): return QD_Z if y <= QD_Y else FC_Z if y >= FC_Y else MD_Z
def inset(z): return 6 if z < 3 else 4 if z < 7 else 2 if z < 12 else 1 if z < 17 else 0   # tumblehome under the waterline band
def rake(z): return max(0, 16 - z)                       # the stem raked back toward the waterline
def counter(z): return int(max(0, 9 - z) * .8)           # the stern's counter, cut back toward the waterline


def hx(*hs): return [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in hs]
# the palette, read off concept A (dark, mid, light)
HULLC = hx('#0d0d16', '#1d2127', '#303a44')
SEAM, HULL_LO, HULL_MID, HULL_HI, STREAK = hx('#090812', '#11121a', '#1a1d25', '#20252e', '#2c3644')
DECK, DSEAM, DDARK, DLIGHT = hx('#3e566e', '#2a3a4c', '#344a5e', '#4b6680')
PURP = hx('#281432', '#441c46', '#5d267a')
GOLD = hx('#4a3c26', '#846f45', '#c1b371')
MASTC = hx('#120e18', '#241a2e', '#3e2c4c')
ROPE = hx('#221c2a', '#3d3348', '#5a4c66')
BONE = hx('#7a7562', '#c1ba90', '#e8e6d2')
MET = hx('#1c1a2e', '#3a3a52', '#6a6a86')
GREEN = hx('#1d4a33', '#30a060', '#9fffc8')
ROT = hx('#3b1450', '#7b3795', '#b45ad0')
ROTGLOW = hx('#e08aff')[0]
WIN = hx('#6a2e22', '#c0683a', '#ffb070')
DARK = hx('#05030d')[0]
SAIL_EDGE, SAIL_BASE, SAIL_MID, SAIL_SHEEN, SAIL_HI = hx('#0b0a12', '#16131f', '#221b2e', '#3e244b', '#5a3a78')
FLAGC = hx('#0b0a12', '#16131f', '#2a1d38')


class Vol:
    """a voxel model: m[z, y, x] = a material (0 = air). A material is a ramp (shaded the game's way: lit top, dark lower third, mid) or one fixed colour."""
    mats = [None]; idx = {}

    def __init__(self): self.m = np.zeros((NZ, S, S), np.int16)

    @classmethod
    def mat(cls, col):
        k = tuple(col) if isinstance(col, tuple) else tuple(map(tuple, col))
        if k not in cls.idx: cls.idx[k] = len(cls.mats); cls.mats.append(col)
        return cls.idx[k]

    def put(self, x, y, z, col):
        x, y, z = int(round(x)), int(round(y)), int(round(z))
        if 0 <= x < S and 0 <= y < S and 0 <= z < NZ: self.m[z, y, x] = self.mat(col)

    def box(self, x0, x1, y0, y1, z0, z1, col, rnd=False):
        k = self.mat(col); self.m[max(0, z0):z1 + 1, max(0, y0):y1 + 1, max(0, x0):x1 + 1] = k
        if rnd and x1 - x0 > 1 and y1 - y0 > 1:
            for x, y in ((x0, y0), (x0, y1), (x1, y0), (x1, y1)): self.m[max(0, z0):z1 + 1, y, x] = 0

    def ball(self, cx, cy, cz, rx, ry, rz, col):
        k = self.mat(col); zz, yy, xx = np.ogrid[:NZ, :S, :S]
        z0, z1, y0, y1, x0, x1 = [int(v) for v in (cz - rz - 1, cz + rz + 2, cy - ry - 1, cy + ry + 2, cx - rx - 1, cx + rx + 2)]
        z0, y0, x0 = max(0, z0), max(0, y0), max(0, x0); z1, y1, x1 = min(NZ, z1), min(S, y1), min(S, x1)
        sub = ((xx[:, :, x0:x1] - cx) / rx) ** 2 + ((yy[:, y0:y1, :] - cy) / ry) ** 2 + ((zz[z0:z1] - cz) / rz) ** 2 <= 1
        v = self.m[z0:z1, y0:y1, x0:x1]; v[sub] = k

    def line(self, a, b, col, thick=1):
        n = int(max(abs(b[i] - a[i]) for i in range(3))) + 1
        for k in range(n + 1):
            t = k / n; x, y, z = (a[i] + (b[i] - a[i]) * t for i in range(3))
            for dx in range(thick):
                for dz in range(thick if thick > 2 else 1): self.put(x + dx - (thick // 2 if thick > 2 else 0), y, z + dz - (thick // 2 if thick > 2 else 0), col)

    def front(self, x, z, col, depth=2):               # paint the front-most (largest y) voxels of column (x, z): the skull's eyes go on its face
        col_ = self.m[z, :, x]; ys = np.nonzero(col_)[0]
        if len(ys): y = ys.max(); self.m[z, max(0, y - depth + 1):y + 1, x] = np.where(self.m[z, max(0, y - depth + 1):y + 1, x] > 0, self.mat(col), 0)

    def shade(self):
        """-> (NZ, S, S, 4) uint8. Ramps: the top voxel of a column (air over it) light; the lower third of that material's own height dark; else mid."""
        out = np.zeros((NZ, S, S, 4), np.uint8); m = self.m
        air_over = np.ones_like(m, bool); air_over[:-1] = m[1:] == 0
        zi = np.arange(NZ)[:, None, None]
        for k in np.unique(m):
            if k == 0: continue
            col = Vol.mats[k]; sel = m == k
            if isinstance(col, list):
                zs = np.nonzero(sel.any((1, 2)))[0]; lo, hi = zs.min(), zs.max()
                low = (zi - lo) / max(1, hi - lo) < .34 if hi > lo else np.zeros_like(zi, bool)
                for cond, c in ((sel & ~air_over & np.broadcast_to(~low, m.shape), col[1]), (sel & ~air_over & np.broadcast_to(low, m.shape), col[0]), (sel & air_over, col[2])):
                    out[cond] = c + (255,)
            else: out[sel] = tuple(col) + (255,)
        return out


def noise(*k):                                           # a steady random number in 0..1 for a place (the same every run)
    h = 2166136261
    for v in k: h = ((h ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
    return (h % 10007) / 10007


# ------------------------------------------------------------------ THE HULL (and which of its voxels are her bulwarks: row 1)
def hull():
    V = Vol(); rim = np.zeros((NZ, S, S), bool)
    for y in range(Y0, Y1 + 1):
        w = hw(y); dz = deck_z(y); top = dz + RAIL
        for z in range(0, top + 1):
            if y > Y1 - rake(z) or y < Y0 + counter(z): continue
            wz = w - inset(z)
            if wz < 1: continue
            for x in range(C - wz, C + wz + 1):
                ax = abs(x - C)
                yb = y + 1 > Y1 - rake(z) or hw(y + 1) - inset(z) < ax; ya = y - 1 < Y0 + counter(z) or hw(y - 1) - inset(z) < ax
                side = ax >= wz - 1 or yb or ya
                if not (side or z <= dz): continue
                if side:
                    if z == top: col = GOLD if dz != MD_Z else PURP
                    elif z > dz: col = HULL_MID if z < top - 1 else HULL_HI
                    elif z == dz - 1: col = GOLD[1]                              # the gold line along the deck edge
                    elif 8 <= z <= 9: col = PURP[1] if z == 8 else PURP[2]        # the deep purple band
                    elif z == 10: col = GOLD[0]                                  # a thin tarnished line over it
                    elif z % 4 == 3: col = SEAM                                  # plank seams
                    else:
                        col = HULL_LO if z < 8 else HULL_MID if z < 18 else HULL_HI
                        if noise(x, y, z) < .07: col = STREAK                    # worn paint streaks (concept A's blue-grey highlights)
                    V.put(x, y, z, col)
                    if z > dz: rim[z, y, x] = True
                elif z == dz:
                    col = DSEAM if (y - Y0) % 5 == 0 else DECK
                    r_ = noise((x - C + 60) // 3, (y + 3 * ((x - C + 60) // 3)) // 11, 1)   # whole boards a shade darker or lighter, not single pixels
                    if col == DECK and r_ < .18: col = DDARK
                    elif col == DECK and r_ > .9: col = DLIGHT
                    if col == DECK and (x - C + (y // 40) * 7) % 13 == 0 and (y - Y0) % 5: col = DSEAM   # board ends
                    V.put(x, y, z, col)
                else: V.put(x, y, z, HULL_LO)
    # the castle's front wall and the forecastle's back wall, with a cabin door under the castle
    for x in range(C - hw(QD_Y) + 1, C + hw(QD_Y)):
        for z in range(MD_Z, QD_Z + 1): V.put(x, QD_Y, z, HULL_MID if z < QD_Z else GOLD[1])
    for x in range(C - hw(FC_Y) + 1, C + hw(FC_Y)):
        for z in range(MD_Z, FC_Z + 1): V.put(x, FC_Y, z, HULL_MID if z < FC_Z else GOLD[1])
    V.box(C - 4, C + 4, QD_Y, QD_Y, MD_Z + 1, MD_Z + 10, DARK); V.box(C - 5, C + 5, QD_Y, QD_Y, MD_Z + 11, MD_Z + 11, GOLD[1]); V.put(C + 2, QD_Y, MD_Z + 5, GOLD[2])
    rise = QD_Z - MD_Z                                   # the stairs up to the castle, both sides
    for sx in (-1, 1):
        for k in range(rise):
            for x in range(C + sx * STAIRS[0], C + sx * (STAIRS[1] + 1), sx):
                V.put(x, QD_Y + rise - 1 - k, MD_Z + 1 + k, MASTC[2])
                for z in range(MD_Z + 1, MD_Z + 1 + k): V.put(x, QD_Y + rise - 1 - k, z, HULL_MID if abs(x - C) in STAIRS else HULL_LO)
    # GUN PORTS with purple lids and cannons, both sides
    for gy in PORTS:
        for sx in (-1, 1):
            w = hw(gy)
            for y in range(gy - 3, gy + 4):
                for z in range(PORT_Z - 2, PORT_Z + 3): V.put(C + sx * w, y, z, DARK); V.put(C + sx * (w - 1), y, z, DARK)
                for z in (PORT_Z + 3, PORT_Z + 4): V.put(C + sx * w, y, z, PURP[1] if z == PORT_Z + 3 else PURP[2]); V.put(C + sx * (w + 1), y, z, PURP[0])
            for d in range(0, 4):
                for y in range(gy - 1, gy + 2):
                    for z in ((PORT_Z - 1, PORT_Z, PORT_Z + 1) if d < 3 else (PORT_Z,)): V.put(C + sx * (w + d), y, z, MET)
    # deck things: a purple grating, the capstan, a skylight on the castle, two barrels, a coil of rope
    for (h0, h1) in ((C + 26, C + 40), (C - 34, C - 24)):
        V.box(C - 8, C + 8, h0, h1, MD_Z + 1, MD_Z + 1, PURP[0])
        for x in range(C - 7, C + 8, 2):
            for y in range(h0 + 1, h1, 2): V.put(x, y, MD_Z + 1, PURP[1])
    V.ball(C, C - 46, MD_Z + 4, 4.2, 4.2, 3.5, MASTC); V.box(C - 1, C + 1, C - 47, C - 45, MD_Z + 1, MD_Z + 8, GOLD)
    V.box(C - 7, C + 7, QD_Y - 22, QD_Y - 12, QD_Z + 1, QD_Z + 4, MASTC); V.box(C - 5, C + 5, QD_Y - 20, QD_Y - 14, QD_Z + 4, QD_Z + 4, GREEN)
    for bx, by in ((-30, FC_Y - 14), (-30, FC_Y - 8), (31, FC_Y - 11)):
        V.box(C + bx - 3, C + bx + 3, by - 3, by + 3, MD_Z + 1, MD_Z + 8, MASTC, rnd=True); V.box(C + bx - 3, C + bx + 3, by - 3, by + 3, MD_Z + 4, MD_Z + 4, MET, rnd=True)
    V.box(C + 26, C + 32, C + 64, C + 70, MD_Z + 1, MD_Z + 2, ROPE, rnd=True)
    # THE STERN: gallery windows across the transom, lit, gold lines; windows on the castle's sides
    for y in range(Y0, Y0 + 2):
        for x in range(C - hw(y) + 3, C + hw(y) - 2):
            V.put(x, y, MD_Z + 2, GOLD[1]); V.put(x, y, MD_Z + 13, GOLD[1])
            if (x - C + 40) % 11 in range(2, 8) and abs(x - C) < 30:
                for z in range(MD_Z + 4, MD_Z + 12): V.put(x, y, z, WIN[1] if z > MD_Z + 6 else WIN[0])
                V.put(x, y, MD_Z + 11, WIN[2])
    for sx in (-1, 1):
        for wy in (Y0 + 14, Y0 + 32):
            for y in range(wy, wy + 7):
                for z in range(MD_Z + 6, MD_Z + 13): V.put(C + sx * hw(y), y, z, WIN[1] if z < MD_Z + 12 else GOLD[1])
    # TWO GREEN LANTERNS on tall posts at the stern corners
    glows = {'lantern': [], 'rot': []}
    for sx, ly in LAN:
        lx_ = C + sx * (hw(ly) - 4); V.box(lx_ - 1, lx_, ly, ly + 1, QD_Z + RAIL, QD_Z + 16, MASTC)
        V.box(lx_ - 2, lx_ + 1, ly - 1, ly + 2, QD_Z + 17, QD_Z + 21, GREEN); V.box(lx_ - 2, lx_ + 1, ly - 1, ly + 2, QD_Z + 22, QD_Z + 22, MASTC)
        glows['lantern'].append([lx_ - C, ly - C, QD_Z + 19])
    V.box(C - 2, C + 2, Y0 - 4, Y0 - 1, 1, MD_Z + 2, MASTC)    # the rudder
    V.box(C - 1, C + 1, WHEEL_Y + 1, WHEEL_Y + 3, QD_Z + 1, QD_Z + 8, MASTC)   # the wheel's pedestal (the wheel is row 3)
    for my, _ in MASTS: V.box(C - 3, C + 3, my - 3, my + 3, deck_z(my) + 1, deck_z(my) + 3, MASTC)
    # THE BOWSPRIT and THE SKULL under it
    V.line(BOWSPRIT[0], BOWSPRIT[1], MASTC, 3)
    sy, sz = Y1 + 1, FC_Z - 7
    V.ball(C, sy, sz, 8, 6.5, 8, BONE); V.box(C - 5, C + 5, sy - 5, sy + 3, sz - 11, sz - 6, BONE)   # the cranium and the jaw
    for x in range(C - 5, C + 6): V.front(x, sz - 7, DARK if (x - C) % 2 else BONE[2], 1)                 # the teeth
    for ex in (-4, -3, -2, 2, 3, 4):
        for ez in (0, 1, 2, 3): V.front(C + ex, sz + ez, DARK)                                             # the eye sockets
    for ez in (-2, -3, -4): V.front(C, sz + ez, DARK)
    # PURPLE ROT growing at her waterline (bow and stern quarters, both sides) and veins up her sides; some of it glows
    for (ya, yb, n) in ((Y1 - 78, Y1 - 24, 4), (Y0 + 4, Y0 + 46, 3), (C - 10, C + 30, 1)):
        for sx in (-1, 1):
            for i in range(n):
                cy_ = int(ya + (yb - ya) * (i + .5) / n + R.integers(-5, 6)); w = hw(cy_)
                if w < 6: continue
                for j in range(R.integers(3, 6)):
                    by_ = cy_ + R.integers(-7, 8); bz = R.integers(1, 8); br = R.uniform(1.6, 3.4); bw = hw(int(by_)) - inset(int(bz))
                    if bw < 4: continue
                    bx_ = C + sx * (bw + br * .45)
                    V.ball(bx_, by_, bz, br, br, br * .9, ROT)
                    if R.random() < .45:
                        gz = int(bz + br * .9); V.put(bx_, by_, gz, ROTGLOW); glows['rot'].append([int(round(bx_ - C)), int(by_ - C), gz])
                for k in range(R.integers(1, 3)):                     # a vein creeping up the side from it
                    vy, vz = cy_ + R.integers(-6, 7), 9
                    while vz < 20:
                        w2 = hw(vy) - inset(vz)
                        if w2 < 2: break
                        V.put(C + sx * w2, vy, vz, PURP[2] if vz % 3 else ROT[1]); vz += 1; vy += R.integers(-1, 2)
    return V, rim, glows


# ------------------------------------------------------------------ THE RIG (rows 2, 4, 5 come out of it by where along her each voxel is)
BRACE = math.radians(24)


def bput(V, u, b, my, z, col):                           # a point of a sail: u across her, b forward of the mast, turned by BRACE round the mast
    c, s_ = math.cos(BRACE), math.sin(BRACE); V.put(C + round(u * c - b * s_), round(my + u * s_ + b * c), z, col)


SAILS = {0: [(58, 84, 30, 27), (90, 112, 24, 20)],
         1: [(52, 84, 42, 38), (90, 120, 32, 27), (126, 144, 23, 19)],
         2: [(50, 80, 38, 34), (86, 112, 29, 24), (118, 130, 20, 17)]}


def rig():
    V = Vol()
    for i, (my, top) in enumerate(MASTS):
        dz = deck_z(my); V.box(C - 2, C + 2, my - 2, my + 2, dz + 3, top, MASTC); V.box(C - 2, C + 2, my - 2, my + 2, top + 1, top + 1, GOLD)
        for si, (z0, z1, hw0, hw1) in enumerate(SAILS[i]):
            holes = [(R.uniform(-hw0 * .7, hw0 * .7), R.uniform(z0 + 5, z1 - 4), R.uniform(1.5, 3.2)) for _ in range(R.integers(1, 3))]
            for u2 in range(-2 * hw0, 2 * hw0 + 1):
                u = u2 / 2; rag = int(noise(i, si, round(u)) * (7 if si == 0 else 4)) if abs(u) > 2 else 0   # the torn foot of the sail
                for z in range(z0 + rag, z1 + 1):
                    k = (z - z0) / (z1 - z0); h = hw0 + (hw1 - hw0) * k
                    if abs(u) > h: continue
                    if any((u - hx_) ** 2 + ((z - hz) * 1.3) ** 2 < hr * hr for hx_, hz, hr in holes): continue   # torn holes
                    belly = 0 if z == z1 else 1 if k < .15 or k > .85 else 2 if k < .3 or k > .7 else 3
                    bl = belly if abs(u) < h - 3 else max(0, belly - 2)
                    edge = abs(u) > h - 1.5 or z == z0 + rag
                    col = SAIL_EDGE if edge else SAIL_BASE
                    if not edge and abs(u) < h * .72 and .28 < k < .78:            # THE PURPLE SHEEN where the sail bellies out
                        q = noise(i, si, round(u / 3), z // 3)
                        col = SAIL_SHEEN if .38 < k < .62 and q < .7 else SAIL_MID
                        if .46 < k < .56 and q < .25: col = SAIL_HI
                    for t in (0, .5, 1, 1.5): bput(V, u, 2 + bl + t, my, z, col)
            for u2 in range(-2 * (hw0 + 2), 2 * (hw0 + 2) + 1): bput(V, u2 / 2, 1, my, z1 + 1, MASTC)   # the yard over the sail
        for sx in (-1, 1):                                    # THE SHROUDS: high on the mast, aft, down to her rails, both sides
            ry = my - 20
            V.line((C + sx * 2, my - 1, top - 14), (C + sx * (hw(ry) - 1), ry, deck_z(ry) + RAIL), ROPE)
            V.line((C + sx * 2, my + 1, top - 30), (C + sx * (hw(ry + 6) - 1), ry + 6, deck_z(ry + 6) + RAIL), ROPE)
    mz, mm, mf = MASTS
    V.ball(C, mm[0], 122, 6, 6, 1.2, MASTC); V.box(C - 6, C + 6, mm[0] - 6, mm[0] + 6, 123, 124, MASTC, rnd=True)   # the crow's nest
    V.line((C, mm[0], mm[1] - 2), (C, mf[0], mf[1] - 2), ROPE)                                                     # the stays
    V.line((C, mf[0], mf[1] - 2), (C, BOWSPRIT[1][1], BOWSPRIT[1][2]), ROPE)
    V.line((C, mm[0], mm[1] - 2), (C, mz[0], mz[1] - 2), ROPE)
    V.line((C, mz[0], mz[1] - 2), (C, Y0 + 4, QD_Z + RAIL), ROPE)
    # THE JIB: a black triangle from the bowsprit up the forestay, torn at its edge (2 voxels thick so it never blinks)
    ta, hd = (BOWSPRIT[1][1] - 3, BOWSPRIT[1][2] + 1), (mf[0] + 6, 112)
    for y in range(hd[0], ta[0] + 1):
        f = (y - hd[0]) / (ta[0] - hd[0]); ztop = hd[1] + (ta[1] - hd[1]) * f; zbot = FC_Z + 16 + (ta[1] - FC_Z - 16) * f ** 2 + int(noise(9, y) * 4)
        for z in range(int(zbot), int(ztop) + 1):
            col = SAIL_EDGE if z in (int(zbot), int(ztop)) else SAIL_SHEEN if .35 < (z - zbot) / max(1, ztop - zbot) < .55 and f > .3 else SAIL_BASE
            V.put(C, y, z, col); V.put(C + 1, y, z, col)
    # A TATTERED BLACK FLAG flying aft from the main truck
    for z in range(mm[1] - 6, mm[1] + 1):
        for y in range(mm[0] - 20, mm[0] - 2):
            d = mm[0] - 2 - y
            if d > 12 and noise(3, z, y) < (d - 12) / 9: continue
            if z in (mm[1] - 6, mm[1]) and d > 8: continue
            V.put(C, y, z, FLAGC[2] if z == mm[1] else FLAGC[0] if z == mm[1] - 6 else FLAGC[1]); V.put(C + 1, y, z, FLAGC[1])
    return V


def wheel():
    V = Vol(); R0, R1, RH, RS = 6, 8, 2.4, 10
    for z in range(WHEEL_Z - 11, WHEEL_Z + 12):
        for x in range(C - 11, C + 12):
            r = ((x - C) ** 2 + (z - WHEEL_Z) ** 2) ** .5
            if R0 <= r <= R1: V.put(x, WHEEL_Y, z, MASTC); V.put(x, WHEEL_Y - 1, z, MASTC)
            elif r < RH: V.put(x, WHEEL_Y, z, GOLD); V.put(x, WHEEL_Y - 1, z, GOLD); V.put(x, WHEEL_Y + 1, z, MASTC)
            elif (x == C or z == WHEEL_Z or abs(abs(x - C) - abs(z - WHEEL_Z)) < .5) and r < RS: V.put(x, WHEEL_Y, z, MASTC if r < R0 else GOLD)
    V.put(C, WHEEL_Y, QD_Z + 1, MASTC)
    return V


# ------------------------------------------------------------------ packing: every slice cropped to its box, packed in shelves
def pack(rows, width=2048):
    items = []
    for r, sl in enumerate(rows):
        for z in range(sl.shape[0]):
            a = sl[z, :, :, 3] > 0
            if not a.any(): continue
            ys, xs = np.nonzero(a); items.append((r, z, xs.min(), ys.min(), xs.max() - xs.min() + 1, ys.max() - ys.min() + 1))
    items.sort(key=lambda t: -t[5]); x = y = sh = 0; place = {}
    for r, z, ox, oy, w, h in items:
        if x + w > width: x = 0; y += sh; sh = 0
        place[(r, z)] = (x, y, w, h, ox, oy); x += w; sh = max(sh, h)
    H = y + sh; atlas = np.zeros((H, width, 4), np.uint8)
    for (r, z), (x, y, w, h, ox, oy) in place.items(): atlas[y:y + h, x:x + w] = rows[r][z, oy:oy + h, ox:ox + w]
    n = max(s.shape[0] for s in rows)
    return Image.fromarray(atlas, 'RGBA'), [[list(map(int, place[(r, z)])) if (r, z) in place else 0 for z in range(n)] for r in range(len(rows))]


def render(sl, deg, squash=SQUASH, S=S):
    """the game's loop (index.html stackFrame): each slice turned, squashed, lifted a pixel, bottom to top; then ONE navy outline"""
    n = sl.shape[0]; h = round(S * squash); W, H = S + 4, h + n + 4; out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for z in range(n):
        if not sl[z, :, :, 3].any(): continue
        big = Image.new('RGBA', (S + 2, S + 2), (0, 0, 0, 0)); big.paste(Image.fromarray(sl[z], 'RGBA'), (1, 1))
        r = big.rotate(-deg, Image.NEAREST).resize((S + 2, round((S + 2) * squash)), Image.NEAREST); out.alpha_composite(r, (1, H - 2 - h - z))
    a = np.asarray(out).copy(); al = a[..., 3] >= 60; nb = np.zeros_like(al)
    nb[1:] |= al[:-1]; nb[:-1] |= al[1:]; nb[:, 1:] |= al[:, :-1]; nb[:, :-1] |= al[:, 1:]
    a[nb & ~al] = NAVY; return Image.fromarray(a)


def main():
    import time; t0 = time.time()
    Vh, rimm, glows = hull(); hs = Vh.shade(); rs = rig().shade(); ws = wheel().shade()
    rimsl = hs.copy(); rimsl[~rimm] = 0                               # her bulwarks: the hull's own pixels, so they match exactly
    yy = np.arange(S)[None, :, None]; b1, b2 = (MASTS[0][0] + MASTS[1][0]) / 2, (MASTS[1][0] + MASTS[2][0]) / 2
    parts = [rs * ((yy < b1)[..., None]), rs * (((yy >= b1) & (yy < b2))[..., None]), rs * ((yy >= b2)[..., None])]
    n = max(int(np.nonzero(v[..., 3].any((1, 2)))[0].max()) + 1 for v in (hs, rs, ws))
    rows = [hs[:n], rimsl[:n], parts[0][:n], ws[:n], parts[1][:n], parts[2][:n]]
    atlas, boxes = pack(rows); atlas.save(OUT + 'ship.png', optimize=True)
    # rows 0, 1, 3 never reach higher than this (shipw.js crops their baked pictures' empty tops by it): their top slice and how far from her middle they reach
    low = np.maximum(np.maximum(hs[..., 3], rimsl[..., 3]), ws[..., 3])[:n] > 0
    zs, ys, xs = np.nonzero(low); rr = np.sqrt((xs + .5 - S / 2) ** 2 + (ys + .5 - S / 2) ** 2).max() + 1.5
    hwt = [hw(y) for y in range(Y0, Y1 + 1)]; i = len(hwt) - 1
    while i > 0 and hwt[i] < 7: i -= 1
    meta = {'s': S, 'n': n, 'squash': SQUASH, 'rows': len(rows), 'rig': 2, 'rigs': [2, 4, 5], 'helm': 3,
            'deck': MD_Z, 'qdeck': QD_Z, 'fdeck': FC_Z, 'rail': RAIL, 'wheel': STAND_Y - C, 'whl': WHEEL_Y + 1 - C,
            'bow': Y1 - C, 'stern': C - Y0, 'hw': HW_MAX, 'wl': Y0 - C + i,
            'low': {'z': int(zs.max()), 'r': round(float(rr), 2)},
            'pack': {'w': atlas.width, 'h': atlas.height, 'r': boxes},
            'glow': glows,
            'guns': [{'x': hw(gy) + 3, 'y': gy - C, 'z': PORT_Z} for gy in PORTS],                    # her gun muzzles (starboard; port side is -x)
            'walk': {'y0': Y0 - C, 'hwt': hwt, 'qd': QD_Y - C, 'fc': FC_Y - C, 'stairs': [STAIRS[0], STAIRS[1], QD_Y - C, QD_Y + QD_Z - MD_Z - C],
                     'masts': [my - C for my, _ in MASTS], 'mr': 2, 'wheel': [WHEEL_Y - C, WHEEL_Y + 3 - C], 'capstan': [0, -46, 5],
                     'barrels': [[-30, FC_Y - 14 - C], [-30, FC_Y - 8 - C], [31, FC_Y - 11 - C]], 'br': 4,
                     'hatch': [[8, 26, 40], [8, -34, -24]], 'skylight': [7, QD_Y - 22 - C, QD_Y - 12 - C]}}
    json.dump(meta, open(OUT + 'shipw.json', 'w'), separators=(',', ':'))
    print('ship', {k: v for k, v in meta.items() if k not in ('pack', 'walk', 'glow', 'guns')}, 'atlas', atlas.size, round(atlas.width * atlas.height * 4 / 1e6, 1), 'MB decoded',
          'png', round(os.path.getsize(OUT + 'ship.png') / 1e3), 'KB', 'glows', {k: len(v) for k, v in glows.items()}, round(time.time() - t0, 1), 's')
    if 'check' in ARGS: check(rows)


def check(rows):
    full = rows[0].copy()
    for r in (2, 4, 5, 3):
        a = rows[r][..., 3] > 0; full[a] = rows[r][a]
    fw, fh = S + 4, round(S * SQUASH) + full.shape[0] + 4
    sea = (30, 80, 150, 255); c = Image.new('RGBA', (4 * (fw + 4) + 4, 4 * (fh + 4) + 4 + 200), sea)
    for i in range(16):
        fr = render(full, i * 22.5); c.alpha_composite(fr, (4 + (i % 4) * (fw + 4), 4 + (i // 4) * (fh + 4)))
    y0 = 4 * (fh + 4) + 4; side = render(full, 90); c.alpha_composite(side, (4, y0 + 196 - side.height))
    if os.path.exists('assets/pirate/ship.png'):                       # The Reckoning, side on, for scale (rebuilt from her own strip)
        J = json.load(open('assets/pirate/pirate.json'))['ship']; im = np.asarray(Image.open('assets/pirate/ship.png').convert('RGBA'))
        Sr, nr, cols, b0, ln = J['s'], J['n'], J['cols'], J['b0'], J['len']; vol = np.zeros((nr, Sr, Sr, 4), np.uint8)
        for r in (0, 2, 3):
            for z in range(min(nr, ln[r])):
                sl = im[(b0[r] + z // cols) * Sr:(b0[r] + z // cols + 1) * Sr, (z % cols) * Sr:(z % cols + 1) * Sr]; m = sl[..., 3] > 0; vol[z][m] = sl[m]
        rk = render(vol, 90, S=Sr); c.alpha_composite(rk, (fw + 20, y0 + 196 - rk.height))
    if os.path.exists('assets/final/beanie/front.png'):
        ch = Image.open('assets/final/beanie/front.png').convert('RGBA')
        c.alpha_composite(ch, (4 + fw // 2 - 40, y0 + 196 - round(S * SQUASH / 2) - MD_Z - ch.height + 2))
        c.alpha_composite(ch, (2 * fw + 60, y0 + 196 - ch.height))
    os.makedirs(ART, exist_ok=True); c.save(ART + '_check-tide-16.png'); c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(ART + '_check-tide-16-3x.png')
    print('check ->', ART + '_check-tide-16.png')


if __name__ == '__main__':
    main()
