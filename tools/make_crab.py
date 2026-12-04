"""KING KARKOS OF THE BRINEKIN (1 Dec 2026, World Update 3, batch 2): the Crab King of Amethyst Cay, a SPRITE STACK (his rule: special things are 3D).
His words for the Brinekin: purple, moss on them, some stone, purple glowing eyes, barnacles, and GRAND. The King is cursed: dark rot grows on him
and comes off in three stages as the fight goes.

He is far too big for one strip of whole poses (a strip of every pose x every rot stage would be 100 MB in a phone's memory), so he is built in PARTS,
each its own slice strip, and crab.js stacks them together slice by slice when it bakes an angle (the same loop as index.html stackFrame: turn,
squash, lift a pixel a slice, one navy line round the lot):

  assets/crab/body.png    the carapace, head, crown and legs. 101 px slices. Rows: 0 idle, 1 idle (breath in), 2 walk, 3 walk, 4 stunned (down on his
                          belly, eyes dim), 5 the curse broken (calm eyes), 6 the same with the jewel gone from his crown, 7-9 the ROT on his
                          back: three groups, the outer one (9) falls first
  assets/crab/claw.png    ONE claw arm (the other is its mirror), 95 px slices, turning about its shoulder (the middle of the slice).
                          Rows: 0 held ready, 1 slammed into the ground, 2 swung out flat (the sweep), then rows 3-11 = the rot on each of those
                          (3 groups a pose)
  assets/crab/clawup.png  the same arm RAISED high over his head (a taller strip): row 0, then its rot 1-3
  assets/crab/jewel.png   the Seeing Stone, a little stack of its own (it turns on the ground)
  assets/crab/crab.json   sizes, where the shoulders are, where the eyes and the crown are (for the glow)
  assets/crab/arena.png, arena-walk.png, props.png   the cove and its crystal pillars (see arena(): Nano Banana 2.1, sources in ../mafia2-art/crab/src)

Run from the mafia2 folder:  python -I tools/make_crab.py [check.png]
x = across, y = along (the FACE points DOWN, +y), z = up.
"""
import json, math, os, sys
from PIL import Image

SQUASH = 0.55
NAVY = (1, 3, 46, 255)
OUT = 'assets/crab/'


def hexc(*hs):
    return [tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in hs]


SHELL = hexc('#35195a', '#5b3196', '#8656cc')        # his purple shell
SHELL2 = hexc('#22103e', '#3d2270', '#5b3a9a')       # underside, legs
PLATE = hexc('#2c1650', '#4c2a86', '#7448ba')        # the darker bands across his back
STONE = hexc('#34324a', '#62607e', '#a09eba')        # stone: his brow, the rim of his shell, his crown, his knuckles
STONE2 = hexc('#26243a', '#4a4862', '#7c7a98')
MOSS = hexc('#234a30', '#3f8a44', '#84c860')
BARN = hexc('#857f6c', '#c9c2a4', '#f2ecd6')
CRYS = hexc('#6a22b4', '#aa4cff', '#eabcff')
ROT = hexc('#0c080c', '#1e161c', '#382a2c')          # the curse: dark rotten growth
PUS, PUS2 = (128, 156, 52), (200, 228, 96)          # its sickly boils
SEAM = (30, 14, 56)
EYE_HARSH, EYE_CORE = (255, 70, 250), (255, 226, 255)
EYE_DIM = (120, 60, 150)
EYE_CALM, EYE_CALM_CORE = (176, 150, 255), (236, 228, 255)
JEWEL = [(150, 40, 230), (214, 110, 255), (255, 214, 255)]
TIP = hexc('#8c84a8', '#cfc6e6', '#ffffff')
HOLE = (36, 26, 44)
DARK = (16, 8, 30)


class Vox:
    def __init__(self, S):
        self.S = S; self.v = {}

    def put(self, x, y, z, col):
        x, y, z = int(round(x)), int(round(y)), int(round(z))
        if 0 <= x < self.S and 0 <= y < self.S and z >= 0:
            self.v[(x, y, z)] = col

    def ball(self, cx, cy, cz, rx, ry, rz, col, zmin=None, zmax=None, only_new=False):
        for z in range(max(0, int(cz - rz - 1)), int(cz + rz + 2)):
            if (zmin is not None and z < zmin) or (zmax is not None and z > zmax): continue
            for y in range(int(cy - ry - 1), int(cy + ry + 2)):
                for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                    if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2 <= 1.0:
                        if only_new and (x, y, z) in self.v: continue
                        self.put(x, y, z, col)

    def box(self, x0, x1, y0, y1, z0, z1, col):
        for z in range(z0, z1 + 1):
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1): self.put(x, y, z, col)

    def limb(self, a, b, r0, r1, col):
        """a thick rounded bar from a to b (x, y, z), r0 thick at a, r1 at b"""
        n = int(max(abs(b[0] - a[0]), abs(b[1] - a[1]), abs(b[2] - a[2])) * 2) + 1
        for i in range(n + 1):
            t = i / n; r = r0 + (r1 - r0) * t
            self.ball(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r, r, r, col)

    def top(self, x, y):
        zs = [z for (a, b, z) in self.v if a == x and b == y]
        return max(zs) if zs else None

    def tops(self):
        t = {}
        for (x, y, z) in self.v:
            if z > t.get((x, y), -1): t[(x, y)] = z
        return t

    def height(self):
        return max(z for _, _, z in self.v) + 1 if self.v else 1

    def slices(self, n=None):
        """the game's stack shading: three tones a colour. Nothing over it = its light top; the bottom third of that colour's own height = dark; else mid"""
        n = n or self.height(); zs = {}
        for (x, y, z), col in self.v.items():
            if isinstance(col, list):
                a = zs.setdefault(id(col), [z, z]); a[0] = min(a[0], z); a[1] = max(a[1], z)
        out = [Image.new('RGBA', (self.S, self.S), (0, 0, 0, 0)) for _ in range(n)]; px = [im.load() for im in out]
        for (x, y, z), col in self.v.items():
            if z >= n: continue
            if isinstance(col, list):
                lo, hi = zs[id(col)]; top = (x, y, z + 1) not in self.v; low = hi > lo and (z - lo) / (hi - lo) < .34
                col = col[2] if top else col[0] if low else col[1]
            px[z][x, y] = tuple(col) + (255,)
        return out


def spike(m, x, y, z0, h, R, wide=2):
    """a crystal: `wide` square at the foot, thinner near the tip; dark low, light at the very top"""
    for k in range(h):
        w = wide if k < h - 2 else max(1, wide - 1)
        col = R[0] if k < h * .34 else R[2] if k >= h - 1 else R[1]
        for a in range(w):
            for b in range(w): m.put(x + a, y + b, z0 + k, col)


def barnacle(m, x, y, z):
    """a little volcano of shell, 3 x 3 at the foot, a dark hole in its top"""
    for a in range(3):
        for b in range(3): m.put(x + a, y + b, z, BARN[0] if (a + b) % 2 else BARN[1])
    for a, b in ((1, 0), (0, 1), (2, 1), (1, 2)): m.put(x + a, y + b, z + 1, BARN[2])
    m.put(x + 1, y + 1, z + 1, HOLE)


def rnd(i):
    """a steady scatter (no random module: the same King every run)"""
    return (math.sin(i * 12.9898) * 43758.5453) % 1


# ------------------------------------------------------------------ the body
BS, BC = 101, 50                # the body's slice size and its middle
BY = 44                         # the middle of his shell, along
BELLY = 9                       # how high his legs hold his belly off the ground
RX, RY, RH = 33.0, 25.0, 15.0   # his shell: half its width, half its length, how high it domes
HEAD = BY + 17                  # where his head and crown sit, along


def dome_d(x, y):
    """how far out from the middle of the shell (1 = its rim). A crab's shell: broader at the front than behind"""
    w = RX * (1 + .16 * (y - BY) / RY)
    return math.hypot((x - BC) / w, (y - BY) / RY)


def dome_z(x, y, lift):
    d = dome_d(x, y)
    return None if d >= 1 else BELLY + 5 + lift + RH * math.sqrt(1 - d * d)


def legs(m, frame, splay=False):
    for sx in (-1, 1):
        for i in range(4):
            y0 = 26 + i * 10; fwd = (-10, -3, 4, 10)[i]                                   # the back pair reach back, the front pair forward
            step = 0
            if frame in (2, 3): step = 1 if (i + (0 if sx > 0 else 1) + frame) % 2 else -1  # walking: every other leg is forward and off the ground
            hip = (BC + sx * 22, y0, BELLY + 4)
            if splay:                                                                     # stunned: flat out on the ground
                knee = (BC + sx * 36, y0 + fwd * .8, 6); foot = (BC + sx * 47, y0 + fwd * 1.4, 0)
            else:
                knee = (BC + sx * 35, y0 + fwd * .6 + step * 2, BELLY + 8 + (2 if step > 0 else 0))
                foot = (BC + sx * (43 if i in (1, 2) else 40), y0 + fwd * 1.2 + step * 4, 2 if step > 0 else 0)
            m.limb(hip, knee, 4.6, 4.0, SHELL2); m.limb(knee, foot, 4.0, 2.2, SHELL2)
            m.ball(knee[0], knee[1], knee[2] + 1, 4.4, 4.4, 3.2, STONE)                   # a stone cap on each knee
            for k in range(4):
                for a in (0, 1): m.put(foot[0] - sx * a, foot[1], foot[2] + k, TIP[1] if k else TIP[2]); m.put(foot[0] - sx * a, foot[1] + 1, foot[2] + k, TIP[0])   # pale points to his feet


def body(frame=0):
    """0, 1 idle (1 = breath in) | 2, 3 walking | 4 stunned | 5 calm (the curse broken) | 6 calm, the jewel gone"""
    m = Vox(BS); stun = frame == 4; lift = (1 if frame == 1 else 0) - (6 if stun else 0); calm = frame >= 5
    legs(m, frame, splay=stun)
    m.ball(BC, BY, BELLY + 3 + lift, 25, 19, 6, SHELL2)                                   # belly
    # THE SHELL: a broad dome, a thick stone rim round its skirt (scalloped), three great plates across it
    z0 = BELLY + 4 + lift
    plate = lambda x, y: 0 if (y - BY) > 9 - ((x - BC) / 11.0) ** 2 else 1 if (y - BY) > -8 - ((x - BC) / 13.0) ** 2 else 2
    for y in range(BS):
        for x in range(BS):
            zt = dome_z(x, y, lift)
            if zt is None: continue
            zt = int(round(zt)); d = dome_d(x, y); pl = plate(x, y)
            for z in range(z0, zt + 1):
                m.put(x, y, z, STONE if (d > .88 and z <= z0 + 5) else (PLATE if pl == 1 else SHELL))
            if d > .88 and int((math.degrees(math.atan2(y - BY, x - BC)) + 360) // 18) % 2 == 0:
                for k in (6, 7, 8): m.put(x, y, z0 + k, STONE)
    for (x, y), z in list(m.tops().items()):                                                   # one dark seam between each plate
        if dome_z(x, y, lift) is None or dome_d(x, y) > .86: continue
        if plate(x, y) != plate(x, y + 1) or plate(x, y) != plate(x, y + 2): m.put(x, y, z, SEAM)
    # MOSS: four thick patches, hanging over the rim
    tp = m.tops()
    for i, (cx, cy, r) in enumerate(((BC - 20, BY - 8, 9), (BC + 22, BY - 3, 8), (BC + 3, BY - 19, 6.5), (BC - 24, BY + 9, 5.5))):
        for (x, y), z in tp.items():
            dd = math.hypot(x - cx, y - cy) + (rnd(x * 7 + y * 13 + i) - .5) * 2.4
            if dd < r and dome_z(x, y, lift) is not None:
                m.put(x, y, z + 1, MOSS)
                if dd < r - 3 and rnd(x * 3 + y * 5) < .3: m.put(x, y, z + 2, MOSS)
                if dome_d(x, y) > .9:
                    for k in range(1, 3 + int(rnd(x + y) * 4)): m.put(x, y, z - k, MOSS[1] if k < 3 else MOSS[0])
    # BARNACLES: three clusters
    for (x, y) in ((BC - 27, BY + 15), (BC - 23, BY + 18), (BC - 30, BY + 11), (BC + 25, BY + 16), (BC + 29, BY + 12), (BC + 21, BY + 19), (BC + 14, BY - 17), (BC + 18, BY - 14), (BC + 11, BY - 21)):
        z = m.top(x + 1, y + 1)
        if z is not None: barnacle(m, x, y, z + 1)
    # CRYSTAL growing out of his back: two great clusters behind his crown (the grand outline), small ones at his rim
    for (x, y, h, w) in ((BC - 15, BY - 12, 17, 4), (BC - 20, BY - 7, 11, 3), (BC - 11, BY - 17, 10, 3), (BC - 18, BY - 15, 7, 2),
                         (BC + 12, BY - 12, 18, 4), (BC + 18, BY - 8, 12, 3), (BC + 9, BY - 18, 9, 3), (BC + 16, BY - 16, 7, 2),
                         (BC - 1, BY - 21, 12, 3), (BC - 30, BY + 2, 6, 2), (BC + 30, BY + 5, 6, 2)):
        z = m.top(x, y)
        if z is not None: spike(m, x, y, z + 1, h, CRYS, wide=w)
    # THE HEAD: a great stone mask at the front of the shell; under its brow two burning eyes; stone tusks
    HZ = BELLY + 3 + lift; fy = BY + 25
    for y in range(HEAD - 6, fy + 5):
        w = 16 - max(0, y - fy) * 2
        for x in range(BC - w, BC + w + 1):
            for z in range(HZ - 2, HZ + 15):
                if abs(x - BC) >= w - 1 and (z > HZ + 12 or z < HZ): continue                  # rounded corners
                m.put(x, y, z, STONE2 if z < HZ + 8 else STONE)
    for x in range(BC - 17, BC + 18):                                                          # the brow: a ledge over the eyes, lower in the middle (a scowl)
        for y in range(fy + 2, fy + 7):
            if abs(x - BC) > 17 - (y - fy - 2) * 2: continue
            for z in range(HZ + 10 - (1 if abs(x - BC) < 5 else 0), HZ + 15): m.put(x, y, z, STONE)
    eye, core = (EYE_CALM, EYE_CALM_CORE) if calm else (EYE_DIM, EYE_DIM) if stun else (EYE_HARSH, EYE_CORE)
    for sx in (-1, 1):
        for k in range(8):                                                                     # the socket: dark
            for z in range(HZ + 4, HZ + 10):
                for y in (fy + 4, fy + 3): m.put(BC + sx * (3 + k), y, z, DARK)
        for k in range(6):                                                                     # each eye: 6 wide, 3 tall, slanted down to the middle, two voxels deep
            x = BC + sx * (4 + k); up = (0 if calm else 1) if k > 2 else 0
            for z in range(HZ + 5 + up, HZ + 8 + up):
                for y in (fy + 4, fy + 3): m.put(x, y, z, core if k in (2, 3) and z == HZ + 6 + up else eye)
        for z in range(HZ - 4, HZ + 3):                                                        # tusks
            w = 1 if z < HZ - 2 else 2 if z < HZ + 1 else 3
            for a in range(w):
                for y in (fy + 4, fy + 5): m.put(BC + sx * (5 + a), y, z, TIP[1] if z > HZ - 4 else TIP[2])
    for x in range(BC - 3, BC + 4):
        for z in range(HZ - 1, HZ + 3):
            for y in (fy + 4, fy + 3): m.put(x, y, z, DARK)                                    # his mouth
    # THE CROWN: on his head, over his eyes. A ring of stone, tall crystal points round it (tallest behind), the jewel set in its front
    cx, cy = BC, HEAD; cz = max(m.top(cx, cy) or 0, m.top(cx, cy + 5) or 0, m.top(cx, cy - 5) or 0) + 1
    for a in range(64):
        ang = a / 64 * math.tau
        for r in (8.0, 9.0, 10.0):
            x, y = cx + math.cos(ang) * r, cy + math.sin(ang) * r * .9
            for z in range(cz - 4, cz + 4): m.put(x, y, z, STONE)
    for k in range(9):
        ang = math.pi / 2 + (k - 4) * math.tau / 9
        x, y = cx + math.cos(ang) * 9.0, cy - math.sin(ang) * 8.2                              # k = 4 is straight behind
        h = (6, 9, 12, 16, 20, 16, 12, 9, 6)[k]
        if k in (0, 8): continue                                                               # the front is open: the jewel sits there
        spike(m, int(round(x)) - 1, int(round(y)) - 1, cz + 4, h, CRYS, wide=3)
    jx, jy, jz = cx, cy + 9, cz + 1
    if frame != 6:
        for z in range(8):
            w = (1, 2, 3, 3, 3, 2, 1, 0)[z]
            for x in range(jx - w, jx + w + 1):
                for y in range(jy - 1, jy + 3):
                    if abs(x - jx) + max(0, abs(y - jy - .5) - .5) > w + .5: continue
                    m.put(x, y, jz + z, JEWEL[0] if z < 2 else JEWEL[2] if (z >= 6 or (x < jx and z in (4, 5))) else JEWEL[1])
        for y in (jy + 1, jy + 2): m.put(jx - 1, y, jz + 5, (255, 255, 255)); m.put(jx - 2, y, jz + 4, (255, 255, 255))
    else:
        for x in range(jx - 2, jx + 3):
            for y in range(jy, jy + 2):
                for z in range(jz + 1, jz + 4): m.put(x, y, z, DARK)                           # the empty setting
    return m, {'crown': [cx - BC, cy - BC, cz + 10], 'jewel': [jx - BC, jy + 1 - BC, jz + 4], 'eyes': [[-7, fy + 4 - BC, HZ + 6], [7, fy + 4 - BC, HZ + 6]]}


def rot_blob(m, base, x, y, r, h, seed, tend=3):
    """a rotten growth sat on `base` (a Vox): a low lumpy crust of dark matter, a few sickly boils on it, tendrils creeping out from it"""
    z0 = base.top(int(x), int(y))
    if z0 is None: z0 = 0
    for k in range(6):
        a = rnd(seed + k) * math.tau; d = r * .6 * rnd(seed + k * 3 + 1)
        m.ball(x + math.cos(a) * d, y + math.sin(a) * d, z0 + h * (.1 + .3 * rnd(seed + k * 7)), r * (.5 + .3 * rnd(seed + k)), r * (.5 + .3 * rnd(seed + k + 9)), h * .5, ROT)
    for k in range(2 + int(r / 3)):                                                            # boils: 2 x 2, set into its top
        a = rnd(seed * 3 + k) * math.tau; d = r * .55 * rnd(seed + k * 11)
        px, py = int(round(x + math.cos(a) * d)), int(round(y + math.sin(a) * d)); zt = m.top(px, py)
        if zt is None: continue
        for dx in (0, 1):
            for dy in (0, 1): m.put(px + dx, py + dy, zt, PUS2 if (dx == 0 and dy == 1) else PUS)
    for k in range(tend):                                                                      # tendrils
        a = rnd(seed * 5 + k) * math.tau; px, py = x + math.cos(a) * r * .8, y + math.sin(a) * r * .8
        for s in range(int(r) + 5):
            px += math.cos(a + math.sin(s * 1.3) * .7); py += math.sin(a + math.sin(s * 1.3) * .7); zt = base.top(int(round(px)), int(round(py)))
            if zt is None: break
            m.put(px, py, zt + 1, ROT); m.put(px + 1, py, zt + 1, ROT); m.put(px, py + 1, zt + 1, ROT)


def body_rot(g, base):
    m = Vox(BS)
    if g == 2:    # the outer growths: the first to crack off
        rot_blob(m, base, BC - 24, BY + 3, 8, 9, 11, tend=4); rot_blob(m, base, BC + 22, BY + 8, 8, 9, 12, tend=4)
    elif g == 1:
        rot_blob(m, base, BC + 6, BY + 3, 7, 8, 21, tend=4); rot_blob(m, base, BC - 8, BY - 20, 6.5, 8, 22)
    else:         # the heart of it, on the middle of his back
        rot_blob(m, base, BC - 9, BY - 2, 7.5, 9, 31, tend=6); rot_blob(m, base, BC + 22, BY - 14, 5.5, 7, 32, tend=4)
    for k in [k for k in m.v if k in base.v]: del m.v[k]
    return m


# ------------------------------------------------------------------ a claw arm (his left: the one on +x; the right is its mirror)
CS, CP = 95, 47                 # the claw's slice size; its shoulder is the middle of the slice
ARM = {                         # shoulder -> elbow -> wrist -> the middle of the hand; which way the fingers point; how far they gape
    'rest':  dict(sh=(CP, CP, 14), el=(CP + 10, CP + 6, 19), wr=(CP + 10, CP + 14, 15), hand=(CP + 8, CP + 21, 12), dirv=(-.16, 1, 0), open=3.5, flat=1.0),
    'slam':  dict(sh=(CP, CP, 14), el=(CP + 6, CP + 10, 14), wr=(CP + 4, CP + 18, 9), hand=(CP + 3, CP + 23, 7), dirv=(0, 1, -.04), open=.5, flat=.8),
    'sweep': dict(sh=(CP, CP, 14), el=(CP, CP + 10, 14), wr=(CP, CP + 17, 13), hand=(CP, CP + 22, 12), dirv=(0, 1, 0), open=5.0, flat=1.0),
    'up':    dict(sh=(CP, CP, 14), el=(CP + 9, CP + 3, 28), wr=(CP + 10, CP + 5, 40), hand=(CP + 9, CP + 8, 49), dirv=(-.1, .6, .8), open=6.0, flat=1.0),
}


def claw(pose):
    A = ARM[pose]; m = Vox(CS); sh, el, wr, hd = A['sh'], A['el'], A['wr'], A['hand']
    m.limb(sh, el, 5.2, 4.8, SHELL2); m.limb(el, wr, 5.0, 6.0, SHELL)
    m.ball(el[0], el[1], el[2] + 1, 5.8, 5.8, 4.4, STONE)                                     # a stone elbow
    m.ball(hd[0], hd[1], hd[2], 12.5, 11.5, 9.5 * A['flat'], SHELL)                            # the hand: huge
    dx, dy, dz = A['dirv']; n = math.sqrt(dx * dx + dy * dy + dz * dz); dx, dy, dz = dx / n, dy / n, dz / n
    sxv = (dy, -dx, 0) if abs(dz) < .5 else (1, 0, 0)                                          # across the hand
    L = 20
    for t in range(L + 1):                                                                     # two fingers: the big outer one, the thumb inside it; pale teeth between
        k = t / L
        for (off, r0, col, ln) in ((4.6 + A['open'] * k * .25, 7.0, SHELL, 1.0), (-6.4 - A['open'] * k, 4.6, PLATE, .8)):
            if k > ln: continue
            r = r0 * (1 - k / ln * .74); pull = (1 - k * .5) if off > 0 else 1
            cx = hd[0] + dx * (6 + t) + sxv[0] * off * pull; cy = hd[1] + dy * (6 + t) + sxv[1] * off * pull; cz = hd[2] + dz * (6 + t)
            m.ball(cx, cy, cz, r, r, r * 1.15 * A['flat'], col)
            if k > ln - .16: m.ball(cx, cy, cz, max(1.4, r), max(1.4, r), max(1.4, r), TIP)    # pale points
            elif t % 4 == 1:
                tx = cx - sxv[0] * (r if off > 0 else -r); ty = cy - sxv[1] * (r if off > 0 else -r)
                for zz in (-1, 0, 1):
                    for a in (0, 1): m.put(tx + a * (-1 if off > 0 else 1), ty, cz + zz, TIP[2]); m.put(tx + a * (-1 if off > 0 else 1), ty + 1, cz + zz, TIP[2])   # teeth on the inner edges
    # a stone guard across the knuckles, crystal points on it; barnacles on the forearm; moss on the back of the hand
    tp = m.tops()
    for (x, y), z in tp.items():
        along = (y - hd[1]) * dy + (x - hd[0]) * dx; across = (x - hd[0]) * sxv[0] + (y - hd[1]) * sxv[1]
        if math.hypot(x - hd[0], y - hd[1]) > 12: continue
        if 0 <= along < 6 and abs(across) < 10: m.put(x, y, z + 1, STONE); m.put(x, y, z + 2, STONE)
        elif -8 < along < -2 and across > 0 and rnd(x * 5 + y * 3) < .8: m.put(x, y, z + 1, MOSS)
    for off in (-6, 0, 6):
        x, y = int(round(hd[0] + dx * 3 + sxv[0] * off)), int(round(hd[1] + dy * 3 + sxv[1] * off)); z = m.top(x, y)
        if z is not None: spike(m, x - 1, y - 1, z + 1, 7 if off == 0 else 5, CRYS, wide=3 if off == 0 else 2)
    bx, by = int(round((el[0] + wr[0]) / 2)), int(round((el[1] + wr[1]) / 2)); z = m.top(bx, by)
    if z is not None: barnacle(m, bx - 1, by - 1, z + 1)
    return m


def claw_rot(pose, g, base):
    A = ARM[pose]; m = Vox(CS); el, wr, hd = A['el'], A['wr'], A['hand']
    if g == 2: rot_blob(m, base, hd[0] + 5, hd[1] - 5, 6, 7, 41 + g, tend=4)
    elif g == 1: rot_blob(m, base, (wr[0] + el[0]) / 2 + 1, (wr[1] + el[1]) / 2 + 2, 5, 6, 51 + g, tend=3)
    else: rot_blob(m, base, hd[0] - 5, hd[1] - 2, 5, 6, 61 + g, tend=3)
    for k in [k for k in m.v if k in base.v]: del m.v[k]
    return m


# ------------------------------------------------------------------ the Seeing Stone
def jewel():
    S = 13; m = Vox(S); c = 6
    for z in range(13):                                                                        # a cut gem standing on its point
        w = (0, 1, 2, 3, 4, 4, 4, 4, 3, 3, 2, 1, 0)[z]
        for x in range(c - w, c + w + 1):
            for y in range(c - w, c + w + 1):
                if abs(x - c) + abs(y - c) > w + (1 if w > 1 else 0): continue
                edge = abs(x - c) + abs(y - c) >= w
                m.put(x, y, z, JEWEL[0] if z < 4 else (JEWEL[2] if (z > 9 or (x < c and y > c and not edge)) else JEWEL[1] if not edge else JEWEL[0] if z < 7 else JEWEL[1]))
    for z in (8, 9): m.put(c - 2, c + 2, z, (255, 255, 255)); m.put(c - 1, c + 2, z, (255, 255, 255))
    return m


# ------------------------------------------------------------------ strips, and the same stacking crab.js does (for the check sheet)
def strip(rows, S, n):
    blank = Image.new('RGBA', (S, S), (0, 0, 0, 0)); im = Image.new('RGBA', (S * n, S * len(rows)), (0, 0, 0, 0))
    for r, sl in enumerate(rows):
        for z, s in enumerate((sl + [blank] * n)[:n]): im.paste(s, (z * S, r * S))
    return im


def zspan(rows):
    """for each row of a strip: the first and last slice that has anything in it (crab.js skips the empty ones)"""
    out = []
    for sl in rows:
        zs = [z for z, im in enumerate(sl) if im.getbbox()]
        out.append([min(zs), max(zs)] if zs else [0, -1])
    return out


SC = 151                        # the whole King, every part in place, fits a disc this wide
SHOULDER = (24, 15, 0)          # a shoulder: across (his left +, his right -), along, from the middle of his body


def stack(parts, turn_deg):
    """parts: [(slices, S, (ox, oy), dz, yaw_deg, mirror)], bottom to top, all turned together"""
    n = max(len(sl) + dz for sl, S, o, dz, yaw, mir in parts); h = round(SC * SQUASH); W, H = SC + 4, h + n + 4
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for z in range(n):
        lay = Image.new('RGBA', (SC + 2, SC + 2), (0, 0, 0, 0))
        for sl, S, (ox, oy), dz, yaw, mir in parts:
            if not 0 <= z - dz < len(sl): continue
            s = sl[z - dz]
            if mir: s = s.transpose(Image.FLIP_LEFT_RIGHT)
            if yaw: s = s.rotate(-yaw, Image.NEAREST)
            lay.alpha_composite(s, (1 + SC // 2 + ox - S // 2, 1 + SC // 2 + oy - S // 2))
        r = lay.rotate(-turn_deg, Image.NEAREST).resize((SC + 2, round((SC + 2) * SQUASH)), Image.NEAREST)
        out.alpha_composite(r, (1, H - 2 - h - z))
    px = out.load(); edge = []
    for y in range(H):
        for x in range(W):
            if px[x, y][3] < 60 and any(0 <= x + a < W and 0 <= y + b < H and px[x + a, y + b][3] >= 60 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): edge.append((x, y))
    for x, y in edge: px[x, y] = NAVY
    return out


# ------------------------------------------------------------------ the arena (Nano Banana 2.1 on Higgsfield, cut here)
ART = '../mafia2-art/crab/'
PROPS = ['pillar1', 'pillar2', 'pillar3', 'broken', 'boulder', 'rock', 'gem']      # the sheet, left to right, after his four reference sprites


def arena():
    """THE COVE. src/ground-b.png: made as an EDIT of an anchor that holds his town and Gull Rock at 8 screen px to the game px (the top 112 game
    rows), so every 8 x 8 cell under it is one game pixel: read by the middle of each cell (nothing is resized), then snapped to 72 flat colours.
    Straight-on from above like his town. The floor you can walk on = the black stone joined to the middle (not the water, its foam, or the lava wall).
    src/props-b.png: the crystal pillars, the shattered one, rocks: the AI drew that sheet at 10.75 px to the game px, so it is read on that grid;
    each thing is cut apart, magenta away, 14 flat colours, one dark line round it."""
    import numpy as np
    from scipy import ndimage as nd
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import make_projects as mpj
    Image.MAX_IMAGE_PIXELS = None
    a = np.asarray(Image.open(ART + 'src/ground-b.png').convert('RGB')); c = a[896:896 + 3200].reshape(400, 8, 512, 8, 3)
    sm = np.median(c[:, 2:6, :, 2:6].transpose(0, 2, 1, 3, 4).reshape(400, 512, -1, 3), axis=2).astype(np.uint8)
    rgb = np.asarray(Image.fromarray(sm).quantize(72, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'))
    Image.fromarray(rgb).save(OUT + 'arena.png', optimize=True)
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    wet = ((g > r + 12) & (b > r + 12)) | ((r > 140) & (g > 180))
    wet = nd.binary_dilation(wet, iterations=2); wet[:60] = True      # (the foam line has gaps: thickened, so the floor never leaks out to the rocks; the lava wall is not floor)
    lab, n = nd.label(~wet); floor = nd.binary_dilation(lab == lab[205, 256], iterations=2) & ~wet | (lab == lab[205, 256])
    floor = nd.binary_opening(floor, iterations=3); lab, n = nd.label(floor); floor = lab == lab[205, 256]
    walk = nd.binary_erosion(nd.binary_fill_holes(floor), iterations=5)      # (holes: the crystal shards set in the floor, which you walk over)
    Image.fromarray(walk.astype(np.uint8) * 255).save(OUT + 'arena-walk.png', optimize=True)
    ys, xs = np.nonzero(walk); print('arena', rgb.shape, 'walk x', xs.min(), xs.max(), 'y', ys.min(), ys.max())
    # the props
    # (1 Dec 2026, his note: "stop using magenta for the cut out colour") the magenta is never keyed by colour any more: make_amethyst.outside()
    # takes only what is joined to the border (and peels the blended fringe), and the flat colours are picked from the prop's OWN pixels (the
    # magenta used to take palette slots and pull the boulders' purple crystal bits to magenta). The dropped crumbs round the broken pillar are kept.
    from make_amethyst import outside
    p = np.asarray(Image.open(ART + 'src/props-b.png').convert('RGB')); ps = mpj.sample(p[1900:], 10.75)
    fg = outside(ps, soft=True); lab, n = nd.label(nd.binary_dilation(fg, iterations=2)); objs = [(sl, i + 1) for i, sl in enumerate(nd.find_objects(lab)) if (sl[0].stop - sl[0].start) > 10 and (sl[1].stop - sl[1].start) > 10]
    objs.sort(key=lambda o: o[0][1].start); objs = objs[4:]; assert len(objs) == len(PROPS), len(objs)
    cut = []
    for (sl, i), name in zip(objs, PROPS):
        y0, y1, x0, x1 = max(0, sl[0].start - 1), sl[0].stop + 1, max(0, sl[1].start - 1), sl[1].stop + 1; px = ps[y0:y1, x0:x1]
        m = outside(px, soft=name not in ('boulder', 'rock')) & (lab[y0:y1, x0:x1] == i)
        im = np.dstack([px, np.where(m, 255, 0).astype(np.uint8)])
        fill = px.copy(); fill[~m] = np.median(px[m].reshape(-1, 3), axis=0).astype(np.uint8)
        pal = Image.fromarray(fill).quantize(32 if name in ('boulder', 'rock') else 20, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB'); im[..., :3] = np.asarray(pal)
        ys_, xs_ = np.nonzero(m); im = im[ys_.min():ys_.max() + 1, xs_.min():xs_.max() + 1]; cut.append((name, Image.fromarray(im)))
    W = sum(i.width + 1 for _, i in cut); H = max(i.height for _, i in cut); sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0)); x = 0; rects = {}
    for name, im in cut: sheet.paste(im, (x, H - im.height)); rects[name] = [x, H - im.height, im.width, im.height]; x += im.width + 1
    sheet.save(OUT + 'props.png', optimize=True); print('props', sheet.size, rects)
    return {'w': 512, 'h': 400, 'props': rects}


def main():
    os.makedirs(OUT, exist_ok=True)
    B = [body(f) for f in range(7)]; bm = [b[0] for b in B]; meta = B[0][1]
    brot = [body_rot(g, bm[0]) for g in range(3)]
    nb = max(m.height() for m in bm + brot); bs = [m.slices(nb) for m in bm]; brs = [m.slices(nb) for m in brot]
    strip(bs + brs, BS, nb).save(OUT + 'body.png', optimize=True); zb = zspan(bs + brs)
    low = ['rest', 'slam', 'sweep']; cm = {p: claw(p) for p in ARM}; cr = {p: [claw_rot(p, g, cm[p]) for g in range(3)] for p in ARM}
    nl = max(max(cm[p].height(), *(r.height() for r in cr[p])) for p in low); nu = max(cm['up'].height(), *(r.height() for r in cr['up']))
    cs = {p: cm[p].slices(nu if p == 'up' else nl) for p in ARM}; crs = {p: [r.slices(nu if p == 'up' else nl) for r in cr[p]] for p in ARM}
    lowrows = [cs[p] for p in low] + [crs[p][g] for p in low for g in range(3)]; strip(lowrows, CS, nl).save(OUT + 'claw.png', optimize=True)
    strip([cs['up']] + crs['up'], CS, nu).save(OUT + 'clawup.png', optimize=True)
    jm = jewel(); js = jm.slices(); strip([js], 13, len(js)).save(OUT + 'jewel.png', optimize=True)
    J = {'squash': SQUASH, 'sc': SC, 'body': {'s': BS, 'n': nb, 'rows': 7, 'rot': 7, 'z': zb}, 'claw': {'s': CS, 'n': nl, 'poses': low, 'rot': 3, 'z': zspan(lowrows)}, 'clawup': {'s': CS, 'n': nu, 'rot': 1, 'z': zspan([cs['up']] + crs['up'])},
         'shoulder': list(SHOULDER), 'jewel': {'s': 13, 'n': len(js)}, 'at': meta, 'arena': arena()}
    json.dump(J, open(OUT + 'crab.json', 'w'), indent=1); print(J)
    if len(sys.argv) > 1:
        # THE CHECK SHEET: the whole King the way crab.js builds him, through 8 angles: cursed (all the rot), mid-fight poses, the curse broken
        def king(brow, L, R, stage, dzb=0):
            """L, R = (pose, yaw) for his left (+x) and right claws; stage = how many groups of rot are left"""
            P = [(bs[brow], BS, (0, 0), 0, 0, False)] + [(brs[g], BS, (0, 0), dzb, 0, False) for g in range(stage)]
            for (pose, yaw), sd in ((L, 1), (R, -1)):
                o = (sd * SHOULDER[0], SHOULDER[1]); P.append((cs[pose], CS, o, 0, yaw * sd, sd < 0))
                P += [(crs[pose][g], CS, o, 0, yaw * sd, sd < 0) for g in range(stage)]
            return P
        rows = [king(0, ('rest', 0), ('rest', 0), 3), king(1, ('rest', 8), ('rest', 8), 2, 1), king(2, ('up', 0), ('rest', 0), 3), king(0, ('slam', 0), ('rest', 10), 1),
                king(0, ('sweep', -80), ('rest', 0), 3), king(4, ('rest', 30), ('rest', 30), 2, -5), king(0, ('up', 0), ('up', 0), 3), king(5, ('rest', 0), ('rest', 0), 0), king(6, ('rest', 0), ('rest', 0), 0)]
        Z = 3; cw, ch = SC + 4, 160; sheet = Image.new('RGBA', (8 * cw * Z, len(rows) * ch * Z), (38, 34, 48, 255))
        for i, P in enumerate(rows):
            for a in range(8):
                im = stack(P, a * 45); im = im.crop(im.getbbox()); big = im.resize((im.width * Z, im.height * Z), Image.NEAREST)
                sheet.alpha_composite(big, (a * cw * Z + (cw * Z - big.width) // 2, i * ch * Z + ch * Z - big.height - 8))
        sheet.save(sys.argv[1]); print('check', sheet.size)


if __name__ == '__main__':
    main()
