"""NAVAL (1 Dec 2026, World Update 3, batch 3; ships and cannons remade 2 Dec, his note: "make the cannons and sloop look better"): everything naval.js
draws. All sprite stacks modelled here in voxels (his rule: special things are 3D), the same way tools/make_pirate.py models Captain Blight's ship.
The nose points DOWN (+y) in every slice. x = across, y = along, z = up. Three tones a colour (make_pets.Model.slices), the game adds the navy line.

  refit   assets/naval/refit.png   BLIGHT'S SHIP, REFITTED: her hull and her bulwark again, re-planked (fresh oak, seams, a copper bottom). 4 rows, 176 px slices:
                                   0 hull, new planks | 1 bulwark, new planks | 2 hull, new planks + IRON (straps, a band at the wale, an iron stem) | 3 bulwark + iron.
                                   Four GUN PORTS cut through her rail where the cannons stand (red lining, the lids swung up). Only up to her lanterns: naval.js
                                   lays these over her old rows 0 and 1, padded to her full height. Her rig and wheel stay the old ones (assets/pirate/ship.png).
  guns    assets/naval/guns.png    HER FOUR DECK CANNONS: a round iron barrel (thick at the breech, two bands, a swelled muzzle with a black bore) on a wooden
                                   truck carriage with four wheels, run out through the port: 4 rows, 176 px slices like her, so they sit on her exactly:
                                   0 one side -1 (fore) | 1 both on side -1 | 2 one side +1 (fore) | 3 both on side +1. Bought in that order: -1 fore, +1 fore,
                                   -1 aft, +1 aft. Drawn per side so a broadside can kick that side back (recoil).
  sloop   assets/naval/sloop.png   A HUNTER: a pirate sloop. Weathered tarred hull, a dull red stripe, a raked mast, a big black gaff mainsail swung out with a
                                   white skull and bones, a black jib on a long bowsprit, three guns a side out of red-lined ports, a stern lantern, a tiller, two
                                   crew. 3 rows, 136 px slices: 0 whole | 1 battered (holes in her sides, torn sails, scorched deck) | 2 dismasted (the mast
                                   snapped, sail and spar down over her side).
  brig    assets/naval/brig.png    THE BIG ENCOUNTER: a black brig. Two masts of black square sails (a skull on the main course), a gun band in dull ochre with
                                   five guns a side, a raised quarterdeck and forecastle, stern lanterns, three crew. 3 rows, 176 px slices, the same three states.
  json    assets/naval/naval.json  sizes, and where the cannons are on each (along from the middle, how far out, how high), each hunter's bow/stern/beam/deck

Run from the mafia2 folder:  python -I tools/make_naval.py [check]
  check -> ../mafia2-art/naval/_check-refit.png (old | new planks | iron + 4 guns, 8 angles each), _check-guns.png (her guns close up, 8 angles, 4x),
           _check-sloop.png and _check-brig.png (3 states x 8 angles), _check-fleet.png (the sloop, the brig and her side by side for size)
"""
import json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import make_pets as mp
from make_pets import Model, hexc
import make_pirate as P

OUT, ART = 'assets/naval/', '../mafia2-art/naval/'
ARGS = sys.argv[1:]
os.makedirs(OUT, exist_ok=True); os.makedirs(ART, exist_ok=True)
S = P.SHIP_S; C = P.SC; K_ = P.K_   # (2 Dec, v4: she is 1.6x now, make_pirate.SHIP_K: everything of hers here is made at her new size the same way)
GUN_Y = (P.AL(98), P.AL(68))        # along her (fore, aft): clear of the barrels, the hatch (mid only), the crate and the masts
GUN_Z = P.MD_Z + K_(3)              # the barrel's middle: it runs out through a notch in her rail
PORT_Z = tuple(range(P.MD_Z + 1, P.MD_Z + P.RAIL + 1))


def tv(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


# the old colours (make_pirate.ship_model's own), read back by value
OLD = {k: hexc(*v) for k, v in {'WOOD': ('#38200f', '#5c331c', '#86502a'), 'DARK': ('#23140e', '#3e2418', '#5a341f'), 'NEW': ('#c9964a', '#e8c078', '#fff0b8'),
                                 'RED': ('#5a1a1e', '#8e2c2c', '#c24a3e')}.items()}
PLANK = (tv('#5e3418'), tv('#7e4a24'), tv('#b07038'))     # fresh oak: dark (low), mid, light (top)
SEAM = (tv('#40220e'), tv('#5a3218'), tv('#8a5228'))
COPPER = (tv('#6a3418'), tv('#b0642c'), tv('#e8a060'))
IRON = (tv('#22223a'), tv('#4e5068'), tv('#a4a8c4'))
RIVET = tv('#d8dcec')
STRIPE = (tv('#7a1a22'), tv('#a82a2e'), tv('#d24a40'))
PORTR = hexc('#4a0e12', '#7a1a1e', '#a83030')              # the red inside of a gun port, and its lid
LID = hexc('#2e0a0e', '#4e1216', '#6e2020')
HOLE, SPLIN, CHAR = (12, 6, 10), (200, 150, 92), hexc('#120c0a', '#1e1612', '#2e241c')


def is_side(x, y, z):
    w = P.ship_hw(y)
    return w >= 0 and (abs(x - C) >= w - 1 or y <= P.Y0 + 1 or P.ship_hw(y + 1) < abs(x - C) + 1)


def recolor(hull, iron):
    """what each of her side voxels becomes: worked out on the HULL model, so the bulwark row (a part of the same voxels) gets exactly the same colours"""
    out = {}
    for (x, y, z), col in hull.v.items():
        if not isinstance(col, list) or not is_side(x, y, z): continue
        old = next((k for k, v in OLD.items() if v == col), None)
        if old is None: continue
        top = (x, y, z + 1) not in hull.v
        sh = 2 if top else 0 if z <= K_(4) else 1
        if z <= K_(2) and old == 'DARK': out[(x, y, z)] = COPPER[2 if z == K_(2) else 1 if z >= 1 else 0]; continue   # the copper bottom, at the waterline
        if old == 'RED': out[(x, y, z)] = STRIPE[sh]   # the stripe, fresh paint
        elif old in ('WOOD', 'NEW') or (old == 'DARK' and z > K_(2) and not (K_(8) <= z <= K_(12))):
            seam = z % 3 == 0 or ((y + (z // 3) * 23) % 46 == 0 and z % 3 == 1)   # strakes 3 high, a rare butt joint
            out[(x, y, z)] = (SEAM if seam else PLANK)[sh]
        if iron and z >= K_(3) and old in ('WOOD', 'NEW', 'RED', 'DARK') and not (K_(8) <= z <= K_(12) and old == 'DARK'):
            strap = any(s <= y < s + K_(2) for s in (P.AL(v) for v in (22, 40, 58, 76, 94, 112, 128, 144)))
            wale = z in (K_(3), K_(3) + 1)
            stem = y >= P.Y1 - K_(9)
            if strap or wale or stem:
                rv = (strap and z % 4 == 1 and y % 2 == 0) or (wale and z == K_(3) + 1 and y % 6 == 0)
                out[(x, y, z)] = RIVET if rv else IRON[2 if top else 1 if z > 4 else 0]
    return out


def cut_ports(m, lids):
    """the four gun ports through her rail: a notch (z 15-17) lined red, a red sill; the lids swung up above the rail (bulwark row only)"""
    for gy in GUN_Y:
        for sx in (-1, 1):
            w = P.ship_hw(gy)
            for d in (w - 1, w):
                for y in range(gy - K_(2), gy + K_(2) + 1):
                    for z in PORT_Z: m.v.pop((C + sx * d, y, z), None)
                    m.put(C + sx * d, y, P.MD_Z, PORTR)
                for y in (gy - K_(3), gy + K_(3)):
                    for z in PORT_Z: m.put(C + sx * d, y, z, PORTR)
            if lids:
                for y in range(gy - K_(2), gy + K_(2) + 1):
                    for z in range(PORT_Z[-1] + 1, PORT_Z[-1] + 1 + K_(3)): m.put(C + sx * (w + 1), y, z, LID)      # the ring bolt on the lid


def refit_rows():
    rows = []
    for iron in (False, True):
        hull = P.ship_model('hull'); rim = P.ship_model('rim'); rc = recolor(hull, iron)
        for m in (hull, rim):
            for k in list(m.v):
                if k in rc: m.v[k] = rc[k]
        cut_ports(hull, False); cut_ports(rim, True)
        for m in (hull, rim): rows.append(m.slices())
    return rows


def disc(r):
    """the cells of a round cross-section of radius r (a barrel seen end on)"""
    R = int(math.ceil(r)); return [(a, b) for a in range(-R, R + 1) for b in range(-R, R + 1) if a * a + b * b <= r * r + .6]


def gun_model(guns):
    """guns: [(sx, gy)]: a cannon on its truck carriage at her rail, side sx, along her at gy, run out through its port"""
    mp.S = S; m = Model()
    CAR = hexc('#3a1a0e', '#6a3418', '#9a5428'); WHEEL = hexc('#1a100a', '#2e1c10', '#5a3a22'); MET = hexc('#12121e', '#2e3046', '#7a809e')
    BAND = hexc('#5a4214', '#a8862a', '#f0c860'); BORE = (6, 4, 10); HUB = tv('#b89060')
    for sx, gy in guns:
        X = lambda d: C + sx * d
        w = P.ship_hw(gy)
        Z0, Kk = P.MD_Z + 1, P.SHIP_K                                                    # (her main deck: the carriage stands on it)
        for d in range(w - K_(10), w - 1):                                               # the carriage: a bed and two stepped cheeks
            for y in range(gy - K_(2), gy + K_(2) + 1): m.put(X(d), y, Z0, CAR)
            hi = Z0 + (K_(3) if d >= w - K_(5) else K_(2) if d >= w - K_(7) else K_(1))
            for y in (gy - K_(3), gy + K_(3)):
                for z in range(Z0, hi + 1): m.put(X(d), y, z, CAR)
        wz = Z0 + K_(1) + 1
        for dc in (w - K_(9), w - K_(3)):                                                # four wheels (round, on the outsides of the cheeks)
            for y in (gy - K_(4), gy + K_(4)):
                for a, b in disc(1.4 * Kk): m.put(X(dc + a), y, wz + b, WHEEL)
                m.put(X(dc), y, wz, HUB)
        L0, L1 = w - K_(12), w + K_(6)
        for d in range(L0, L1):                                                          # the barrel: round, thick at the breech, tapering, a swelled muzzle
            k = (d - L0) / (L1 - L0 - 1)
            r = (2.4 if k < .25 else 2.0 if k < .7 else 1.6) * Kk
            if d >= w + K_(4): r = 2.0 * Kk
            col = BAND if d in (w - K_(9), w - K_(5)) else MET
            for a, b in disc(r + (.4 if col is BAND else 0)): m.put(X(d), gy + a, GUN_Z + b, col)
        m.v[(X(L1 - 1), gy, GUN_Z)] = BORE; m.v[(X(L1 - 2), gy, GUN_Z)] = BORE            # the bore (two deep: the squash drops every other row)
        m.v[(X(L1 - 1), gy + 1, GUN_Z)] = BORE; m.v[(X(L1 - 1), gy, GUN_Z + 1)] = BORE
        for a, b in disc(Kk): m.put(X(L0 - 1), gy + a, GUN_Z + b, MET)                   # the cascabel
        m.put(X(L0 - 2), gy, GUN_Z, MET)
    return m


def gun_rows():
    fore, aft = GUN_Y
    return [gun_model(g).slices() for g in ([(-1, fore)], [(-1, fore), (-1, aft)], [(1, fore)], [(1, fore), (1, aft)])]


# ------------------------------------------------------------------ shared bits for the hunters
SKULL = ['....XXXXXXX....',
         '...XXXXXXXXX...',
         '..XXXXXXXXXXX..',
         '..XXXXXXXXXXX..',
         '..XX...X...XX..',
         '..XX...X...XX..',
         '..XXXX.X.XXXX..',
         '...XXXX.XXXX...',
         '....XXXXXXX....',
         '....X.X.X.X....',
         '.....XXXXX.....',
         'XX...........XX',
         '.XXX.......XXX.',
         '...XXX...XXX...',
         '.....XXXXX.....',
         '...XXX...XXX...',
         '.XXX.......XXX.',
         'XX...........XX']


def skull_at(col, row):
    return 0 <= row < len(SKULL) and 0 <= col < 15 and SKULL[row][col] == 'X'


def crew(m, x, y, z, shirt, scarf):
    """a little sailor: trousers, a striped shirt, a head, a scarf on top (2 x 2 across)"""
    PANTS = hexc('#14121e', '#262236', '#3e3a56'); SKIN = hexc('#8a5a3a', '#c8865a', '#eab07a')
    for a in (0, 1):
        for b in (0, 1):
            for k in range(2): m.put(x + a, y + b, z + k, PANTS)
            for k in range(2, 5): m.put(x + a, y + b, z + k, shirt if k != 3 else hexc('#c8c8d0', '#ececf2', '#ffffff'))
            for k in (5, 6): m.put(x + a, y + b, z + k, SKIN)
            m.put(x + a, y + b, z + 7, scarf)


def outer(m, c, y, z, sx, S_):
    """the outer-most voxel of row (y, z) on side sx"""
    rng = range(S_ - 1, c - 1, -1) if sx > 0 else range(0, c + 1)
    for x in rng:
        if (x, y, z) in m.v: return x
    return None


def batter(m, c, holes, sail, seed, deck_spots):
    """row 1 (and 2): shot holes in her sides (black, with raw splinters round them, scorched), sails torn through, the deck scorched"""
    rnd = random.Random(seed); S_ = mp.S
    for (hy, hz, sx, r) in holes:
        for y in range(hy - r - 2, hy + r + 3):
            for z in range(max(1, hz - r - 2), hz + r + 3):
                d2 = (y - hy) ** 2 + ((z - hz) * 1.3) ** 2
                x = outer(m, c, y, z, sx, S_)
                if x is None: continue
                if d2 <= r * r: m.v[(x, y, z)] = HOLE; m.v[(x - sx, y, z)] = HOLE
                elif d2 <= (r + 1.2) ** 2: m.v[(x, y, z)] = SPLIN if rnd.random() < .6 else CHAR
                elif d2 <= (r + 2.4) ** 2 and rnd.random() < .45: m.v[(x, y, z)] = CHAR
    if sail is not None:
        sv = [k for k, v in m.v.items() if v is sail]
        if sv:
            for _ in range(5):
                cy, cz = rnd.choice(sv)[1:]; ry, rz = rnd.uniform(2, 4.5), rnd.uniform(2, 4)
                for k in list(sv):
                    if k in m.v and ((k[1] - cy) / ry) ** 2 + ((k[2] - cz) / rz) ** 2 <= 1: del m.v[k]
                for k in sv:
                    if k in m.v and m.v[k] is sail and ((k[1] - cy) / (ry + 1.3)) ** 2 + ((k[2] - cz) / (rz + 1.3)) ** 2 <= 1 and rnd.random() < .6: m.v[k] = CHAR
    for (x0, y0, z) in deck_spots:
        for x in range(x0 - 4, x0 + 5):
            for y in range(y0 - 4, y0 + 5):
                if (x - x0) ** 2 + (y - y0) ** 2 <= 12 + rnd.randint(-4, 4) and (x, y, z) in m.v and (x, y, z + 1) not in m.v: m.v[(x, y, z)] = CHAR


# ------------------------------------------------------------------ THE SLOOP
SL_S = 136; SC2 = SL_S // 2; SY0, SY1 = 16, 118; SDZ, SQZ, SQ_Y = 10, 13, 34; SMY, SMT = 66, 74; SGUNS = (52, 70, 88)


def sl_hw(y):
    if y < SY0 or y > SY1: return -1
    if y <= 28: return round(15 + 4 * ((y - SY0) / 12) ** .6)
    if y <= 80: return 19
    return round(19 * (1 - ((y - 80) / (SY1 - 79)) ** 1.8))


def sl_dz(y): return SQZ if y <= SQ_Y else SDZ


def sloop_model(state):
    mp.S = SL_S; c = SC2; m = Model()
    TAR = hexc('#0e0a0a', '#221a18', '#3a2e28'); TAR2 = hexc('#16120e', '#30281e', '#4e4232'); WEED = hexc('#0a120e', '#16241a', '#26382a')
    STR = hexc('#3a1012', '#6a1c1e', '#94302a'); DECK = hexc('#3a3026', '#5a4a3a', '#7a6650'); DSEAM = hexc('#241c16', '#382c22', '#4a3c2e'); RAIL = hexc('#2e2018', '#56402e', '#8a6a4a')
    MET = hexc('#101020', '#2a2c40', '#6a6e8e'); SAIL = hexc('#0a0a10', '#1a1a24', '#34343e'); BONE = hexc('#a0a0aa', '#dedee6', '#ffffff'); WOOD = hexc('#24160e', '#4a3020', '#6e4a30')
    ROPE = hexc('#2a2018', '#4a3a2a', '#6a5440'); GLOW = hexc('#a03a10', '#ffa03a', '#fff0a0'); BARREL = hexc('#3a2414', '#6a4424', '#9a6a3a')
    RED = hexc('#5a1414', '#a82424', '#e04a3a'); BLUE = hexc('#141c3a', '#24346a', '#3a5aa0')
    for y in range(SY0, SY1 + 1):                                           # THE HULL: tarred planks, some weathered paler, weed at the waterline
        w = sl_hw(y); d = sl_dz(y); top = d + 3
        for x in range(c - w, c + w + 1):
            ax = abs(x - c); edge = ax >= w - 1 or sl_hw(y + 1) < ax + 1 or sl_hw(y - 1) < ax + 1 or y == SY0
            for z in range(0, top + 1):
                wz = w - (3 if z == 0 else 1 if z == 1 else 0)
                if ax > wz: continue
                side = edge or ax >= wz - 1
                if not (side or z <= d): continue
                if side and z == top: col = RAIL
                elif side and z in (7, 8): col = STR
                elif side and z <= 1: col = WEED
                elif side: col = TAR2 if ((z // 2) * 7 + (y + 3 * (z // 2)) // 13) % 5 == 0 else TAR
                elif z == d: col = DSEAM if (x - c) % 4 == 0 else DECK
                else: col = TAR
                m.put(x, y, z, col)
    for x in range(c - sl_hw(SQ_Y) + 1, c + sl_hw(SQ_Y)):                   # the step up to her quarterdeck
        for z in range(SDZ, SQZ + 1): m.put(x, SQ_Y, z, TAR)
    for gy in SGUNS:                                                         # GUN PORTS, three a side: a red-lined port, a gun run out, a small carriage
        for sx in (-1, 1):
            w = sl_hw(gy)
            for dd in (w - 1, w):
                for y in range(gy - 1, gy + 2):
                    for z in (11, 12): m.v.pop((c + sx * dd, y, z), None)
                for y in (gy - 2, gy + 2):
                    for z in (11, 12): m.put(c + sx * dd, y, z, STR)
            for dd in range(w - 6, w + 4):
                for a, b in disc(1.1 if dd < w + 3 else 1.5): m.put(c + sx * dd, gy + a, 12 + b, MET)
            m.v[(c + sx * (w + 3), gy, 12)] = HOLE
            m.box(min(c + sx * (w - 7), c + sx * (w - 4)), max(c + sx * (w - 7), c + sx * (w - 4)), gy - 2, gy + 2, 11, 11, WOOD)
    m.box(c - 2, c + 2, SY0 - 3, SY0 - 1, 1, SQZ, TAR)                     # her rudder, and the tiller over the transom
    P.line3(m, (c, SY0, SQZ + 2), (c + 3, SY0 + 14, SQZ + 2), WOOD)
    m.box(c, c, SY0 + 1, SY0 + 1, SQZ + 1, SQZ + 8, WOOD)                   # THE STERN LANTERN on its post
    m.box(c - 1, c + 1, SY0, SY0 + 2, SQZ + 9, SQZ + 11, GLOW); m.box(c - 1, c + 1, SY0, SY0 + 2, SQZ + 12, SQZ + 12, MET)
    m.box(c - 5, c + 5, 96, 104, SDZ + 1, SDZ + 1, DSEAM)                   # a hatch, a grating on it
    for x in range(c - 4, c + 5, 2):
        for y in range(97, 104, 2): m.put(x, y, SDZ + 1, RAIL)
    for bx, by in ((c - 13, 44), (c - 13, 49), (c + 12, 46)):              # barrels and a coil of rope
        m.box(bx - 2, bx + 2, by - 2, by + 2, SDZ + 1, SDZ + 5, BARREL, rnd=True); m.box(bx - 2, bx + 2, by - 2, by + 2, SDZ + 3, SDZ + 3, MET, rnd=True)
    m.box(c + 9, c + 13, 104, 108, SDZ + 1, SDZ + 2, ROPE, rnd=True)
    P.line3(m, (c - 1, SY1 - 3, SDZ + 2), (c - 1, SL_S - 2, SDZ + 9), WOOD, 2)   # the long bowsprit
    crew(m, c + 4, SY0 + 10, SQZ + 1, RED, BLUE)                            # one at the tiller, one forward by the guns
    crew(m, c - 9, 84, SDZ + 1, BLUE, RED)
    rk = lambda z: -round(6 * (z - SDZ) / (SMT - SDZ))                       # the RAKE: her mast leans aft
    broke = state >= 2; top = 30 if broke else SMT
    for z in range(SDZ + 1, top + 1):
        th = 1 if z > 54 else 2
        for a in range(-1, th):
            for b in range(-1, th): m.put(c + a, SMY + rk(z) + b, z, WOOD)
    m.box(c - 2, c + 2, SMY - 2, SMY + 2, SDZ + 1, SDZ + 2, TAR)
    if broke:                                                                # SNAPPED: a jagged stub, the mast and its sail down over her starboard side
        for a, b, h in ((-1, -1, 2), (0, 0, 3), (1, -1, 1), (0, 1, 2), (-1, 1, 1)):
            for k in range(1, h + 1): m.put(c + a, SMY + rk(30) + b, 30 + k, SPLIN if k == h else WOOD)
        P.line3(m, (c + 1, SMY - 2, SDZ + 4), (c + 34, SMY - 30, SDZ + 1), WOOD, 2)
        rnd = random.Random(7)
        for i in range(28):                                                  # the black sail in a heap along it, a bit of the skull showing
            t = i / 27; px, py = c + 2 + 30 * t, SMY - 4 - 26 * t
            for a in range(-4, 5):
                for b in range(-3, 4):
                    if a * a + b * b * 1.6 <= 16 + rnd.randint(-5, 3):
                        z = SDZ + 1 + int(2.2 * (1 - (a * a + b * b) / 22) + rnd.random())
                        for zz in range(SDZ + 1, max(SDZ + 2, z + 1)): m.put(round(px + a * .7 - b * .7), round(py + a * .7 + b * .7), zz, BONE if (i in (12, 13, 14) and abs(a) < 2 and b in (0, 1)) else SAIL)
        for k in range(3): P.line3(m, (c + 16 + k * 6, SMY - 12 - k * 5, SDZ + 3), (c + sl_hw(SMY - 12) + 3 + k, SMY - 14 - k * 5, 3), ROPE)   # ropes trailing over the side
    else:
        for sx in (-1, 1): P.line3(m, (c + sx, SMY + rk(56), 56), (c + sx * (sl_hw(SMY - 16) - 1), SMY - 16, SDZ + 3), ROPE)   # shrouds, raked aft
        P.line3(m, (c, SMY + rk(SMT - 2), SMT - 2), (c - 1, SL_S - 2, SDZ + 9), ROPE)    # the forestay, to the bowsprit's end
        P.line3(m, (c, SMY + rk(SMT - 2), SMT - 2), (c, SY0 + 2, SQZ + 4), ROPE)        # the backstay
        for z in range(SMT - 5, SMT + 1):                                    # a black flag at the masthead, a white mark on it
            for y in range(SMY + rk(z) - 9, SMY + rk(z) - 1): m.put(c, y, z, BONE if (z == SMT - 3 and y == SMY + rk(z) - 5) else SAIL)
        # THE MAINSAIL: gaff rigged, aft of the mast, swung out to starboard on its boom; a skull and bones on it, painted through
        phi = math.radians(24); dx, dy = math.sin(phi), -math.cos(phi); nx, ny = math.cos(phi), math.sin(phi)
        Z0, ZT, ZP, LB, LG = 16, 56, 68, 46, 34                              # foot, throat, peak | boom and gaff lengths
        def lee(z): return LB + (LG - LB) * (z - Z0) / (ZP - Z0)
        def put_s(s, z, off, col):
            mx, my = c + s * dx + off * nx, SMY + rk(z) + s * dy + off * ny
            m.put(round(mx), round(my), z, col)
        for z in range(Z0, ZP + 1):
            s0 = 0 if z <= ZT else LG * (z - ZT) / (ZP - ZT); s1 = lee(z)
            if s1 <= s0: continue
            for s2 in range(int(s0 * 3), int(s1 * 3) + 1):
                s = s2 / 3; belly = 2.2 * math.sin(math.pi * min(1, max(0, (s - s0) / max(1, s1 - s0)))) * math.sin(math.pi * min(1, (z - Z0) / (ZP - Z0)))
                row = (44 - z); col_ = round(s) - 16
                col = BONE if skull_at(col_, row - 1) else SAIL
                edge = z in (Z0, ZP) or s2 >= int(s1 * 3) - 2 or s2 <= int(s0 * 3)
                for off in (0, .5, 1):
                    put_s(s, z, belly + off, WOOD if (z == Z0 or (z > ZT and s2 <= int(s0 * 3) + 2)) else ROPE if edge else col)
        for s2 in range(0, int((LB + 4) * 2)): put_s(s2 / 2, Z0 - 1, 0, WOOD); put_s(s2 / 2, Z0 - 1, .6, WOOD)   # the boom (past the sail's foot)
        # THE JIB: a black triangle from high on the mast to the bowsprit's end and back to the stem (along her middle, a little to port)
        Hd, Tk, Cl = (SMY + rk(60) + 2, 60), (SL_S - 4, SDZ + 8), (SY1 - 16, SDZ + 5)
        def inside(p, a, b, q):
            def sg(p1, p2, p3): return (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1])
            d1, d2, d3 = sg(p, a, b), sg(p, b, q), sg(p, q, a); return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))
        for y in range(SMY, SL_S):
            for z in range(SDZ + 4, 62):
                if inside((y, z), Hd, Tk, Cl):
                    xo = -round((y - SMY) * .12)
                    m.put(c - 1 + xo, y, z, SAIL); m.put(c - 2 + xo, y, z, SAIL)
    if state >= 1:
        sail = None if broke else SAIL
        batter(m, c, [(46, 5, 1, 3), (78, 5, 1, 3), (100, 4, 1, 2), (60, 5, -1, 3), (92, 5, -1, 2), (28, 6, -1, 2)], sail, 11 + state,
               [(c + 6, 58, SDZ), (c - 6, 90, SDZ), (c + 2, 24, SQZ)])
    return m


# ------------------------------------------------------------------ THE BRIG
BR_S = 176; BC = BR_S // 2; BY0, BY1 = 14, 160; BQ_Y, BQ_Z, BM_Z, BF_Y, BF_Z = 42, 18, 13, 136, 16; BMASTS = ((66, 84), (112, 78)); BGUNS = (52, 70, 88, 106, 122)


def br_hw(y):
    if y < BY0 or y > BY1: return -1
    if y <= 32: return round(21 + 5 * ((y - BY0) / 18) ** .6)
    if y <= 104: return 26
    return round(26 * (1 - ((y - 104) / (BY1 - 103)) ** 1.8))


def br_dz(y): return BQ_Z if y <= BQ_Y else BF_Z if y >= BF_Y else BM_Z


def brig_model(state):
    mp.S = BR_S; c = BC; m = Model()
    TAR = hexc('#0c0a0e', '#1e1a22', '#363040'); TAR2 = hexc('#141016', '#2a2430', '#443c4e'); WEED = hexc('#0a120e', '#16241a', '#26382a')
    OCH = hexc('#4a3410', '#7a5a1e', '#a8843a'); DECK = hexc('#3e3228', '#5e4c3c', '#806a52'); DSEAM = hexc('#261e18', '#3a2e24', '#4e4032'); RAIL = hexc('#2a1e16', '#523c2c', '#866448')
    MET = hexc('#101020', '#2a2c40', '#6a6e8e'); SAIL = hexc('#08080e', '#18181f', '#30303a'); BONE = hexc('#a0a0aa', '#dedee6', '#ffffff'); WOOD = hexc('#24160e', '#4a3020', '#6e4a30')
    ROPE = hexc('#2a2018', '#4a3a2a', '#6a5440'); GLOW = hexc('#a03a10', '#ffa03a', '#fff0a0'); RED = hexc('#5a1414', '#a82424', '#e04a3a'); GLASS = hexc('#3a2a10', '#a07a2a', '#ffd27a')
    BLUE = hexc('#141c3a', '#24346a', '#3a5aa0'); BARREL = hexc('#3a2414', '#6a4424', '#9a6a3a')
    for y in range(BY0, BY1 + 1):
        w = br_hw(y); d = br_dz(y); top = d + 3
        for x in range(c - w, c + w + 1):
            ax = abs(x - c); edge = ax >= w - 1 or br_hw(y + 1) < ax + 1 or br_hw(y - 1) < ax + 1 or y == BY0
            for z in range(0, top + 1):
                wz = w - (4 if z == 0 else 2 if z == 1 else 1 if z == 2 else 0)
                if ax > wz: continue
                side = edge or ax >= wz - 1
                if not (side or z <= d): continue
                if side and z == top: col = RAIL
                elif side and 8 <= z <= 11: col = OCH                      # the gun band
                elif side and z <= 1: col = WEED
                elif side: col = TAR2 if ((z // 2) * 5 + (y + 5 * (z // 2)) // 17) % 4 == 0 else TAR
                elif z == d: col = DSEAM if (x - c) % 4 == 0 else DECK
                else: col = TAR
                m.put(x, y, z, col)
    for x in range(c - br_hw(BQ_Y) + 1, c + br_hw(BQ_Y)):                   # the quarterdeck's front wall, the forecastle's back wall
        for z in range(BM_Z, BQ_Z + 1): m.put(x, BQ_Y, z, TAR)
    for x in range(c - br_hw(BF_Y) + 1, c + br_hw(BF_Y)):
        for z in range(BM_Z, BF_Z + 1): m.put(x, BF_Y, z, TAR)
    m.box(c - 3, c + 3, BQ_Y, BQ_Y, BM_Z + 1, BM_Z + 5, WOOD)              # the cabin door
    for gy in BGUNS:                                                         # FIVE GUNS A SIDE out of black ports in the ochre band
        for sx in (-1, 1):
            w = br_hw(gy)
            for dd in (w - 1, w):
                for y in range(gy - 2, gy + 3):
                    for z in (9, 10, 11): m.put(c + sx * dd, y, z, HOLE)
            for y in range(gy - 2, gy + 3): m.put(c + sx * (w + 1), y, 12, RED); m.put(c + sx * (w + 1), y, 13, RED)   # the lids, up
            for dd in range(w - 2, w + 5):
                for a, b in disc(1.2 if dd < w + 4 else 1.6): m.put(c + sx * dd, gy + a, 10 + b, MET)
            m.v[(c + sx * (w + 4), gy, 10)] = HOLE
    for y in range(BY0, BY0 + 2):                                            # the stern: lit windows across the transom
        for x in range(c - br_hw(y) + 3, c + br_hw(y) - 2):
            m.put(x, y, BM_Z + 2, OCH)
            if (x - c) % 5 in (1, 2, 3) and abs(x - c) < 18:
                for z in (BM_Z + 4, BM_Z + 5): m.put(x, y, z, GLASS)
    for sx in (-1, 1):                                                       # two stern lanterns
        lx_ = c + sx * 18; m.box(lx_, lx_, BY0 + 3, BY0 + 3, BQ_Z + 1, BQ_Z + 7, WOOD); m.box(lx_ - 1, lx_ + 1, BY0 + 2, BY0 + 4, BQ_Z + 8, BQ_Z + 10, GLOW); m.box(lx_ - 1, lx_ + 1, BY0 + 2, BY0 + 4, BQ_Z + 11, BQ_Z + 11, MET)
    m.box(c - 2, c + 2, BY0 - 3, BY0 - 1, 1, BM_Z, TAR)                     # the rudder, a wheel on the quarterdeck
    m.box(c - 1, c + 1, 30, 31, BQ_Z + 1, BQ_Z + 4, WOOD); m.box(c - 4, c + 4, 30, 30, BQ_Z + 5, BQ_Z + 5, WOOD)
    m.box(c - 6, c + 6, 92, 100, BM_Z + 1, BM_Z + 1, DSEAM)                 # a hatch with a grating
    for x in range(c - 5, c + 6, 2):
        for y in range(93, 100, 2): m.put(x, y, BM_Z + 1, RAIL)
    for bx, by in ((c - 18, 50), (c - 18, 55), (c + 17, 52), (c + 17, 80)):
        m.box(bx - 2, bx + 2, by - 2, by + 2, BM_Z + 1, BM_Z + 5, BARREL, rnd=True); m.box(bx - 2, bx + 2, by - 2, by + 2, BM_Z + 3, BM_Z + 3, MET, rnd=True)
    P.line3(m, (c - 1, BY1 - 4, BF_Z + 2), (c - 1, BR_S - 2, BF_Z + 9), WOOD, 3)   # the bowsprit
    crew(m, c + 2, 26, BQ_Z + 1, RED, BLUE); crew(m, c - 12, 76, BM_Z + 1, BLUE, RED); crew(m, c + 10, 128, BM_Z + 1, RED, RED)
    broke = state >= 2
    saved = P.SC; P.SC = c                                                   # (make_pirate.bput turns sails round ITS middle: the same 88 as hers)
    for i, (my, top) in enumerate(BMASTS):
        main = i == 0; t = 34 if (broke and main) else top
        m.box(c - 1, c + 1, my - 1, my + 1, BM_Z + 1, t, WOOD); m.box(c - 2, c + 2, my - 2, my + 2, BM_Z + 1, BM_Z + 2, TAR)
        if broke and main:
            for a, b, h in ((-1, -1, 2), (0, 0, 3), (1, 0, 1), (0, 1, 2)):
                for k in range(1, h + 1): m.put(c + a, my + b, 34 + k, SPLIN if k == h else WOOD)
            continue
        m.box(c - 1, c + 1, my - 1, my + 1, t + 1, t + 1, RED)
        for (z0, z1, hw0, hw1) in (((26, 48, 25, 22), (52, 72, 19, 15)) if main else ((24, 44, 23, 20), (48, 66, 17, 13))):
            for z in range(z0, z1 + 1):
                k = (z - z0) / (z1 - z0); hw = round(hw0 + (hw1 - hw0) * k); belly = 0 if z in (z0, z1) else 1 if k < .2 or k > .8 else 2 if k < .35 or k > .65 else 3
                for u2 in range(-2 * hw, 2 * hw + 1):
                    u = u2 / 2; bl = belly if abs(u) < hw - 3 else max(0, belly - 2)
                    col = WOOD if z in (z0, z1) else SAIL
                    if main and z0 == 26 and z not in (z0, z1) and skull_at(round(u) + 7, 45 - z): col = BONE
                    for tt in (0, .5, 1, 1.5): P.bput(m, u, 2 + bl + tt, my, z, col)
            for u2 in range(-2 * (hw0 + 2), 2 * (hw0 + 2) + 1): P.bput(m, u2 / 2, 1, my, z0, WOOD)
        for sx in (-1, 1):
            ry = my - 18; P.line3(m, (c + sx, my - 1, t - 12), (c + sx * (br_hw(ry) - 1), ry, br_dz(ry) + 3), ROPE)
        for z in range(t - 4, t + 1):
            for y in range(my - 10, my - 1): m.put(c, y, z, SAIL if main else RED)
    P.SC = saved
    if not broke:
        P.line3(m, (c, BMASTS[0][0], BMASTS[0][1] - 2), (c, BMASTS[1][0], BMASTS[1][1] - 2), ROPE)
        P.line3(m, (c, BMASTS[0][0], BMASTS[0][1] - 2), (c, BY0 + 4, BQ_Z + 4), ROPE)
        m.box(c - 4, c + 4, BMASTS[0][0] - 4, BMASTS[0][0] + 4, 74, 75, RAIL, rnd=True)   # the crow's nest
    else:                                                                    # the main topmast down: the spar over her port side, black canvas heaped along it
        my = BMASTS[0][0]; P.line3(m, (c - 1, my, BM_Z + 4), (c - 44, my - 26, BM_Z - 1), WOOD, 3)
        rnd = random.Random(5)
        for i in range(34):
            t = i / 33; px, py = c - 3 - 36 * t, my - 2 - 22 * t
            for a in range(-5, 6):
                for b in range(-3, 4):
                    if a * a + b * b * 1.5 <= 22 + rnd.randint(-6, 3):
                        z = BM_Z + 1 + int(2.5 * (1 - (a * a + b * b) / 28) + rnd.random())
                        for zz in range(BM_Z + 1, max(BM_Z + 2, z + 1)): m.put(round(px + a * .6 + b * .8), round(py - a * .8 + b * .6), zz, BONE if (i in (14, 15, 16) and abs(a) < 2 and b in (0, 1)) else SAIL)
    P.line3(m, (c, BMASTS[1][0], BMASTS[1][1] - 2), (c, BR_S - 2, BF_Z + 9), ROPE)
    if state >= 1:
        batter(m, c, [(54, 5, 1, 3), (84, 4, 1, 3), (118, 5, 1, 3), (40, 6, 1, 2), (62, 5, -1, 3), (100, 5, -1, 3), (130, 4, -1, 2), (30, 7, -1, 2)], SAIL, 21 + state,
               [(c + 8, 60, BM_Z), (c - 8, 104, BM_Z), (c + 4, 30, BQ_Z), (c - 2, 140, BF_Z)])
    return m


def strip(rows, s):
    n = max(len(r) for r in rows); blank = Image.new('RGBA', (s, s), (0, 0, 0, 0)); rows = [r + [blank] * (n - len(r)) for r in rows]
    im = Image.new('RGBA', (s * n, s * len(rows)), (0, 0, 0, 0))
    for r, sl in enumerate(rows):
        for z, one in enumerate(sl): im.paste(one, (z * s, r * s))
    return im, n, rows


def turn_sheet(rows_list, s, n, path, zoom=2, bg=(30, 80, 150, 255)):
    mp.S = s; fw, fh = s + 4, round(s * mp.SQUASH) + n + 4
    sheet = Image.new('RGBA', (8 * (fw + 4) + 4, len(rows_list) * (fh + 4) + 4), bg)
    for r, v in enumerate(rows_list):
        for i in range(8): sheet.alpha_composite(mp.render(v, i * 45), (4 + i * (fw + 4), 4 + r * (fh + 4)))
    sheet.resize((sheet.width * zoom, sheet.height * zoom), Image.NEAREST).save(path)


def main():
    import time; t0 = time.time()
    rrows = refit_rows(); rn = max(len(r) for r in rrows); rf, rw = P.wrap_strip(rrows, S); rf.save(OUT + 'refit.png', optimize=True)   # (her size: wrapped, as her own strip)
    grows = gun_rows(); gn = max(len(r) for r in grows); gs, gwr = P.wrap_strip(grows, S); gs.save(OUT + 'guns.png', optimize=True)
    ss, sn, srows = strip([sloop_model(k).slices() for k in range(3)], SL_S); ss.save(OUT + 'sloop.png', optimize=True)
    bs, bn, brows = strip([brig_model(k).slices() for k in range(3)], BR_S); bs.save(OUT + 'brig.png', optimize=True)
    gw = P.ship_hw(GUN_Y[0])
    J = {'refit': dict({'s': S, 'n': rn, 'squash': mp.SQUASH, 'rows': 4}, **rw),
         'guns': dict({'s': S, 'n': gn, 'squash': mp.SQUASH, 'rows': 4, 'at': [{'y': GUN_Y[0] - C, 'x': gw + K_(6), 'z': GUN_Z}, {'y': GUN_Y[1] - C, 'x': gw + K_(6), 'z': GUN_Z}]}, **gwr),
         'sloop': {'s': SL_S, 'n': sn, 'squash': mp.SQUASH, 'rows': 3, 'bow': SY1 - SC2, 'stern': SC2 - SY0, 'hw': 19, 'deck': SDZ,
                   'guns': [{'y': gy - SC2, 'x': sl_hw(gy) + 4, 'z': 12} for gy in SGUNS]},
         'brig': {'s': BR_S, 'n': bn, 'squash': mp.SQUASH, 'rows': 3, 'bow': BY1 - BC, 'stern': BC - BY0, 'hw': 26, 'deck': BM_Z,
                  'guns': [{'y': gy - BC, 'x': br_hw(gy) + 5, 'z': 10} for gy in BGUNS]}}
    json.dump(J, open(OUT + 'naval.json', 'w'), separators=(',', ':'))
    print('naval', {k: (v['s'], v['n']) for k, v in J.items()}, {f: os.path.getsize(OUT + f) for f in sorted(os.listdir(OUT))}, round(time.time() - t0, 1), 's')
    if 'check' in ARGS:
        orow = [P.ship_model(k).slices() for k in ('hull', 'rim', 'rig', 'wheel')]; on = max(len(r) for r in orow)   # (her own rows, made here: her strip is wrapped now)
        orow = [r + [Image.new('RGBA', (S, S))] * (on - len(r)) for r in orow]
        pad = lambda rows: [r + [Image.new('RGBA', (S, S))] * (on - len(r)) for r in rows]
        def comp(base, rim, guns):
            sl = []
            for z in range(on):
                f = Image.alpha_composite(base[z], (rim or orow[3])[z]); f = Image.alpha_composite(f, orow[2][z])
                if guns:
                    for g in guns:
                        if z < len(g): f = Image.alpha_composite(f, g[z])
                sl.append(f)
            return sl
        variants = [comp(orow[0], orow[1], None), comp(pad([rrows[0]])[0], pad([rrows[1]])[0], None), comp(pad([rrows[2]])[0], pad([rrows[3]])[0], [grows[1], grows[3]])]
        turn_sheet(variants, S, on, ART + '_check-refit.png')
        # her guns close up: hull + bulwark + guns only (no rig), 4x
        close = []
        for z in range(on):
            f = Image.alpha_composite(pad([rrows[2]])[0][z], pad([rrows[3]])[0][z])
            for g in (grows[1], grows[3]):
                if z < len(g): f = Image.alpha_composite(f, g[z])
            close.append(f)
        mp.S = S; fw, fh = S + 4, round(S * mp.SQUASH) + on + 4; sh = Image.new('RGBA', (4 * (fw + 4) + 4, 2 * (fh + 4) + 4), (30, 80, 150, 255))
        for i in range(8): sh.alpha_composite(mp.render(close, i * 45), (4 + (i % 4) * (fw + 4), 4 + (i // 4) * (fh + 4)))
        sh.resize((sh.width * 3, sh.height * 3), Image.NEAREST).save(ART + '_check-guns.png')
        turn_sheet(srows, SL_S, sn, ART + '_check-sloop.png', 3)
        turn_sheet(brows, BR_S, bn, ART + '_check-brig.png', 2)
        mp.S = S; a = mp.render(variants[2], 90); mp.S = SL_S; b = mp.render(srows[0], 90); mp.S = BR_S; d = mp.render(brows[0], 90)
        H = max(a.height, b.height, d.height) + 8; fl = Image.new('RGBA', (a.width + b.width + d.width + 32, H), (30, 80, 150, 255))
        x = 8
        for im in (b, d, a): fl.alpha_composite(im, (x, H - 4 - im.height)); x += im.width + 8
        fl.resize((fl.width * 2, fl.height * 2), Image.NEAREST).save(ART + '_check-fleet.png')
        print('check sheets in', ART)


if __name__ == '__main__':
    main()
